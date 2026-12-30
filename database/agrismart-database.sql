/*
  Agrismart database schema for Microsoft SQL Server.

  Safe for a first setup: creates the database if absent and creates tables
  only when absent. It does not drop data, create demo users, or store raw card
  credentials. Review the assumptions in agrismart-database-erd.md first.
*/

IF DB_ID(N'AgrismartDB') IS NULL
BEGIN
    CREATE DATABASE AgrismartDB;
END;
GO

USE AgrismartDB;
GO

SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
GO

IF OBJECT_ID(N'dbo.Users', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Users (
        user_id BIGINT IDENTITY(1,1) NOT NULL,
        email NVARCHAR(320) NOT NULL,
        password_hash NVARCHAR(255) NOT NULL,
        full_name NVARCHAR(200) NOT NULL,
        phone NVARCHAR(40) NULL,
        account_status NVARCHAR(20) NOT NULL CONSTRAINT df_users_status DEFAULT N'ACTIVE',
        created_at DATETIME2(0) NOT NULL CONSTRAINT df_users_created DEFAULT SYSUTCDATETIME(),
        CONSTRAINT pk_users PRIMARY KEY (user_id),
        CONSTRAINT uq_users_email UNIQUE (email),
        CONSTRAINT ck_users_status CHECK (account_status IN (N'ACTIVE', N'LOCKED', N'DISABLED'))
    );
END;
GO

IF OBJECT_ID(N'dbo.Roles', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Roles (
        role_id INT IDENTITY(1,1) NOT NULL,
        role_name NVARCHAR(40) NOT NULL,
        CONSTRAINT pk_roles PRIMARY KEY (role_id),
        CONSTRAINT uq_roles_name UNIQUE (role_name)
    );
END;
GO

IF OBJECT_ID(N'dbo.UserRoles', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.UserRoles (
        user_id BIGINT NOT NULL,
        role_id INT NOT NULL,
        assigned_at DATETIME2(0) NOT NULL CONSTRAINT df_user_roles_assigned DEFAULT SYSUTCDATETIME(),
        CONSTRAINT pk_user_roles PRIMARY KEY (user_id, role_id),
        CONSTRAINT fk_user_roles_user FOREIGN KEY (user_id) REFERENCES dbo.Users(user_id),
        CONSTRAINT fk_user_roles_role FOREIGN KEY (role_id) REFERENCES dbo.Roles(role_id)
    );
END;
GO

IF OBJECT_ID(N'dbo.Addresses', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Addresses (
        address_id BIGINT IDENTITY(1,1) NOT NULL,
        user_id BIGINT NOT NULL,
        recipient_name NVARCHAR(200) NOT NULL,
        phone NVARCHAR(40) NOT NULL,
        street NVARCHAR(300) NOT NULL,
        city NVARCHAR(120) NOT NULL,
        state NVARCHAR(120) NULL,
        postal_code NVARCHAR(30) NULL,
        country NVARCHAR(120) NOT NULL,
        is_default BIT NOT NULL CONSTRAINT df_addresses_default DEFAULT 0,
        created_at DATETIME2(0) NOT NULL CONSTRAINT df_addresses_created DEFAULT SYSUTCDATETIME(),
        CONSTRAINT pk_addresses PRIMARY KEY (address_id),
        CONSTRAINT uq_addresses_id_user UNIQUE (address_id, user_id),
        CONSTRAINT fk_addresses_user FOREIGN KEY (user_id) REFERENCES dbo.Users(user_id)
    );
END;
GO

IF OBJECT_ID(N'dbo.UserPaymentMethods', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.UserPaymentMethods (
        payment_method_id BIGINT IDENTITY(1,1) NOT NULL,
        user_id BIGINT NOT NULL,
        method_type NVARCHAR(20) NOT NULL,
        provider_reference NVARCHAR(300) NULL,
        brand NVARCHAR(40) NULL,
        last_four CHAR(4) NULL,
        is_active BIT NOT NULL CONSTRAINT df_user_payment_methods_active DEFAULT 1,
        created_at DATETIME2(0) NOT NULL CONSTRAINT df_user_payment_methods_created DEFAULT SYSUTCDATETIME(),
        CONSTRAINT pk_user_payment_methods PRIMARY KEY (payment_method_id),
        CONSTRAINT fk_user_payment_methods_user FOREIGN KEY (user_id) REFERENCES dbo.Users(user_id),
        CONSTRAINT ck_user_payment_methods_type CHECK (method_type IN (N'CARD', N'PAYPAL', N'GOOGLEPAY')),
        CONSTRAINT ck_user_payment_methods_last_four CHECK (last_four IS NULL OR last_four NOT LIKE '%[^0-9]%')
    );
END;
GO

IF OBJECT_ID(N'dbo.Merchants', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Merchants (
        merchant_id BIGINT IDENTITY(1,1) NOT NULL,
        user_id BIGINT NOT NULL,
        business_name NVARCHAR(200) NOT NULL,
        business_type NVARCHAR(100) NULL,
        phone NVARCHAR(40) NULL,
        contact_email NVARCHAR(320) NULL,
        registration_number NVARCHAR(100) NULL,
        tax_number NVARCHAR(100) NULL,
        approval_status NVARCHAR(20) NOT NULL CONSTRAINT df_merchants_approval DEFAULT N'PENDING',
        created_at DATETIME2(0) NOT NULL CONSTRAINT df_merchants_created DEFAULT SYSUTCDATETIME(),
        CONSTRAINT pk_merchants PRIMARY KEY (merchant_id),
        CONSTRAINT uq_merchants_user UNIQUE (user_id),
        CONSTRAINT fk_merchants_user FOREIGN KEY (user_id) REFERENCES dbo.Users(user_id),
        CONSTRAINT ck_merchants_approval CHECK (approval_status IN (N'PENDING', N'APPROVED', N'REJECTED', N'SUSPENDED'))
    );
END;
GO

IF OBJECT_ID(N'dbo.MerchantPayoutAccounts', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.MerchantPayoutAccounts (
        payout_account_id BIGINT IDENTITY(1,1) NOT NULL,
        merchant_id BIGINT NOT NULL,
        method_type NVARCHAR(20) NOT NULL,
        account_holder_name NVARCHAR(200) NULL,
        bank_name NVARCHAR(160) NULL,
        encrypted_account_identifier VARBINARY(512) NULL,
        cliq_alias NVARCHAR(120) NULL,
        is_default BIT NOT NULL CONSTRAINT df_merchant_payout_accounts_default DEFAULT 0,
        payout_status NVARCHAR(20) NOT NULL CONSTRAINT df_merchant_payout_accounts_status DEFAULT N'ACTIVE',
        created_at DATETIME2(0) NOT NULL CONSTRAINT df_merchant_payout_accounts_created DEFAULT SYSUTCDATETIME(),
        CONSTRAINT pk_merchant_payout_accounts PRIMARY KEY (payout_account_id),
        CONSTRAINT fk_merchant_payout_accounts_merchant FOREIGN KEY (merchant_id) REFERENCES dbo.Merchants(merchant_id),
        CONSTRAINT ck_merchant_payout_accounts_method CHECK (method_type IN (N'BANK_TRANSFER', N'CLIQ')),
        CONSTRAINT ck_merchant_payout_accounts_identifier CHECK (
            (method_type = N'BANK_TRANSFER' AND encrypted_account_identifier IS NOT NULL)
            OR (method_type = N'CLIQ' AND cliq_alias IS NOT NULL)
        ),
        CONSTRAINT ck_merchant_payout_accounts_status CHECK (payout_status IN (N'ACTIVE', N'INACTIVE', N'REQUIRES_VERIFICATION'))
    );
END;
GO

IF OBJECT_ID(N'dbo.Stores', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Stores (
        store_id BIGINT IDENTITY(1,1) NOT NULL,
        merchant_id BIGINT NOT NULL,
        store_name NVARCHAR(200) NOT NULL,
        store_name_ar NVARCHAR(200) NULL,
        description NVARCHAR(MAX) NULL,
        tagline NVARCHAR(500) NULL,
        tagline_ar NVARCHAR(500) NULL,
        phone NVARCHAR(40) NULL,
        whatsapp NVARCHAR(40) NULL,
        address NVARCHAR(500) NOT NULL,
        city NVARCHAR(120) NOT NULL,
        country NVARCHAR(120) NOT NULL CONSTRAINT df_stores_country DEFAULT N'Jordan',
        latitude DECIMAL(9,6) NULL,
        longitude DECIMAL(9,6) NULL,
        cover_image_url NVARCHAR(1000) NULL,
        delivery_time_label NVARCHAR(200) NULL,
        pickup_note NVARCHAR(1000) NULL,
        store_status NVARCHAR(20) NOT NULL CONSTRAINT df_stores_status DEFAULT N'ACTIVE',
        created_at DATETIME2(0) NOT NULL CONSTRAINT df_stores_created DEFAULT SYSUTCDATETIME(),
        CONSTRAINT pk_stores PRIMARY KEY (store_id),
        CONSTRAINT uq_stores_id_merchant UNIQUE (store_id, merchant_id),
        CONSTRAINT fk_stores_merchant FOREIGN KEY (merchant_id) REFERENCES dbo.Merchants(merchant_id),
        CONSTRAINT ck_stores_status CHECK (store_status IN (N'ACTIVE', N'INACTIVE', N'VACATION')),
        CONSTRAINT ck_stores_latitude CHECK (latitude IS NULL OR latitude BETWEEN -90 AND 90),
        CONSTRAINT ck_stores_longitude CHECK (longitude IS NULL OR longitude BETWEEN -180 AND 180)
    );
END;
GO

IF OBJECT_ID(N'dbo.StoreHours', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.StoreHours (
        store_id BIGINT NOT NULL,
        weekday TINYINT NOT NULL,
        open_time TIME(0) NULL,
        close_time TIME(0) NULL,
        is_closed BIT NOT NULL CONSTRAINT df_store_hours_closed DEFAULT 0,
        CONSTRAINT pk_store_hours PRIMARY KEY (store_id, weekday),
        CONSTRAINT fk_store_hours_store FOREIGN KEY (store_id) REFERENCES dbo.Stores(store_id),
        CONSTRAINT ck_store_hours_weekday CHECK (weekday BETWEEN 1 AND 7),
        CONSTRAINT ck_store_hours_time CHECK (is_closed = 1 OR (open_time IS NOT NULL AND close_time IS NOT NULL))
    );
END;
GO

IF OBJECT_ID(N'dbo.StoreDeliveryAreas', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.StoreDeliveryAreas (
        delivery_area_id BIGINT IDENTITY(1,1) NOT NULL,
        store_id BIGINT NOT NULL,
        area_name NVARCHAR(120) NOT NULL,
        area_name_ar NVARCHAR(120) NULL,
        delivery_fee DECIMAL(12,2) NOT NULL CONSTRAINT df_store_delivery_areas_fee DEFAULT 0,
        minimum_order_amount DECIMAL(12,2) NOT NULL CONSTRAINT df_store_delivery_areas_minimum DEFAULT 0,
        is_active BIT NOT NULL CONSTRAINT df_store_delivery_areas_active DEFAULT 1,
        CONSTRAINT pk_store_delivery_areas PRIMARY KEY (delivery_area_id),
        CONSTRAINT uq_store_delivery_areas_store_area UNIQUE (store_id, area_name),
        CONSTRAINT fk_store_delivery_areas_store FOREIGN KEY (store_id) REFERENCES dbo.Stores(store_id),
        CONSTRAINT ck_store_delivery_areas_amounts CHECK (delivery_fee >= 0 AND minimum_order_amount >= 0)
    );
END;
GO

IF OBJECT_ID(N'dbo.StoreSpecialties', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.StoreSpecialties (
        store_id BIGINT NOT NULL,
        specialty NVARCHAR(100) NOT NULL,
        CONSTRAINT pk_store_specialties PRIMARY KEY (store_id, specialty),
        CONSTRAINT fk_store_specialties_store FOREIGN KEY (store_id) REFERENCES dbo.Stores(store_id)
    );
END;
GO

IF OBJECT_ID(N'dbo.StoreFollowers', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.StoreFollowers (
        user_id BIGINT NOT NULL,
        store_id BIGINT NOT NULL,
        followed_at DATETIME2(0) NOT NULL CONSTRAINT df_store_followers_followed DEFAULT SYSUTCDATETIME(),
        CONSTRAINT pk_store_followers PRIMARY KEY (user_id, store_id),
        CONSTRAINT fk_store_followers_user FOREIGN KEY (user_id) REFERENCES dbo.Users(user_id),
        CONSTRAINT fk_store_followers_store FOREIGN KEY (store_id) REFERENCES dbo.Stores(store_id)
    );
END;
GO

IF OBJECT_ID(N'dbo.Categories', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Categories (
        category_id INT IDENTITY(1,1) NOT NULL,
        parent_category_id INT NULL,
        category_name NVARCHAR(120) NOT NULL,
        category_name_ar NVARCHAR(120) NULL,
        slug NVARCHAR(120) NULL,
        division NVARCHAR(160) NULL,
        in_top_nav BIT NOT NULL DEFAULT 0,
        is_active BIT NOT NULL CONSTRAINT df_categories_active DEFAULT 1,
        CONSTRAINT pk_categories PRIMARY KEY (category_id),
        CONSTRAINT uq_categories_name_parent UNIQUE (category_name, parent_category_id),
        CONSTRAINT fk_categories_parent FOREIGN KEY (parent_category_id) REFERENCES dbo.Categories(category_id)
    );
END;
GO

IF OBJECT_ID(N'dbo.Products', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Products (
        product_id BIGINT IDENTITY(1,1) NOT NULL,
        store_id BIGINT NOT NULL,
        category_id INT NOT NULL,
        product_name NVARCHAR(200) NOT NULL,
        product_name_ar NVARCHAR(200) NULL,
        botanical_name NVARCHAR(200) NULL,
        description NVARCHAR(MAX) NULL,
        description_ar NVARCHAR(MAX) NULL,
        traits NVARCHAR(MAX) NULL,
        traits_ar NVARCHAR(MAX) NULL,
        retail_price DECIMAL(12,2) NOT NULL,
        list_price DECIMAL(12,2) NULL,
        wholesale_price DECIMAL(12,2) NULL,
        image_url NVARCHAR(1000) NULL,
        product_status NVARCHAR(20) NOT NULL CONSTRAINT df_products_status DEFAULT N'ACTIVE',
        created_at DATETIME2(0) NOT NULL CONSTRAINT df_products_created DEFAULT SYSUTCDATETIME(),
        updated_at DATETIME2(0) NOT NULL CONSTRAINT df_products_updated DEFAULT SYSUTCDATETIME(),
        CONSTRAINT pk_products PRIMARY KEY (product_id),
        CONSTRAINT uq_products_id_store UNIQUE (product_id, store_id),
        CONSTRAINT fk_products_store FOREIGN KEY (store_id) REFERENCES dbo.Stores(store_id),
        CONSTRAINT fk_products_category FOREIGN KEY (category_id) REFERENCES dbo.Categories(category_id),
        CONSTRAINT ck_products_retail_price CHECK (retail_price >= 0),
        CONSTRAINT ck_products_wholesale_price CHECK (wholesale_price IS NULL OR wholesale_price >= 0),
        CONSTRAINT ck_products_status CHECK (product_status IN (N'DRAFT', N'ACTIVE', N'INACTIVE', N'DISCONTINUED'))
    );
END;
GO

IF OBJECT_ID(N'dbo.Inventory', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Inventory (
        product_id BIGINT NOT NULL,
        quantity_on_hand INT NOT NULL CONSTRAINT df_inventory_quantity DEFAULT 0,
        low_stock_threshold INT NOT NULL CONSTRAINT df_inventory_threshold DEFAULT 5,
        updated_at DATETIME2(0) NOT NULL CONSTRAINT df_inventory_updated DEFAULT SYSUTCDATETIME(),
        CONSTRAINT pk_inventory PRIMARY KEY (product_id),
        CONSTRAINT fk_inventory_product FOREIGN KEY (product_id) REFERENCES dbo.Products(product_id),
        CONSTRAINT ck_inventory_quantity CHECK (quantity_on_hand >= 0),
        CONSTRAINT ck_inventory_threshold CHECK (low_stock_threshold >= 0)
    );
END;
GO

IF OBJECT_ID(N'dbo.Carts', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Carts (
        cart_id BIGINT IDENTITY(1,1) NOT NULL,
        user_id BIGINT NOT NULL,
        cart_status NVARCHAR(20) NOT NULL CONSTRAINT df_carts_status DEFAULT N'ACTIVE',
        created_at DATETIME2(0) NOT NULL CONSTRAINT df_carts_created DEFAULT SYSUTCDATETIME(),
        updated_at DATETIME2(0) NOT NULL CONSTRAINT df_carts_updated DEFAULT SYSUTCDATETIME(),
        CONSTRAINT pk_carts PRIMARY KEY (cart_id),
        CONSTRAINT fk_carts_user FOREIGN KEY (user_id) REFERENCES dbo.Users(user_id),
        CONSTRAINT ck_carts_status CHECK (cart_status IN (N'ACTIVE', N'CHECKED_OUT', N'ABANDONED'))
    );
END;
GO

IF OBJECT_ID(N'dbo.CartItems', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.CartItems (
        cart_item_id BIGINT IDENTITY(1,1) NOT NULL,
        cart_id BIGINT NOT NULL,
        product_id BIGINT NOT NULL,
        quantity INT NOT NULL,
        CONSTRAINT pk_cart_items PRIMARY KEY (cart_item_id),
        CONSTRAINT uq_cart_items_cart_product UNIQUE (cart_id, product_id),
        CONSTRAINT fk_cart_items_cart FOREIGN KEY (cart_id) REFERENCES dbo.Carts(cart_id),
        CONSTRAINT fk_cart_items_product FOREIGN KEY (product_id) REFERENCES dbo.Products(product_id),
        CONSTRAINT ck_cart_items_quantity CHECK (quantity > 0)
    );
END;
GO

IF OBJECT_ID(N'dbo.Orders', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Orders (
        order_id BIGINT IDENTITY(1,1) NOT NULL,
        order_number NVARCHAR(40) NOT NULL,
        user_id BIGINT NOT NULL,
        shipping_address_id BIGINT NULL,
        order_status NVARCHAR(24) NOT NULL CONSTRAINT df_orders_status DEFAULT N'PENDING_PAYMENT',
        subtotal DECIMAL(12,2) NOT NULL,
        discount_amount DECIMAL(12,2) NOT NULL CONSTRAINT df_orders_discount DEFAULT 0,
        shipping_amount DECIMAL(12,2) NOT NULL CONSTRAINT df_orders_shipping DEFAULT 0,
        tax_amount DECIMAL(12,2) NOT NULL CONSTRAINT df_orders_tax DEFAULT 0,
        total_amount DECIMAL(12,2) NOT NULL,
        ship_to_name_snapshot NVARCHAR(200) NOT NULL,
        ship_to_phone_snapshot NVARCHAR(40) NOT NULL,
        ship_to_address_snapshot NVARCHAR(500) NOT NULL,
        ship_to_city_snapshot NVARCHAR(120) NOT NULL,
        ship_to_country_snapshot NVARCHAR(120) NOT NULL,
        created_at DATETIME2(0) NOT NULL CONSTRAINT df_orders_created DEFAULT SYSUTCDATETIME(),
        CONSTRAINT pk_orders PRIMARY KEY (order_id),
        CONSTRAINT uq_orders_number UNIQUE (order_number),
        CONSTRAINT uq_orders_id_user UNIQUE (order_id, user_id),
        CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES dbo.Users(user_id),
        CONSTRAINT fk_orders_address_user FOREIGN KEY (shipping_address_id, user_id) REFERENCES dbo.Addresses(address_id, user_id),
        CONSTRAINT ck_orders_status CHECK (order_status IN (N'PENDING_PAYMENT', N'PAID', N'PARTIALLY_FULFILLED', N'COMPLETED', N'CANCELLED', N'REFUNDED')),
        CONSTRAINT ck_orders_amounts CHECK (subtotal >= 0 AND discount_amount >= 0 AND shipping_amount >= 0 AND tax_amount >= 0 AND total_amount >= 0)
    );
END;
GO

IF OBJECT_ID(N'dbo.StoreOrders', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.StoreOrders (
        store_order_id BIGINT IDENTITY(1,1) NOT NULL,
        order_id BIGINT NOT NULL,
        store_id BIGINT NOT NULL,
        fulfillment_status NVARCHAR(20) NOT NULL CONSTRAINT df_store_orders_status DEFAULT N'NEW',
        store_subtotal DECIMAL(12,2) NOT NULL,
        discount_amount DECIMAL(12,2) NOT NULL CONSTRAINT df_store_orders_discount DEFAULT 0,
        shipping_amount DECIMAL(12,2) NOT NULL CONSTRAINT df_store_orders_shipping DEFAULT 0,
        tax_amount DECIMAL(12,2) NOT NULL CONSTRAINT df_store_orders_tax DEFAULT 0,
        store_total DECIMAL(12,2) NOT NULL,
        created_at DATETIME2(0) NOT NULL CONSTRAINT df_store_orders_created DEFAULT SYSUTCDATETIME(),
        CONSTRAINT pk_store_orders PRIMARY KEY (store_order_id),
        CONSTRAINT uq_store_orders_id_store UNIQUE (store_order_id, store_id),
        CONSTRAINT uq_store_orders_order_store UNIQUE (order_id, store_id),
        CONSTRAINT fk_store_orders_order FOREIGN KEY (order_id) REFERENCES dbo.Orders(order_id),
        CONSTRAINT fk_store_orders_store FOREIGN KEY (store_id) REFERENCES dbo.Stores(store_id),
        CONSTRAINT ck_store_orders_status CHECK (fulfillment_status IN (N'NEW', N'ACCEPTED', N'PACKING', N'IN_TRANSIT', N'DELIVERED', N'CANCELLED')),
        CONSTRAINT ck_store_orders_amounts CHECK (store_subtotal >= 0 AND discount_amount >= 0 AND shipping_amount >= 0 AND tax_amount >= 0 AND store_total >= 0)
    );
END;
GO

IF OBJECT_ID(N'dbo.OrderItems', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.OrderItems (
        order_item_id BIGINT IDENTITY(1,1) NOT NULL,
        store_order_id BIGINT NOT NULL,
        store_id BIGINT NOT NULL,
        product_id BIGINT NOT NULL,
        product_name_snapshot NVARCHAR(200) NOT NULL,
        quantity INT NOT NULL,
        unit_price_snapshot DECIMAL(12,2) NOT NULL,
        CONSTRAINT pk_order_items PRIMARY KEY (order_item_id),
        CONSTRAINT uq_order_items_store_order_product UNIQUE (store_order_id, product_id),
        CONSTRAINT fk_order_items_store_order FOREIGN KEY (store_order_id, store_id) REFERENCES dbo.StoreOrders(store_order_id, store_id),
        CONSTRAINT fk_order_items_product_store FOREIGN KEY (product_id, store_id) REFERENCES dbo.Products(product_id, store_id),
        CONSTRAINT ck_order_items_quantity CHECK (quantity > 0),
        CONSTRAINT ck_order_items_price CHECK (unit_price_snapshot >= 0)
    );
END;
GO

IF OBJECT_ID(N'dbo.Payments', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Payments (
        payment_id BIGINT IDENTITY(1,1) NOT NULL,
        order_id BIGINT NOT NULL,
        payment_method NVARCHAR(20) NOT NULL,
        payment_status NVARCHAR(20) NOT NULL CONSTRAINT df_payments_status DEFAULT N'PENDING',
        provider_reference NVARCHAR(200) NULL,
        card_last_four CHAR(4) NULL,
        amount DECIMAL(12,2) NOT NULL,
        created_at DATETIME2(0) NOT NULL CONSTRAINT df_payments_created DEFAULT SYSUTCDATETIME(),
        CONSTRAINT pk_payments PRIMARY KEY (payment_id),
        CONSTRAINT fk_payments_order FOREIGN KEY (order_id) REFERENCES dbo.Orders(order_id),
        CONSTRAINT ck_payments_method CHECK (payment_method IN (N'CARD', N'PAYPAL', N'GOOGLEPAY')),
        CONSTRAINT ck_payments_status CHECK (payment_status IN (N'PENDING', N'AUTHORIZED', N'PAID', N'FAILED', N'REFUNDED')),
        CONSTRAINT ck_payments_amount CHECK (amount >= 0),
        CONSTRAINT ck_payments_last_four CHECK (card_last_four IS NULL OR card_last_four NOT LIKE '%[^0-9]%')
    );
END;
GO

IF OBJECT_ID(N'dbo.Shipments', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Shipments (
        shipment_id BIGINT IDENTITY(1,1) NOT NULL,
        store_order_id BIGINT NOT NULL,
        carrier NVARCHAR(120) NULL,
        tracking_number NVARCHAR(120) NULL,
        shipment_status NVARCHAR(20) NOT NULL CONSTRAINT df_shipments_status DEFAULT N'PENDING',
        shipped_at DATETIME2(0) NULL,
        delivered_at DATETIME2(0) NULL,
        created_at DATETIME2(0) NOT NULL CONSTRAINT df_shipments_created DEFAULT SYSUTCDATETIME(),
        CONSTRAINT pk_shipments PRIMARY KEY (shipment_id),
        CONSTRAINT fk_shipments_store_order FOREIGN KEY (store_order_id) REFERENCES dbo.StoreOrders(store_order_id),
        CONSTRAINT ck_shipments_status CHECK (shipment_status IN (N'PENDING', N'PREPARING', N'IN_TRANSIT', N'DELIVERED', N'FAILED', N'RETURNED', N'CANCELLED'))
    );
END;
GO

IF OBJECT_ID(N'dbo.OrderStatusHistory', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.OrderStatusHistory (
        history_id BIGINT IDENTITY(1,1) NOT NULL,
        store_order_id BIGINT NOT NULL,
        changed_by_user_id BIGINT NULL,
        status NVARCHAR(20) NOT NULL,
        changed_at DATETIME2(0) NOT NULL CONSTRAINT df_order_status_history_changed DEFAULT SYSUTCDATETIME(),
        note NVARCHAR(1000) NULL,
        CONSTRAINT pk_order_status_history PRIMARY KEY (history_id),
        CONSTRAINT fk_order_status_history_store_order FOREIGN KEY (store_order_id) REFERENCES dbo.StoreOrders(store_order_id),
        CONSTRAINT fk_order_status_history_user FOREIGN KEY (changed_by_user_id) REFERENCES dbo.Users(user_id),
        CONSTRAINT ck_order_status_history_status CHECK (status IN (N'NEW', N'ACCEPTED', N'PACKING', N'IN_TRANSIT', N'DELIVERED', N'CANCELLED'))
    );
END;
GO

IF OBJECT_ID(N'dbo.Coupons', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Coupons (
        coupon_id BIGINT IDENTITY(1,1) NOT NULL,
        coupon_code NVARCHAR(60) NOT NULL,
        discount_type NVARCHAR(12) NOT NULL,
        discount_value DECIMAL(12,2) NOT NULL,
        minimum_order_amount DECIMAL(12,2) NOT NULL CONSTRAINT df_coupons_minimum DEFAULT 0,
        starts_at DATETIME2(0) NULL,
        expires_at DATETIME2(0) NULL,
        is_active BIT NOT NULL CONSTRAINT df_coupons_active DEFAULT 1,
        CONSTRAINT pk_coupons PRIMARY KEY (coupon_id),
        CONSTRAINT uq_coupons_code UNIQUE (coupon_code),
        CONSTRAINT ck_coupons_type CHECK (discount_type IN (N'PERCENT', N'FIXED')),
        CONSTRAINT ck_coupons_value CHECK (discount_value > 0 AND (discount_type <> N'PERCENT' OR discount_value <= 100)),
        CONSTRAINT ck_coupons_minimum CHECK (minimum_order_amount >= 0),
        CONSTRAINT ck_coupons_dates CHECK (starts_at IS NULL OR expires_at IS NULL OR starts_at <= expires_at)
    );
END;
GO

IF OBJECT_ID(N'dbo.CouponRedemptions', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.CouponRedemptions (
        redemption_id BIGINT IDENTITY(1,1) NOT NULL,
        coupon_id BIGINT NOT NULL,
        user_id BIGINT NOT NULL,
        order_id BIGINT NOT NULL,
        discount_amount DECIMAL(12,2) NOT NULL,
        redeemed_at DATETIME2(0) NOT NULL CONSTRAINT df_coupon_redemptions_date DEFAULT SYSUTCDATETIME(),
        CONSTRAINT pk_coupon_redemptions PRIMARY KEY (redemption_id),
        CONSTRAINT uq_coupon_redemptions_order UNIQUE (order_id),
        CONSTRAINT fk_coupon_redemptions_coupon FOREIGN KEY (coupon_id) REFERENCES dbo.Coupons(coupon_id),
        CONSTRAINT fk_coupon_redemptions_user FOREIGN KEY (user_id) REFERENCES dbo.Users(user_id),
        CONSTRAINT fk_coupon_redemptions_order_user FOREIGN KEY (order_id, user_id) REFERENCES dbo.Orders(order_id, user_id),
        CONSTRAINT ck_coupon_redemptions_discount CHECK (discount_amount >= 0)
    );
END;
GO

IF OBJECT_ID(N'dbo.WholesaleOrders', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.WholesaleOrders (
        wholesale_order_id BIGINT IDENTITY(1,1) NOT NULL,
        buyer_merchant_id BIGINT NOT NULL,
        seller_merchant_id BIGINT NOT NULL,
        store_id BIGINT NOT NULL,
        wholesale_status NVARCHAR(20) NOT NULL CONSTRAINT df_wholesale_orders_status DEFAULT N'NEW',
        delivery_address_snapshot NVARCHAR(1000) NOT NULL,
        payment_method NVARCHAR(20) NULL,
        total_amount DECIMAL(12,2) NOT NULL,
        created_at DATETIME2(0) NOT NULL CONSTRAINT df_wholesale_orders_created DEFAULT SYSUTCDATETIME(),
        CONSTRAINT pk_wholesale_orders PRIMARY KEY (wholesale_order_id),
        CONSTRAINT uq_wholesale_orders_id_store UNIQUE (wholesale_order_id, store_id),
        CONSTRAINT fk_wholesale_orders_buyer FOREIGN KEY (buyer_merchant_id) REFERENCES dbo.Merchants(merchant_id),
        CONSTRAINT fk_wholesale_orders_seller_store FOREIGN KEY (store_id, seller_merchant_id) REFERENCES dbo.Stores(store_id, merchant_id),
        CONSTRAINT ck_wholesale_orders_different_merchants CHECK (buyer_merchant_id <> seller_merchant_id),
        CONSTRAINT ck_wholesale_orders_status CHECK (wholesale_status IN (N'NEW', N'ACCEPTED', N'REJECTED', N'PACKING', N'IN_TRANSIT', N'DELIVERED', N'CANCELLED')),
        CONSTRAINT ck_wholesale_orders_total CHECK (total_amount >= 0)
    );
END;
GO

IF OBJECT_ID(N'dbo.WholesaleOrderItems', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.WholesaleOrderItems (
        wholesale_item_id BIGINT IDENTITY(1,1) NOT NULL,
        wholesale_order_id BIGINT NOT NULL,
        store_id BIGINT NOT NULL,
        product_id BIGINT NOT NULL,
        quantity INT NOT NULL,
        unit_price_snapshot DECIMAL(12,2) NOT NULL,
        CONSTRAINT pk_wholesale_order_items PRIMARY KEY (wholesale_item_id),
        CONSTRAINT uq_wholesale_order_items_order_product UNIQUE (wholesale_order_id, product_id),
        CONSTRAINT fk_wholesale_order_items_order_store FOREIGN KEY (wholesale_order_id, store_id) REFERENCES dbo.WholesaleOrders(wholesale_order_id, store_id),
        CONSTRAINT fk_wholesale_order_items_product_store FOREIGN KEY (product_id, store_id) REFERENCES dbo.Products(product_id, store_id),
        CONSTRAINT ck_wholesale_order_items_quantity CHECK (quantity > 0),
        CONSTRAINT ck_wholesale_order_items_price CHECK (unit_price_snapshot >= 0)
    );
END;
GO

IF OBJECT_ID(N'dbo.MerchantTickets', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.MerchantTickets (
        ticket_id BIGINT IDENTITY(1,1) NOT NULL,
        store_id BIGINT NOT NULL,
        store_order_id BIGINT NULL,
        subject NVARCHAR(200) NOT NULL,
        department NVARCHAR(100) NOT NULL,
        priority NVARCHAR(12) NOT NULL CONSTRAINT df_merchant_tickets_priority DEFAULT N'NORMAL',
        ticket_status NVARCHAR(16) NOT NULL CONSTRAINT df_merchant_tickets_status DEFAULT N'OPEN',
        message NVARCHAR(MAX) NOT NULL,
        created_at DATETIME2(0) NOT NULL CONSTRAINT df_merchant_tickets_created DEFAULT SYSUTCDATETIME(),
        CONSTRAINT pk_merchant_tickets PRIMARY KEY (ticket_id),
        CONSTRAINT fk_merchant_tickets_store FOREIGN KEY (store_id) REFERENCES dbo.Stores(store_id),
        CONSTRAINT fk_merchant_tickets_order_store FOREIGN KEY (store_order_id, store_id) REFERENCES dbo.StoreOrders(store_order_id, store_id),
        CONSTRAINT ck_merchant_tickets_priority CHECK (priority IN (N'LOW', N'NORMAL', N'HIGH', N'URGENT')),
        CONSTRAINT ck_merchant_tickets_status CHECK (ticket_status IN (N'OPEN', N'IN_PROGRESS', N'RESOLVED', N'CLOSED'))
    );
END;
GO

IF OBJECT_ID(N'dbo.SystemSettings', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.SystemSettings (
        setting_key NVARCHAR(100) NOT NULL,
        setting_value NVARCHAR(MAX) NULL,
        updated_by_user_id BIGINT NULL,
        updated_at DATETIME2(0) NOT NULL CONSTRAINT df_system_settings_updated DEFAULT SYSUTCDATETIME(),
        CONSTRAINT pk_system_settings PRIMARY KEY (setting_key),
        CONSTRAINT fk_system_settings_user FOREIGN KEY (updated_by_user_id) REFERENCES dbo.Users(user_id)
    );
END;
GO

IF OBJECT_ID(N'dbo.AdminAuditLog', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.AdminAuditLog (
        audit_id BIGINT IDENTITY(1,1) NOT NULL,
        user_id BIGINT NOT NULL,
        action NVARCHAR(100) NOT NULL,
        entity_type NVARCHAR(100) NOT NULL,
        entity_id BIGINT NULL,
        details NVARCHAR(MAX) NULL,
        created_at DATETIME2(0) NOT NULL CONSTRAINT df_admin_audit_log_created DEFAULT SYSUTCDATETIME(),
        CONSTRAINT pk_admin_audit_log PRIMARY KEY (audit_id),
        CONSTRAINT fk_admin_audit_log_user FOREIGN KEY (user_id) REFERENCES dbo.Users(user_id)
    );
END;
GO

IF NOT EXISTS (SELECT 1 FROM dbo.Roles WHERE role_name = N'CUSTOMER')
    INSERT INTO dbo.Roles (role_name) VALUES (N'CUSTOMER');
IF NOT EXISTS (SELECT 1 FROM dbo.Roles WHERE role_name = N'MERCHANT')
    INSERT INTO dbo.Roles (role_name) VALUES (N'MERCHANT');
IF NOT EXISTS (SELECT 1 FROM dbo.Roles WHERE role_name = N'ADMIN')
    INSERT INTO dbo.Roles (role_name) VALUES (N'ADMIN');
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'ux_carts_one_active_per_user' AND object_id = OBJECT_ID(N'dbo.Carts'))
    CREATE UNIQUE INDEX ux_carts_one_active_per_user ON dbo.Carts(user_id) WHERE cart_status = N'ACTIVE';
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'ix_products_store_status' AND object_id = OBJECT_ID(N'dbo.Products'))
    CREATE INDEX ix_products_store_status ON dbo.Products(store_id, product_status) INCLUDE (category_id, product_name, retail_price);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'UX_CategorySlug' AND object_id = OBJECT_ID(N'dbo.Categories'))
    CREATE UNIQUE INDEX UX_CategorySlug ON dbo.Categories(slug) WHERE slug IS NOT NULL;
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'ix_orders_user_created' AND object_id = OBJECT_ID(N'dbo.Orders'))
    CREATE INDEX ix_orders_user_created ON dbo.Orders(user_id, created_at DESC) INCLUDE (order_status, total_amount);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'ix_store_orders_store_status' AND object_id = OBJECT_ID(N'dbo.StoreOrders'))
    CREATE INDEX ix_store_orders_store_status ON dbo.StoreOrders(store_id, fulfillment_status, created_at DESC);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'ix_order_items_store_order' AND object_id = OBJECT_ID(N'dbo.OrderItems'))
    CREATE INDEX ix_order_items_store_order ON dbo.OrderItems(store_order_id) INCLUDE (product_id, quantity, unit_price_snapshot);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'ix_payments_order_status' AND object_id = OBJECT_ID(N'dbo.Payments'))
    CREATE INDEX ix_payments_order_status ON dbo.Payments(order_id, payment_status, created_at DESC);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'ix_shipments_tracking' AND object_id = OBJECT_ID(N'dbo.Shipments'))
    CREATE INDEX ix_shipments_tracking ON dbo.Shipments(tracking_number) WHERE tracking_number IS NOT NULL;
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'ix_merchant_tickets_store_status' AND object_id = OBJECT_ID(N'dbo.MerchantTickets'))
    CREATE INDEX ix_merchant_tickets_store_status ON dbo.MerchantTickets(store_id, ticket_status, created_at DESC);
GO

PRINT N'AgrismartDB schema setup completed.';
GO

GO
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
GO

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
GO
IF OBJECT_ID('dbo.OperationsHistory','U') IS NULL
 CREATE TABLE dbo.OperationsHistory(Revision int NOT NULL PRIMARY KEY, Editor bigint NOT NULL, SavedUtc datetime2 NOT NULL, Document nvarchar(max) NOT NULL);
IF COL_LENGTH('dbo.Orders','DeliveryRegion') IS NULL ALTER TABLE dbo.Orders ADD DeliveryRegion nvarchar(40) NULL;
IF COL_LENGTH('dbo.Orders','QuotedCarrier') IS NULL ALTER TABLE dbo.Orders ADD QuotedCarrier nvarchar(120) NULL;
IF COL_LENGTH('dbo.Orders','PaymentDeadline') IS NULL ALTER TABLE dbo.Orders ADD PaymentDeadline datetime2 NULL;
IF COL_LENGTH('dbo.Orders','CustomerCancellation') IS NULL ALTER TABLE dbo.Orders ADD CustomerCancellation bit NULL;
IF COL_LENGTH('dbo.StoreOrders','PlatformCommission') IS NULL ALTER TABLE dbo.StoreOrders ADD PlatformCommission decimal(12,2) NULL;
IF COL_LENGTH('dbo.StoreOrders','CommissionPercent') IS NULL ALTER TABLE dbo.StoreOrders ADD CommissionPercent decimal(5,2) NULL;
GO
