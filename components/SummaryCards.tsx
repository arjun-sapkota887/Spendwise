"use client";

import { useMemo } from "react";
import { CalendarDays, PiggyBank, TrendingDown, TrendingUp, Trophy, Wallet } from "lucide-react";
import type { Expense } from "@/lib/types";
import { byCategory, currentMonthKey, previousMonthKey, sum } from "@/lib/analytics";
import { formatCurrency, monthKey } from "@/lib/format";
import { CATEGORY_STYLES } from "@/lib/categories";

export function SummaryCards({ expenses }: { expenses: Expense[] }) {
  const stats = useMemo(() => {
    const cur = currentMonthKey();
    const prev = previousMonthKey();
    const thisMonth = expenses.filter((e) => monthKey(e.date) === cur);
    const lastMonth = expenses.filter((e) => monthKey(e.date) === prev);
    const thisTotal = sum(thisMonth);
    const lastTotal = sum(lastMonth);
    const change = lastTotal > 0 ? ((thisTotal - lastTotal) / lastTotal) * 100 : null;
    const dayOfMonth = new Date().getDate();
    const cats = byCategory(thisMonth.length ? thisMonth : expenses);
    return {
      total: sum(expenses),
      count: expenses.length,
      thisTotal,
      thisCount: thisMonth.length,
      change,
      dailyAvg: thisTotal / dayOfMonth,
      topCategory: cats[0],
      topScope: thisMonth.length ? "this month" : "all time",
    };
  }, [expenses]);

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Card
        label="Total spending"
        value={formatCurrency(stats.total)}
        icon={<Wallet className="h-5 w-5" />}
        iconBg="bg-brand-50 text-brand-600"
        footer={`${stats.count} expense${stats.count === 1 ? "" : "s"} recorded`}
      />
      <Card
        label="This month"
        value={formatCurrency(stats.thisTotal)}
        icon={<CalendarDays className="h-5 w-5" />}
        iconBg="bg-sky-50 text-sky-600"
        footer={
          stats.change === null ? (
            <span>{stats.thisCount} expenses so far</span>
          ) : (
            <span className={`inline-flex items-center gap-1 font-medium ${stats.change > 0 ? "text-red-600" : "text-emerald-600"}`}>
              {stats.change > 0 ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
              {Math.abs(stats.change).toFixed(1)}% <span className="font-normal text-slate-500">vs last month</span>
            </span>
          )
        }
      />
      <Card
        label="Daily average"
        value={formatCurrency(stats.dailyAvg)}
        icon={<PiggyBank className="h-5 w-5" />}
        iconBg="bg-emerald-50 text-emerald-600"
        footer="Average per day this month"
      />
      <Card
        label="Top category"
        value={stats.topCategory ? `${CATEGORY_STYLES[stats.topCategory.category].emoji} ${stats.topCategory.category}` : "—"}
        icon={<Trophy className="h-5 w-5" />}
        iconBg="bg-amber-50 text-amber-600"
        footer={
          stats.topCategory
            ? `${formatCurrency(stats.topCategory.total)} · ${stats.topCategory.percent.toFixed(0)}% ${stats.topScope}`
            : "No spending yet"
        }
      />
    </div>
  );
}

function Card({ label, value, icon, iconBg, footer }: { label: string; value: string; icon: React.ReactNode; iconBg: string; footer: React.ReactNode }) {
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${iconBg}`}>{icon}</div>
      </div>
      <p className="mt-2 truncate text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">{value}</p>
      <div className="mt-2 text-xs text-slate-500">{footer}</div>
    </div>
  );
}
