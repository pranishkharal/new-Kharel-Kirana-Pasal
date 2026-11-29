# Owner & Staff Operations Manual
## New Kharel Kirana Pasal

---

## 1. Accessing the Owner Portal
Open your browser on your phone, tablet, or laptop and visit:
```
http://<your-domain-or-localhost>/admin
```
*(No complex password resets needed during initial setup; all management views are instantly accessible to the owner).*

---

## 2. Daily Store Operations

### Step 1: Processing Incoming Pickup Orders
1. Go to **Order Management** (`/admin/orders`).
2. New customer orders arrive in **Pending** status with their unique Order Number (e.g. `NKP-2026-0001`).
3. Click on the order row to open the details pane:
   - Check the customer's requested items and quantities.
   - Click **✓ Confirm Order** to notify that the order is accepted.
   - Click **📦 Packing Items** when you or staff are assembling the sacks/bags.
   - Click **🔔 Ready for Pickup** once the grocery sack is placed on the pickup counter shelf.
   - The customer tracking page (`/track?number=NKP-2026-0001`) automatically reflects these status updates.

### Step 2: Customer Handover & Cash Settlement
1. When the customer arrives at the shop counter in Beluwa, ask for their **Order Number** or **Name**.
2. Hand over the packed grocery bag for their physical inspection.
3. Collect the total cash amount in Nepalese Rupees (`रु.`).
4. In the order details panel, click **Mark Cash Paid**.
5. Click **✓ Complete & Handover** to close the order.
6. Optional: Click **Open & Print Physical Counter Receipt Slip** to print a paper receipt.

### Step 3: Cancelling Orders & Automatic Stock Restock
If a customer cancels or does not arrive:
1. In the order details panel, click **Cancel Order & Restore Inventory**.
2. Enter the cancellation reason when prompted.
3. The system automatically restocks all products in that order and records an audit log entry.

---

## 3. Product & Inventory Management

### Adding a New Product
1. Go to **Product Catalog** (`/admin/products`).
2. Click **+ Add New Product**.
3. Enter Product Name (English), Nepali Name, Category, SKU, Unit (e.g. `bori`, `kg`, `litre`), Selling Price, and Initial Stock.
4. Click **Create Product**.

### Adjusting Stock / Logging Damaged Goods
1. Go to **Inventory & Stock Logs** (`/admin/inventory`).
2. Locate the product and click **+ Restock** (if receiving new shipments) or **- Damaged / Loss** (if a bag tore or leaked).
3. Enter the quantity and reason.
4. The system calculates the new balance and records an immutable log entry.

---

## 4. Bulk CSV Import / Export
1. Go to **CSV Bulk Import/Export** (`/admin/import`).
2. Click **Download Sample CSV Template** to get `kirana-product-template.csv`.
3. Open in Excel, Google Sheets, or Notepad to add your items.
4. Upload the file and click **Validate & Import Products to Database**.
5. Review the row-by-row import report for any errors or missing fields.
