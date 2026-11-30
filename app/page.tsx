"use client";

import Link from "next/link";
import { ArrowRight, Download, Plus, Receipt, Sparkles } from "lucide-react";
import { useMemo } from "react";
import { useExpenses } from "@/hooks/useExpenses";
import { useToast } from "@/hooks/useToast";
import { useExpenseActions } from "@/components/ExpenseActionsProvider";
import { PageHeader } from "@/components/PageHeader";
import { SummaryCards } from "@/components/SummaryCards";
import { CategoryBreakdown, DailyTrendChart, MonthlyBarChart } from "@/components/Charts";
import { ExpenseList } from "@/components/ExpenseList";
import { EmptyState } from "@/components/EmptyState";
import { DashboardSkeleton } from "@/components/Skeleton";
import { downloadCSV } from "@/lib/csv";
import { generateSampleExpenses } from "@/lib/sampleData";
import { currentMonthKey } from "@/lib/analytics";
import { formatMonthKey, monthKey } from "@/lib/format";

export default function DashboardPage() {
  const { expenses, isLoading, importMany } = useExpenses();
  const { openAdd } = useExpenseActions();
  const toast = useToast();

  const thisMonth = useMemo(() => expenses.filter((e) => monthKey(e.date) === currentMonthKey()), [expenses]);

  if (isLoading) return <DashboardSkeleton />;

  if (expenses.length === 0) {
    return (
      <>
        <PageHeader title="Dashboard" subtitle="Your spending at a glance." />
        <EmptyState
          icon={<Receipt className="h-6 w-6" />}
          title="No expenses yet"
          description="Add your first expense to start seeing insights, or load some sample data to explore the app."
          action={
            <>
              <button onClick={openAdd} className="btn-primary">
                <Plus className="h-4 w-4" /> Add expense
              </button>
              <button
                onClick={() => {
                  importMany(generateSampleExpenses());
                  toast("Loaded sample data");
                }}
                className="btn-secondary"
              >
                <Sparkles className="h-4 w-4" /> Load sample data
              </button>
            </>
          }
        />
      </>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        subtitle={`Overview for ${formatMonthKey(currentMonthKey())}`}
        actions={
          <>
            <button
              onClick={() => {
                downloadCSV(expenses);
                toast(`Exported ${expenses.length} expenses to CSV`);
              }}
              className="btn-secondary"
            >
              <Download className="h-4 w-4" /> Export CSV
            </button>
            <button onClick={openAdd} className="btn-primary hidden lg:inline-flex">
              <Plus className="h-4 w-4" /> Add expense
            </button>
          </>
        }
      />

      <SummaryCards expenses={expenses} />

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="card p-5 lg:col-span-2">
          <h2 className="text-base font-semibold text-slate-900">Monthly spending</h2>
          <p className="mb-4 text-sm text-slate-500">Last 6 months</p>
          <MonthlyBarChart expenses={expenses} />
        </section>
        <section className="card p-5">
          <h2 className="text-base font-semibold text-slate-900">By category</h2>
          <p className="mb-2 text-sm text-slate-500">{thisMonth.length ? "This month" : "All time"}</p>
          <CategoryBreakdown expenses={thisMonth.length ? thisMonth : expenses} />
        </section>
      </div>

      <section className="card p-5">
        <h2 className="text-base font-semibold text-slate-900">Daily trend</h2>
        <p className="mb-4 text-sm text-slate-500">Last 30 days</p>
        <DailyTrendChart expenses={expenses} />
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">Recent expenses</h2>
          <Link href="/expenses" className="inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-700">
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <ExpenseList expenses={expenses.slice(0, 5)} />
      </section>
    </div>
  );
}
