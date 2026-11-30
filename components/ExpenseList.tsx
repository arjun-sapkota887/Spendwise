"use client";

import { ArrowDown, ArrowUp, ChevronsUpDown, Pencil, Trash2 } from "lucide-react";
import type { Expense, SortDir, SortKey } from "@/lib/types";
import { CategoryBadge } from "./CategoryBadge";
import { CATEGORY_STYLES } from "@/lib/categories";
import { formatCurrency, formatDate } from "@/lib/format";
import { useExpenseActions } from "./ExpenseActionsProvider";

interface Props {
  expenses: Expense[];
  sortKey?: SortKey;
  sortDir?: SortDir;
  onSort?: (key: SortKey) => void;
  compact?: boolean;
}

export function ExpenseList({ expenses, sortKey, sortDir, onSort, compact }: Props) {
  const { openEdit, requestDelete } = useExpenseActions();

  const SortHeader = ({ k, label, className = "" }: { k: SortKey; label: string; className?: string }) => {
    const Icon = sortKey !== k ? ChevronsUpDown : sortDir === "asc" ? ArrowUp : ArrowDown;
    return (
      <th scope="col" className={`px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500 ${className}`}>
        {onSort ? (
          <button onClick={() => onSort(k)} className="inline-flex items-center gap-1 hover:text-slate-800">
            {label} <Icon className={`h-3.5 w-3.5 ${sortKey === k ? "text-brand-600" : "text-slate-300"}`} />
          </button>
        ) : (
          label
        )}
      </th>
    );
  };

  return (
    <>
      {/* Desktop table */}
      <div className="card hidden overflow-hidden md:block">
        <table className="min-w-full divide-y divide-slate-100">
          <thead className="bg-slate-50/60">
            <tr className="text-left">
              <SortHeader k="date" label="Date" />
              <th scope="col" className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Description
              </th>
              <SortHeader k="category" label="Category" />
              <SortHeader k="amount" label="Amount" className="text-right [&>button]:ml-auto [&>button]:flex" />
              {!compact && <th scope="col" className="w-24 px-4 py-3" />}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {expenses.map((e) => (
              <tr key={e.id} className="group transition hover:bg-slate-50/70">
                <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-500">{formatDate(e.date)}</td>
                <td className="max-w-xs truncate px-4 py-3 text-sm font-medium text-slate-900" title={e.description}>
                  {e.description}
                </td>
                <td className="px-4 py-3">
                  <CategoryBadge category={e.category} />
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right text-sm font-semibold tabular-nums text-slate-900">
                  {formatCurrency(e.amount)}
                </td>
                {!compact && (
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1 opacity-60 transition group-hover:opacity-100">
                      <IconButton label={`Edit ${e.description}`} onClick={() => openEdit(e)}>
                        <Pencil className="h-4 w-4" />
                      </IconButton>
                      <IconButton label={`Delete ${e.description}`} onClick={() => requestDelete(e)} danger>
                        <Trash2 className="h-4 w-4" />
                      </IconButton>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <ul className="space-y-2 md:hidden">
        {expenses.map((e) => (
          <li key={e.id} className="card flex items-center gap-3 p-3">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg"
              style={{ background: `${CATEGORY_STYLES[e.category].color}1a` }}
              aria-hidden
            >
              {CATEGORY_STYLES[e.category].emoji}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-slate-900">{e.description}</p>
              <p className="text-xs text-slate-500">
                {e.category} · {formatDate(e.date)}
              </p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <p className="text-sm font-semibold tabular-nums text-slate-900">{formatCurrency(e.amount)}</p>
              {!compact && (
                <div className="flex gap-0.5">
                  <IconButton label={`Edit ${e.description}`} onClick={() => openEdit(e)}>
                    <Pencil className="h-3.5 w-3.5" />
                  </IconButton>
                  <IconButton label={`Delete ${e.description}`} onClick={() => requestDelete(e)} danger>
                    <Trash2 className="h-3.5 w-3.5" />
                  </IconButton>
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

function IconButton({ children, label, onClick, danger }: { children: React.ReactNode; label: string; onClick: () => void; danger?: boolean }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`rounded-md p-1.5 text-slate-400 transition ${danger ? "hover:bg-red-50 hover:text-red-600" : "hover:bg-brand-50 hover:text-brand-600"}`}
    >
      {children}
    </button>
  );
}
