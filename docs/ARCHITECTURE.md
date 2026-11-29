# Technical Architecture Blueprint
## New Kharel Kirana Pasal Platform

---

## 1. System Overview
New Kharel Kirana Pasal is designed as an autonomous, high-availability grocery commerce and shop management system. The architecture separates client interaction from transactional business logic to ensure price tampering immunity and atomic stock consistency.

```
[Customer Browser / PWA Mobile] <---> [Next.js App Router (SSR + Client Components)]
                                              |
                                              v
                                   [Server API Routes]
                                   - Price Verification
                                   - Phone Format Validation
                                   - Anti-Tamper Recalculation
                                              |
                                              v
                              [Atomic Repository Engine]
                              - place_pickup_order()
                              - cancel_order_and_restore_stock()
                                       |              |
                                       v              v
                            [PostgreSQL / Supabase]  [Local High-Speed Cache]
```

---

## 2. Core Architectural Principles

### 2.1 Server-Side Price Verification (Zero Client Trust)
When a customer submits a pickup order:
1. The client sends `{ product_id, quantity }` only. Any submitted prices in the client payload are discarded.
2. The server queries the database row for each item.
3. The server computes:
   `subtotal = SUM(COALESCE(product.discount_price, product.price) * quantity)`
4. The server locks the row to verify `product.stock_quantity >= quantity`.
5. Only then does the transaction commit, decrementing stock atomically.

### 2.2 Fulfillment Isolation (Shop Pickup Only)
Home delivery is explicitly decoupled from checkout:
- No delivery address or delivery fee calculation in checkout.
- Order records store `payment_method = 'CASH_AT_SHOP'`.
- Counter collection instructions are snapshotted in order receipts.

### 2.3 Resilient Persistence Abstraction
The data access layer (`src/lib/data-store.ts`) supports:
- **Supabase Cloud PostgreSQL**: Production-ready relational schema with RLS policies and PL/pgSQL stored procedures (`place_pickup_order`, `cancel_order_and_restore_stock`).
- **Resilient File Store**: When developing or operating before remote Supabase credentials are provided, data is stored atomically in `data/db.json` with temporary file swaps (`.tmp.timestamp`), guaranteeing full data durability without third-party reliance.

---

## 3. Security Architecture
1. **Input Sanitization**: Phone numbers are stripped of non-digits and checked for exact 10-digit Nepal mobile numbers (98XXXXXXXX / 97XXXXXXXX).
2. **Stock Protection**: Check constraints (`CHECK (stock_quantity >= 0)`) prevent negative inventory.
3. **Audit Trail**: Every stock change is logged to `inventory_logs` with before/after balances, movement reason, and actor ID.
4. **Environment Safety**: Secret keys and database credentials are kept exclusively in server environment variables and never bundled into client packages.
