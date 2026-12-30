using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace AgrismartMVC.Models;

[Table("Users")]
public class UserEntity
{
    [Key]
    [Column("user_id")]
    public long UserId { get; set; }

    [Required]
    [MaxLength(320)]
    [Column("email")]
    public string Email { get; set; } = string.Empty;

    [Required]
    [MaxLength(255)]
    [Column("password_hash")]
    public string PasswordHash { get; set; } = string.Empty;

    [Required]
    [MaxLength(200)]
    [Column("full_name")]
    public string FullName { get; set; } = string.Empty;

    [MaxLength(40)]
    [Column("phone")]
    public string? Phone { get; set; }

    [Required]
    [MaxLength(20)]
    [Column("account_status")]
    public string AccountStatus { get; set; } = "ACTIVE";

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public List<UserRoleEntity> UserRoles { get; set; } = new();
}

[Table("Roles")]
public class RoleEntity
{
    [Key]
    [Column("role_id")]
    public int RoleId { get; set; }

    [Required]
    [MaxLength(40)]
    [Column("role_name")]
    public string RoleName { get; set; } = string.Empty;
}

[Table("UserRoles")]
public class UserRoleEntity
{
    [Column("user_id")]
    public long UserId { get; set; }
    public UserEntity? User { get; set; }

    [Column("role_id")]
    public int RoleId { get; set; }
    public RoleEntity? Role { get; set; }

    [Column("assigned_at")]
    public DateTime AssignedAt { get; set; } = DateTime.UtcNow;
}

[Table("Merchants")]
public class MerchantEntity
{
    [Key]
    [Column("merchant_id")]
    public long MerchantId { get; set; }

    [Column("user_id")]
    public long UserId { get; set; }
    public UserEntity? User { get; set; }

    [Required]
    [MaxLength(200)]
    [Column("business_name")]
    public string BusinessName { get; set; } = string.Empty;

    [MaxLength(100)]
    [Column("business_type")]
    public string? BusinessType { get; set; }

    [MaxLength(40)]
    [Column("phone")]
    public string? Phone { get; set; }

    [MaxLength(320)]
    [Column("contact_email")]
    public string? ContactEmail { get; set; }

    [Required]
    [MaxLength(20)]
    [Column("approval_status")]
    public string ApprovalStatus { get; set; } = "APPROVED";
    [MaxLength(500)] public string? DecisionReason {get;set;}

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

[Table("Stores")]
public class StoreEntity
{
    public bool IsWarehouse {get;set;}
    [Key]
    [Column("store_id")]
    public long StoreId { get; set; }

    [Column("merchant_id")]
    public long MerchantId { get; set; }
    public MerchantEntity? Merchant { get; set; }

    [Required]
    [MaxLength(200)]
    [Column("store_name")]
    public string StoreName { get; set; } = string.Empty;

    [MaxLength(200)]
    [Column("store_name_ar")]
    public string? StoreNameAr { get; set; }

    [Column("description")]
    public string? Description { get; set; }

    [MaxLength(40)]
    [Column("phone")]
    public string? Phone { get; set; }

    [Required]
    [MaxLength(500)]
    [Column("address")]
    public string Address { get; set; } = string.Empty;

    [Required]
    [MaxLength(120)]
    [Column("city")]
    public string City { get; set; } = "Amman";

    [Required]
    [MaxLength(120)]
    [Column("country")]
    public string Country { get; set; } = "Jordan";

    [Column("cover_image_url")]
    public string? CoverImageUrl { get; set; }

    [Required]
    [MaxLength(20)]
    [Column("store_status")]
    public string StoreStatus { get; set; } = "ACTIVE";

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

[Table("Categories")]
public class CategoryEntity
{
    [Column("slug"), MaxLength(120)]
    public string? Slug { get; set; }

    [Column("division"), MaxLength(160)]
    public string? Division { get; set; }

    [Column("in_top_nav")]
    public bool InTopNav { get; set; }

    [Key]
    [Column("category_id")]
    public int CategoryId { get; set; }

    [Column("parent_category_id")]
    public int? ParentCategoryId { get; set; }

    [Required]
    [MaxLength(120)]
    [Column("category_name")]
    public string CategoryName { get; set; } = string.Empty;

    [MaxLength(120)]
    [Column("category_name_ar")]
    public string? CategoryNameAr { get; set; }

    [Column("is_active")]
    public bool IsActive { get; set; } = true;
}

[Table("Products")]
public class ProductEntity
{
    [Column("list_price", TypeName = "decimal(12,2)")]
    public decimal? ListPrice { get; set; }

    [Key]
    [Column("product_id")]
    public long ProductId { get; set; }

    [Column("store_id")]
    public long StoreId { get; set; }
    public StoreEntity? Store { get; set; }

    [Column("category_id")]
    public int CategoryId { get; set; }
    public CategoryEntity? Category { get; set; }

    [Required]
    [MaxLength(200)]
    [Column("product_name")]
    public string ProductName { get; set; } = string.Empty;

    [MaxLength(200)]
    [Column("product_name_ar")]
    public string? ProductNameAr { get; set; }

    [MaxLength(200)]
    [Column("botanical_name")]
    public string? BotanicalName { get; set; }

    [Column("description")]
    public string? Description { get; set; }

    [Column("description_ar")]
    public string? DescriptionAr { get; set; }

    [Column("traits")]
    public string? Traits { get; set; }

    [Column("retail_price", TypeName = "decimal(12,2)")]
    public decimal RetailPrice { get; set; }

    [Column("wholesale_price", TypeName = "decimal(12,2)")]
    public decimal? WholesalePrice { get; set; }

    [MaxLength(1000)]
    [Column("image_url")]
    public string? ImageUrl { get; set; }

    [Required]
    [MaxLength(20)]
    [Column("product_status")]
    public string ProductStatus { get; set; } = "ACTIVE";

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [Column("updated_at")]
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public InventoryEntity? Inventory { get; set; }
}

[Table("Inventory")]
public class InventoryEntity
{
    [Key]
    [Column("product_id")]
    public long ProductId { get; set; }
    public ProductEntity? Product { get; set; }

    [Column("quantity_on_hand")]
    public int QuantityOnHand { get; set; } = 10;

    [Column("low_stock_threshold")]
    public int LowStockThreshold { get; set; } = 5;

    [Column("updated_at")]
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

[Table("Orders")]
public class OrderEntity
{
    [MaxLength(40)] public string? DeliveryRegion {get;set;}
    [MaxLength(120)] public string? QuotedCarrier {get;set;}
    public DateTime? PaymentDeadline {get;set;}
    public bool? CustomerCancellation {get;set;}
    [MaxLength(20)] public string? CheckoutMethod {get;set;}
    [Key]
    [Column("order_id")]
    public long OrderId { get; set; }

    [Required]
    [MaxLength(40)]
    [Column("order_number")]
    public string OrderNumber { get; set; } = string.Empty;

    [Column("user_id")]
    public long UserId { get; set; }
    public UserEntity? User { get; set; }

    [Column("shipping_address_id")]
    public long? ShippingAddressId { get; set; }

    [Required]
    [MaxLength(24)]
    [Column("order_status")]
    public string OrderStatus { get; set; } = "PAID";

    [Column("subtotal", TypeName = "decimal(12,2)")]
    public decimal Subtotal { get; set; }

    [Column("discount_amount", TypeName = "decimal(12,2)")]
    public decimal DiscountAmount { get; set; }

    [Column("shipping_amount", TypeName = "decimal(12,2)")]
    public decimal ShippingAmount { get; set; }

    [Column("tax_amount", TypeName = "decimal(12,2)")]
    public decimal TaxAmount { get; set; }

    [Column("total_amount", TypeName = "decimal(12,2)")]
    public decimal TotalAmount { get; set; }

    [Required]
    [MaxLength(200)]
    [Column("ship_to_name_snapshot")]
    public string ShipToNameSnapshot { get; set; } = string.Empty;

    [Required]
    [MaxLength(40)]
    [Column("ship_to_phone_snapshot")]
    public string ShipToPhoneSnapshot { get; set; } = string.Empty;

    [Required]
    [MaxLength(500)]
    [Column("ship_to_address_snapshot")]
    public string ShipToAddressSnapshot { get; set; } = string.Empty;

    [Required]
    [MaxLength(120)]
    [Column("ship_to_city_snapshot")]
    public string ShipToCitySnapshot { get; set; } = "Amman";

    [Required]
    [MaxLength(120)]
    [Column("ship_to_country_snapshot")]
    public string ShipToCountrySnapshot { get; set; } = "Jordan";

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public List<StoreOrderEntity> StoreOrders { get; set; } = new();
}

[Table("StoreOrders")]
public class StoreOrderEntity
{
    [Column(TypeName="decimal(12,2)")] public decimal? PlatformCommission {get;set;}
    [Column(TypeName="decimal(5,2)")] public decimal? CommissionPercent {get;set;}
    public List<Shipment> Shipments {get;set;} = new();
    [Key]
    [Column("store_order_id")]
    public long StoreOrderId { get; set; }

    [Column("order_id")]
    public long OrderId { get; set; }
    public OrderEntity? Order { get; set; }

    [Column("store_id")]
    public long StoreId { get; set; }
    public StoreEntity? Store { get; set; }

    [Required]
    [MaxLength(20)]
    [Column("fulfillment_status")]
    public string FulfillmentStatus { get; set; } = "NEW";

    [Column("store_subtotal", TypeName = "decimal(12,2)")]
    public decimal StoreSubtotal { get; set; }

    [Column("discount_amount", TypeName = "decimal(12,2)")]
    public decimal DiscountAmount { get; set; }

    [Column("shipping_amount", TypeName = "decimal(12,2)")]
    public decimal ShippingAmount { get; set; }

    [Column("tax_amount", TypeName = "decimal(12,2)")]
    public decimal TaxAmount { get; set; }

    [Column("store_total", TypeName = "decimal(12,2)")]
    public decimal StoreTotal { get; set; }

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public List<OrderItemEntity> Items { get; set; } = new();
}

[Table("OrderItems")]
public class OrderItemEntity
{
    [Key]
    [Column("order_item_id")]
    public long OrderItemId { get; set; }

    [Column("store_order_id")]
    public long StoreOrderId { get; set; }
    public StoreOrderEntity? StoreOrder { get; set; }

    [Column("store_id")]
    public long StoreId { get; set; }

    // Nullable: items sold from the storefront catalog that has no matching DB product.
    [Column("product_id")]
    public long? ProductId { get; set; }
    public ProductEntity? Product { get; set; }

    [Required]
    [MaxLength(200)]
    [Column("product_name_snapshot")]
    public string ProductNameSnapshot { get; set; } = string.Empty;

    [Column("quantity")]
    public int Quantity { get; set; }

    [Column("unit_price_snapshot", TypeName = "decimal(12,2)")]
    public decimal UnitPriceSnapshot { get; set; }
}

[Table("Coupons")]
public class CouponEntity
{
    [Key]
    [Column("coupon_id")]
    public long CouponId { get; set; }

    [Required]
    [MaxLength(60)]
    [Column("coupon_code")]
    public string CouponCode { get; set; } = string.Empty;

    [Required]
    [MaxLength(12)]
    [Column("discount_type")]
    public string DiscountType { get; set; } = "PERCENT"; // PERCENT or FIXED

    [Column("discount_value", TypeName = "decimal(12,2)")]
    public decimal DiscountValue { get; set; }

    [Column("minimum_order_amount", TypeName = "decimal(12,2)")]
    public decimal MinimumOrderAmount { get; set; }

    [Column("starts_at")]
    public DateTime? StartsAt { get; set; }

    [Column("expires_at")]
    public DateTime? ExpiresAt { get; set; }

    [Column("is_active")]
    public bool IsActive { get; set; } = true;
}

[Table("Carts")]
public class CartEntity
{
    [Key]
    [Column("cart_id")]
    public long CartId { get; set; }

    [Column("user_id")]
    public long UserId { get; set; }
    public UserEntity? User { get; set; }

    [Required]
    [MaxLength(20)]
    [Column("cart_status")]
    public string CartStatus { get; set; } = "ACTIVE";

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [Column("updated_at")]
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public List<CartItemEntity> Items { get; set; } = new();
}

[Table("CartItems")]
public class CartItemEntity
{
    [Key]
    [Column("cart_item_id")]
    public long CartItemId { get; set; }

    [Column("cart_id")]
    public long CartId { get; set; }
    public CartEntity? Cart { get; set; }

    [Column("product_id")]
    public long ProductId { get; set; }
    public ProductEntity? Product { get; set; }

    [Column("quantity")]
    public int Quantity { get; set; } = 1;
}


[Table("Payments")]
public class PaymentEntity
{
    [Key]
    [Column("payment_id")]
    public long PaymentId { get; set; }

    [Column("order_id")]
    public long OrderId { get; set; }

    // CARD, PAYPAL or GOOGLEPAY (check constraint ck_payments_method)
    [Required]
    [MaxLength(40)]
    [Column("payment_method")]
    public string PaymentMethod { get; set; } = "CARD";

    // PENDING, AUTHORIZED, PAID, FAILED or REFUNDED (check constraint ck_payments_status)
    [Required]
    [MaxLength(40)]
    [Column("payment_status")]
    public string PaymentStatus { get; set; } = "PENDING";

    [MaxLength(400)]
    [Column("provider_reference")]
    public string? ProviderReference { get; set; }

    [MaxLength(4)]
    [Column("card_last_four")]
    public string? CardLastFour { get; set; }

    [Column("amount", TypeName = "decimal(12,2)")]
    public decimal Amount { get; set; }

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

[Table("UserPlants")]
public class UserPlantEntity
{
    [Key]
    [Column("user_plant_id")]
    public long UserPlantId { get; set; }

    [Column("user_id")]
    public long UserId { get; set; }

    [Column("product_id")]
    public long? ProductId { get; set; }

    [Required]
    [MaxLength(80)]
    [Column("nickname")]
    public string Nickname { get; set; } = string.Empty;

    [Required]
    [MaxLength(120)]
    [Column("species")]
    public string Species { get; set; } = string.Empty;

    [MaxLength(1000)]
    [Column("image_url")]
    public string? ImageUrl { get; set; }

    [Column("water_every_days")]
    public int WaterEveryDays { get; set; } = 7;

    [Column("last_watered_at")]
    public DateTime? LastWateredAt { get; set; }

    [Column("previous_watered_at")]
    public DateTime? PreviousWateredAt { get; set; }

    /// <summary>Where the plant lives (living room, balcony…), used to group and filter.</summary>
    [MaxLength(40)]
    [Column("room")]
    public string? Room { get; set; }

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public List<PlantPhotoEntity> Photos { get; set; } = new();
    public List<PlantCareEntity> CareLogs { get; set; } = new();
}

/// <summary>One thing the owner did for a plant: water, fertilize, prune or repot.</summary>
[Table("PlantCareLogs")]
public class PlantCareEntity
{
    [Key]
    [Column("care_id")]
    public long CareId { get; set; }

    [Column("user_plant_id")]
    public long UserPlantId { get; set; }

    [Required]
    [MaxLength(20)]
    [Column("kind")]
    public string Kind { get; set; } = string.Empty;

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

[Table("PlantPhotos")]
public class PlantPhotoEntity
{
    [Key]
    [Column("photo_id")]
    public long PhotoId { get; set; }

    [Column("user_plant_id")]
    public long UserPlantId { get; set; }

    [Required]
    [Column("data_url")]
    public string DataUrl { get; set; } = string.Empty;

    [Column("note")]
    public string? Note { get; set; }

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
