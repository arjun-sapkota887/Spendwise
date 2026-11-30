import type { Category, ExpenseInput } from "./types";
import { toISODate } from "./format";

const TEMPLATES: { category: Category; description: string; min: number; max: number }[] = [
  { category: "Food", description: "Grocery run", min: 40, max: 140 },
  { category: "Food", description: "Lunch with coworkers", min: 12, max: 35 },
  { category: "Food", description: "Coffee", min: 4, max: 8 },
  { category: "Transportation", description: "Gas", min: 35, max: 70 },
  { category: "Transportation", description: "Rideshare", min: 10, max: 32 },
  { category: "Entertainment", description: "Movie tickets", min: 18, max: 40 },
  { category: "Entertainment", description: "Streaming subscription", min: 10, max: 18 },
  { category: "Shopping", description: "New shoes", min: 50, max: 130 },
  { category: "Shopping", description: "Household supplies", min: 15, max: 60 },
  { category: "Bills", description: "Electricity bill", min: 60, max: 120 },
  { category: "Bills", description: "Phone bill", min: 45, max: 75 },
  { category: "Other", description: "Gift for a friend", min: 20, max: 80 },
];

/** Generates ~3 months of realistic demo expenses. */
export function generateSampleExpenses(): ExpenseInput[] {
  const out: ExpenseInput[] = [];
  const now = new Date();
  for (let i = 0; i < 45; i++) {
    const t = TEMPLATES[Math.floor(Math.random() * TEMPLATES.length)];
    const daysAgo = Math.floor(Math.random() * 90);
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysAgo);
    const amount = Math.round((t.min + Math.random() * (t.max - t.min)) * 100) / 100;
    out.push({ date: toISODate(d), amount, category: t.category, description: t.description });
  }
  return out;
}
