namespace AgrismartMVC.Models;

/// <summary>
/// Client-facing ViewModels / DTOs for frontend contracts and JSON payloads.
/// Note: For Entity Framework Core database entities mapped to SQL Server tables,
/// see <see cref="AgrismartMVC.Models.ProductEntity"/>, <see cref="AgrismartMVC.Models.OrderEntity"/>, etc. in DatabaseEntities.cs.
/// </summary>
public class Product
{
    public string Id { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string NameAr { get; set; } = string.Empty;
    public string BotanicalName { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public decimal? OriginalPrice { get; set; }
    public decimal WholesalePrice { get; set; }
    public int Stock { get; set; }
    public string ImageUrl { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string CareLevel { get; set; } = string.Empty;
    public string LightRequirement { get; set; } = string.Empty;
    public string WaterRequirement { get; set; } = string.Empty;
    public int SoldCount { get; set; }
    public bool IsActive { get; set; } = true;
    public bool IsBestseller { get; set; }
}

public class Order
{
    public string Id { get; set; } = string.Empty;
    public string CustomerName { get; set; } = string.Empty;
    public string CustomerEmail { get; set; } = string.Empty;
    public string CustomerPhone { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;
    public string Address { get; set; } = string.Empty;
    public decimal TotalAmount { get; set; }
    public string Status { get; set; } = "new"; // new, packing, transit, delivered, cancelled
    public string PaymentMethod { get; set; } = "Card";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public List<OrderItem> Items { get; set; } = new();
    public string? CouponCode { get; set; }
    public decimal CouponDiscount { get; set; }
}

public class OrderItem
{
    public string ProductId { get; set; } = string.Empty;
    public string ProductName { get; set; } = string.Empty;
    public int Quantity { get; set; }
    public decimal UnitPrice { get; set; }
    public decimal Subtotal => Quantity * UnitPrice;
}

public class User
{
    public string Id { get; set; } = Guid.NewGuid().ToString();
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string Role { get; set; } = "customer"; // customer, merchant, admin
    public string? BusinessName { get; set; }
    public string? City { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public class Coupon
{
    public string Code { get; set; } = string.Empty;
    public int DiscountPercentage { get; set; }
    public decimal MinimumOrderAmount { get; set; }
    public DateTime ExpiryDate { get; set; }
    public bool IsActive { get; set; } = true;
    public int UsageCount { get; set; }
}

public class ContactInquiry
{
    public string TicketId { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string Department { get; set; } = string.Empty;
    public string Subject { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public string Status { get; set; } = "Open";
}
