# Cybersecurity & Operations Architecture
## New Kharel Kirana Pasal

---

## 1. Strict Panel Separation
The platform separates the **Customer Storefront** from the **Owner/Staff Admin Panel**:
- **Customer Panel (`/`, `/shop`, `/checkout`, `/track`, `/about`, `/contact`)**: Contains zero Admin links in public navigation or footer.
- **Admin Panel (`/admin/*`)**: Isolated layout (`StorefrontShell`) with zero shopping cart or storefront wrappers, gated by `src/proxy.ts`, Server Component session checks, and API-level RBAC guards.
- **Receipts (`/receipt/[id]`)**: Protected against IDOR enumeration — accessible only with an active authenticated staff session or the HMAC-SHA256 `?token=...` issued at checkout.

---

## 2. Protecting API Keys, Tokens & Environment Secrets
1. **No Secrets in Client Bundles**: Only `NEXT_PUBLIC_*` variables can reach the browser. `ADMIN_SESSION_SECRET`, `ADMIN_OWNER_PASSWORD`, `ADMIN_SETUP_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` are strictly server-only (`src/lib/security.ts`, `src/lib/supabase-admin.ts` include runtime client-import guards).
2. **No Hardcoded Passwords in Git**: Zero default admin credentials exist in source code.
   - Local vault (`data/.secrets.json`, `data/.setup-key.txt`, `data/security-audit.json`) and `.env*` files are excluded from Git via `.gitignore`.
   - When deploying on Vercel, set `ADMIN_SESSION_SECRET` (random 32+ chars), `ADMIN_OWNER_USERNAME`, and `ADMIN_OWNER_PASSWORD` (or `ADMIN_OWNER_PASSWORD_HASH`) in **Vercel → Settings → Environment Variables**.

---

## 3. Authentication, Sessions & Role-Based Access Control (RBAC)
- **Password Hashing**: `crypto.scryptSync` with per-account 16-byte random salt and `crypto.timingSafeEqual`.
- **Session Cookies**: HMAC-SHA256 signed `nkp_admin_session` cookie with `HttpOnly`, `SameSite=Strict`, `Secure` (on HTTPS), `Path=/`, 8-hour expiration, and instant revocation via `token_version`.
- **Roles**:
  - `owner`: Full control (business settings, Bank/QR config, staff creation/disabling, audit logs, products, inventory, orders, customer ledger).
  - `admin`: Catalog CRUD, inventory, CSV import/export, orders, customer ledger.
  - `staff`: Order fulfillment and inventory stock adjustments.
  - `cashier`: Order status updates, payment verification, and customer payment ledger.

---

## 4. Defense Against Common Attacks
| Attack Vector | Defense Implemented |
| :--- | :--- |
| **Clickjacking ("Pulljacking")** | `X-Frame-Options: DENY` and `Content-Security-Policy: frame-ancestors 'none'` in `src/proxy.ts`. |
| **Brute-Force Logins** | Sliding-window rate limiter on `/api/admin/auth/login` (5 attempts / 15 minutes per IP) + critical audit log alert. |
| **Cross-Site Request Forgery (CSRF)** | `SameSite=Strict` cookies + `isSameOriginRequest()` Host/Origin verification on state-changing requests. |
| **Client-Side Price Tampering** | Server ignores client-submitted prices and computes totals exclusively from authoritative database records inside `placePickupOrder()`. |
| **Personal Data / PII Scraping** | `/api/orders` & `/api/admin/customers` require staff auth (`401`). Public `/api/orders/track` is rate-limited (`20/min`) and masks customer phone numbers (`98******81`) and names (`Subash S.`). |
| **Malicious File Upload** | `/api/admin/upload-qr` checks file size (`<= 5MB`), requires `owner` role, and inspects **binary magic bytes** (`PNG`, `JPEG`, `WEBP`) so disguised HTML/JS files are rejected. |
| **CSV Formula Injection** | `escapeCsvCell()` prefixes leading `=`, `+`, `-`, `@`, `\t`, `\r` before exporting spreadsheets. |
| **Search Engine Indexing of Admin** | `X-Robots-Tag: noindex, nofollow, noarchive` and `Cache-Control: no-store` on `/admin`, `/api/admin`, and `/receipt`. |

---

## 5. Forgotten Owner Password Recovery (Authorized Server Access Only)
Because passwords are stored with one-way `scrypt` hashing (`salt:hash`), forgotten passwords cannot be viewed or decrypted. If the Owner has direct physical/terminal access to the host PC or server:
1. **Interactive Local CLI Recovery:** Run `npm run reset-owner` in PowerShell inside the project directory. The script lists registered usernames (`staff.username`, `role`), lets the owner interactively set and confirm a new password (`>= 8` chars), rotates `token_version` to revoke older sessions, and records `OWNER_PASSWORD_RESET_CLI` in `data/security-audit.json`.
2. **Environment Override (`.env.local` / Hosting Dashboard):** Set `ADMIN_OWNER_USERNAME` and `ADMIN_OWNER_PASSWORD` (or `ADMIN_OWNER_PASSWORD_HASH`) in environment variables and restart the server.
3. **Brute-Force Lockout Clear:** If locked out after 5 wrong guesses (`HTTP 429`), wait 15 minutes or restart the local server process after resetting the password.
