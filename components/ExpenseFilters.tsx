"use client";

import { Search, X } from "lucide-react";
import { CATEGORIES, type ExpenseFilters as Filters } from "@/lib/types";
import { toISODate, todayISO } from "@/lib/format";

export const EMPTY_FILTERS: Filters = { search: "", category: "All", startDate: "", endDate: "" };

const PRESETS: { label: string; range: () => [string, string] }[] = [
  {
    label: "This month",
    range: () => {
      const n = new Date();
      return [toISODate(new Date(n.getFullYear(), n.getMonth(), 1)), todayISO()];
    },
  },
  {
    label: "Last 30 days",
    range: () => {
      const n = new Date();
      return [toISODate(new Date(n.getFullYear(), n.getMonth(), n.getDate() - 29)), todayISO()];
    },
  },
  {
    label: "Last month",
    range: () => {
      const n = new Date();
      return [toISODate(new Date(n.getFullYear(), n.getMonth() - 1, 1)), toISODate(new Date(n.getFullYear(), n.getMonth(), 0))];
    },
  },
  {
    label: "This year",
    range: () => [`${new Date().getFullYear()}-01-01`, todayISO()],
  },
];

export function ExpenseFilters({ value, onChange }: { value: Filters; onChange: (f: Filters) => void }) {
  const set = <K extends keyof Filters>(k: K, v: Filters[K]) => onChange({ ...value, [k]: v });
  const active = value.search || value.category !== "All" || value.startDate || value.endDate;
  const rangeInvalid = value.startDate && value.endDate && value.startDate > value.endDate;

  const field =
    "block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100";

  return (
    <div className="card space-y-4 p-4">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
        <div className="relative md:col-span-5">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            placeholder="Search description, category, or amount…"
            value={value.search}
            onChange={(e) => set("search", e.target.value)}
            className={`${field} pl-9`}
            aria-label="Search expenses"
          />
        </div>
        <select
          value={value.category}
          onChange={(e) => set("category", e.target.value as Filters["category"])}
          className={`${field} md:col-span-3`}
          aria-label="Filter by category"
        >
          <option value="All">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <div className="grid grid-cols-2 gap-2 md:col-span-4">
          <input
            type="date"
            value={value.startDate}
            max={value.endDate || undefined}
            onChange={(e) => set("startDate", e.target.value)}
            className={`${field} ${rangeInvalid ? "border-red-300" : ""}`}
            aria-label="Start date"
          />
          <input
            type="date"
            value={value.endDate}
            min={value.startDate || undefined}
            onChange={(e) => set("endDate", e.target.value)}
            className={`${field} ${rangeInvalid ? "border-red-300" : ""}`}
            aria-label="End date"
          />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {PRESETS.map((p) => {
          const [s, e] = p.range();
          const selected = value.startDate === s && value.endDate === e;
          return (
            <button
              key={p.label}
              onClick={() => onChange({ ...value, startDate: s, endDate: e })}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                selected ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {p.label}
            </button>
          );
        })}
        {active && (
          <button
            onClick={() => onChange(EMPTY_FILTERS)}
            className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800"
          >
            <X className="h-3.5 w-3.5" /> Clear filters
          </button>
        )}
      </div>
      {rangeInvalid && <p className="text-xs text-red-600">Start date must be before end date.</p>}
    </div>
  );
}

export function applyFilters<T extends { date: string; category: string; description: string; amount: number }>(
  list: T[],
  f: Filters,
): T[] {
  const q = f.search.trim().toLowerCase();
  return list.filter((e) => {
    if (f.category !== "All" && e.category !== f.category) return false;
    if (f.startDate && e.date < f.startDate) return false;
    if (f.endDate && e.date > f.endDate) return false;
    if (q) {
      const hay = `${e.description} ${e.category} ${e.amount.toFixed(2)}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}
