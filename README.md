# Ledger — Invoice Generator & Tracker

A Next.js app for creating invoices and tracking what's owed, sent, and paid.

## Stack

- **Next.js 16** (App Router) + **TypeScript**
- **Tailwind CSS v4** — custom "ledger & ink-stamp" design system (see `src/app/globals.css`)
- **Zustand** — state, persisted to `localStorage` (no backend/database required)
- **jsPDF + html2canvas** — client-side PDF export
- **lucide-react** — icons

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Features

- **Dashboard** (`/`) — outstanding, overdue, and paid-this-month totals; filterable invoice list. An invoice automatically reads as "Overdue" once its due date passes, without you having to change its status manually.
- **New Invoice** (`/invoices/new`) — form with a live paper-style preview side by side, dynamic line items, tax rate, notes.
- **Invoice detail** (`/invoices/:id`) — the invoice as it would be sent, with actions to mark Sent/Paid, edit, delete, or **download as PDF**.
- **Business Profile** (`/profile`) — save your "From" details once; they auto-fill new invoices.

## Data storage

All data lives in the browser's `localStorage` under the key `invoice-tracker-storage` — nothing leaves the client. To wire this up to a real backend later, swap the persistence layer in `src/lib/store.ts` for API calls (the store's public interface — `createInvoice`, `updateInvoice`, `deleteInvoice`, `setStatus` — can stay the same).

## Project structure

```
src/
  app/
    page.tsx                 Dashboard
    invoices/new/page.tsx    Create invoice
    invoices/[id]/page.tsx   Invoice detail + PDF export
    invoices/[id]/edit/      Edit invoice
    profile/page.tsx         Business profile
  components/                Header, StatCard, StatusStamp, InvoiceForm, InvoicePreview, EmptyState
  lib/
    types.ts                 Invoice / LineItem / status types
    store.ts                 Zustand store (persisted)
    calculations.ts          Subtotal / tax / total
    format.ts                Currency, date, id helpers
    pdf.ts                   PDF export (html2canvas + jsPDF)
```

## Notes

- Fonts are system font stacks (serif display, sans body, monospace figures) rather than a web-font import, so the app has no external font dependency and builds/renders fully offline.
- `npm run build` and `npm run lint` both run clean.
