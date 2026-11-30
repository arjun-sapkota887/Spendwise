# Spendwise: Personal Expense Tracker

A modern expense tracker built with Next.js 14 (App Router), TypeScript, Tailwind CSS and Recharts. Data is stored in your browser's `localStorage`.

## Run

```bash
npm install
npm run dev        # http://localhost:3000
# or production:
npm run build && npm start
```

## Project structure

```
app/
  layout.tsx          Root layout, font, metadata
  providers.tsx       Toast → Expenses → Actions providers + AppShell
  page.tsx            Dashboard (summary cards, charts, recent expenses)
  expenses/page.tsx   Full list: search, filters, sorting, pagination, export
  error.tsx, not-found.tsx
components/           UI: AppShell, ExpenseForm, Modal, ExpenseList, ExpenseFilters, Charts, SummaryCards…
hooks/
  useExpenses.tsx     Context + localStorage persistence (CRUD, undo, cross-tab sync)
  useToast.tsx        Toast notifications with optional action (e.g. Undo)
lib/                  Types, formatting, analytics, CSV export, storage, sample data
```

## Features
- Add, edit and delete expenses (date, amount, category, description), with undo after a delete
- Form validation: amount required, > $0, ≤ $1,000,000, at most 2 decimals; date required, not in the future; category required; description 2–100 chars
- Dashboard: total, this month (with % change vs last month), daily average, top category; 6-month bar chart, category donut with breakdown, 30-day trend
- Expense list: text search, category filter, date range with presets, sortable columns, filtered total, "Show more" pagination
- CSV export (all expenses from the dashboard, or only the filtered set from the Expenses page). Excel-safe UTF-8 with formula-injection protection
- Responsive: sidebar on desktop; bottom nav with a floating add button on mobile; table becomes cards on small screens
- Loading skeletons, empty states, toasts, a storage-error banner, error boundary
