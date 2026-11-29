-- ============================================================================
-- MIGRATION 003: MOBILE BANKING PAYMENT OPTION & ENHANCED ORDER TRACKING
-- ============================================================================

-- Add 'pending_verification' to payment_status enum
ALTER TYPE payment_status ADD VALUE IF NOT EXISTS 'pending_verification';

-- Extend shop_settings with optional Mobile Banking configuration
ALTER TABLE shop_settings
    ADD COLUMN IF NOT EXISTS mobile_banking_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    ADD COLUMN IF NOT EXISTS bank_name TEXT DEFAULT NULL,
    ADD COLUMN IF NOT EXISTS bank_account_name TEXT DEFAULT NULL,
    ADD COLUMN IF NOT EXISTS bank_account_number TEXT DEFAULT NULL,
    ADD COLUMN IF NOT EXISTS bank_branch TEXT DEFAULT NULL,
    ADD COLUMN IF NOT EXISTS mobile_banking_instructions TEXT DEFAULT 'Scan our shop Mobile Banking / Fonepay QR at the counter when picking up, or call 9848113881 to confirm bank details before sending.',
    ADD COLUMN IF NOT EXISTS mobile_banking_qr_url TEXT DEFAULT NULL;

-- Extend orders with mobile banking reference fields
ALTER TABLE orders
    ADD COLUMN IF NOT EXISTS payment_reference TEXT DEFAULT NULL,
    ADD COLUMN IF NOT EXISTS payment_bank_name TEXT DEFAULT NULL;

-- Update place_pickup_order to accept optional Mobile Banking metadata
CREATE OR REPLACE FUNCTION place_pickup_order(
    p_order_number TEXT,
    p_customer_name TEXT,
    p_customer_phone TEXT,
    p_customer_notes TEXT,
    p_items JSONB,
    p_payment_method TEXT DEFAULT 'CASH_AT_SHOP',
    p_payment_reference TEXT DEFAULT NULL,
    p_payment_bank_name TEXT DEFAULT NULL
) RETURNS UUID AS $$
DECLARE
    v_order_id UUID;
    v_item JSONB;
    v_product RECORD;
    v_subtotal NUMERIC(10, 2) := 0;
    v_item_subtotal NUMERIC(10, 2);
    v_qty INT;
    v_method TEXT;
    v_pay_status payment_status;
BEGIN
    IF NOT EXISTS (SELECT 1 FROM shop_settings WHERE is_accepting_orders = TRUE) THEN
        RAISE EXCEPTION 'Shop is currently not accepting new orders';
    END IF;

    v_method := CASE WHEN p_payment_method = 'MOBILE_BANKING' THEN 'MOBILE_BANKING' ELSE 'CASH_AT_SHOP' END;
    v_pay_status := CASE
        WHEN v_method = 'MOBILE_BANKING' AND p_payment_reference IS NOT NULL AND length(trim(p_payment_reference)) > 0
        THEN 'pending_verification'::payment_status
        ELSE 'unpaid'::payment_status
    END;

    INSERT INTO orders (
        order_number, customer_name, customer_phone, customer_notes,
        subtotal, total_amount, status, payment_status, payment_method,
        payment_reference, payment_bank_name
    ) VALUES (
        p_order_number, p_customer_name, p_customer_phone, p_customer_notes,
        0, 0, 'pending', v_pay_status, v_method,
        NULLIF(trim(p_payment_reference), ''), NULLIF(trim(p_payment_bank_name), '')
    ) RETURNING id INTO v_order_id;

    FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
    LOOP
        v_qty := (v_item->>'quantity')::INT;

        SELECT * INTO v_product FROM products WHERE id = (v_item->>'product_id')::UUID FOR UPDATE;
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

        v_item_subtotal := COALESCE(v_product.discount_price, v_product.price) * v_qty;
        v_subtotal := v_subtotal + v_item_subtotal;

        INSERT INTO order_items (
            order_id, product_id, product_name, unit, unit_price, quantity, subtotal
        ) VALUES (
            v_order_id, v_product.id, v_product.name, v_product.unit,
            COALESCE(v_product.discount_price, v_product.price), v_qty, v_item_subtotal
        );

        UPDATE products SET stock_quantity = stock_quantity - v_qty, updated_at = NOW() WHERE id = v_product.id;

        INSERT INTO inventory_logs (
            product_id, change_quantity, balance_after, movement_type, notes, performed_by
        ) VALUES (
            v_product.id, -v_qty, v_product.stock_quantity - v_qty, 'order_deduct',
            'Order ' || p_order_number || ' placed by ' || p_customer_name, 'customer_checkout'
        );
    END LOOP;

    UPDATE orders SET subtotal = v_subtotal, total_amount = v_subtotal, updated_at = NOW() WHERE id = v_order_id;

    INSERT INTO order_status_history (order_id, status, notes, updated_by)
    VALUES (
        v_order_id,
        'pending',
        CASE
            WHEN v_method = 'MOBILE_BANKING' THEN 'Order placed online (Mobile Banking selected). Pending verification / counter pickup.'
            ELSE 'Order placed successfully (Cash at Shop Counter). Awaiting confirmation.'
        END,
        'customer'
    );

    RETURN v_order_id;
END;
$$ LANGUAGE plpgsql;
