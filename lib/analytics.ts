import { CATEGORIES, type Category, type Expense } from "./types";
import { monthKey, toISODate } from "./format";

export function sum(expenses: Expense[]): number {
  // Sum in cents to avoid floating-point drift.
  return expenses.reduce((acc, e) => acc + Math.round(e.amount * 100), 0) / 100;
}

export function byCategory(expenses: Expense[]) {
  const totals = new Map<Category, number>(CATEGORIES.map((c) => [c, 0]));
  for (const e of expenses) totals.set(e.category, (totals.get(e.category) ?? 0) + Math.round(e.amount * 100));
  const grand = Array.from(totals.values()).reduce((a, b) => a + b, 0);
  return CATEGORIES.map((category) => {
    const cents = totals.get(category) ?? 0;
    return {
      category,
      total: cents / 100,
      percent: grand ? (cents / grand) * 100 : 0,
      count: expenses.filter((e) => e.category === category).length,
    };
  })
    .filter((c) => c.total > 0)
    .sort((a, b) => b.total - a.total);
}

/** Totals for the last `n` months, including the current month, oldest first. */
export function monthlyTotals(expenses: Expense[], n = 6) {
  const now = new Date();
  const keys: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    keys.push(toISODate(d).slice(0, 7));
  }
  const totals = new Map(keys.map((k) => [k, 0]));
  for (const e of expenses) {
    const k = monthKey(e.date);
    if (totals.has(k)) totals.set(k, totals.get(k)! + Math.round(e.amount * 100));
  }
  return keys.map((key) => ({ key, total: (totals.get(key) ?? 0) / 100 }));
}

/** Daily totals for the last `n` days, oldest first. */
export function dailyTotals(expenses: Expense[], n = 30) {
  const now = new Date();
  const keys: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    keys.push(toISODate(new Date(now.getFullYear(), now.getMonth(), now.getDate() - i)));
  }
  const totals = new Map(keys.map((k) => [k, 0]));
  for (const e of expenses) {
    if (totals.has(e.date)) totals.set(e.date, totals.get(e.date)! + Math.round(e.amount * 100));
  }
  return keys.map((date) => ({ date, total: (totals.get(date) ?? 0) / 100 }));
}

export function currentMonthKey() {
  return toISODate(new Date()).slice(0, 7);
}

export function previousMonthKey() {
  const now = new Date();
  return toISODate(new Date(now.getFullYear(), now.getMonth() - 1, 1)).slice(0, 7);
}
