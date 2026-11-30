"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Expense, ExpenseInput } from "@/lib/types";
import { generateId, loadExpenses, saveExpenses } from "@/lib/storage";

interface ExpensesContextValue {
  expenses: Expense[];
  isLoading: boolean;
  error: string | null;
  addExpense: (input: ExpenseInput) => Expense;
  updateExpense: (id: string, input: ExpenseInput) => void;
  deleteExpense: (id: string) => Expense | undefined;
  restoreExpense: (expense: Expense) => void;
  importMany: (inputs: ExpenseInput[]) => void;
  clearAll: () => void;
}

const ExpensesContext = createContext<ExpensesContextValue | null>(null);

function sortByDateDesc(list: Expense[]) {
  return [...list].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
}

export function ExpensesProvider({ children }: { children: ReactNode }) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Load from localStorage once on mount (client only).
  useEffect(() => {
    try {
      setExpenses(sortByDateDesc(loadExpenses()));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load saved expenses.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Persist on every change, but only after the initial load has committed.
  // `isLoading` is state (not a ref), so the effect that runs in the same commit
  // as the load still sees `true` and skips. Otherwise it would write the initial
  // empty array over the saved data.
  useEffect(() => {
    if (isLoading) return;
    try {
      saveExpenses(expenses);
      setError(null);
    } catch {
      setError("Couldn't save changes — your browser storage may be full or disabled.");
    }
  }, [expenses, isLoading]);

  // Keep multiple tabs in sync.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key && e.key.startsWith("expense-tracker:")) {
        try {
          setExpenses(sortByDateDesc(loadExpenses()));
        } catch {
          /* ignore */
        }
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const addExpense = useCallback((input: ExpenseInput) => {
    const now = new Date().toISOString();
    const expense: Expense = { ...input, id: generateId(), createdAt: now, updatedAt: now };
    setExpenses((prev) => sortByDateDesc([expense, ...prev]));
    return expense;
  }, []);

  const updateExpense = useCallback((id: string, input: ExpenseInput) => {
    setExpenses((prev) =>
      sortByDateDesc(prev.map((e) => (e.id === id ? { ...e, ...input, updatedAt: new Date().toISOString() } : e))),
    );
  }, []);

  const expensesRef = useRef(expenses);
  expensesRef.current = expenses;

  const deleteExpense = useCallback((id: string) => {
    const target = expensesRef.current.find((e) => e.id === id);
    setExpenses((prev) => prev.filter((e) => e.id !== id));
    return target;
  }, []);

  const restoreExpense = useCallback((expense: Expense) => {
    setExpenses((prev) => (prev.some((e) => e.id === expense.id) ? prev : sortByDateDesc([expense, ...prev])));
  }, []);

  const importMany = useCallback((inputs: ExpenseInput[]) => {
    const now = new Date().toISOString();
    setExpenses((prev) =>
      sortByDateDesc([...inputs.map((i) => ({ ...i, id: generateId(), createdAt: now, updatedAt: now })), ...prev]),
    );
  }, []);

  const clearAll = useCallback(() => setExpenses([]), []);

  const value = useMemo(
    () => ({ expenses, isLoading, error, addExpense, updateExpense, deleteExpense, restoreExpense, importMany, clearAll }),
    [expenses, isLoading, error, addExpense, updateExpense, deleteExpense, restoreExpense, importMany, clearAll],
  );

  return <ExpensesContext.Provider value={value}>{children}</ExpensesContext.Provider>;
}

export function useExpenses() {
  const ctx = useContext(ExpensesContext);
  if (!ctx) throw new Error("useExpenses must be used within ExpensesProvider");
  return ctx;
}
