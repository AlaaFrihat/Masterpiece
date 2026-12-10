using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using AgrismartMVC.Data;
using AgrismartMVC.Models;

namespace AgrismartMVC.Controllers.Api;

[ApiController]
[Route("api/[controller]")]
public class DatabaseController : ControllerBase
{
    private readonly AgrismartDbContext _context;

    public DatabaseController(AgrismartDbContext context)
    {
        _context = context;
    }

    [HttpGet("status")]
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
                status = "Connected",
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
            return StatusCode(500, new
            {
                status = "Error",
                message = ex.Message
            });
        }
    }

    [HttpGet("products")]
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

    [HttpGet("orders")]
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
    public async Task<IActionResult> UpdateOrderStatus([FromBody] OrderStatusUpdateRequest request)
    {
        if (string.IsNullOrWhiteSpace(request?.OrderId))
            return BadRequest(new { message = "OrderId is required." });

        try
        {
            var cleanId = request.OrderId.TrimStart('#').Trim();
            var order = await _context.Orders
                .Include(o => o.StoreOrders)
                .FirstOrDefaultAsync(o => o.OrderNumber == cleanId || o.OrderNumber == request.OrderId);

            if (order != null)
            {
                var reqStatus = (request.Status ?? "DELIVERED").Trim().ToUpperInvariant();

                // Map to allowed constraint in Orders: PENDING_PAYMENT, PAID, PARTIALLY_FULFILLED, COMPLETED, CANCELLED, REFUNDED
                string orderDbStatus = reqStatus switch
                {
                    "DELIVERED" or "COMPLETED" => "COMPLETED",
                    "CANCELLED" or "CANCELED" => "CANCELLED",
                    "REFUNDED" => "REFUNDED",
                    "PENDING_PAYMENT" => "PENDING_PAYMENT",
                    _ => "PAID"
                };

                // Map to allowed constraint in StoreOrders: NEW, ACCEPTED, PACKING, IN_TRANSIT, DELIVERED, CANCELLED
                string fulfillmentStatus = reqStatus switch
                {
                    "DELIVERED" or "COMPLETED" => "DELIVERED",
                    "TRANSIT" or "IN_TRANSIT" or "IN-TRANSIT" or "SHIPPED" => "IN_TRANSIT",
                    "PACKING" or "PROCESSING" => "PACKING",
                    "CANCELLED" or "CANCELED" => "CANCELLED",
                    "ACCEPTED" => "ACCEPTED",
                    _ => "NEW"
                };

                order.OrderStatus = orderDbStatus;

                foreach (var storeOrder in order.StoreOrders)
                {
                    storeOrder.FulfillmentStatus = fulfillmentStatus;
                }

                await _context.SaveChangesAsync();
                return Ok(new { success = true, orderId = order.OrderNumber, status = reqStatus, dbStatus = order.OrderStatus, inDatabase = true });
            }

            return Ok(new { success = true, inDatabase = false, note = "Order status recorded for client session", orderId = request.OrderId, status = request.Status });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { success = false, message = ex.Message });
        }
    }

    [HttpGet("orders/{orderNumber}")]
    public async Task<IActionResult> GetOrderByNumber(string orderNumber)
    {
        if (string.IsNullOrWhiteSpace(orderNumber))
            return BadRequest(new { success = false, message = "Order number is required." });

        try
        {
            var cleanId = orderNumber.TrimStart('#').Trim();
            var order = await _context.Orders
                .Include(o => o.StoreOrders)
                    .ThenInclude(so => so.Items)
                        .ThenInclude(i => i.Product)
                .FirstOrDefaultAsync(o => o.OrderNumber == cleanId || o.OrderNumber == orderNumber);

            if (order == null)
                return NotFound(new { success = false, message = $"Order '{orderNumber}' not found." });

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
        public string? CustomerEmail { get; set; }
        public string? CustomerName { get; set; }
        public string? CustomerPhone { get; set; }
        public string? ShippingAddress { get; set; }
        public string? City { get; set; }
        public string? Country { get; set; }
        public string? PaymentMethod { get; set; }
        public decimal Subtotal { get; set; }
        public decimal Discount { get; set; }
        public decimal Shipping { get; set; }
        public decimal Tax { get; set; }
        public decimal Total { get; set; }
        public string? CouponCode { get; set; }
        public List<OrderItemInput>? Items { get; set; }
    }

    [HttpPost("orders")]
    public async Task<IActionResult> CreateOrder([FromBody] CreateOrderRequest request)
    {
        if (request == null || request.Items == null || !request.Items.Any())
            return BadRequest(new { success = false, message = "Order must contain at least one item." });

        using var transaction = await _context.Database.BeginTransactionAsync();
        try
        {
            var email = !string.IsNullOrWhiteSpace(request.CustomerEmail)
                ? request.CustomerEmail.Trim().ToLowerInvariant()
                : "demo@agrismart.com";

            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email.ToLower() == email);
            if (user == null)
            {
                user = new UserEntity
                {
                    Email = email,
                    FullName = !string.IsNullOrWhiteSpace(request.CustomerName) ? request.CustomerName.Trim() : "Valued Customer",
                    Phone = request.CustomerPhone,
                    PasswordHash = ComputeSha256("Customer123!"),
                    AccountStatus = "ACTIVE",
                    CreatedAt = DateTime.UtcNow
                };
                _context.Users.Add(user);
                await _context.SaveChangesAsync();

                var customerRole = await _context.Roles.FirstOrDefaultAsync(r => r.RoleName == "CUSTOMER");
                if (customerRole != null)
                {
                    _context.UserRoles.Add(new UserRoleEntity { UserId = user.UserId, RoleId = customerRole.RoleId });
                    await _context.SaveChangesAsync();
                }
            }

            var orderNumber = !string.IsNullOrWhiteSpace(request.OrderNumber)
                ? request.OrderNumber.Trim()
                : $"AG-{DateTime.UtcNow:yyyyMMdd}-{Guid.NewGuid().ToString("N")[..6].ToUpperInvariant()}";

            var order = new OrderEntity
            {
                OrderNumber = orderNumber,
                UserId = user.UserId,
                OrderStatus = "PAID",
                Subtotal = request.Subtotal,
                DiscountAmount = request.Discount,
                ShippingAmount = request.Shipping,
                TaxAmount = request.Tax,
                TotalAmount = request.Total,
                ShipToNameSnapshot = !string.IsNullOrWhiteSpace(request.CustomerName) ? request.CustomerName.Trim() : user.FullName,
                ShipToPhoneSnapshot = !string.IsNullOrWhiteSpace(request.CustomerPhone) ? request.CustomerPhone.Trim() : (user.Phone ?? "+962 7 9000 0000"),
                ShipToAddressSnapshot = !string.IsNullOrWhiteSpace(request.ShippingAddress) ? request.ShippingAddress.Trim() : "Amman Store Delivery",
                ShipToCitySnapshot = !string.IsNullOrWhiteSpace(request.City) ? request.City.Trim() : "Amman",
                ShipToCountrySnapshot = !string.IsNullOrWhiteSpace(request.Country) ? request.Country.Trim() : "Jordan",
                CreatedAt = DateTime.UtcNow
            };
            _context.Orders.Add(order);
            await _context.SaveChangesAsync();

            var store = await _context.Stores.FirstOrDefaultAsync();
            long storeId = store?.StoreId ?? 1;

            var storeOrder = new StoreOrderEntity
            {
                OrderId = order.OrderId,
                StoreId = storeId,
                FulfillmentStatus = "NEW",
                StoreSubtotal = request.Subtotal,
                DiscountAmount = request.Discount,
                ShippingAmount = request.Shipping,
                TaxAmount = request.Tax,
                StoreTotal = request.Total,
                CreatedAt = DateTime.UtcNow
            };
            _context.StoreOrders.Add(storeOrder);
            await _context.SaveChangesAsync();

            var allProducts = await _context.Products
                .Include(p => p.Inventory)
                .ToListAsync();

            foreach (var item in request.Items)
            {
                if (item.Qty <= 0) continue;

                var prod = allProducts.FirstOrDefault(p =>
                    p.ProductId == item.ProductId ||
                    (!string.IsNullOrEmpty(item.Id) && $"shop_{p.ProductId}".Equals(item.Id, StringComparison.OrdinalIgnoreCase)) ||
                    (!string.IsNullOrEmpty(item.Name) && (
                        p.ProductName.Equals(item.Name, StringComparison.OrdinalIgnoreCase) ||
                        (!string.IsNullOrEmpty(p.ProductNameAr) && p.ProductNameAr.Equals(item.Name, StringComparison.OrdinalIgnoreCase))
                    )));

                long prodId = prod?.ProductId ?? (item.ProductId > 0 ? item.ProductId : 1);
                string prodName = prod?.ProductName ?? (item.Name ?? "Botanical Product");
                decimal unitPrice = item.Price > 0 ? item.Price : (prod?.RetailPrice ?? 15.00m);

                var orderItem = new OrderItemEntity
                {
                    StoreOrderId = storeOrder.StoreOrderId,
                    StoreId = storeId,
                    ProductId = prodId,
                    ProductNameSnapshot = prodName,
                    Quantity = item.Qty,
                    UnitPriceSnapshot = unitPrice
                };
                _context.OrderItems.Add(orderItem);

                // Deduct Inventory in Database
                if (prod != null)
                {
                    var inv = prod.Inventory ?? await _context.Inventories.FirstOrDefaultAsync(i => i.ProductId == prod.ProductId);
                    if (inv != null)
                    {
                        inv.QuantityOnHand = Math.Max(0, inv.QuantityOnHand - item.Qty);
                        inv.UpdatedAt = DateTime.UtcNow;
                    }
                }
            }

            await _context.SaveChangesAsync();
            await transaction.CommitAsync();

            return Ok(new
            {
                success = true,
                orderId = order.OrderId,
                orderNumber = order.OrderNumber,
                status = order.OrderStatus,
                total = order.TotalAmount
            });
        }
        catch (Exception ex)
        {
            await transaction.RollbackAsync();
            return StatusCode(500, new { success = false, message = ex.Message });
        }
    }

    [HttpGet("coupons/validate")]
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
            {
                return Ok(new { valid = false, message = "Coupon not found or has expired." });
            }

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

    public class LoginRequest
    {
        public string Email { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
    }

    private static string ComputeSha256(string input)
    {
        using var sha256 = System.Security.Cryptography.SHA256.Create();
        var bytes = sha256.ComputeHash(System.Text.Encoding.UTF8.GetBytes(input));
        return Convert.ToHexString(bytes).ToLowerInvariant();
    }

    [HttpPost("admin-login")]
    public async Task<IActionResult> AdminLogin([FromBody] LoginRequest request)
    {
        if (request == null || string.IsNullOrWhiteSpace(request.Email) || string.IsNullOrWhiteSpace(request.Password))
            return BadRequest(new { success = false, message = "Email and password are required." });

        try
        {
            var cleanEmail = request.Email.Trim().ToLowerInvariant();
            var passwordHash = ComputeSha256(request.Password);

            var user = await _context.Users
                .Include(u => u.UserRoles)
                    .ThenInclude(ur => ur.Role)
                .FirstOrDefaultAsync(u => u.Email.ToLower() == cleanEmail && u.AccountStatus == "ACTIVE");

            if (user == null || !string.Equals(user.PasswordHash, passwordHash, StringComparison.OrdinalIgnoreCase))
            {
                return Unauthorized(new { success = false, message = "Invalid email or password." });
            }

            var isAdmin = user.UserRoles.Any(ur => ur.Role != null && ur.Role.RoleName.Equals("ADMIN", StringComparison.OrdinalIgnoreCase));
            if (!isAdmin)
            {
                return StatusCode(403, new { success = false, message = "User does not have Administrator privileges." });
            }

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
    public async Task<IActionResult> Login([FromBody] LoginRequest request)
    {
        if (request == null || string.IsNullOrWhiteSpace(request.Email) || string.IsNullOrWhiteSpace(request.Password))
            return BadRequest(new { success = false, message = "Email and password are required." });

        try
        {
            var cleanEmail = request.Email.Trim().ToLowerInvariant();
            var passwordHash = ComputeSha256(request.Password);

            var user = await _context.Users
                .Include(u => u.UserRoles)
                    .ThenInclude(ur => ur.Role)
                .FirstOrDefaultAsync(u => u.Email.ToLower() == cleanEmail && u.AccountStatus == "ACTIVE");

            if (user == null || !string.Equals(user.PasswordHash, passwordHash, StringComparison.OrdinalIgnoreCase))
            {
                return Unauthorized(new { success = false, message = "Invalid email or password." });
            }

            var role = user.UserRoles.FirstOrDefault()?.Role?.RoleName?.ToLowerInvariant() ?? "customer";

            return Ok(new
            {
                success = true,
                user = new
                {
                    id = user.UserId,
                    name = user.FullName,
                    email = user.Email,
                    role = role,
                    phone = user.Phone
                }
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { success = false, message = ex.Message });
        }
    }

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
        public string? Email { get; set; }
        public Dictionary<string, CartSyncItemRequest>? Items { get; set; }
    }

    [HttpGet("cart")]
    public async Task<IActionResult> GetCart([FromQuery] string? email)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(email))
            {
                email = "demo@agrismart.com";
            }

            var cleanEmail = email.Trim().ToLowerInvariant();
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email.ToLower() == cleanEmail);
            if (user == null)
            {
                return Ok(new { success = true, items = new Dictionary<string, object>() });
            }

            var cart = await _context.Carts
                .Include(c => c.Items)
                    .ThenInclude(ci => ci.Product)
                        .ThenInclude(p => p!.Category)
                .FirstOrDefaultAsync(c => c.UserId == user.UserId && c.CartStatus == "ACTIVE");

            if (cart == null || cart.Items == null || !cart.Items.Any())
            {
                return Ok(new { success = true, items = new Dictionary<string, object>() });
            }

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
    public async Task<IActionResult> SyncCart([FromBody] CartSyncRequest request)
    {
        try
        {
            var email = request?.Email?.Trim().ToLowerInvariant();
            if (string.IsNullOrWhiteSpace(email))
            {
                email = "demo@agrismart.com";
            }

            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email.ToLower() == email);
            if (user == null)
            {
                return Ok(new { success = true, note = "Guest cart kept in client session" });
            }

            var cart = await _context.Carts
                .Include(c => c.Items)
                .FirstOrDefaultAsync(c => c.UserId == user.UserId && c.CartStatus == "ACTIVE");

            if (cart == null)
            {
                cart = new CartEntity
                {
                    UserId = user.UserId,
                    CartStatus = "ACTIVE",
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
                };
                _context.Carts.Add(cart);
                await _context.SaveChangesAsync();
            }

            if (cart.Items.Any())
            {
                _context.CartItems.RemoveRange(cart.Items);
            }

            if (request?.Items != null)
            {
                var allProducts = await _context.Products.ToListAsync();
                foreach (var entry in request.Items.Values)
                {
                    if (entry == null || entry.Qty <= 0) continue;
                    var prod = allProducts.FirstOrDefault(p =>
                        p.ProductId == entry.ProductId ||
                        $"shop_{p.ProductId}" == entry.Id ||
                        p.ProductName.Equals(entry.Name, StringComparison.OrdinalIgnoreCase));

                    if (prod != null)
                    {
                        cart.Items.Add(new CartItemEntity
                        {
                            CartId = cart.CartId,
                            ProductId = prod.ProductId,
                            Quantity = entry.Qty
                        });
                    }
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
