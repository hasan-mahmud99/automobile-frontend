# Automobile ERP Frontend

A modern, responsive, high-performance ERP web application for automobile & motorcycle parts businesses built with **Next.js 16 (App Router)**, **React 19**, and **Tailwind CSS v4**.

Designed for seamless deployment on **Vercel** with pure client-side state persistence (`localStorage` & in-memory caches) and zero backend/database dependencies.

---

## 🚀 Key Modules & Workflows

1. **POS (Point of Sale)**
   - Barcode scanning & quick keyboard shortcuts (`F2` to complete sale).
   - Real-time stock deduction, multi-method split payments (Cash, bKash, Nagad, Bank, Due).
   - Customer selection with advance balance adjustments, walk-in customer quick entry.
   - Invoice generation, printing, and thermal receipt support.

2. **Inventory Management**
   - Stock In (Receiving with supplier bills and accounting integration).
   - Stock Out (Dispatches, internal consumption, damage write-offs with flexible payment/non-payment accounting options).
   - Stock Transfer between multiple warehouses/locations with item selection dialogs.
   - Stock Adjustment with audit trail.
   - Low-stock alerts and comprehensive stock movement reports.

3. **Product Catalog**
   - Categorized by brand, vehicle compatibility, and parts category.
   - Barcode generator and bulk barcode printing.
   - Excel/CSV bulk import with automated deduplication and in-place updating.

4. **Sales & Returns**
   - Comprehensive sales invoices history with status filters (Paid, Partial, Due).
   - Due collection modal with immediate customer ledger updates.
   - Sales returns with condition assessment (good, damaged, scrap) and settlement choices (cash refund, credit note, exchange).

5. **Purchases & Supplier Management**
   - Purchase orders, goods received tracking, and supplier billing.
   - Purchase returns and debit notes.
   - Supplier ledger and pending payment settlement.

6. **Customer Relations & Receivables**
   - Customer ledger, dues aging, advance payments, and customer profiles.

7. **Financials & Expenses**
   - Chart of accounts, double-entry ledger view, cash/bank accounts.
   - Daily & recurring expenses tracking with quick-pay checklists.
   - Profit & Loss reports and sales/purchase analytics.

---

## 🛠️ Tech Stack

- **Framework**: Next.js 16 (Turbopack)
- **UI Library**: React 19
- **Styling**: Tailwind CSS v4
- **Icons**: Lucide React
- **Charts**: Recharts
- **Spreadsheet Processing**: XLSX

---

## ⚡ Getting Started

### Prerequisites
- Node.js 18.x or 20.x+
- npm or yarn

### Installation

```bash
git clone https://github.com/hasan-mahmud99/automobile-frontend.git
cd automobile-frontend
npm install
```

### Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

```bash
npm run build
npm run start
```

---

## 🌐 Deploying to Vercel

1. Push your changes to GitHub.
2. Go to [vercel.com](https://vercel.com) and import the `automobile-frontend` repository.
3. Keep default settings (`Framework Preset: Next.js`).
4. Click **Deploy**! No environment variables or database setup required.
