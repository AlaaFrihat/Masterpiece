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
    private readonly LoginGuard _guard;
    private readonly IWebHostEnvironment _env;

    public DatabaseController(AgrismartDbContext context, StripePaymentService stripe, PayPalPaymentService paypal,
        LoginGuard guard, IWebHostEnvironment env)
    {
        _context = context;
        _stripe = stripe;
        _paypal = paypal;
        _guard = guard;
        _env = env;
    }

    // ───────────────────────── helpers ─────────────────────────

    private long? CurrentUserId =>
        long.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var id) ? id : null;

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
            new(ClaimTypes.Name, user.FullName),
            new(Passwords.StampClaim, Passwords.Stamp(user.PasswordHash))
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

    [HttpGet("nurseries"),AllowAnonymous]
    public async Task<IActionResult> Nurseries()
    {
        var uid=CurrentUserId;
        var stores=await _context.Stores.Where(s=>!s.IsWarehouse && s.StoreStatus=="ACTIVE" && s.Merchant!.ApprovalStatus=="APPROVED").OrderBy(s=>s.StoreId).Select(s=>new{
            id="store-"+s.StoreId.ToString(),s.StoreId,name=s.StoreName,nameAr=s.StoreNameAr,s.City,s.Address,
            s.Phone,tagline=s.Description,cover=s.CoverImageUrl,owned=uid!=null && s.Merchant!.UserId==uid,
            dispatched=_context.StoreOrders.Count(p=>p.StoreId==s.StoreId && p.FulfillmentStatus=="DELIVERED"),
            rating=_context.Reviews.Where(r=>r.StoreId==s.StoreId && r.HiddenReason==null && r.Kind!="delivery").Average(r=>(double?)r.Rating),
            reviewsCount=_context.Reviews.Count(r=>r.StoreId==s.StoreId && r.HiddenReason==null && r.Kind!="delivery"),
            specialties=_context.Products.Where(p=>p.StoreId==s.StoreId && p.ProductStatus=="ACTIVE" && p.Category!.IsActive)
                .Select(p=>p.Category!.CategoryName).ToList()
        }).ToListAsync();
        return Ok(stores);
    }

    [HttpGet("products")]
    [AllowAnonymous]
    public async Task<IActionResult> GetProducts()
    {
        var products = await _context.Products
            .Where(p => p.ProductStatus == "ACTIVE" && p.Category!.IsActive && p.Store!.StoreStatus=="ACTIVE")
            .Include(p => p.Category)
            .Include(p => p.Inventory)
            .Select(p => new
            {
                id = p.ProductId,p.StoreId,warehouse=p.Store!.IsWarehouse,
                categoryId = p.CategoryId,
                categoryAr = p.Category!.CategoryNameAr,
                traits = p.Traits,
                store = p.Store!.StoreName,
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
                order.UserId == userId);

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
                shipping = order.ShippingAmount, tax=order.TaxAmount, region=order.DeliveryRegion,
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
        public string? Region {get;set;}
        public int? PolicyRevision {get;set;}
        public decimal? ExpectedTotal {get;set;}
        public string? PaymentMethod { get; set; }
        public string? CouponCode { get; set; }
        public List<OrderItemInput>? Items { get; set; }
        // Subtotal / Discount / Shipping / Tax / Total / CustomerEmail sent by older clients are
        // intentionally not bound: the server derives money values and identity itself.
    }

    private sealed record OrderLine(ProductEntity Product, string Name, decimal UnitPrice, int Qty, long StoreId);

    [HttpPost("orders")]
    [Authorize]
    public Task<IActionResult> CreateOrder([FromBody] CreateOrderRequest request) => PriceOrder(request,false);

    [AllowAnonymous,HttpPost("quote"),RequestSizeLimit(120000)]
    public Task<IActionResult> Quote([FromBody] CreateOrderRequest request) => PriceOrder(request,true);

    // The answer for an order reference that is already saved, or null when it is new.
    private async Task<IActionResult?> PriorOrder(string number, long userId)
    {
        var prior = await _context.Orders.AsNoTracking().FirstOrDefaultAsync(o => o.OrderNumber == number);
        if (prior == null) return null;
        if (prior.UserId != userId || prior.OrderStatus is "CANCELLED" or "REFUNDED")
            return Conflict(new { message = "Order reference no longer available. Check your orders." });
        return Ok(new { success = true, orderId = prior.OrderId, orderNumber = prior.OrderNumber,
            status = prior.OrderStatus, subtotal = prior.Subtotal, discount = prior.DiscountAmount,
            shipping=prior.ShippingAmount,tax=prior.TaxAmount,total = prior.TotalAmount, recovered = true });
    }

    private async Task<IActionResult> PriceOrder(CreateOrderRequest request,bool preview)
    {
        if (request?.Items == null || request.Items.Count is 0 or >500)
            return BadRequest(new { success = false, message = "Order must contain at least one item." });

        var userId = preview ? null : CurrentUserId;
        var user = userId == null ? null : await _context.Users.FirstOrDefaultAsync(u => u.UserId == userId && u.AccountStatus == "ACTIVE");
        if (!preview && user == null)
            return Unauthorized(new { success = false, message = "Please sign in again to place an order." });

        var attempt = preview ? null : request.OrderNumber?.Trim();
        if (!string.IsNullOrEmpty(attempt))
        {
            if (!OrderNumberPattern.IsMatch(attempt)) return BadRequest(new { message = "Invalid order reference." });
            if (await PriorOrder(attempt, user!.UserId) is { } saved) return saved;
        }

        // Online card payments: the order waits as PENDING_PAYMENT until Stripe confirms the money.
        var viaStripe = string.Equals(request.PaymentMethod, "Stripe", StringComparison.OrdinalIgnoreCase);
        var viaPayPal = string.Equals(request.PaymentMethod, "PayPalOnline", StringComparison.OrdinalIgnoreCase);
        var payOnline = viaStripe || viaPayPal;
        if (!preview && !payOnline && request.PaymentMethod is not ("Cash on Delivery" or "cod" or "COD"))
            return BadRequest(new {message="Unsupported payment method."});
        if ((viaStripe && !_stripe.IsConfigured) || (viaPayPal && !_paypal.IsConfigured))
            return StatusCode(503, new { success = false, message = "This payment method is not set up yet." });

        // A quote only reads, so it never waits in the order queue.
        using var transaction = preview ? await _context.Database.BeginTransactionAsync() : await _context.BeginExclusiveAsync();
        // The same order may have been saved by a repeated click while this request was waiting its turn.
        if (!string.IsNullOrEmpty(attempt) && await PriorOrder(attempt, user!.UserId) is { } repeated) return repeated;
        var policy=await Operations.Read(_context);
        if (!preview && !(viaStripe?policy.Card:viaPayPal?policy.PayPal:policy.Cod))
            return Conflict(new{message="Payment method disabled. Reload payment."});
        if (!string.IsNullOrEmpty(request.Country) && request.Country is not ("Jordan" or "JO" or "الأردن"))
            return BadRequest(new{message="Delivery is available in Jordan only."});
        var catalog = await _context.Products.Include(p => p.Category).Include(p=>p.Store).AsNoTracking().ToListAsync();
        // Legacy cards carry a name. Never infer their seller from store order or the price sent by a browser.
        var lines = new List<OrderLine>();
        foreach (var item in request.Items)
        {
            if (item == null || item.Qty <= 0) continue;
            if (item.Qty > 1000)
                return BadRequest(new { success = false, message = "Invalid quantity." });

            ProductEntity? prod = null;
            if (item.Id?.StartsWith("db_",StringComparison.Ordinal)==true)
            {
                if (!long.TryParse(item.Id[3..],out var pid) || (prod=catalog.FirstOrDefault(p=>p.ProductId==pid))==null)
                    return BadRequest(new {message="Product unavailable."});
            }
            else if (string.IsNullOrEmpty(item.Id) && item.ProductId>0)
                prod=catalog.SingleOrDefault(p=>p.ProductId==item.ProductId);
            else if (!string.IsNullOrWhiteSpace(item.Name))
            {
                var name=item.Name.Trim();
                // Historical records keep old orders linked but cannot identify a new cart item.
                var candidates=catalog.Where(p=>p.ProductStatus!="DISCONTINUED" &&
                    (p.ProductName.Equals(name,StringComparison.OrdinalIgnoreCase) ||
                     string.Equals(p.ProductNameAr,name,StringComparison.OrdinalIgnoreCase))).Take(2).ToList();
                if(candidates.Count==1) prod=candidates[0];
            }
            if(prod==null || prod.Store?.StoreStatus!="ACTIVE" || prod.ProductStatus!="ACTIVE" || prod.Category?.IsActive!=true)
                return BadRequest(new {message="Product unavailable or ambiguous. Refresh your cart."});
            lines.Add(new OrderLine(prod,prod.ProductName,prod.RetailPrice,item.Qty,prod.StoreId));
        }

        if (lines.Count == 0)
            return BadRequest(new { success = false, message = "Order must contain at least one item." });

        // 2. Stock check for catalog products (quantities of duplicate lines are summed).
        var inventories = await _context.Inventories.AsNoTracking().ToDictionaryAsync(i => i.ProductId);
        var wanted = lines
            .GroupBy(l => l.Product!.ProductId)
            .ToDictionary(g => g.Key, g => g.Sum(l => l.Qty));
        foreach (var (pid, qty) in wanted)
        {
            if (!inventories.TryGetValue(pid, out var inv) || inv.QuantityOnHand < qty)
            {
                var pname = lines.First(l => l.Product!.ProductId == pid).Name;
                return Conflict(new
                {
                    success = false,
                    message = $"Only {inv?.QuantityOnHand ?? 0} unit(s) of \"{pname}\" are in stock."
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
        var net=subtotal-discount;
        var region=request.Region??(policy.Companies.Count==0?"Amman":"");
        var quote=policy.Quote(net,region);
        if(quote==null)return BadRequest(new{message="Delivery is unavailable in this governorate."});
        var total=quote.Total;
        if(preview)return Ok(new {quote,subtotal,discount,policy.ShowJod,policy.JodPerUsd});
        if(user==null)return Unauthorized();
        if(request.PolicyRevision!=policy.Revision || request.ExpectedTotal!=total)
            return Conflict(new{message="Prices or delivery settings changed. Refresh the payment page."});

        try
        {
            var orderNumber = string.IsNullOrEmpty(attempt) ? $"AG-{Guid.NewGuid():N}" : attempt;
            if (await _context.Orders.AnyAsync(o => o.OrderNumber == orderNumber))
                return Conflict(new { message = "Order already submitted. Check your orders before retrying." });
            var order = new OrderEntity
            {
                OrderNumber = orderNumber,
                UserId = user.UserId,
                CheckoutMethod=viaStripe?"CARD":viaPayPal?"PAYPAL":"COD",
                OrderStatus = payOnline ? StripePaymentService.PendingStatus : "PAID",
                Subtotal = subtotal,
                DiscountAmount = discount,
                ShippingAmount = quote.Shipping,
                TaxAmount = quote.Tax,
                DeliveryRegion=region, QuotedCarrier=quote.Carrier,
                CustomerCancellation=policy.AllowCancel,
                PaymentDeadline=payOnline?DateTime.UtcNow.AddMinutes(policy.TimeoutMinutes):null,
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

            decimal before=0;
            foreach(var group in Fulfillment.Split(lines,l=>l.StoreId,l=>l.UnitPrice*l.Qty,discount))
            {
                var storeSubtotal=group.Subtotal;
                var storeDiscount=group.Discount;
                var after=before+storeSubtotal;
                var shipping=Operations.Share(quote.Shipping,before,after,subtotal);
                var tax=Operations.Share(quote.Tax,before,after,subtotal);
                before=after;
                var commission=group.Lines[0].Product.Store!.IsWarehouse?0m:policy.Commission;
                var storeOrder = new StoreOrderEntity
                {
                    OrderId = order.OrderId,
                    StoreId = group.StoreId,
                    FulfillmentStatus = "NEW",
                    StoreSubtotal = storeSubtotal,
                    DiscountAmount = storeDiscount,
                    ShippingAmount = shipping,
                    TaxAmount = tax,
                    CommissionPercent=commission,
                    PlatformCommission=Operations.Round((storeSubtotal-storeDiscount)*commission/100),
                    StoreTotal = storeSubtotal - storeDiscount + shipping + tax,
                    CreatedAt = DateTime.UtcNow
                };
                _context.StoreOrders.Add(storeOrder);
                await _context.SaveChangesAsync();

                foreach (var line in group.Lines)
                {
                    _context.OrderItems.Add(new OrderItemEntity
                    {
                        StoreOrderId = storeOrder.StoreOrderId,
                        StoreId = group.StoreId,
                        ProductId = line.Product.ProductId,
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
                discount = order.DiscountAmount, shipping=order.ShippingAmount, tax=order.TaxAmount,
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

    public record BusinessDetails(string Name, string? Type, string? Phone, string? Country, string? City, string? Address);
    public class RegisterRequest
    {
        public string? Name { get; set; }
        public string Email { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
        public BusinessDetails? Business { get; set; }
        public string? AccountType { get; set; }
        public string? Phone { get; set; }
    }

    private string ClientAddress => HttpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown";

    private IActionResult TooManyAttempts(TimeSpan wait)
    {
        Response.Headers.RetryAfter = ((int)Math.Ceiling(wait.TotalSeconds)).ToString();
        return StatusCode(429, new { success = false, message = "Too many attempts. Try again later." });
    }

    // Demo passwords are public knowledge, so a published site must not accept them.
    private bool PublishedPasswordBlocked(UserEntity user) =>
        !_env.IsDevelopment() && PublishedPasswords.Contains(user.PasswordHash);

    private async Task<(UserEntity? user, List<string> roles)> FindActiveUserAsync(string email, string password)
    {
        var cleanEmail = email.Trim().ToLowerInvariant();

        var user = await _context.Users
            .Include(u => u.UserRoles)
                .ThenInclude(ur => ur.Role)
            .FirstOrDefaultAsync(u => u.Email.ToLower() == cleanEmail && u.AccountStatus == "ACTIVE");

        var (ok, upgrade) = Passwords.Verify(user?.PasswordHash, password);
        if (user == null || !ok) return (null, new List<string>());
        if (upgrade != null)
        {
            // Only replace the hash that was just checked: the password may be changing on another device.
            var old = user.PasswordHash;
            await _context.Users.Where(u => u.UserId == user.UserId && u.PasswordHash == old)
                .ExecuteUpdateAsync(s => s.SetProperty(u => u.PasswordHash, upgrade));
            await _context.Entry(user).ReloadAsync();
            if (!Passwords.Verify(user.PasswordHash, password).Ok) return (null, new List<string>());
        }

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
        if (Passwords.IsPublished(request.Password))
            return BadRequest(new { success = false, message = "This password is publicly known. Choose another one." });

        try
        {
            var email = request.Email.Trim().ToLowerInvariant();
            if (await _context.Users.AnyAsync(u => u.Email.ToLower() == email))
                return Conflict(new { success = false, message = "An account with this email already exists." });

            var roleName = string.Equals(request.AccountType, "business", StringComparison.OrdinalIgnoreCase)
                ? "MERCHANT"
                : "CUSTOMER";
            var role = await _context.Roles.FirstOrDefaultAsync(r => r.RoleName == roleName);

            if (role == null) return StatusCode(503, new { message = "Account role not configured." });
            if (roleName == "MERCHANT" && string.IsNullOrWhiteSpace(request.Business?.Name))
                return BadRequest(new { message = "Nursery name is required." });
            await using var registration = await _context.Database.BeginTransactionAsync();
            if(roleName=="MERCHANT" && !(await Operations.Read(_context)).AcceptApplications)
                return Conflict(new{message="Nursery applications are currently closed."});
            var user = new UserEntity
            {
                Email = email,
                FullName = !string.IsNullOrWhiteSpace(request.Name) ? request.Name.Trim() : email,
                Phone = request.Phone,
                PasswordHash = Passwords.Hash(request.Password),
                AccountStatus = "ACTIVE",
                CreatedAt = DateTime.UtcNow
            };
            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            _context.UserRoles.Add(new UserRoleEntity { UserId = user.UserId, RoleId = role.RoleId });
            if (roleName == "MERCHANT" && request.Business is { } business)
            {
                var merchant = new MerchantEntity { UserId = user.UserId, BusinessName = business.Name.Trim(),
                    Phone = business.Phone, BusinessType = business.Type, ContactEmail = user.Email, ApprovalStatus = "PENDING" };
                _context.Stores.Add(new StoreEntity { Merchant = merchant, StoreName = merchant.BusinessName,
                    Phone = business.Phone, City = business.City ?? "", Address = business.Address ?? "",
                    Country = business.Country ?? "Jordan", StoreStatus = "INACTIVE" });
            }
            await _context.SaveChangesAsync();
            await registration.CommitAsync();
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

    public record PasswordChange(string? CurrentPassword, string? NewPassword);

    [HttpPost("change-password")]
    [Authorize]
    public async Task<IActionResult> ChangePassword([FromBody] PasswordChange request)
    {
        if (string.IsNullOrEmpty(request.CurrentPassword) || string.IsNullOrWhiteSpace(request.NewPassword) || request.NewPassword.Length < 8)
            return BadRequest(new { success = false, code = "short", message = "Password must be at least 8 characters." });
        var userId = CurrentUserId;
        var user = await _context.Users.FirstOrDefaultAsync(u => u.UserId == userId && u.AccountStatus == "ACTIVE");
        if (user == null) return Unauthorized(new { success = false, message = "Please sign in again." });

        if (_guard.Enter(ClientAddress, user.Email) is { } wait) return TooManyAttempts(wait);
        if (!Passwords.Verify(user.PasswordHash, request.CurrentPassword).Ok)
            return BadRequest(new { success = false, code = "current", message = "The current password is incorrect." });
        _guard.Succeeded(ClientAddress, user.Email);

        if (request.NewPassword == request.CurrentPassword || Passwords.IsPublished(request.NewPassword))
            return BadRequest(new { success = false, code = "reused", message = "Choose a new password that is not the old or demo one." });
        user.PasswordHash = Passwords.Hash(request.NewPassword);
        await _context.SaveChangesAsync();
        // Every session opened with the old password ends now. Keep this one.
        await SignInAsync(user, User.FindAll(ClaimTypes.Role).Select(c => c.Value).ToList());
        return Ok(new { success = true });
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
            if (_guard.Enter(ClientAddress, request.Email) is { } wait) return TooManyAttempts(wait);
            var (user, roles) = await FindActiveUserAsync(request.Email, request.Password);
            if (user == null)
                return Unauthorized(new { success = false, message = "Invalid email or password." });
            _guard.Succeeded(ClientAddress, request.Email);
            if (PublishedPasswordBlocked(user))
                return StatusCode(403, new { success = false, message = "This account still uses the public demo password. Change it before signing in here." });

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
            if (_guard.Enter(ClientAddress, request.Email) is { } wait) return TooManyAttempts(wait);
            var (user, roles) = await FindActiveUserAsync(request.Email, request.Password);
            if (user == null)
                return Unauthorized(new { success = false, message = "Invalid email or password." });
            _guard.Succeeded(ClientAddress, request.Email);
            if (PublishedPasswordBlocked(user))
                return StatusCode(403, new { success = false, message = "This account still uses the public demo password. Change it before signing in here." });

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
                var allProducts = await _context.Products.AsNoTracking()
                    .Where(p => p.ProductStatus == "ACTIVE" && p.Store!.StoreStatus == "ACTIVE" && p.Category!.IsActive)
                    .Select(p => new { p.ProductId, p.ProductName, p.ProductNameAr })
                    .ToListAsync();
                var quantities = new Dictionary<long, int>();
                foreach (var entry in request.Items.Values)
                {
                    if (entry == null || entry.Qty <= 0) continue;
                    var id = entry.ProductId;
                    if (entry.Id?.StartsWith("db_", StringComparison.OrdinalIgnoreCase) == true)
                    {
                        if (!long.TryParse(entry.Id[3..], out id) || id <= 0) continue;
                    }
                    else if (!string.IsNullOrWhiteSpace(entry.Name))
                    {
                        var name = entry.Name.Trim();
                        var matches = allProducts.Where(p =>
                            p.ProductName.Equals(name, StringComparison.OrdinalIgnoreCase) ||
                            string.Equals(p.ProductNameAr, name, StringComparison.OrdinalIgnoreCase))
                            .Take(2).ToList();
                        if (matches.Count != 1) continue;
                        id = matches[0].ProductId;
                    }
                    if (!allProducts.Any(p => p.ProductId == id)) continue;
                    quantities[id] = quantities.GetValueOrDefault(id) + entry.Qty;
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
