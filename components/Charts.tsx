"use client";

import { useMemo } from "react";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import type { Expense } from "@/lib/types";
import { byCategory, dailyTotals, monthlyTotals } from "@/lib/analytics";
import { CATEGORY_STYLES } from "@/lib/categories";
import { formatCurrency, formatCurrencyCompact, formatMonthKey, parseLocalDate } from "@/lib/format";

function ChartTooltip({ active, payload, label, labelFormatter }: {
  active?: boolean; payload?: { value: number; name?: string }[]; label?: string; labelFormatter?: (l: string) => string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-md">
      <p className="font-medium text-slate-500">{labelFormatter && label ? labelFormatter(label) : label ?? payload[0].name}</p>
      <p className="mt-0.5 text-sm font-semibold text-slate-900 tabular-nums">{formatCurrency(payload[0].value)}</p>
    </div>
  );
}

export function MonthlyBarChart({ expenses }: { expenses: Expense[] }) {
  const data = useMemo(() => monthlyTotals(expenses, 6), [expenses]);
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
          <XAxis dataKey="key" tickFormatter={(k) => formatMonthKey(k, true)} tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} />
          <YAxis tickFormatter={(v) => formatCurrencyCompact(v)} tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} width={56} />
          <Tooltip cursor={{ fill: "#f1f5f9" }} content={<ChartTooltip labelFormatter={(k) => formatMonthKey(k)} />} />
          <Bar dataKey="total" fill="#6366f1" radius={[6, 6, 0, 0]} maxBarSize={48} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DailyTrendChart({ expenses }: { expenses: Expense[] }) {
  const data = useMemo(() => dailyTotals(expenses, 30), [expenses]);
  const fmt = (d: string) => parseLocalDate(d).toLocaleDateString("en-US", { month: "short", day: "numeric" });
  return (
    <div className="h-56">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
          <defs>
            <linearGradient id="dailyFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6366f1" stopOpacity={0.25} />
              <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
          <XAxis dataKey="date" tickFormatter={fmt} tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} minTickGap={24} />
          <YAxis tickFormatter={(v) => formatCurrencyCompact(v)} tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} width={56} />
          <Tooltip content={<ChartTooltip labelFormatter={fmt} />} />
          <Area type="monotone" dataKey="total" stroke="#6366f1" strokeWidth={2} fill="url(#dailyFill)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CategoryBreakdown({ expenses }: { expenses: Expense[] }) {
  const data = useMemo(() => byCategory(expenses), [expenses]);
  if (!data.length) return <p className="py-10 text-center text-sm text-slate-500">No data for this period.</p>;
  return (
    <div>
      <div className="relative h-48">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="total" nameKey="category" innerRadius={55} outerRadius={80} paddingAngle={2} stroke="none">
              {data.map((d) => (
                <Cell key={d.category} fill={CATEGORY_STYLES[d.category].color} />
              ))}
            </Pie>
            <Tooltip content={<ChartTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="mt-4 space-y-3">
        {data.map((d) => (
          <li key={d.category}>
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 font-medium text-slate-700">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: CATEGORY_STYLES[d.category].color }} />
                {d.category}
              </span>
              <span className="tabular-nums text-slate-900">
                {formatCurrency(d.total)} <span className="ml-1 text-xs text-slate-400">{d.percent.toFixed(0)}%</span>
              </span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full" style={{ width: `${d.percent}%`, background: CATEGORY_STYLES[d.category].color }} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
