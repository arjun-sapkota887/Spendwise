"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { AlertTriangle } from "lucide-react";
import { Modal } from "./Modal";
import { ExpenseForm } from "./ExpenseForm";
import { useExpenses } from "@/hooks/useExpenses";
import { useToast } from "@/hooks/useToast";
import type { Expense } from "@/lib/types";
import { formatCurrency } from "@/lib/format";

interface ExpenseActions {
  openAdd: () => void;
  openEdit: (expense: Expense) => void;
  requestDelete: (expense: Expense) => void;
}

const Ctx = createContext<ExpenseActions | null>(null);

export function ExpenseActionsProvider({ children }: { children: ReactNode }) {
  const { addExpense, updateExpense, deleteExpense, restoreExpense } = useExpenses();
  const toast = useToast();
  const [mode, setMode] = useState<{ type: "add" } | { type: "edit"; expense: Expense } | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Expense | null>(null);

  const close = useCallback(() => setMode(null), []);
  const openAdd = useCallback(() => setMode({ type: "add" }), []);
  const openEdit = useCallback((expense: Expense) => setMode({ type: "edit", expense }), []);
  const requestDelete = useCallback((expense: Expense) => setPendingDelete(expense), []);
  const cancelDelete = useCallback(() => setPendingDelete(null), []);

  const confirmDelete = () => {
    if (!pendingDelete) return;
    const removed = deleteExpense(pendingDelete.id);
    setPendingDelete(null);
    if (removed) {
      toast("Expense deleted", "info", { label: "Undo", onClick: () => restoreExpense(removed) });
    }
  };

  return (
    <Ctx.Provider value={{ openAdd, openEdit, requestDelete }}>
      {children}

      <Modal
        open={mode !== null}
        onClose={close}
        title={mode?.type === "edit" ? "Edit expense" : "Add expense"}
        description={mode?.type === "edit" ? "Update the details of this expense." : "Record a new expense to keep your budget on track."}
      >
        {mode && (
          <ExpenseForm
            key={mode.type === "edit" ? mode.expense.id : "new"}
            initial={mode.type === "edit" ? mode.expense : undefined}
            submitLabel={mode.type === "edit" ? "Save changes" : "Add expense"}
            onCancel={close}
            onSubmit={(input) => {
              try {
                if (mode.type === "edit") {
                  updateExpense(mode.expense.id, input);
                  toast("Expense updated");
                } else {
                  addExpense(input);
                  toast(`Added ${formatCurrency(input.amount)} for ${input.category}`);
                }
                close();
              } catch {
                toast("Something went wrong. Please try again.", "error");
              }
            }}
          />
        )}
      </Modal>

      <Modal open={pendingDelete !== null} onClose={cancelDelete} title="Delete expense?" size="sm">
        {pendingDelete && (
          <div className="space-y-5">
            <div className="flex gap-3 rounded-lg bg-red-50 p-3 text-sm text-red-800">
              <AlertTriangle className="h-5 w-5 shrink-0 text-red-500" />
              <p>
                <span className="font-semibold">{pendingDelete.description}</span> ({formatCurrency(pendingDelete.amount)}) will be
                removed. You can undo this right after.
              </p>
            </div>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button onClick={cancelDelete} className="btn-secondary">
                Cancel
              </button>
              <button onClick={confirmDelete} className="btn-danger">
                Delete
              </button>
            </div>
          </div>
        )}
      </Modal>
    </Ctx.Provider>
  );
}

export function useExpenseActions() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useExpenseActions must be used within ExpenseActionsProvider");
  return ctx;
}
