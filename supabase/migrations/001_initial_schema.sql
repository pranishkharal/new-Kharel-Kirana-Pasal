-- ============================================================================
-- NEW KHAREL KIRANA PASAL — CORE DATABASE SCHEMA
-- Business: Tulsipur-9, Beluwa, Dang, Nepal
-- Direct Phone: 9848113881
-- Currency: NPR (रु.) | Fulfillment: Shop Pickup Only | Payment: Cash at Shop
-- ============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. ENUMS
DO $$ BEGIN
    CREATE TYPE user_role AS ENUM ('owner', 'admin', 'staff', 'cashier', 'customer');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE order_status AS ENUM ('pending', 'confirmed', 'preparing', 'ready_for_pickup', 'completed', 'cancelled');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE payment_status AS ENUM ('unpaid', 'paid', 'refunded');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE stock_movement_type AS ENUM ('restock', 'order_deduct', 'order_cancel_restock', 'damaged', 'expired', 'manual_adjustment');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 2. SHOP SETTINGS TABLE (Singleton Configuration)
CREATE TABLE IF NOT EXISTS shop_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shop_name TEXT NOT NULL DEFAULT 'New Kharel Kirana Pasal',
    shop_name_nepali TEXT NOT NULL DEFAULT 'न्यु खरेल किराना पसल',
    tagline TEXT NOT NULL DEFAULT '९ वर्षभन्दा बढीको स्थानीय विश्वसनीयता र गुणस्तरीय किराना सेवा',
    address TEXT NOT NULL DEFAULT 'Tulsipur-9, Beluwa, Dang, Nepal',
    landmark TEXT NOT NULL DEFAULT 'Pulchowk, Pateya Khola Pul pachhi Dhakeri/Doghre jane bato, left side (पतेया खोला पुल पछि दोगहरे जाने बाटो, देब्रे तर्फ)',
    phone TEXT NOT NULL DEFAULT '9848113881',
    whatsapp TEXT NOT NULL DEFAULT '9848113881',
    email TEXT DEFAULT NULL,
    opening_time TEXT NOT NULL DEFAULT '06:30 AM',
    closing_time TEXT NOT NULL DEFAULT '07:30 PM',
    weekly_off_notes TEXT NOT NULL DEFAULT 'Open daily 6:30 AM – 7:30 PM (Saturday hours subject to change, please call ahead)',
    currency TEXT NOT NULL DEFAULT 'NPR',
    currency_symbol TEXT NOT NULL DEFAULT 'रु.',
    pickup_instructions TEXT NOT NULL DEFAULT 'Please show your Order Number and Name at the counter. Inspect your packed items and pay cash.',
    is_accepting_orders BOOLEAN NOT NULL DEFAULT TRUE,
    min_order_amount NUMERIC(10, 2) NOT NULL DEFAULT 50.00,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. PROFILES / USERS
CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    phone TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    email TEXT,
    role user_role NOT NULL DEFAULT 'customer',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. CATEGORIES TABLE
CREATE TABLE IF NOT EXISTS categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL UNIQUE,
    nepali_name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    icon_name TEXT DEFAULT 'ShoppingBag',
    display_order INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. PRODUCTS TABLE
CREATE TABLE IF NOT EXISTS products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category_id UUID NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
    sku TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    nepali_name TEXT,
    description TEXT,
    price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
    discount_price NUMERIC(10, 2) CHECK (discount_price IS NULL OR discount_price < price),
    unit TEXT NOT NULL, -- 'kg', 'g', 'litre', 'ml', 'packet', 'piece', 'bori', 'dozen'
    stock_quantity INTEGER NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
    low_stock_threshold INTEGER NOT NULL DEFAULT 5 CHECK (low_stock_threshold >= 0),
    is_featured BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    image_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for fast browsing and searching
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_active ON products(is_active);
CREATE INDEX IF NOT EXISTS idx_products_featured ON products(is_featured);
CREATE INDEX IF NOT EXISTS idx_products_name_trgm ON products(name);

-- 6. INVENTORY / STOCK LOGS
CREATE TABLE IF NOT EXISTS inventory_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    change_quantity INTEGER NOT NULL,
    balance_after INTEGER NOT NULL,
    movement_type stock_movement_type NOT NULL,
    notes TEXT,
    performed_by TEXT DEFAULT 'system',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_inventory_product ON inventory_logs(product_id);

-- 7. ORDERS TABLE (Shop Pickup Only, Cash at Counter)
CREATE TABLE IF NOT EXISTS orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_number TEXT UNIQUE NOT NULL, -- e.g. 'NKP-2026-1001'
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    customer_notes TEXT,
    subtotal NUMERIC(10, 2) NOT NULL CHECK (subtotal >= 0),
    total_amount NUMERIC(10, 2) NOT NULL CHECK (total_amount >= 0),
    status order_status NOT NULL DEFAULT 'pending',
    payment_status payment_status NOT NULL DEFAULT 'unpaid',
    payment_method TEXT NOT NULL DEFAULT 'CASH_AT_SHOP',
    pickup_verified_at TIMESTAMPTZ,
    cancelled_reason TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_number ON orders(order_number);
CREATE INDEX IF NOT EXISTS idx_orders_phone ON orders(customer_phone);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at DESC);

-- 8. ORDER ITEMS (Snapshotting price and name for audit immutability)
CREATE TABLE IF NOT EXISTS order_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id) ON DELETE SET NULL,
    product_name TEXT NOT NULL,
    unit TEXT NOT NULL,
    unit_price NUMERIC(10, 2) NOT NULL CHECK (unit_price >= 0),
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    subtotal NUMERIC(10, 2) NOT NULL CHECK (subtotal >= 0)
);

CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);

-- 9. ORDER STATUS HISTORY
CREATE TABLE IF NOT EXISTS order_status_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    status order_status NOT NULL,
    notes TEXT,
    updated_by TEXT DEFAULT 'customer',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_order_status_history ON order_status_history(order_id);

-- 10. AUDIT LOGS
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    action TEXT NOT NULL,
    entity TEXT NOT NULL,
    entity_id TEXT,
    payload JSONB,
    performed_by TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- ATOMIC STORED PROCEDURES
-- ============================================================================

-- Function to atomically deduct stock upon order placement
CREATE OR REPLACE FUNCTION place_pickup_order(
    p_order_number TEXT,
    p_customer_name TEXT,
    p_customer_phone TEXT,
    p_customer_notes TEXT,
    p_items JSONB -- Array of {product_id, quantity}
) RETURNS UUID AS $$
DECLARE
    v_order_id UUID;
    v_item JSONB;
    v_product RECORD;
    v_subtotal NUMERIC(10, 2) := 0;
    v_item_subtotal NUMERIC(10, 2);
    v_qty INT;
BEGIN
    -- Verify shop is accepting orders
    IF NOT EXISTS (SELECT 1 FROM shop_settings WHERE is_accepting_orders = TRUE) THEN
        RAISE EXCEPTION 'Shop is currently not accepting new orders';
    END IF;

    -- Create order shell
    INSERT INTO orders (
        order_number,
        customer_name,
        customer_phone,
        customer_notes,
        subtotal,
        total_amount,
        status,
        payment_status,
        payment_method
    ) VALUES (
        p_order_number,
        p_customer_name,
        p_customer_phone,
        p_customer_notes,
        0,
        0,
        'pending',
        'unpaid',
        'CASH_AT_SHOP'
    ) RETURNING id INTO v_order_id;

    -- Process each item with row-level locks
    FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
    LOOP
        v_qty := (v_item->>'quantity')::INT;
        
        -- Lock product row for atomic stock check
        SELECT * INTO v_product 
        FROM products 
        WHERE id = (v_item->>'product_id')::UUID 
        FOR UPDATE;

        IF NOT FOUND THEN
            RAISE EXCEPTION 'Product with ID % not found', v_item->>'product_id';
        END IF;

        IF NOT v_product.is_active THEN
            RAISE EXCEPTION 'Product "%" is currently inactive', v_product.name;
        END IF;

        IF v_product.stock_quantity < v_qty THEN
            RAISE EXCEPTION 'Insufficient stock for "%". Available: %, Requested: %', 
                v_product.name, v_product.stock_quantity, v_qty;
        END IF;

        -- Calculate price using official current DB price (anti-tamper)
        v_item_subtotal := COALESCE(v_product.discount_price, v_product.price) * v_qty;
        v_subtotal := v_subtotal + v_item_subtotal;

        -- Insert order item snapshot
        INSERT INTO order_items (
            order_id,
            product_id,
            product_name,
            unit,
            unit_price,
            quantity,
            subtotal
        ) VALUES (
            v_order_id,
            v_product.id,
            v_product.name,
            v_product.unit,
            COALESCE(v_product.discount_price, v_product.price),
            v_qty,
            v_item_subtotal
        );

        -- Atomically decrement stock
        UPDATE products 
        SET stock_quantity = stock_quantity - v_qty,
            updated_at = NOW()
        WHERE id = v_product.id;

        -- Record inventory log
        INSERT INTO inventory_logs (
            product_id,
            change_quantity,
            balance_after,
            movement_type,
            notes,
            performed_by
        ) VALUES (
            v_product.id,
            -v_qty,
            v_product.stock_quantity - v_qty,
            'order_deduct',
            'Order ' || p_order_number || ' placed by ' || p_customer_name,
            'customer_checkout'
        );
    END LOOP;

    -- Update order totals
    UPDATE orders 
    SET subtotal = v_subtotal,
        total_amount = v_subtotal,
        updated_at = NOW()
    WHERE id = v_order_id;

    -- Add initial status history
    INSERT INTO order_status_history (order_id, status, notes, updated_by)
    VALUES (v_order_id, 'pending', 'Order placed successfully. Awaiting counter confirmation.', 'customer');

    RETURN v_order_id;
END;
$$ LANGUAGE plpgsql;

-- Function to safely cancel order and restore inventory
CREATE OR REPLACE FUNCTION cancel_order_and_restore_stock(
    p_order_id UUID,
    p_reason TEXT,
    p_cancelled_by TEXT
) RETURNS VOID AS $$
DECLARE
    v_order RECORD;
    v_item RECORD;
BEGIN
    SELECT * INTO v_order FROM orders WHERE id = p_order_id FOR UPDATE;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Order not found';
    END IF;

    IF v_order.status IN ('completed', 'cancelled') THEN
        RAISE EXCEPTION 'Order is already %', v_order.status;
    END IF;

    -- Restore inventory for each item
    FOR v_item IN SELECT * FROM order_items WHERE order_id = p_order_id
    LOOP
        IF v_item.product_id IS NOT NULL THEN
            UPDATE products 
            SET stock_quantity = stock_quantity + v_item.quantity,
                updated_at = NOW()
            WHERE id = v_item.product_id;

            INSERT INTO inventory_logs (
                product_id,
                change_quantity,
                balance_after,
                movement_type,
                notes,
                performed_by
            ) 
            SELECT 
                v_item.product_id,
                v_item.quantity,
                stock_quantity,
                'order_cancel_restock',
                'Restocked from cancelled order ' || v_order.order_number || '. Reason: ' || p_reason,
                p_cancelled_by
            FROM products WHERE id = v_item.product_id;
        END IF;
    END LOOP;

    -- Update order status
    UPDATE orders 
    SET status = 'cancelled',
        cancelled_reason = p_reason,
        updated_at = NOW()
    WHERE id = p_order_id;

    INSERT INTO order_status_history (order_id, status, notes, updated_by)
    VALUES (p_order_id, 'cancelled', 'Order cancelled: ' || p_reason, p_cancelled_by);
END;
$$ LANGUAGE plpgsql;
