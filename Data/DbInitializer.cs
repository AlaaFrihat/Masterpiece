using Microsoft.EntityFrameworkCore;
using AgrismartMVC.Models;
using AgrismartMVC.Services;

namespace AgrismartMVC.Data;

public static class DbInitializer
{
    public static void Initialize(AgrismartDbContext context, string? adminPassword, bool development)
    {
        // Ensure database tables exist
        context.Database.EnsureCreated();
        context.Database.ExecuteSqlRaw("""
            IF OBJECT_ID('dbo.OperationsHistory','U') IS NULL
             CREATE TABLE dbo.OperationsHistory(Revision int NOT NULL PRIMARY KEY, Editor bigint NOT NULL, SavedUtc datetime2 NOT NULL, Document nvarchar(max) NOT NULL);
            IF COL_LENGTH('dbo.Orders','DeliveryRegion') IS NULL ALTER TABLE dbo.Orders ADD DeliveryRegion nvarchar(40) NULL;
            IF COL_LENGTH('dbo.Orders','QuotedCarrier') IS NULL ALTER TABLE dbo.Orders ADD QuotedCarrier nvarchar(120) NULL;
            IF COL_LENGTH('dbo.Orders','PaymentDeadline') IS NULL ALTER TABLE dbo.Orders ADD PaymentDeadline datetime2 NULL;
            IF COL_LENGTH('dbo.Orders','CustomerCancellation') IS NULL ALTER TABLE dbo.Orders ADD CustomerCancellation bit NULL;
            IF COL_LENGTH('dbo.StoreOrders','PlatformCommission') IS NULL ALTER TABLE dbo.StoreOrders ADD PlatformCommission decimal(12,2) NULL;
            IF COL_LENGTH('dbo.StoreOrders','CommissionPercent') IS NULL ALTER TABLE dbo.StoreOrders ADD CommissionPercent decimal(5,2) NULL;
            """);
        context.Database.ExecuteSqlRaw("""
            IF COL_LENGTH('dbo.Stores','IsWarehouse') IS NULL
                ALTER TABLE dbo.Stores ADD IsWarehouse bit NOT NULL DEFAULT 0;
            IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id=OBJECT_ID('dbo.Stores') AND name='UX_SingleWarehouse')
                EXEC('CREATE UNIQUE INDEX UX_SingleWarehouse ON dbo.Stores(IsWarehouse) WHERE IsWarehouse=1');
            IF COL_LENGTH('dbo.Orders','CheckoutMethod') IS NULL
                ALTER TABLE dbo.Orders ADD CheckoutMethod nvarchar(20) NULL;
            IF OBJECT_ID('dbo.Shipments','U') IS NULL
                CREATE TABLE dbo.Shipments (
                    shipment_id bigint IDENTITY PRIMARY KEY, store_order_id bigint NOT NULL REFERENCES dbo.StoreOrders(store_order_id),
                    carrier nvarchar(120) NULL, tracking_number nvarchar(120) NULL, shipment_status nvarchar(20) NOT NULL DEFAULT 'PENDING',
                    shipped_at datetime2 NULL, delivered_at datetime2 NULL, created_at datetime2 NOT NULL DEFAULT SYSUTCDATETIME());
            IF COL_LENGTH('dbo.Shipments','ReadyAt') IS NULL ALTER TABLE dbo.Shipments ADD ReadyAt datetime2 NULL;
            IF COL_LENGTH('dbo.Shipments','DueAt') IS NULL ALTER TABLE dbo.Shipments ADD DueAt datetime2 NULL;
            IF COL_LENGTH('dbo.Shipments','ClosedAt') IS NULL ALTER TABLE dbo.Shipments ADD ClosedAt datetime2 NULL;
            IF COL_LENGTH('dbo.Shipments','Reason') IS NULL ALTER TABLE dbo.Shipments ADD Reason nvarchar(500) NULL;
            IF COL_LENGTH('dbo.Shipments','Collected') IS NULL ALTER TABLE dbo.Shipments ADD Collected bit NOT NULL DEFAULT 0;
            IF COL_LENGTH('dbo.Shipments','RefundedAt') IS NULL ALTER TABLE dbo.Shipments ADD RefundedAt datetime2 NULL;
            IF COL_LENGTH('dbo.Shipments','RefundReference') IS NULL ALTER TABLE dbo.Shipments ADD RefundReference nvarchar(120) NULL;
            """);
        context.Database.ExecuteSqlRaw("""
            IF COL_LENGTH('dbo.Merchants','DecisionReason') IS NULL
                ALTER TABLE dbo.Merchants ADD DecisionReason nvarchar(500) NULL;
            IF OBJECT_ID('dbo.Reviews','U') IS NULL
            CREATE TABLE dbo.Reviews(
             Id bigint IDENTITY PRIMARY KEY, Kind nvarchar(20) NOT NULL, Target bigint NOT NULL,
             UserId bigint NOT NULL, StoreId bigint NOT NULL, ProductId bigint NULL, Label nvarchar(max) NOT NULL,
             Rating int NOT NULL CHECK(Rating BETWEEN 1 AND 5), Comment nvarchar(max) NOT NULL,
             Photos nvarchar(max) NOT NULL, Reply nvarchar(max) NULL, HiddenReason nvarchar(max) NULL,
             Updated datetime2 NOT NULL, UNIQUE(Kind,Target));
            IF OBJECT_ID('dbo.SupportTickets','U') IS NULL
            CREATE TABLE dbo.SupportTickets(
             Id bigint IDENTITY PRIMARY KEY, ReviewId bigint NULL, MerchantUserId bigint NULL, Attachment varbinary(max) NULL, Extension nvarchar(5) NULL, Sender nvarchar(max) NOT NULL,
             Email nvarchar(max) NOT NULL, Subject nvarchar(max) NOT NULL, Message nvarchar(max) NOT NULL,
             Closed bit NOT NULL, Created datetime2 NOT NULL);
            """);

        context.Database.ExecuteSqlRaw("""
            IF COL_LENGTH('dbo.Products','list_price') IS NULL
                ALTER TABLE dbo.Products ADD list_price decimal(12,2) NULL;
            IF COL_LENGTH('dbo.Categories','slug') IS NULL
                ALTER TABLE dbo.Categories ADD slug nvarchar(120) NULL;
            IF COL_LENGTH('dbo.Categories','division') IS NULL
                ALTER TABLE dbo.Categories ADD division nvarchar(160) NULL;
            IF COL_LENGTH('dbo.Categories','in_top_nav') IS NULL
                ALTER TABLE dbo.Categories ADD in_top_nav bit NOT NULL DEFAULT 0;
            """);
        context.Database.ExecuteSqlRaw("""
            IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id=OBJECT_ID('dbo.Categories') AND name='UX_CategorySlug')
                CREATE UNIQUE INDEX UX_CategorySlug ON dbo.Categories(slug) WHERE slug IS NOT NULL;
            """);

        // Existing databases were created with OrderItems.product_id NOT NULL; storefront items that have no
        // catalog row are now stored with a NULL product. EnsureCreated never alters existing tables.
        context.Database.ExecuteSqlRaw(
            "IF EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID(N'dbo.OrderItems') AND name = 'product_id' AND is_nullable = 0) " +
            "ALTER TABLE dbo.OrderItems ALTER COLUMN product_id bigint NULL");

        // "My plants" tables, for databases created before the feature existed.
        context.Database.ExecuteSqlRaw(@"
IF OBJECT_ID(N'dbo.UserPlants') IS NULL
CREATE TABLE dbo.UserPlants (
    user_plant_id bigint IDENTITY(1,1) NOT NULL PRIMARY KEY,
    user_id bigint NOT NULL REFERENCES dbo.Users(user_id),
    product_id bigint NULL,
    nickname nvarchar(80) NOT NULL,
    species nvarchar(120) NOT NULL,
    image_url nvarchar(1000) NULL,
    water_every_days int NOT NULL,
    last_watered_at datetime2 NULL,
    previous_watered_at datetime2 NULL,
    created_at datetime2 NOT NULL
);
IF OBJECT_ID(N'dbo.PlantPhotos') IS NULL
CREATE TABLE dbo.PlantPhotos (
    photo_id bigint IDENTITY(1,1) NOT NULL PRIMARY KEY,
    user_plant_id bigint NOT NULL REFERENCES dbo.UserPlants(user_plant_id) ON DELETE CASCADE,
    data_url nvarchar(max) NOT NULL,
    note nvarchar(max) NULL,
    created_at datetime2 NOT NULL
);
IF COL_LENGTH(N'dbo.UserPlants', N'room') IS NULL
ALTER TABLE dbo.UserPlants ADD room nvarchar(40) NULL;
IF OBJECT_ID(N'dbo.PlantCareLogs') IS NULL
CREATE TABLE dbo.PlantCareLogs (
    care_id bigint IDENTITY(1,1) NOT NULL PRIMARY KEY,
    user_plant_id bigint NOT NULL REFERENCES dbo.UserPlants(user_plant_id) ON DELETE CASCADE,
    kind nvarchar(20) NOT NULL,
    created_at datetime2 NOT NULL
);");

        // 1. Seed Roles
        if (!context.Roles.Any())
        {
            context.Roles.AddRange(
                new RoleEntity { RoleName = "CUSTOMER" },
                new RoleEntity { RoleName = "MERCHANT" },
                new RoleEntity { RoleName = "ADMIN" }
            );
            context.SaveChanges();
        }

        var customerRole = context.Roles.FirstOrDefault(r => r.RoleName == "CUSTOMER");
        var merchantRole = context.Roles.FirstOrDefault(r => r.RoleName == "MERCHANT");
        var adminRole = context.Roles.FirstOrDefault(r => r.RoleName == "ADMIN");

        // 2. Seed Users
        if (!context.Users.Any())
        {
            static string RandomPassword() => Convert.ToHexString(System.Security.Cryptography.RandomNumberGenerator.GetBytes(12));

            // Never start with a known admin password. Set Seed:AdminPassword (user secrets or environment) or
            // use the random one below. It goes to the console only, because logs may be stored.
            if (string.IsNullOrWhiteSpace(adminPassword) || adminPassword.Length < 8 || Passwords.IsPublished(adminPassword))
            {
                adminPassword = RandomPassword();
                Console.WriteLine($"New database. Admin password, shown once: {adminPassword}  Change it in My account > Password.");
            }
            var adminHash = Passwords.Hash(adminPassword);
            var adminUser = new UserEntity
            {
                Email = "admin@agrismart.com",
                FullName = "Sarah Alaa",
                PasswordHash = adminHash,
                Phone = "+962 7 9000 1111",
                AccountStatus = "ACTIVE"
            };
            var adminUser2 = new UserEntity
            {
                Email = "alaafrihat52@gmail.com",
                FullName = "Alaa Frihat",
                PasswordHash = adminHash,
                Phone = "+962 7 9000 2222",
                AccountStatus = "ACTIVE"
            };
            var merchantUser = new UserEntity
            {
                Email = "trader@agrismart.com",
                FullName = "Al-Rawabi Botanical Nursery",
                PasswordHash = development ? PublishedPasswords.Merchant : Passwords.Hash(RandomPassword()),
                Phone = "+962 7 9811 2233",
                AccountStatus = "ACTIVE"
            };
            var demoCustomer = new UserEntity
            {
                Email = "demo@agrismart.com",
                FullName = "Agrismart Demo Customer",
                PasswordHash = development ? PublishedPasswords.Customer : Passwords.Hash(RandomPassword()),
                Phone = "+962 7 7613 5123",
                AccountStatus = "ACTIVE"
            };

            context.Users.AddRange(adminUser, adminUser2, merchantUser, demoCustomer);
            context.SaveChanges();

            if (adminRole != null)
            {
                context.UserRoles.Add(new UserRoleEntity { UserId = adminUser.UserId, RoleId = adminRole.RoleId });
                context.UserRoles.Add(new UserRoleEntity { UserId = adminUser2.UserId, RoleId = adminRole.RoleId });
            }
            if (merchantRole != null)
                context.UserRoles.Add(new UserRoleEntity { UserId = merchantUser.UserId, RoleId = merchantRole.RoleId });
            if (customerRole != null)
                context.UserRoles.Add(new UserRoleEntity { UserId = demoCustomer.UserId, RoleId = customerRole.RoleId });

            context.SaveChanges();
        }

        var defaultMerchantUser = context.Users.FirstOrDefault(u => u.Email == "trader@agrismart.com")
            ?? context.Users.First();

        // 3. Seed Merchant Profile & Store
        if (!context.Merchants.Any())
        {
            var merchant = new MerchantEntity
            {
                UserId = defaultMerchantUser.UserId,
                BusinessName = "Al-Rawabi Botanical Nursery",
                BusinessType = "Plant nursery",
                Phone = "+962 7 9811 2233",
                ContactEmail = "rawabi.nursery@agrismart.com",
                ApprovalStatus = "APPROVED"
            };
            context.Merchants.Add(merchant);
            context.SaveChanges();
        }

        var defaultMerchant = context.Merchants.First();

        if (!context.Stores.Any())
        {
            var store = new StoreEntity
            {
                MerchantId = defaultMerchant.MerchantId,
                StoreName = "Al-Rawabi Botanical Nursery",
                StoreNameAr = "مشتل الروابي النباتي",
                Description = "Specializing in certified Mediterranean specimens, rare indoor plants, and organic care.",
                Address = "Wasfi Al-Tal St, Al-Gardens",
                City = "Amman",
                Country = "Jordan",
                Phone = "+962 7 9811 2233",
                StoreStatus = "ACTIVE"
            };
            context.Stores.Add(store);
            context.SaveChanges();
        }

        var defaultStore = context.Stores.First(s=>!s.IsWarehouse);

        // 4. Seed Categories
        if (!context.Categories.Any())
        {
            context.Categories.AddRange(
                new CategoryEntity { CategoryName = "Plants", CategoryNameAr = "نباتات", IsActive = true },
                new CategoryEntity { CategoryName = "Pots & Accessories", CategoryNameAr = "أحواض وإكسسوارات", IsActive = true },
                new CategoryEntity { CategoryName = "Seeds & Fertilizers", CategoryNameAr = "بذور وأسمدة", IsActive = true }
            );
            context.SaveChanges();
        }

        var plantCat = context.Categories.FirstOrDefault(c => c.CategoryName == "Plants") ?? context.Categories.First();
        var potCat = context.Categories.FirstOrDefault(c => c.CategoryName.Contains("Pots")) ?? plantCat;
        var seedCat = context.Categories.FirstOrDefault(c => c.CategoryName.Contains("Seeds")) ?? plantCat;

        // 5. Seed Products & Inventory
        if (!context.Products.Any())
        {
            var productList = new List<ProductEntity>
            {
                new ProductEntity
                {
                    StoreId = defaultStore.StoreId,
                    CategoryId = plantCat.CategoryId,
                    ProductName = "Monstera Deliciosa",
                    ProductNameAr = "مونستيرا ديليسيوسا",
                    BotanicalName = "Monstera deliciosa",
                    Description = "Vibrant Swiss cheese plant with iconic split leaves, ideal for bright living spaces.",
                    Traits = "indirect light tropical large leaves indoor",
                    RetailPrice = 34.99m,
                    WholesalePrice = 22.00m,
                    ImageUrl = "https://lh3.googleusercontent.com/aida-public/AB6AXuCxX4pPq1zdbYROEtBXgdiUtWCht8t_OO6dniyG6fVHd-ldECOadQl_mdwEC3SBtfnZ-tbzYLKXD48ip8bI7eK-YN4KLVVD_Ljhz0oY00JSNF23bBGSZeamdRSwPry6yJsbWoWB47R_dnEBz-T2IS9Cw4od-sv-8N2WqHiTNV25KwvgJoWIrNvNzNPOyvMUAda4iNOsh0SaBFXPkd9pMWEpRpCmMZLMoYZPIqhfw3w",
                    ProductStatus = "ACTIVE"
                },
                new ProductEntity
                {
                    StoreId = defaultStore.StoreId,
                    CategoryId = plantCat.CategoryId,
                    ProductName = "Desert Rose Cactus",
                    ProductNameAr = "صبار وردة الصحراء",
                    BotanicalName = "Adenium obesum",
                    Description = "Drought-hardy succulent producing stunning blooms with minimal watering required.",
                    Traits = "easy care drought tolerant sunny succulent",
                    RetailPrice = 18.99m,
                    WholesalePrice = 12.00m,
                    ImageUrl = "https://lh3.googleusercontent.com/aida-public/AB6AXuBosZUPKaF_Di0bCi28TwVspppqzcU2AiFrhMOTcpztSTWsjr_3JrbJMOmpVba8O2MVTTiz-wOcjoW2Q4rv8YvZJyhWGb810pSUMt-Ht3H3_JvNLWAiaRg-01EjfuPfSuZp7MA5NfefkIOuY4N7lDs1LeJ3k3_-L7LnfojH_edLzZILozBOHVPgxYM06mXJFKaY3miocuYRWDyLvqMwU8EHclagy4JygLCfbpyCiZg",
                    ProductStatus = "ACTIVE"
                },
                new ProductEntity
                {
                    StoreId = defaultStore.StoreId,
                    CategoryId = plantCat.CategoryId,
                    ProductName = "Areca Palm",
                    ProductNameAr = "نخيل الأريكا",
                    BotanicalName = "Dypsis lutescens",
                    Description = "Feathery, arching fronds that naturally purify indoor air and bring lush tropical vibes.",
                    Traits = "air purifying tropical bright light",
                    RetailPrice = 42.99m,
                    WholesalePrice = 28.00m,
                    ImageUrl = "https://lh3.googleusercontent.com/aida-public/AB6AXuCIMW8MffwIr8QZPKwgLHX8aIuQLA4_BTnTilOPQJzS7W-F7O1LNfj_up_cdRkIRUjhVNaTB-M9X37U-I3bR3pzXYwChPedg5QwmxSGc3XLRJRVNfxzSoLj90x3P-VGYWPBHwr12msjfxgW_56aqfdqhsyMgb3krRn7WD0eGxjkwcmNGUFubs3uaOHA6RF_Qx1JB9cbWcjTpGuIFrCg9IjMVm2BrG0KI1ipSLx1avQ",
                    ProductStatus = "ACTIVE"
                },
                new ProductEntity
                {
                    StoreId = defaultStore.StoreId,
                    CategoryId = plantCat.CategoryId,
                    ProductName = "Peace Lily",
                    ProductNameAr = "زنبق السلام",
                    BotanicalName = "Spathiphyllum wallisii",
                    Description = "Elegant glossy foliage crowned with white spathes. Adapts well to low-light indoor spots.",
                    Traits = "flowering shade tolerant indoor humidity",
                    RetailPrice = 24.99m,
                    WholesalePrice = 16.00m,
                    ImageUrl = "https://lh3.googleusercontent.com/aida-public/AB6AXuCAEKb5emxrkGB2PFIQawi5MwO69Rot6n32xMXlhU_-ekARPSR03B6kjo3Q32OorgxmZL5qhgUFG5OsiipD2XpYsn8azvLKVCPVoTgmgyruqFAwrD052XMSp3XdY6fBY0ev0HjXQIz2EZT_dvb7OGOOmPQKimmkbOvZZFfWE9tjP6gd55J0-0xEX0O-I7pHfkmQDOKeuwAg4q9GCoh6LeHWNktC2PBXF3xBVjXSQhY",
                    ProductStatus = "ACTIVE"
                },
                new ProductEntity
                {
                    StoreId = defaultStore.StoreId,
                    CategoryId = plantCat.CategoryId,
                    ProductName = "Snake Plant",
                    ProductNameAr = "نبات الثعبان (جلد النمر)",
                    BotanicalName = "Sansevieria trifasciata",
                    Description = "Indestructible architectural upright leaves. Thrives in nearly any lighting conditions.",
                    Traits = "hardy low light drought tolerant air purifier",
                    RetailPrice = 19.99m,
                    WholesalePrice = 12.50m,
                    ImageUrl = "https://lh3.googleusercontent.com/aida-public/AB6AXuCv1RLXMu_iFFM_SvHDdNxlbd6whH5Ag2tTAB4A9n95QdbrwDJdCGl7DmrreS9vSEZPa-cWv9uwTWuqt_Fk-czgBzTB0scf2xlgkRSORW0TSKcvzwryTYLdnXebXSVk7azleo2ocAD_qzDiK6YpwgAtpWqGY_O2D1F0FEeXGDjIw7UT5r22msiHZYOR3rSPVk5Ue1m1gAZbez02EpP6GSOJs8L18txR-rxthG1CcTI",
                    ProductStatus = "ACTIVE"
                },
                new ProductEntity
                {
                    StoreId = defaultStore.StoreId,
                    CategoryId = plantCat.CategoryId,
                    ProductName = "Fiddle Leaf Fig",
                    ProductNameAr = "تين ورقي الكمان",
                    BotanicalName = "Ficus lyrata",
                    Description = "Dramatic, violin-shaped foliage that anchors modern interior design aesthetics.",
                    Traits = "statement plant large foliage bright light",
                    RetailPrice = 28.99m,
                    WholesalePrice = 19.00m,
                    ImageUrl = "https://lh3.googleusercontent.com/aida-public/AB6AXuA_L4cTO3ar9Qc7G98PzFmzbuGdY6qTgulnq3k7CDjmFsmgD_DaJIe6dNINqe8vDZ-G0qfc0pJdxNny4bkz0E4HaF7lk5yIdZQs9NojIEQ9swpJF6dzpp5ctCQmpO6CkByYxiThWF_1BBnXFAtayAh4RS9y5v5QF3pJkrZ7uZSHmm_nBUUrGUT96GCSh58kqHau4NJZlxoiZrCkQHvh28Kas-_XPbfJLAiglezWvBU",
                    ProductStatus = "ACTIVE"
                },
                new ProductEntity
                {
                    StoreId = defaultStore.StoreId,
                    CategoryId = potCat.CategoryId,
                    ProductName = "Terracotta Cylinder Pot (Medium)",
                    ProductNameAr = "أصيص تيراكوتا أسطواني (وسط)",
                    Description = "Breathable Italian terracotta clay pot with drainage hole and matching saucer.",
                    RetailPrice = 26.50m,
                    WholesalePrice = 17.00m,
                    ImageUrl = "https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=400&q=80",
                    ProductStatus = "ACTIVE"
                },
                new ProductEntity
                {
                    StoreId = defaultStore.StoreId,
                    CategoryId = seedCat.CategoryId,
                    ProductName = "Heritage Heirloom Tomato Seeds",
                    ProductNameAr = "بذور طماطم هيرلوم عضوية",
                    Description = "Organic, non-GMO heirloom tomato seed packet with high germination rate.",
                    RetailPrice = 6.50m,
                    WholesalePrice = 3.50m,
                    ImageUrl = "https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=400&q=80",
                    ProductStatus = "ACTIVE"
                }
            };

            context.Products.AddRange(productList);
            context.SaveChanges();

            // Create inventory records for all products
            foreach (var prod in productList)
            {
                context.Inventories.Add(new InventoryEntity
                {
                    ProductId = prod.ProductId,
                    QuantityOnHand = 25,
                    LowStockThreshold = 5,
                    UpdatedAt = DateTime.UtcNow
                });
            }
            context.SaveChanges();
        }

        // The existing schema requires a store owner. This internal principal cannot log in.
        var warehouse = context.Stores.SingleOrDefault(s => s.IsWarehouse);
        if (warehouse == null)
        {
            using var transaction = context.Database.BeginTransaction();
            var owner=new UserEntity {Email=$"warehouse-{Guid.NewGuid():N}@agrismart.invalid", FullName="AgriSmart",
                PasswordHash=Guid.NewGuid().ToString("N")+Guid.NewGuid().ToString("N"),AccountStatus="DISABLED"};
            warehouse = new StoreEntity {
                IsWarehouse=true,StoreName="AgriSmart Warehouse",StoreNameAr="مستودع أجري سمارت",
                Merchant=new MerchantEntity {User=owner,BusinessName="AgriSmart",BusinessType="WAREHOUSE"},
                Description="AgriSmart warehouse",Address="",City="Amman",Country="Jordan"
            };
            context.Stores.Add(warehouse);
            context.SaveChanges();
            WarehouseCatalog.Import(context, warehouse, plantCat, potCat, seedCat);
            transaction.Commit();
        }

        // 5b. Plant Protection catalog (pest & disease control). Idempotent, so databases created before this
        //     category existed receive it on the next start. Names/prices match the storefront catalog exactly,
        //     because orders are matched to products by NAME and priced from here.
        var protectionCat = context.Categories.FirstOrDefault(c => c.CategoryName == "Plant Protection");
        if (protectionCat == null)
        {
            protectionCat = new CategoryEntity { CategoryName = "Plant Protection", CategoryNameAr = "حماية النباتات", IsActive = true };
            context.Categories.Add(protectionCat);
            context.SaveChanges();
        }

        var protectionCatalog = new (string Name, string NameAr, string Description, string DescriptionAr, string Traits, decimal Price, string Image, int Stock)[]
        {
            ("Neem Oil Spray", "بخاخ زيت النيم",
                "Plant-based spray for aphids, mites and whiteflies on leaves.",
                "بخاخ نباتي لمكافحة المنّ والعناكب والذباب الأبيض على الأوراق.",
                "pest insect aphid mite whitefly mildew neem organic spray", 9.50m, "/assets/protection/neem-oil-spray.svg", 20),
            ("Insecticidal Soap Spray", "بخاخ الصابون الحشري",
                "Gentle contact spray for aphids, mealybugs and spider mites.",
                "بخاخ ملامسة لطيف للمنّ والبق الدقيقي والعناكب الحمراء.",
                "pest insect aphid mealybug spider mite soap spray beginner", 8.25m, "/assets/protection/insecticidal-soap.svg", 22),
            ("Copper Fungicide Spray", "بخاخ النحاس المضاد للفطريات",
                "Helps control leaf spot, rust and blight on garden plants.",
                "يساعد على مكافحة تبقع الأوراق والصدأ واللفحة في نباتات الحديقة.",
                "disease fungus fungal leaf spot rust blight copper fungicide spray", 11.00m, "/assets/protection/copper-fungicide.svg", 15),
            ("Powdery Mildew Treatment", "علاج البياض الدقيقي",
                "Ready-to-use spray for the white powdery coating on leaves.",
                "بخاخ جاهز للاستخدام لمعالجة الطبقة البيضاء الشبيهة بالمسحوق على الأوراق.",
                "disease fungus powdery mildew white coating spray", 10.00m, "/assets/protection/powdery-mildew-treatment.svg", 18),
            ("Yellow Sticky Traps", "مصائد لاصقة صفراء",
                "Catches fungus gnats, whiteflies and other flying pests.",
                "تصطاد ذباب التربة والذباب الأبيض وغيرها من الحشرات الطائرة.",
                "pest insect gnat whitefly flying sticky trap indoor beginner", 5.50m, "/assets/protection/yellow-sticky-traps.svg", 30),
            ("Fungus Gnat Control Granules", "حبيبات مكافحة ذباب التربة",
                "Soil granules that target fungus gnat larvae in potted plants.",
                "حبيبات للتربة تستهدف يرقات ذباب التربة في النباتات المزروعة بالأصص.",
                "pest insect gnat larvae soil granules organic potted", 7.75m, "/assets/protection/gnat-control-granules.svg", 16),
            ("Diatomaceous Earth Powder", "مسحوق الأرض الدياتومية",
                "Natural powder barrier for ants, slugs and crawling insects.",
                "حاجز طبيعي بالمسحوق ضد النمل والقواقع والحشرات الزاحفة.",
                "pest insect ant slug snail crawling powder organic barrier", 8.00m, "/assets/protection/diatomaceous-earth.svg", 14),
            ("Pruning Tool Disinfectant", "معقّم أدوات التقليم",
                "Cleans blades between plants to help stop diseases spreading.",
                "ينظّف الشفرات بين نبتة وأخرى للمساعدة في منع انتشار الأمراض.",
                "disease spread clean tools pruning shears disinfectant spray", 6.75m, "/assets/protection/tool-disinfectant.svg", 25),
        };

        foreach (var item in protectionCatalog)
        {
            if (context.Products.Any(p => p.ProductName == item.Name)) continue;

            var product = new ProductEntity
            {
                StoreId = warehouse.StoreId,
                CategoryId = protectionCat.CategoryId,
                ProductName = item.Name,
                ProductNameAr = item.NameAr,
                Description = item.Description,
                DescriptionAr = item.DescriptionAr,
                Traits = item.Traits,
                RetailPrice = item.Price,
                WholesalePrice = Math.Round(item.Price * 0.65m, 2),
                ImageUrl = item.Image,
                ProductStatus = "ACTIVE"
            };
            context.Products.Add(product);
            context.SaveChanges();

            context.Inventories.Add(new InventoryEntity
            {
                ProductId = product.ProductId,
                QuantityOnHand = item.Stock,
                LowStockThreshold = 5,
                UpdatedAt = DateTime.UtcNow
            });
            context.SaveChanges();
        }



        // 6. Seed Coupons
        if (!context.Coupons.Any())
        {
            context.Coupons.AddRange(
                new CouponEntity
                {
                    CouponCode = "AGRI10",
                    DiscountType = "PERCENT",
                    DiscountValue = 10m,
                    MinimumOrderAmount = 20m,
                    IsActive = true
                },
                new CouponEntity
                {
                    CouponCode = "GREEN20",
                    DiscountType = "PERCENT",
                    DiscountValue = 20m,
                    MinimumOrderAmount = 50m,
                    IsActive = true
                },
                new CouponEntity
                {
                    CouponCode = "WELCOME15",
                    DiscountType = "PERCENT",
                    DiscountValue = 15m,
                    MinimumOrderAmount = 30m,
                    IsActive = true
                }
            );
            context.SaveChanges();
        }

        // 6b. Coupons that exist in the storefront must also exist here, because the server re-validates them.
        if (!context.Coupons.Any(c => c.CouponCode == "GREEN10"))
        {
            context.Coupons.Add(new CouponEntity
            {
                CouponCode = "GREEN10",
                DiscountType = "PERCENT",
                DiscountValue = 10m,
                MinimumOrderAmount = 0m,
                IsActive = true
            });
            context.SaveChanges();
        }
    }
}
