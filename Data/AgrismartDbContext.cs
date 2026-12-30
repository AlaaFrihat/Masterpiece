using Microsoft.EntityFrameworkCore;
using AgrismartMVC.Models;

namespace AgrismartMVC.Data;

public class AgrismartDbContext : DbContext
{
    public AgrismartDbContext(DbContextOptions<AgrismartDbContext> options)
        : base(options)
    {
    }

    public DbSet<OperationsRevision> OperationsHistory => Set<OperationsRevision>();
    public DbSet<Shipment> Shipments => Set<Shipment>();
    public DbSet<Review> Reviews => Set<Review>();
    public DbSet<SupportTicket> SupportTickets => Set<SupportTicket>();
    public DbSet<UserEntity> Users => Set<UserEntity>();
    public DbSet<RoleEntity> Roles => Set<RoleEntity>();
    public DbSet<UserRoleEntity> UserRoles => Set<UserRoleEntity>();
    public DbSet<MerchantEntity> Merchants => Set<MerchantEntity>();
    public DbSet<StoreEntity> Stores => Set<StoreEntity>();
    public DbSet<CategoryEntity> Categories => Set<CategoryEntity>();
    public DbSet<ProductEntity> Products => Set<ProductEntity>();
    public DbSet<InventoryEntity> Inventories => Set<InventoryEntity>();
    public DbSet<OrderEntity> Orders => Set<OrderEntity>();
    public DbSet<StoreOrderEntity> StoreOrders => Set<StoreOrderEntity>();
    public DbSet<OrderItemEntity> OrderItems => Set<OrderItemEntity>();
    public DbSet<PaymentEntity> Payments => Set<PaymentEntity>();
    public DbSet<CouponEntity> Coupons => Set<CouponEntity>();
    public DbSet<CartEntity> Carts => Set<CartEntity>();
    public DbSet<CartItemEntity> CartItems => Set<CartItemEntity>();
    public DbSet<UserPlantEntity> UserPlants => Set<UserPlantEntity>();
    public DbSet<PlantPhotoEntity> PlantPhotos => Set<PlantPhotoEntity>();
    public DbSet<PlantCareEntity> PlantCareLogs => Set<PlantCareEntity>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Composite key for UserRoles
        modelBuilder.Entity<UserRoleEntity>()
            .HasKey(ur => new { ur.UserId, ur.RoleId });

        modelBuilder.Entity<UserRoleEntity>()
            .HasOne(ur => ur.User)
            .WithMany(u => u.UserRoles)
            .HasForeignKey(ur => ur.UserId);

        modelBuilder.Entity<UserRoleEntity>()
            .HasOne(ur => ur.Role)
            .WithMany()
            .HasForeignKey(ur => ur.RoleId);

        // One-to-one between Product and Inventory
        modelBuilder.Entity<ProductEntity>()
            .HasOne(p => p.Inventory)
            .WithOne(i => i.Product)
            .HasForeignKey<InventoryEntity>(i => i.ProductId);

        // Store and Merchant
        modelBuilder.Entity<StoreEntity>()
            .HasOne(s => s.Merchant)
            .WithMany()
            .HasForeignKey(s => s.MerchantId);

        // Product category
        modelBuilder.Entity<ProductEntity>()
            .HasOne(p => p.Category)
            .WithMany()
            .HasForeignKey(p => p.CategoryId);

        // Saved plants and their follow-up photos
        modelBuilder.Entity<PlantPhotoEntity>()
            .HasOne<UserPlantEntity>()
            .WithMany(p => p.Photos)
            .HasForeignKey(p => p.UserPlantId);

        modelBuilder.Entity<PlantCareEntity>()
            .HasOne<UserPlantEntity>()
            .WithMany(p => p.CareLogs)
            .HasForeignKey(p => p.UserPlantId);

        modelBuilder.Entity<StoreOrderEntity>().HasMany(p=>p.Shipments).WithOne().HasForeignKey(s=>s.StoreOrderId);
        modelBuilder.Entity<StoreEntity>().HasIndex(s=>s.IsWarehouse).IsUnique()
            .HasDatabaseName("UX_SingleWarehouse").HasFilter("[IsWarehouse]=1");
        // Order relationships
        modelBuilder.Entity<StoreOrderEntity>()
            .HasOne(so => so.Order)
            .WithMany(o => o.StoreOrders)
            .HasForeignKey(so => so.OrderId);

        modelBuilder.Entity<OrderItemEntity>()
            .HasOne(oi => oi.StoreOrder)
            .WithMany(so => so.Items)
            .HasForeignKey(oi => oi.StoreOrderId);

        // Same rules as database/agrismart-database.sql. They only apply when a new database is created.
        modelBuilder.Entity<UserEntity>().HasIndex(u => u.Email).IsUnique();
        modelBuilder.Entity<RoleEntity>().HasIndex(r => r.RoleName).IsUnique();
        modelBuilder.Entity<MerchantEntity>().HasIndex(m => m.UserId).IsUnique();
        modelBuilder.Entity<OrderEntity>().HasIndex(o => o.OrderNumber).IsUnique();
        modelBuilder.Entity<StoreOrderEntity>().HasIndex(so => new { so.OrderId, so.StoreId }).IsUnique();
        modelBuilder.Entity<CouponEntity>().HasIndex(c => c.CouponCode).IsUnique();
        modelBuilder.Entity<CartEntity>().HasIndex(c => c.UserId).IsUnique().HasFilter("[cart_status]=N'ACTIVE'");
        modelBuilder.Entity<CartItemEntity>().HasIndex(ci => new { ci.CartId, ci.ProductId }).IsUnique();
        modelBuilder.Entity<InventoryEntity>().ToTable(t =>
            t.HasCheckConstraint("ck_inventory_quantity", "[quantity_on_hand]>=0"));

        // SQL Server refuses to create tables with several cascade paths between them, and nothing in the store
        // may vanish because its owner was deleted. Only a saved plant takes its photos and care log with it.
        foreach (var key in modelBuilder.Model.GetEntityTypes().SelectMany(e => e.GetForeignKeys()))
            if (key.PrincipalEntityType.ClrType != typeof(UserPlantEntity))
                key.DeleteBehavior = DeleteBehavior.Restrict;
    }
}
