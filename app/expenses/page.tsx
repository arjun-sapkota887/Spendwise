"use client";

import { useEffect, useMemo, useState } from "react";
import { Download, Plus, Receipt, SearchX } from "lucide-react";
import { useExpenses } from "@/hooks/useExpenses";
import { useToast } from "@/hooks/useToast";
import { useExpenseActions } from "@/components/ExpenseActionsProvider";
import { PageHeader } from "@/components/PageHeader";
import { ExpenseFilters, EMPTY_FILTERS, applyFilters } from "@/components/ExpenseFilters";
import { ExpenseList } from "@/components/ExpenseList";
import { EmptyState } from "@/components/EmptyState";
import { ListSkeleton } from "@/components/Skeleton";
import { downloadCSV } from "@/lib/csv";
import { sum } from "@/lib/analytics";
import { formatCurrency } from "@/lib/format";
import type { ExpenseFilters as Filters, SortDir, SortKey } from "@/lib/types";

const PAGE_SIZE = 20;

export default function ExpensesPage() {
  const { expenses, isLoading } = useExpenses();
  const { openAdd } = useExpenseActions();
  const toast = useToast();
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [sortKey, setSortKey] = useState<SortKey>("date");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [visible, setVisible] = useState(PAGE_SIZE);

  useEffect(() => setVisible(PAGE_SIZE), [filters, sortKey, sortDir]);

  const filtered = useMemo(() => {
    const list = applyFilters(expenses, filters);
    const dir = sortDir === "asc" ? 1 : -1;
    return [...list].sort((a, b) => {
      let cmp = 0;
      if (sortKey === "amount") cmp = a.amount - b.amount;
      else if (sortKey === "category") cmp = a.category.localeCompare(b.category);
      else cmp = a.date.localeCompare(b.date);
      return cmp * dir || b.createdAt.localeCompare(a.createdAt);
    });
  }, [expenses, filters, sortKey, sortDir]);

  const total = useMemo(() => sum(filtered), [filtered]);

  const handleSort = (k: SortKey) => {
    if (k === sortKey) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(k);
      setSortDir(k === "category" ? "asc" : "desc");
    }
  };

  if (isLoading) return <ListSkeleton />;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Expenses"
        subtitle="Search, filter, and manage all your expenses."
        actions={
          <>
            <button
              disabled={filtered.length === 0}
              onClick={() => {
                downloadCSV(filtered);
                toast(`Exported ${filtered.length} expense${filtered.length === 1 ? "" : "s"} to CSV`);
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

      {expenses.length === 0 ? (
        <EmptyState
          icon={<Receipt className="h-6 w-6" />}
          title="No expenses yet"
          description="Once you add expenses they'll show up here, ready to search and filter."
          action={
            <button onClick={openAdd} className="btn-primary">
              <Plus className="h-4 w-4" /> Add your first expense
            </button>
          }
        />
      ) : (
        <>
          <ExpenseFilters value={filters} onChange={setFilters} />

          <div className="flex flex-wrap items-baseline justify-between gap-2 px-1 text-sm">
            <p className="text-slate-500">
              Showing <span className="font-semibold text-slate-900">{filtered.length}</span> of {expenses.length} expenses
            </p>
            <p className="text-slate-500">
              Total: <span className="font-semibold tabular-nums text-slate-900">{formatCurrency(total)}</span>
            </p>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              icon={<SearchX className="h-6 w-6" />}
              title="No matching expenses"
              description="Try adjusting your search or filters."
              action={
                <button onClick={() => setFilters(EMPTY_FILTERS)} className="btn-secondary">
                  Clear filters
                </button>
              }
            />
          ) : (
            <>
              <ExpenseList expenses={filtered.slice(0, visible)} sortKey={sortKey} sortDir={sortDir} onSort={handleSort} />
              {visible < filtered.length && (
                <div className="flex justify-center">
                  <button onClick={() => setVisible((v) => v + PAGE_SIZE)} className="btn-secondary">
                    Show more ({filtered.length - visible} remaining)
                  </button>
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}
