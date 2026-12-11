using System.Security.Claims;
using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using AgrismartMVC.Data;
using AgrismartMVC.Models;
using AgrismartMVC.Services;

namespace AgrismartMVC.Controllers.Api;

[ApiController]
[Route("api/[controller]")]
public class DatabaseController : ControllerBase
{
    private static readonly Regex OrderNumberPattern = new("^[A-Za-z0-9\\-]{6,40}$", RegexOptions.Compiled);

    private readonly AgrismartDbContext _context;
    private readonly StripePaymentService _stripe;
    private readonly PayPalPaymentService _paypal;

    public DatabaseController(AgrismartDbContext context, StripePaymentService stripe, PayPalPaymentService paypal)
    {
        _context = context;
        _stripe = stripe;
        _paypal = paypal;
    }

    // ───────────────────────── helpers ─────────────────────────

    private long? CurrentUserId =>
        long.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var id) ? id : null;

    private static string ComputeSha256(string input)
    {
        using var sha256 = System.Security.Cryptography.SHA256.Create();
        var bytes = sha256.ComputeHash(System.Text.Encoding.UTF8.GetBytes(input));
        return Convert.ToHexString(bytes).ToLowerInvariant();
    }

    private static string PrimaryRole(IEnumerable<string> roles)
    {
        var set = roles.Select(r => r.ToUpperInvariant()).ToHashSet();
        if (set.Contains("ADMIN")) return "admin";
        if (set.Contains("MERCHANT")) return "merchant";
        return "customer";
    }

    private async Task SignInAsync(UserEntity user, IEnumerable<string> roles)
    {
        var claims = new List<Claim>
        {
            new(ClaimTypes.NameIdentifier, user.UserId.ToString()),
            new(ClaimTypes.Email, user.Email),
            new(ClaimTypes.Name, user.FullName)
        };
        claims.AddRange(roles.Select(r => new Claim(ClaimTypes.Role, r.ToUpperInvariant())));
        var identity = new ClaimsIdentity(claims, CookieAuthenticationDefaults.AuthenticationScheme);
        await HttpContext.SignInAsync(
            CookieAuthenticationDefaults.AuthenticationScheme,
            new ClaimsPrincipal(identity));
    }

    private static int FulfillmentRank(string status) => status switch
    {
        "NEW" => 0,
        "ACCEPTED" => 1,
        "PACKING" => 2,
        "IN_TRANSIT" => 3,
        "DELIVERED" => 4,
        _ => 0
    };

    // ───────────────────────── status / catalog ─────────────────────────

    [HttpGet("status")]
    [Authorize(Roles = "ADMIN")]
    public async Task<IActionResult> GetStatus()
    {
        try
        {
            var canConnect = await _context.Database.CanConnectAsync();
            var usersCount = await _context.Users.CountAsync();
            var productsCount = await _context.Products.CountAsync();
            var ordersCount = await _context.Orders.CountAsync();
            var categoriesCount = await _context.Categories.CountAsync();
            var couponsCount = await _context.Coupons.CountAsync();

            return Ok(new
            {
                status = canConnect ? "Connected" : "Disconnected",
                database = _context.Database.GetDbConnection().Database,
                server = _context.Database.GetDbConnection().DataSource,
                counts = new
                {
                    users = usersCount,
                    products = productsCount,
                    orders = ordersCount,
                    categories = categoriesCount,
                    coupons = couponsCount
                }
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { status = "Error", message = ex.Message });
        }
    }

    [HttpGet("products")]
    [AllowAnonymous]
    public async Task<IActionResult> GetProducts()
    {
        var products = await _context.Products
            .Include(p => p.Category)
            .Include(p => p.Inventory)
            .Select(p => new
            {
                id = p.ProductId,
                name = p.ProductName,
                nameAr = p.ProductNameAr,
                botanicalName = p.BotanicalName,
                category = p.Category != null ? p.Category.CategoryName : "Plants",
                price = p.RetailPrice,
                wholesalePrice = p.WholesalePrice,
                image = p.ImageUrl,
                stock = p.Inventory != null ? p.Inventory.QuantityOnHand : 10,
                description = p.Description
            })
            .ToListAsync();

        return Ok(products);
    }

    // ───────────────────────── orders ─────────────────────────

    [HttpGet("orders")]
    [Authorize(Roles = "ADMIN")]
    public async Task<IActionResult> GetOrders()
    {
        var orders = await _context.Orders
            .Include(o => o.StoreOrders)
                .ThenInclude(so => so.Items)
            .OrderByDescending(o => o.CreatedAt)
            .Select(o => new
            {
                id = o.OrderNumber,
                total = o.TotalAmount,
                status = o.OrderStatus,
                customer = o.ShipToNameSnapshot,
                city = o.ShipToCitySnapshot,
                date = o.CreatedAt,
                items = o.StoreOrders.SelectMany(so => so.Items).Select(i => new
                {
                    productId = i.ProductId,
                    productName = i.ProductNameSnapshot,
                    qty = i.Quantity,
                    price = i.UnitPriceSnapshot
                })
            })
            .ToListAsync();

        return Ok(orders);
    }

    public class OrderStatusUpdateRequest
    {
        public string OrderId { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
    }

    [HttpPost("orders/status")]
    [Authorize(Roles = "ADMIN,MERCHANT")]
    public async Task<IActionResult> UpdateOrderStatus([FromBody] OrderStatusUpdateRequest request)
    {
        if (string.IsNullOrWhiteSpace(request?.OrderId))
            return BadRequest(new { message = "OrderId is required." });

        try
        {
            var isAdmin = User.IsInRole("ADMIN");
            var userId = CurrentUserId;
            var cleanId = request.OrderId.TrimStart('#').Trim();
            var order = await _context.Orders
                .Include(o => o.StoreOrders)
                    .ThenInclude(so => so.Store)
                        .ThenInclude(s => s!.Merchant)
                .FirstOrDefaultAsync(o => o.OrderNumber == cleanId || o.OrderNumber == request.OrderId);

            if (order == null)
            {
                return Ok(new { success = true, inDatabase = false, note = "Order is not stored in the database", orderId = request.OrderId });
            }

            // Merchants may only touch the store orders that belong to their own stores.
            var targets = isAdmin
                ? order.StoreOrders.ToList()
                : order.StoreOrders.Where(so => so.Store?.Merchant?.UserId == userId).ToList();
            if (targets.Count == 0)
                return StatusCode(403, new { success = false, message = "You do not manage any part of this order." });

            var reqStatus = (request.Status ?? "DELIVERED").Trim().ToUpperInvariant().Replace(' ', '_').Replace('-', '_');

            // Allowed values in StoreOrders: NEW, ACCEPTED, PACKING, IN_TRANSIT, DELIVERED, CANCELLED
            string fulfillmentStatus = reqStatus switch
            {
                "DELIVERED" or "COMPLETED" => "DELIVERED",
                "TRANSIT" or "IN_TRANSIT" or "SHIPPED" => "IN_TRANSIT",
                "PACKING" or "PROCESSING" => "PACKING",
                "CANCELLED" or "CANCELED" => "CANCELLED",
                "ACCEPTED" => "ACCEPTED",
                _ => "NEW"
            };

            foreach (var storeOrder in targets)
                storeOrder.FulfillmentStatus = fulfillmentStatus;

            if (isAdmin)
            {
                // Allowed values in Orders: PENDING_PAYMENT, PAID, PARTIALLY_FULFILLED, COMPLETED, CANCELLED, REFUNDED
                order.OrderStatus = reqStatus switch
                {
                    "DELIVERED" or "COMPLETED" => "COMPLETED",
                    "CANCELLED" or "CANCELED" => "CANCELLED",
                    "REFUNDED" => "REFUNDED",
                    "PENDING_PAYMENT" => "PENDING_PAYMENT",
                    _ => "PAID"
                };
            }
            else if (order.StoreOrders.All(so => so.FulfillmentStatus == "DELIVERED"))
            {
                order.OrderStatus = "COMPLETED";
            }
            else if (order.StoreOrders.All(so => so.FulfillmentStatus == "CANCELLED"))
            {
                order.OrderStatus = "CANCELLED";
            }

            await _context.SaveChangesAsync();
            return Ok(new { success = true, orderId = order.OrderNumber, status = reqStatus, dbStatus = order.OrderStatus, inDatabase = true });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { success = false, message = ex.Message });
        }
    }

    [HttpGet("orders/{orderNumber}")]
    [Authorize]
    public async Task<IActionResult> GetOrderByNumber(string orderNumber)
    {
        if (string.IsNullOrWhiteSpace(orderNumber))
            return BadRequest(new { success = false, message = "Order number is required." });

        try
        {
            var cleanId = orderNumber.TrimStart('#').Trim();
            var order = await _context.Orders
                .Include(o => o.StoreOrders)
                    .ThenInclude(so => so.Store)
                        .ThenInclude(s => s!.Merchant)
                .Include(o => o.StoreOrders)
                    .ThenInclude(so => so.Items)
                        .ThenInclude(i => i.Product)
                .FirstOrDefaultAsync(o => o.OrderNumber == cleanId || o.OrderNumber == orderNumber);

            var userId = CurrentUserId;
            var allowed = order != null && (
                User.IsInRole("ADMIN") ||
                order.UserId == userId ||
                order.StoreOrders.Any(so => so.Store?.Merchant?.UserId == userId));

            // Same answer for "missing" and "not yours" so order numbers cannot be probed.
            if (order == null || !allowed)
                return NotFound(new { success = false, message = $"Order '{orderNumber}' not found." });

            var active = order.StoreOrders.Where(so => so.FulfillmentStatus != "CANCELLED").ToList();
            var fulfillment = active.Count == 0
                ? "cancelled"
                : active.OrderBy(so => FulfillmentRank(so.FulfillmentStatus)).First().FulfillmentStatus.ToLowerInvariant();

            return Ok(new
            {
                success = true,
                id = order.OrderNumber,
                orderNumber = order.OrderNumber,
                total = order.TotalAmount,
                subtotal = order.Subtotal,
                discount = order.DiscountAmount,
                shipping = order.ShippingAmount,
                status = order.OrderStatus,
                fulfillmentStatus = fulfillment,
                customer = order.ShipToNameSnapshot,
                phone = order.ShipToPhoneSnapshot,
                city = order.ShipToCitySnapshot,
                address = order.ShipToAddressSnapshot,
                date = order.CreatedAt,
                items = order.StoreOrders.SelectMany(so => so.Items).Select(i => new
                {
                    productId = i.ProductId,
                    name = i.ProductNameSnapshot,
                    qty = i.Quantity,
                    price = i.UnitPriceSnapshot,
                    image = i.Product?.ImageUrl ?? "assets/logo.svg"
                })
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { success = false, message = ex.Message });
        }
    }

    public class OrderItemInput
    {
        public long ProductId { get; set; }
        public string? Id { get; set; }
        public string? Name { get; set; }
        public decimal Price { get; set; }
        public int Qty { get; set; }
    }

    public class CreateOrderRequest
    {
        public string? OrderNumber { get; set; }
        public string? CustomerName { get; set; }
        public string? CustomerPhone { get; set; }
        public string? ShippingAddress { get; set; }
        public string? City { get; set; }
        public string? Country { get; set; }
        public string? PaymentMethod { get; set; }
        public string? CouponCode { get; set; }
        public List<OrderItemInput>? Items { get; set; }
        // Subtotal / Discount / Shipping / Tax / Total / CustomerEmail sent by older clients are
        // intentionally not bound: the server derives money values and identity itself.
    }

    private sealed record OrderLine(ProductEntity? Product, string Name, decimal UnitPrice, int Qty, long StoreId);

    [HttpPost("orders")]
    [Authorize]
    public async Task<IActionResult> CreateOrder([FromBody] CreateOrderRequest request)
    {
        if (request?.Items == null || request.Items.Count == 0)
            return BadRequest(new { success = false, message = "Order must contain at least one item." });

        var userId = CurrentUserId;
        var user = userId == null ? null : await _context.Users.FirstOrDefaultAsync(u => u.UserId == userId && u.AccountStatus == "ACTIVE");
        if (user == null)
            return Unauthorized(new { success = false, message = "Please sign in again to place an order." });

        // Online card payments: the order waits as PENDING_PAYMENT until Stripe confirms the money.
        var viaStripe = string.Equals(request.PaymentMethod, "Stripe", StringComparison.OrdinalIgnoreCase);
        var viaPayPal = string.Equals(request.PaymentMethod, "PayPalOnline", StringComparison.OrdinalIgnoreCase);
        var payOnline = viaStripe || viaPayPal;
        if ((viaStripe && !_stripe.IsConfigured) || (viaPayPal && !_paypal.IsConfigured))
            return StatusCode(503, new { success = false, message = "This payment method is not set up yet." });

        var catalog = await _context.Products.AsNoTracking().ToListAsync();
        var defaultStoreId = (await _context.Stores.OrderBy(s => s.StoreId).Select(s => (long?)s.StoreId).FirstOrDefaultAsync());
        if (defaultStoreId == null)
            return StatusCode(500, new { success = false, message = "No store is configured." });

        // 1. Resolve every line. Known products are matched by NAME (storefront ids do not match DB ids)
        //    and priced from the database. Unknown storefront items keep the storefront price.
        var lines = new List<OrderLine>();
        foreach (var item in request.Items)
        {
            if (item == null || item.Qty <= 0) continue;
            if (item.Qty > 1000)
                return BadRequest(new { success = false, message = "Invalid quantity." });

            ProductEntity? prod = null;
            if (!string.IsNullOrWhiteSpace(item.Name))
            {
                var name = item.Name.Trim();
                prod = catalog.FirstOrDefault(p =>
                    p.ProductName.Equals(name, StringComparison.OrdinalIgnoreCase) ||
                    (!string.IsNullOrEmpty(p.ProductNameAr) && p.ProductNameAr.Equals(name, StringComparison.OrdinalIgnoreCase)));
            }
            else if (item.ProductId > 0)
            {
                prod = catalog.FirstOrDefault(p => p.ProductId == item.ProductId);
            }

            if (prod != null)
            {
                lines.Add(new OrderLine(prod, prod.ProductName, prod.RetailPrice, item.Qty, prod.StoreId));
            }
            else
            {
                if (string.IsNullOrWhiteSpace(item.Name) || item.Price <= 0)
                    return BadRequest(new { success = false, message = "Each item needs a name and a valid price." });
                lines.Add(new OrderLine(null, item.Name.Trim(), Math.Round(item.Price, 2), item.Qty, defaultStoreId.Value));
            }
        }

        if (lines.Count == 0)
            return BadRequest(new { success = false, message = "Order must contain at least one item." });

        // 2. Stock check for catalog products (quantities of duplicate lines are summed).
        var inventories = await _context.Inventories.AsNoTracking().ToDictionaryAsync(i => i.ProductId);
        var wanted = lines.Where(l => l.Product != null)
            .GroupBy(l => l.Product!.ProductId)
            .ToDictionary(g => g.Key, g => g.Sum(l => l.Qty));
        foreach (var (pid, qty) in wanted)
        {
            if (inventories.TryGetValue(pid, out var inv) && inv.QuantityOnHand < qty)
            {
                var pname = lines.First(l => l.Product!.ProductId == pid).Name;
                return Conflict(new
                {
                    success = false,
                    message = $"Only {inv.QuantityOnHand} unit(s) of \"{pname}\" are in stock."
                });
            }
        }

        // 3. Money is computed here, never taken from the client.
        var subtotal = lines.Sum(l => l.UnitPrice * l.Qty);
        decimal discount = 0m;
        if (!string.IsNullOrWhiteSpace(request.CouponCode))
        {
            var code = request.CouponCode.Trim().ToUpperInvariant();
            var now = DateTime.UtcNow;
            var coupon = await _context.Coupons.FirstOrDefaultAsync(c =>
                c.CouponCode.ToUpper() == code &&
                c.IsActive &&
                (c.StartsAt == null || c.StartsAt <= now) &&
                (c.ExpiresAt == null || c.ExpiresAt >= now));
            if (coupon == null)
                return BadRequest(new { success = false, message = $"Coupon \"{code}\" is not valid." });
            if (coupon.MinimumOrderAmount > 0 && subtotal < coupon.MinimumOrderAmount)
                return BadRequest(new { success = false, message = $"Coupon \"{code}\" requires a minimum order of ${coupon.MinimumOrderAmount:F2}." });

            discount = coupon.DiscountType.Equals("FIXED", StringComparison.OrdinalIgnoreCase)
                ? Math.Min(coupon.DiscountValue, subtotal)
                : Math.Round(subtotal * Math.Min(100m, Math.Max(0m, coupon.DiscountValue)) / 100m, 2);
        }
        var total = Math.Max(0m, subtotal - discount);

        using var transaction = await _context.Database.BeginTransactionAsync();
        try
        {
            var orderNumber = request.OrderNumber?.Trim();
            if (string.IsNullOrEmpty(orderNumber) ||
                !OrderNumberPattern.IsMatch(orderNumber) ||
                await _context.Orders.AnyAsync(o => o.OrderNumber == orderNumber))
            {
                orderNumber = $"AG-{DateTime.UtcNow:yyyyMMdd}-{Guid.NewGuid().ToString("N")[..6].ToUpperInvariant()}";
            }

            var order = new OrderEntity
            {
                OrderNumber = orderNumber,
                UserId = user.UserId,
                OrderStatus = payOnline ? StripePaymentService.PendingStatus : "PAID",
                Subtotal = subtotal,
                DiscountAmount = discount,
                ShippingAmount = 0m,
                TaxAmount = 0m,
                TotalAmount = total,
                ShipToNameSnapshot = !string.IsNullOrWhiteSpace(request.CustomerName) ? request.CustomerName.Trim() : user.FullName,
                ShipToPhoneSnapshot = !string.IsNullOrWhiteSpace(request.CustomerPhone) ? request.CustomerPhone.Trim() : (user.Phone ?? "+962 7 9000 0000"),
                ShipToAddressSnapshot = !string.IsNullOrWhiteSpace(request.ShippingAddress) ? request.ShippingAddress.Trim() : "Amman Store Delivery",
                ShipToCitySnapshot = !string.IsNullOrWhiteSpace(request.City) ? request.City.Trim() : "Amman",
                ShipToCountrySnapshot = !string.IsNullOrWhiteSpace(request.Country) ? request.Country.Trim() : "Jordan",
                CreatedAt = DateTime.UtcNow
            };
            _context.Orders.Add(order);
            await _context.SaveChangesAsync();

            // One StoreOrder per store; the discount is split proportionally (remainder on the last one).
            var byStore = lines.GroupBy(l => l.StoreId).ToList();
            decimal discountLeft = discount;
            for (var i = 0; i < byStore.Count; i++)
            {
                var group = byStore[i];
                var storeSubtotal = group.Sum(l => l.UnitPrice * l.Qty);
                var storeDiscount = i == byStore.Count - 1
                    ? discountLeft
                    : (subtotal == 0 ? 0m : Math.Round(discount * storeSubtotal / subtotal, 2));
                discountLeft -= storeDiscount;

                var storeOrder = new StoreOrderEntity
                {
                    OrderId = order.OrderId,
                    StoreId = group.Key,
                    FulfillmentStatus = "NEW",
                    StoreSubtotal = storeSubtotal,
                    DiscountAmount = storeDiscount,
                    ShippingAmount = 0m,
                    TaxAmount = 0m,
                    StoreTotal = storeSubtotal - storeDiscount,
                    CreatedAt = DateTime.UtcNow
                };
                _context.StoreOrders.Add(storeOrder);
                await _context.SaveChangesAsync();

                foreach (var line in group)
                {
                    _context.OrderItems.Add(new OrderItemEntity
                    {
                        StoreOrderId = storeOrder.StoreOrderId,
                        StoreId = group.Key,
                        ProductId = line.Product?.ProductId,
                        ProductNameSnapshot = line.Name,
                        Quantity = line.Qty,
                        UnitPriceSnapshot = line.UnitPrice
                    });
                }
                await _context.SaveChangesAsync();
            }

            // Atomic stock decrement: fails (0 rows) if someone else bought the stock in the meantime.
            foreach (var (pid, qty) in wanted)
            {
                if (!inventories.ContainsKey(pid)) continue;
                var updated = await _context.Inventories
                    .Where(i => i.ProductId == pid && i.QuantityOnHand >= qty)
                    .ExecuteUpdateAsync(s => s
                        .SetProperty(i => i.QuantityOnHand, i => i.QuantityOnHand - qty)
                        .SetProperty(i => i.UpdatedAt, DateTime.UtcNow));
                if (updated == 0)
                {
                    await transaction.RollbackAsync();
                    var pname = lines.First(l => l.Product!.ProductId == pid).Name;
                    return Conflict(new { success = false, message = $"\"{pname}\" just went out of stock." });
                }
            }

            await transaction.CommitAsync();

            return Ok(new
            {
                success = true,
                orderId = order.OrderId,
                orderNumber = order.OrderNumber,
                status = order.OrderStatus,
                subtotal = order.Subtotal,
                discount = order.DiscountAmount,
                total = order.TotalAmount
            });
        }
        catch (Exception ex)
        {
            await transaction.RollbackAsync();
            return StatusCode(500, new { success = false, message = ex.Message });
        }
    }

    // ───────────────────────── coupons ─────────────────────────

    [HttpGet("coupons/validate")]
    [AllowAnonymous]
    public async Task<IActionResult> ValidateCoupon([FromQuery] string? code, [FromQuery] decimal? amount)
    {
        if (string.IsNullOrWhiteSpace(code))
            return BadRequest(new { valid = false, message = "Coupon code is required." });

        try
        {
            var cleanCode = code.Trim().ToUpperInvariant();
            var now = DateTime.UtcNow;

            var coupon = await _context.Coupons.FirstOrDefaultAsync(c =>
                c.CouponCode.ToUpper() == cleanCode &&
                c.IsActive &&
                (c.StartsAt == null || c.StartsAt <= now) &&
                (c.ExpiresAt == null || c.ExpiresAt >= now));

            if (coupon == null)
                return Ok(new { valid = false, message = "Coupon not found or has expired." });

            var orderAmount = amount ?? 0;
            if (coupon.MinimumOrderAmount > 0 && orderAmount < coupon.MinimumOrderAmount)
            {
                return Ok(new
                {
                    valid = false,
                    message = $"Coupon requires a minimum order of ${coupon.MinimumOrderAmount:F2}."
                });
            }

            return Ok(new
            {
                valid = true,
                code = coupon.CouponCode,
                discountType = coupon.DiscountType.ToLowerInvariant(),
                discountValue = coupon.DiscountValue,
                minimumOrderAmount = coupon.MinimumOrderAmount
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { valid = false, message = ex.Message });
        }
    }

    // ───────────────────────── authentication ─────────────────────────

    public class LoginRequest
    {
        public string Email { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
    }

    public class RegisterRequest
    {
        public string? Name { get; set; }
        public string Email { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
        public string? AccountType { get; set; }
        public string? Phone { get; set; }
    }

    private async Task<(UserEntity? user, List<string> roles)> FindActiveUserAsync(string email, string password)
    {
        var cleanEmail = email.Trim().ToLowerInvariant();
        var passwordHash = ComputeSha256(password);

        var user = await _context.Users
            .Include(u => u.UserRoles)
                .ThenInclude(ur => ur.Role)
            .FirstOrDefaultAsync(u => u.Email.ToLower() == cleanEmail && u.AccountStatus == "ACTIVE");

        if (user == null || !string.Equals(user.PasswordHash, passwordHash, StringComparison.OrdinalIgnoreCase))
            return (null, new List<string>());

        var roles = user.UserRoles.Where(ur => ur.Role != null).Select(ur => ur.Role!.RoleName).ToList();
        return (user, roles);
    }

    [HttpPost("register")]
    [AllowAnonymous]
    public async Task<IActionResult> Register([FromBody] RegisterRequest request)
    {
        if (request == null || string.IsNullOrWhiteSpace(request.Email) || string.IsNullOrWhiteSpace(request.Password))
            return BadRequest(new { success = false, message = "Email and password are required." });
        if (request.Password.Length < 8)
            return BadRequest(new { success = false, message = "Password must be at least 8 characters." });

        try
        {
            var email = request.Email.Trim().ToLowerInvariant();
            if (await _context.Users.AnyAsync(u => u.Email.ToLower() == email))
                return Conflict(new { success = false, message = "An account with this email already exists." });

            var roleName = string.Equals(request.AccountType, "business", StringComparison.OrdinalIgnoreCase)
                ? "MERCHANT"
                : "CUSTOMER";
            var role = await _context.Roles.FirstOrDefaultAsync(r => r.RoleName == roleName);

            var user = new UserEntity
            {
                Email = email,
                FullName = !string.IsNullOrWhiteSpace(request.Name) ? request.Name.Trim() : email,
                Phone = request.Phone,
                PasswordHash = ComputeSha256(request.Password),
                AccountStatus = "ACTIVE",
                CreatedAt = DateTime.UtcNow
            };
            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            if (role != null)
            {
                _context.UserRoles.Add(new UserRoleEntity { UserId = user.UserId, RoleId = role.RoleId });
                await _context.SaveChangesAsync();
            }

            var roles = new List<string> { roleName };
            await SignInAsync(user, roles);
            return Ok(new
            {
                success = true,
                user = new { id = user.UserId, name = user.FullName, email = user.Email, role = PrimaryRole(roles) }
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { success = false, message = ex.Message });
        }
    }

    [HttpPost("logout")]
    [AllowAnonymous]
    public async Task<IActionResult> Logout()
    {
        await HttpContext.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
        return Ok(new { success = true });
    }

    [HttpPost("admin-login")]
    [AllowAnonymous]
    public async Task<IActionResult> AdminLogin([FromBody] LoginRequest request)
    {
        if (request == null || string.IsNullOrWhiteSpace(request.Email) || string.IsNullOrWhiteSpace(request.Password))
            return BadRequest(new { success = false, message = "Email and password are required." });

        try
        {
            var (user, roles) = await FindActiveUserAsync(request.Email, request.Password);
            if (user == null)
                return Unauthorized(new { success = false, message = "Invalid email or password." });

            if (!roles.Any(r => r.Equals("ADMIN", StringComparison.OrdinalIgnoreCase)))
                return StatusCode(403, new { success = false, message = "User does not have Administrator privileges." });

            await SignInAsync(user, roles);
            return Ok(new
            {
                success = true,
                user = new
                {
                    id = user.UserId,
                    name = user.FullName,
                    email = user.Email,
                    role = "admin",
                    title = "Operations Lead"
                }
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { success = false, message = ex.Message });
        }
    }

    [HttpPost("login")]
    [AllowAnonymous]
    public async Task<IActionResult> Login([FromBody] LoginRequest request)
    {
        if (request == null || string.IsNullOrWhiteSpace(request.Email) || string.IsNullOrWhiteSpace(request.Password))
            return BadRequest(new { success = false, message = "Email and password are required." });

        try
        {
            var (user, roles) = await FindActiveUserAsync(request.Email, request.Password);
            if (user == null)
                return Unauthorized(new { success = false, message = "Invalid email or password." });

            await SignInAsync(user, roles);
            return Ok(new
            {
                success = true,
                user = new
                {
                    id = user.UserId,
                    name = user.FullName,
                    email = user.Email,
                    role = PrimaryRole(roles),
                    phone = user.Phone
                }
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { success = false, message = ex.Message });
        }
    }

    // ───────────────────────── cart (always the signed-in user's own cart) ─────────────────────────

    public class CartSyncItemRequest
    {
        public string? Id { get; set; }
        public long ProductId { get; set; }
        public string? Name { get; set; }
        public decimal Price { get; set; }
        public string? Img { get; set; }
        public int Qty { get; set; }
        public string? Category { get; set; }
    }

    public class CartSyncRequest
    {
        public string? Email { get; set; } // ignored: identity comes from the auth cookie
        public Dictionary<string, CartSyncItemRequest>? Items { get; set; }
    }

    [HttpGet("cart")]
    [AllowAnonymous]
    public async Task<IActionResult> GetCart()
    {
        try
        {
            var userId = CurrentUserId;
            if (userId == null)
                return Ok(new { success = true, items = new Dictionary<string, object>() });

            var cart = await _context.Carts
                .Include(c => c.Items)
                    .ThenInclude(ci => ci.Product)
                        .ThenInclude(p => p!.Category)
                .FirstOrDefaultAsync(c => c.UserId == userId && c.CartStatus == "ACTIVE");

            if (cart == null || !cart.Items.Any())
                return Ok(new { success = true, items = new Dictionary<string, object>() });

            var result = new Dictionary<string, object>();
            foreach (var item in cart.Items)
            {
                if (item.Product == null) continue;
                var key = $"shop_{item.ProductId}";
                result[key] = new
                {
                    id = key,
                    productId = item.ProductId,
                    name = item.Product.ProductName,
                    price = item.Product.RetailPrice,
                    img = item.Product.ImageUrl ?? "assets/logo.svg",
                    qty = item.Quantity,
                    category = item.Product.Category?.CategoryName ?? "Plant",
                    stock = 10
                };
            }

            return Ok(new { success = true, items = result });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { success = false, message = ex.Message });
        }
    }

    [HttpPost("cart/sync")]
    [AllowAnonymous]
    public async Task<IActionResult> SyncCart([FromBody] CartSyncRequest request)
    {
        try
        {
            var userId = CurrentUserId;
            if (userId == null)
                return Ok(new { success = true, note = "Guest cart kept in client session" });

            var cart = await _context.Carts
                .Include(c => c.Items)
                .FirstOrDefaultAsync(c => c.UserId == userId && c.CartStatus == "ACTIVE");

            if (cart == null)
            {
                cart = new CartEntity
                {
                    UserId = userId.Value,
                    CartStatus = "ACTIVE",
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
                };
                _context.Carts.Add(cart);
                await _context.SaveChangesAsync();
            }

            if (cart.Items.Count > 0)
            {
                _context.CartItems.RemoveRange(cart.Items);
                cart.Items.Clear();
            }

            if (request?.Items != null)
            {
                var allProducts = await _context.Products.AsNoTracking().ToListAsync();
                var quantities = new Dictionary<long, int>();
                foreach (var entry in request.Items.Values)
                {
                    if (entry == null || entry.Qty <= 0) continue;
                    var prod = allProducts.FirstOrDefault(p =>
                        (!string.IsNullOrWhiteSpace(entry.Name) &&
                            p.ProductName.Equals(entry.Name.Trim(), StringComparison.OrdinalIgnoreCase)) ||
                        (string.IsNullOrWhiteSpace(entry.Name) && p.ProductId == entry.ProductId));
                    if (prod == null) continue;
                    quantities[prod.ProductId] = quantities.GetValueOrDefault(prod.ProductId) + entry.Qty;
                }

                foreach (var (pid, qty) in quantities)
                {
                    cart.Items.Add(new CartItemEntity { CartId = cart.CartId, ProductId = pid, Quantity = qty });
                }
            }

            cart.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            return Ok(new { success = true, cartId = cart.CartId, itemsCount = cart.Items.Count });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { success = false, message = ex.Message });
        }
    }
}
