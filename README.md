# New Kharel Kirana Pasal (न्यु खरेल किराना पसल)
## Production E-Commerce, Shop Pickup & Kirana Store Management System

[![Build Status](https://img.shields.io/badge/Build-Passing-emerald)](/)
[![Tests](https://img.shields.io/badge/Integration_Tests-28_Passed-emerald)](/)
[![Location](https://img.shields.io/badge/Location-Tulsipur--9%2C_Beluwa%2C_Dang-blue)](/)
[![Fulfillment](https://img.shields.io/badge/Fulfillment-Shop_Pickup_Only-amber)](/)
[![Payment](https://img.shields.io/badge/Payment-Cash_at_Counter-emerald)](/)

---

## 1. Business Overview
- **Business Name**: New Kharel Kirana Pasal (न्यु खरेल किराना पसल)
- **Local Heritage**: Over 9+ years serving the community of Tulsipur-9, Beluwa, Dang, Nepal.
- **Physical Address**: Tulsipur-9, Beluwa, Dang, Nepal
- **Key Landmark**: Pulchowk, Pateya Khola Pul pachhi Dhakeri/Doghre jane bato, left side (पतेया खोला पुल पछि दोगहरे जाने बाटो, देब्रे तर्फ)
- **Direct Phone / WhatsApp**: `9848113881`
- **Daily Counter Hours**: 6:30 AM – 7:30 PM (Saturday hours may vary)
- **Currency**: Nepalese Rupee (NPR, रु.)
- **Fulfillment**: **SHOP PICKUP ONLY** (Customers place orders online in advance and collect ready-packed groceries at the counter).
- **Payment Method**: **CASH AT SHOP COUNTER ONLY** (Zero fake online payment processing; transparent physical counter settlement).

---

## 2. Core Capabilities

### Customer Experience
- **Responsive Mobile-First PWA**: Runs seamlessly on smartphones, tablets, and desktop computers.
- **Verified Kirana Catalog**: Pure grocery essentials (Rice, Pulses, Flours, Mustard Oils, Spices, Salt, Tea, Sugar, Biscuits, Beverages, Puja items, Cleaning).
- **Multi-Unit Pricing**: Supports kilograms (`kg`), grams (`g`), sacks (`bori`), litres (`litre`), packets, pieces, and bottles.
- **Shop-Pickup Checkout**: Simplified checkout requesting only Customer Full Name and 10-digit Nepal mobile phone (`9848113881`), with optional notes.
- **Instant Order Number Generation**: e.g., `NKP-2026-0001`.
- **Live Order Tracking**: Visual 5-step status pipeline (`Pending` → `Confirmed` → `Preparing` → `Ready for Pickup` → `Completed`).
- **Direct WhatsApp Alert**: 1-click notification to shop counter with order code prefilled.

### Owner & Staff Administration
- **Executive Dashboard**: Real-time sales metrics, pending pickup counts, and out-of-stock alerts.
- **Order Pipeline Manager**: Transition order states, cancel orders with automatic inventory restoration, and mark counter cash payments.
- **Printable Thermal Receipts**: 80mm / A4 printable counter slip format for physical bagging and handover.
- **Product CRUD**: Add, edit, discount, feature, or deactivate items.
- **Inventory & Audit Logs**: Atomic stock management with restock, damaged goods, expired goods, and audit trail.
- **Bulk CSV Import & Catalog Export**: Upload hundreds of grocery items with schema validation and row-level error reporting.
- **Business Settings Editor**: Modify counter hours, holiday announcements, and pickup instructions dynamically.

---

## 3. Technology Architecture
- **Framework**: Next.js 16+ App Router, React 19, TypeScript
- **Styling**: Tailwind CSS v4, Lucide React Icons
- **Database**: PostgreSQL (DDL & Migrations for Supabase) with high-performance local atomic persistence engine (`data/db.json`).
- **PWA**: Web App Manifest (`manifest.json`) and Service Worker (`sw.js`).
- **Security**: Server-side price recalculation (anti-tamper), input sanitization, and atomic stock reservation.

---

## 4. Quick Start & Local Development

### Prerequisites
- Node.js v18+ (tested on Node v26)
- npm v10+

### Installation & Run
```bash
# 1. Clone or navigate to the project directory
cd new-kharel-kirana-pasal

# 2. Install dependencies
npm install

# 3. Start local development server
npm run dev

# 4. Open in browser
# Customer Storefront: http://localhost:3000
# Owner Admin Portal:   http://localhost:3000/admin
```

### Run Automated Integration Tests
```bash
node scripts/verify-full-system.mjs
```

---

## 5. Project Directory Structure
```
├── docs/                      # Architectural, Database & User Manuals
│   ├── ARCHITECTURE.md
│   ├── DATABASE_SCHEMA.md
│   ├── ADMIN_USER_GUIDE.md
│   └── DEPLOYMENT_GUIDE.md
├── public/
│   ├── images/
│   │   ├── logo.svg           # Official brand emblem
│   │   └── products/          # Crisp SVG illustrations
│   ├── manifest.json          # PWA Web App Manifest
│   └── sw.js                  # Service Worker
├── scripts/
│   └── verify-full-system.mjs # 28-point integration test suite
├── src/
│   ├── app/                   # Next.js App Router pages & APIs
│   │   ├── about/             # 9+ years heritage story
│   │   ├── admin/             # Owner management dashboard
│   │   │   ├── import/        # CSV bulk import/export
│   │   │   ├── inventory/     # Stock adjustments & audit trail
│   │   │   ├── orders/        # Order pipeline & status updates
│   │   │   ├── products/      # Product catalog management
│   │   │   └── settings/      # Business configuration
│   │   ├── api/               # REST API endpoints
│   │   ├── checkout/          # Shop-pickup checkout
│   │   ├── contact/           # Exact address & landmark
│   │   ├── product/[id]/      # Product details
│   │   ├── receipt/[id]/      # Printable counter slip
│   │   ├── shop/              # Searchable store catalog
│   │   └── track/             # Public order tracker
│   ├── components/            # Header, Footer, ProductCard, CartDrawer
│   ├── context/               # CartContext (persisted state)
│   ├── lib/                   # Data store & Supabase client
│   └── types/                 # TypeScript interfaces
└── supabase/
    └── migrations/            # PostgreSQL DDL & initial seed data
```

---

## 6. Verification Summary
- **TypeScript**: Statically typed, zero compilation errors.
- **Production Build**: Successfully compiled with Next.js Turbopack.
- **Automated Tests**: 28 passed, 0 failed.
