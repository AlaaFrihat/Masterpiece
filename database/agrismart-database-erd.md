# Agrismart Database ERD

## Scope and assumptions

This is the final proposed relational design for the three Agrismart workflows: customer ordering, merchant/store operations, and administration. It is designed to support SQL implementation. The project currently stores most application data in browser `localStorage`; payment and delivery are demo flows, so this ERD describes the database-backed target rather than an existing database.

The key business rule is store-level fulfillment:

- Every product belongs to exactly one store.
- A customer order can contain products from multiple stores.
- The customer order is split into one `STORE_ORDERS` record per participating store.
- Every order item must belong to both its store order and that same store. Composite foreign keys enforce this.
- Each store order can be fulfilled and shipped independently.

## ERD

```mermaid
erDiagram
    USERS ||--o{ USER_ROLES : assigned
    ROLES ||--o{ USER_ROLES : grants
    USERS ||--o| MERCHANTS : owns_business_profile
    USERS ||--o{ ADDRESSES : saves
    USERS ||--o{ USER_PAYMENT_METHODS : saves_payment_token

    MERCHANTS ||--o{ STORES : owns
    MERCHANTS ||--o{ MERCHANT_PAYOUT_ACCOUNTS : receives_payouts
    STORES ||--o{ PRODUCTS : lists
    STORES ||--o{ STORE_HOURS : schedules
    STORES ||--o{ STORE_DELIVERY_AREAS : serves
    STORES ||--o{ STORE_SPECIALTIES : has
    USERS ||--o{ STORE_FOLLOWERS : follows
    STORES ||--o{ STORE_FOLLOWERS : followed_by
    CATEGORIES ||--o{ PRODUCTS : classifies
    PRODUCTS ||--o| INVENTORY : stocked_at_store

    USERS ||--o{ CARTS : owns
    CARTS ||--o{ CART_ITEMS : contains
    PRODUCTS ||--o{ CART_ITEMS : selected

    USERS ||--o{ ORDERS : places
    ADDRESSES o|--o{ ORDERS : address_reference
    ORDERS ||--|{ STORE_ORDERS : split_by_store
    STORES ||--o{ STORE_ORDERS : fulfills
    STORE_ORDERS ||--|{ ORDER_ITEMS : contains
    PRODUCTS ||--o{ ORDER_ITEMS : ordered
    ORDERS ||--o{ PAYMENTS : payment_attempts
    STORE_ORDERS ||--o{ SHIPMENTS : shipped_as
    STORE_ORDERS ||--o{ ORDER_STATUS_HISTORY : status_changes
    USERS o|--o{ ORDER_STATUS_HISTORY : changes_status

    COUPONS ||--o{ COUPON_REDEMPTIONS : redeemed
    USERS ||--o{ COUPON_REDEMPTIONS : uses
    ORDERS ||--o| COUPON_REDEMPTIONS : receives

    MERCHANTS ||--o{ WHOLESALE_ORDERS : buyer_merchant
    MERCHANTS ||--o{ WHOLESALE_ORDERS : seller_merchant
    STORES ||--o{ WHOLESALE_ORDERS : fulfills
    WHOLESALE_ORDERS ||--|{ WHOLESALE_ORDER_ITEMS : contains
    PRODUCTS ||--o{ WHOLESALE_ORDER_ITEMS : requested

    USERS ||--o{ ADMIN_AUDIT_LOG : performs
    USERS ||--o{ SYSTEM_SETTINGS : updates
    STORES ||--o{ MERCHANT_TICKETS : opens
    STORE_ORDERS o|--o{ MERCHANT_TICKETS : relates_to

    USERS {
        bigint user_id PK
        nvarchar email UK
        nvarchar password_hash
        nvarchar full_name
        nvarchar phone
        nvarchar account_status
        datetime2 created_at
    }
    ROLES {
        int role_id PK
        nvarchar role_name UK
    }
    USER_ROLES {
        bigint user_id PK, FK
        int role_id PK, FK
    }
    ADDRESSES {
        bigint address_id PK
        bigint user_id FK
        nvarchar recipient_name
        nvarchar phone
        nvarchar street
        nvarchar city
        nvarchar state
        nvarchar postal_code
        nvarchar country
        bit is_default
    }
    USER_PAYMENT_METHODS {
        bigint payment_method_id PK
        bigint user_id FK
        nvarchar method_type
        nvarchar provider_reference
        nvarchar brand
        nvarchar last_four
        bit is_active
        datetime2 created_at
    }
    MERCHANTS {
        bigint merchant_id PK
        bigint user_id FK, UK
        nvarchar business_name
        nvarchar business_type
        nvarchar registration_number
        nvarchar tax_number
        nvarchar approval_status
        datetime2 created_at
    }
    MERCHANT_PAYOUT_ACCOUNTS {
        bigint payout_account_id PK
        bigint merchant_id FK
        nvarchar method_type
        nvarchar bank_name
        varbinary encrypted_account_identifier
        nvarchar cliq_alias
        bit is_default
    }
    STORES {
        bigint store_id PK
        bigint merchant_id FK
        nvarchar store_name
        nvarchar address
        nvarchar city
        decimal latitude
        decimal longitude
        nvarchar store_status
    }
    STORE_HOURS {
        bigint store_id PK, FK
        tinyint weekday PK
        time open_time
        time close_time
        bit is_closed
    }
    STORE_DELIVERY_AREAS {
        bigint delivery_area_id PK
        bigint store_id FK
        string area_name
        decimal delivery_fee
        decimal minimum_order_amount
    }
    STORE_SPECIALTIES {
        bigint store_id PK, FK
        string specialty PK
    }
    STORE_FOLLOWERS {
        bigint user_id PK, FK
        bigint store_id PK, FK
        datetime2 followed_at
    }
    CATEGORIES {
        int category_id PK
        int parent_category_id FK
        nvarchar category_name
        bit is_active
    }
    PRODUCTS {
        bigint product_id PK
        bigint store_id FK
        int category_id FK
        nvarchar product_name
        nvarchar description
        decimal retail_price
        decimal wholesale_price
        nvarchar image_url
        nvarchar product_status
        datetime2 created_at
    }
    INVENTORY {
        bigint product_id PK, FK
        int quantity_on_hand
        int low_stock_threshold
        datetime2 updated_at
    }
    CARTS {
        bigint cart_id PK
        bigint user_id FK
        nvarchar cart_status
        datetime2 created_at
        datetime2 updated_at
    }
    CART_ITEMS {
        bigint cart_item_id PK
        bigint cart_id FK
        bigint product_id FK
        int quantity
    }
    ORDERS {
        bigint order_id PK
        bigint user_id FK
        bigint shipping_address_id FK
        nvarchar order_status
        decimal subtotal
        decimal discount_amount
        decimal shipping_amount
        decimal tax_amount
        decimal total_amount
        nvarchar ship_to_name_snapshot
        nvarchar ship_to_phone_snapshot
        nvarchar ship_to_address_snapshot
        nvarchar ship_to_city_snapshot
        nvarchar ship_to_country_snapshot
        datetime2 created_at
    }
    STORE_ORDERS {
        bigint store_order_id PK
        bigint order_id FK
        bigint store_id FK
        nvarchar fulfillment_status
        decimal store_subtotal
        decimal discount_amount
        decimal shipping_amount
        decimal tax_amount
        decimal store_total
        datetime2 created_at
    }
    ORDER_ITEMS {
        bigint order_item_id PK
        bigint store_order_id FK
        bigint store_id FK
        bigint product_id FK
        nvarchar product_name_snapshot
        int quantity
        decimal unit_price_snapshot
    }
    PAYMENTS {
        bigint payment_id PK
        bigint order_id FK
        nvarchar payment_method
        nvarchar payment_status
        nvarchar provider_reference
        nvarchar card_last_four
        decimal amount
        datetime2 created_at
    }
    SHIPMENTS {
        bigint shipment_id PK
        bigint store_order_id FK
        nvarchar carrier
        nvarchar tracking_number
        nvarchar shipment_status
        datetime2 shipped_at
        datetime2 delivered_at
    }
    ORDER_STATUS_HISTORY {
        bigint history_id PK
        bigint store_order_id FK
        bigint changed_by_user_id FK
        nvarchar status
        datetime2 changed_at
        nvarchar note
    }
    COUPONS {
        bigint coupon_id PK
        nvarchar coupon_code UK
        nvarchar discount_type
        decimal discount_value
        decimal minimum_order_amount
        datetime2 starts_at
        datetime2 expires_at
        bit is_active
    }
    COUPON_REDEMPTIONS {
        bigint redemption_id PK
        bigint coupon_id FK
        bigint user_id FK
        bigint order_id FK, UK
        decimal discount_amount
        datetime2 redeemed_at
    }
    WHOLESALE_ORDERS {
        bigint wholesale_order_id PK
        bigint buyer_merchant_id FK
        bigint seller_merchant_id FK
        bigint store_id FK
        nvarchar wholesale_status
        decimal total_amount
        datetime2 created_at
    }
    WHOLESALE_ORDER_ITEMS {
        bigint wholesale_item_id PK
        bigint wholesale_order_id FK
        bigint store_id FK
        bigint product_id FK
        int quantity
        decimal unit_price_snapshot
    }
    ADMIN_AUDIT_LOG {
        bigint audit_id PK
        bigint user_id FK
        nvarchar action
        nvarchar entity_type
        bigint entity_id
        datetime2 created_at
    }
    SYSTEM_SETTINGS {
        nvarchar setting_key PK
        nvarchar setting_value
        bigint updated_by_user_id FK
        datetime2 updated_at
    }
    MERCHANT_TICKETS {
        bigint ticket_id PK
        bigint store_id FK
        bigint store_order_id FK
        nvarchar subject
        nvarchar department
        nvarchar priority
        nvarchar ticket_status
        nvarchar message
        datetime2 created_at
    }
```

## Important SQL constraints

1. `STORES` has `UNIQUE (store_id, merchant_id)` so a store can be referenced together with its owner.
2. `PRODUCTS` has `UNIQUE (product_id, store_id)` so a product can be referenced together with its owning store.
3. `STORE_ORDERS` has `UNIQUE (store_order_id, store_id)` and `UNIQUE (order_id, store_id)` so order items can be checked against their store and one customer order has at most one suborder per store.
4. `ORDER_ITEMS` has composite foreign keys:
   - `(store_order_id, store_id)` references `STORE_ORDERS(store_order_id, store_id)`.
   - `(product_id, store_id)` references `PRODUCTS(product_id, store_id)`.
   This prevents a store order from containing another store's product.
5. `ORDER_ITEMS` has `UNIQUE (store_order_id, product_id)`; quantity captures repeated units of the same product.
6. `INVENTORY.product_id` is both primary key and foreign key because each product record represents one store's listing and stock. If the same listing must be stocked across multiple physical branches, change inventory to a composite `(store_id, product_id)` key and model branches as stores/locations.
7. `ORDERS` preserves shipping-address snapshots and `ORDER_ITEMS` preserves product-name/price snapshots so historical orders remain accurate after profile or catalog edits.
8. Store owners are determined through `STORE_ORDERS.store_id -> STORES.merchant_id`; merchant id is not duplicated in `STORE_ORDERS`, avoiding mismatched store/merchant ownership.
9. `WHOLESALE_ORDERS` has `UNIQUE (wholesale_order_id, store_id)` and a composite foreign key `(store_id, seller_merchant_id)` to `STORES(store_id, merchant_id)`, so the seller must own the fulfilling store. `WHOLESALE_ORDER_ITEMS` includes `store_id` and has composite foreign keys to both the wholesale order and `PRODUCTS(store_id, product_id)`, so wholesale items must come from that store.
10. Card details are not stored; `card_last_four` is optional display metadata only. Payment provider tokens/references should follow the payment provider's integration requirements.
11. `STORE_FOLLOWERS` uses a composite primary key `(user_id, store_id)` so a user can follow a store once and follow multiple stores.
12. Saved payment methods contain only provider references and display metadata; never store a full card number, expiry security code, or wallet credentials.
13. Store-level order totals (subtotal, discount, shipping, tax, total) belong on `STORE_ORDERS` because each store fulfills independently; parent `ORDERS` totals are the checkout-level aggregate.

## Current-project scope notes

- The existing project is a front-end prototype; its `localStorage` records are not database tables or authoritative production data.
- Payment and delivery currently produce demo records. `PAYMENTS`, `SHIPMENTS`, and status history are target tables for future integration.
- The public customer contact form launches an email app and is not modeled as a saved support ticket. Merchant support tickets are modeled separately below.
- Merchant support tickets and admin settings are persisted in `localStorage`; they are represented as `MERCHANT_TICKETS` and `SYSTEM_SETTINGS` for the database-backed target.
- Store hours, delivery areas, specialties, and storefront details are modeled per store, rather than shared across all stores owned by one merchant.
- Saved card and wallet display metadata is stored in browser storage; `USER_PAYMENT_METHODS` represents a production-safe provider-token reference, not raw payment credentials.
- Merchant payout settings are stored in the browser prototype; `MERCHANT_PAYOUT_ACCOUNTS` stores payout identifiers as encrypted bytes, with the encryption key managed outside the database.
- Store follows currently toggle in page memory only. `STORE_FOLLOWERS` is included so follow relationships can persist per user and store after database integration.
- Store/product review cards are demo content. Add `REVIEWS` only when a real review submission and moderation flow is in scope.
- SQL types shown use SQL Server naming (`bigint`, `nvarchar`, `datetime2`, `bit`) for the planned DDL direction; implementation should be checked against the actual SQL Server version and deployment needs.
