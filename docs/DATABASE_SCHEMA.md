# Database Schema & Relational Specifications
## New Kharel Kirana Pasal

---

## 1. Schema Tables

### `shop_settings`
Singleton configuration for store identity and counter operations.
- `id` (UUID, Primary Key)
- `shop_name` (TEXT): 'New Kharel Kirana Pasal'
- `shop_name_nepali` (TEXT): 'न्यु खरेल किराना पसल'
- `address` (TEXT): 'Tulsipur-9, Beluwa, Dang, Nepal'
- `landmark` (TEXT): 'Pulchowk, Pateya Khola Pul pachhi Dhakeri/Doghre jane bato, left side'
- `phone` (TEXT): '9848113881'
- `whatsapp` (TEXT): '9848113881'
- `opening_time` (TEXT): '06:30 AM'
- `closing_time` (TEXT): '07:30 PM'
- `weekly_off_notes` (TEXT): 'Open daily 6:30 AM – 7:30 PM (Saturday hours may vary)'
- `currency` (TEXT): 'NPR'
- `currency_symbol` (TEXT): 'रु.'
- `pickup_instructions` (TEXT): Counter pickup instructions
- `is_accepting_orders` (BOOLEAN): Store open/closed flag
- `min_order_amount` (NUMERIC): Default रु. 50.00

### `categories`
Product departments (Rice & Grains, Pulses, Cooking Oils, Spices, Flours, Tea & Sugar, Snacks, Beverages, Puja, Cleaning).
- `id` (UUID, Primary Key)
- `name` (TEXT, Unique)
- `nepali_name` (TEXT)
- `slug` (TEXT, Unique)
- `description` (TEXT)
- `icon_name` (TEXT)
- `display_order` (INTEGER)
- `is_active` (BOOLEAN)

### `products`
Individual grocery SKUs with multi-unit support.
- `id` (UUID, Primary Key)
- `category_id` (UUID, Foreign Key → `categories.id`)
- `sku` (TEXT, Unique)
- `name` (TEXT)
- `nepali_name` (TEXT)
- `description` (TEXT)
- `price` (NUMERIC, CHECK price >= 0)
- `discount_price` (NUMERIC, Nullable)
- `unit` (TEXT): 'kg', 'g', 'bori', 'litre', 'ml', 'packet', 'piece', 'bottle', 'dozen'
- `stock_quantity` (INTEGER, CHECK stock_quantity >= 0)
- `low_stock_threshold` (INTEGER, CHECK low_stock_threshold >= 0)
- `is_featured` (BOOLEAN)
- `is_active` (BOOLEAN)
- `image_url` (TEXT)
- `created_at` (TIMESTAMPTZ)
- `updated_at` (TIMESTAMPTZ)

### `inventory_logs`
Immutable audit log tracking every inventory change.
- `id` (UUID, Primary Key)
- `product_id` (UUID, Foreign Key → `products.id`)
- `change_quantity` (INTEGER): Positive (restock) or negative (deduct)
- `balance_after` (INTEGER)
- `movement_type` (ENUM): 'restock', 'order_deduct', 'order_cancel_restock', 'damaged', 'expired', 'manual_adjustment'
- `notes` (TEXT)
- `performed_by` (TEXT)
- `created_at` (TIMESTAMPTZ)

### `orders`
Shop pickup customer orders.
- `id` (UUID, Primary Key)
- `order_number` (TEXT, Unique): e.g. 'NKP-2026-0001'
- `customer_name` (TEXT)
- `customer_phone` (TEXT)
- `customer_notes` (TEXT)
- `subtotal` (NUMERIC)
- `total_amount` (NUMERIC)
- `status` (ENUM): 'pending', 'confirmed', 'preparing', 'ready_for_pickup', 'completed', 'cancelled'
- `payment_status` (ENUM): 'unpaid', 'paid', 'refunded'
- `payment_method` (TEXT): 'CASH_AT_SHOP'
- `pickup_verified_at` (TIMESTAMPTZ)
- `cancelled_reason` (TEXT)
- `created_at` (TIMESTAMPTZ)
- `updated_at` (TIMESTAMPTZ)

### `order_items`
Price-snapshotted line items for orders.
- `id` (UUID, Primary Key)
- `order_id` (UUID, Foreign Key → `orders.id`)
- `product_id` (UUID, Foreign Key → `products.id`)
- `product_name` (TEXT)
- `unit` (TEXT)
- `unit_price` (NUMERIC)
- `quantity` (INTEGER)
- `subtotal` (NUMERIC)

### `order_status_history`
Lifecycle log for customer order tracking.
- `id` (UUID, Primary Key)
- `order_id` (UUID, Foreign Key → `orders.id`)
- `status` (ENUM)
- `notes` (TEXT)
- `updated_by` (TEXT)
- `created_at` (TIMESTAMPTZ)

---

## 2. Stored Procedures & Transactions

### `place_pickup_order(order_number, customer_name, customer_phone, customer_notes, items)`
Executes within a PostgreSQL transaction:
1. Validates `shop_settings.is_accepting_orders = TRUE`.
2. Inserts an order shell.
3. For each item:
   - Obtains a `FOR UPDATE` row lock on `products`.
   - Checks `stock_quantity >= requested_qty`.
   - Computes verified item subtotal using `COALESCE(discount_price, price)`.
   - Decrements `products.stock_quantity`.
   - Inserts row into `inventory_logs` with type `'order_deduct'`.
   - Inserts row into `order_items`.
4. Computes order total and appends initial status history.
5. Returns order ID or raises exception if stock is insufficient.

### `cancel_order_and_restore_stock(order_id, reason, cancelled_by)`
1. Obtains a `FOR UPDATE` lock on `orders`.
2. Validates order is not already `'completed'` or `'cancelled'`.
3. For each `order_items` row:
   - Increments `products.stock_quantity`.
   - Inserts row into `inventory_logs` with type `'order_cancel_restock'`.
4. Updates order status to `'cancelled'`.
