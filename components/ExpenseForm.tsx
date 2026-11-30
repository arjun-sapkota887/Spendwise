"use client";

import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { CATEGORIES, type Category, type ExpenseInput } from "@/lib/types";
import { CATEGORY_STYLES } from "@/lib/categories";
import { parseLocalDate, todayISO } from "@/lib/format";

interface ExpenseFormProps {
  initial?: ExpenseInput;
  submitLabel: string;
  onSubmit: (input: ExpenseInput) => void | Promise<void>;
  onCancel: () => void;
}

type Errors = Partial<Record<keyof ExpenseInput, string>>;

const MAX_AMOUNT = 1_000_000;

export function validateExpense(values: { date: string; amount: string; category: string; description: string }): Errors {
  const errors: Errors = {};

  if (!values.date) errors.date = "Please choose a date.";
  else if (!/^\d{4}-\d{2}-\d{2}$/.test(values.date) || isNaN(parseLocalDate(values.date).getTime()))
    errors.date = "Enter a valid date.";
  else if (values.date > todayISO()) errors.date = "Date can't be in the future.";
  else if (values.date < "2000-01-01") errors.date = "Date must be after Jan 1, 2000.";

  const amountStr = values.amount.trim();
  const amount = Number(amountStr);
  if (!amountStr) errors.amount = "Amount is required.";
  else if (!/^\d+(\.\d{0,2})?$/.test(amountStr)) errors.amount = "Use a positive number with up to 2 decimals.";
  else if (amount <= 0) errors.amount = "Amount must be greater than $0.";
  else if (amount > MAX_AMOUNT) errors.amount = "Amount must be $1,000,000 or less.";

  if (!(CATEGORIES as readonly string[]).includes(values.category)) errors.category = "Pick a category.";

  const desc = values.description.trim();
  if (!desc) errors.description = "Add a short description.";
  else if (desc.length < 2) errors.description = "Description is too short.";
  else if (desc.length > 100) errors.description = "Keep it under 100 characters.";

  return errors;
}

export function ExpenseForm({ initial, submitLabel, onSubmit, onCancel }: ExpenseFormProps) {
  const [date, setDate] = useState(initial?.date ?? todayISO());
  const [amount, setAmount] = useState(initial ? initial.amount.toFixed(2) : "");
  const [category, setCategory] = useState<Category | "">(initial?.category ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [touched, setTouched] = useState<Partial<Record<keyof ExpenseInput, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);

  const errors = validateExpense({ date, amount, category, description });
  const show = (k: keyof ExpenseInput) => (submitted || touched[k]) && errors[k];
  const touch = (k: keyof ExpenseInput) => () => setTouched((t) => ({ ...t, [k]: true }));

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    if (Object.keys(errors).length > 0) return;
    setSaving(true);
    try {
      await onSubmit({
        date,
        amount: Math.round(Number(amount) * 100) / 100,
        category: category as Category,
        description: description.trim(),
      });
    } finally {
      setSaving(false);
    }
  }

  const inputBase =
    "block w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:ring-2";
  const inputCls = (k: keyof ExpenseInput) =>
    `${inputBase} ${show(k) ? "border-red-300 focus:border-red-400 focus:ring-red-100" : "border-slate-200 focus:border-brand-500 focus:ring-brand-100"}`;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="amount" className="mb-1.5 block text-sm font-medium text-slate-700">
            Amount
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-slate-400">$</span>
            <input
              id="amount"
              inputMode="decimal"
              autoComplete="off"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ""))}
              onBlur={() => {
                touch("amount")();
                const n = Number(amount);
                if (amount && Number.isFinite(n) && n > 0 && /^\d+(\.\d{0,2})?$/.test(amount)) setAmount(n.toFixed(2));
              }}
              aria-invalid={!!show("amount")}
              aria-describedby="amount-error"
              className={`${inputCls("amount")} pl-7 tabular-nums`}
            />
          </div>
          {show("amount") && <p id="amount-error" className="mt-1.5 text-xs text-red-600">{errors.amount}</p>}
        </div>

        <div>
          <label htmlFor="date" className="mb-1.5 block text-sm font-medium text-slate-700">
            Date
          </label>
          <input
            id="date"
            type="date"
            value={date}
            max={todayISO()}
            min="2000-01-01"
            onChange={(e) => setDate(e.target.value)}
            onBlur={touch("date")}
            aria-invalid={!!show("date")}
            aria-describedby="date-error"
            className={inputCls("date")}
          />
          {show("date") && <p id="date-error" className="mt-1.5 text-xs text-red-600">{errors.date}</p>}
        </div>
      </div>

      <fieldset>
        <legend className="mb-1.5 block text-sm font-medium text-slate-700">Category</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {CATEGORIES.map((c) => {
            const selected = category === c;
            return (
              <button
                type="button"
                key={c}
                onClick={() => {
                  setCategory(c);
                  touch("category")();
                }}
                aria-pressed={selected}
                className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm font-medium transition ${
                  selected
                    ? "border-brand-500 bg-brand-50 text-brand-700 ring-2 ring-brand-100"
                    : "border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                }`}
              >
                <span aria-hidden>{CATEGORY_STYLES[c].emoji}</span>
                <span className="truncate">{c}</span>
              </button>
            );
          })}
        </div>
        {show("category") && <p className="mt-1.5 text-xs text-red-600">{errors.category}</p>}
      </fieldset>

      <div>
        <div className="mb-1.5 flex items-baseline justify-between">
          <label htmlFor="description" className="block text-sm font-medium text-slate-700">
            Description
          </label>
          <span className={`text-xs ${description.length > 100 ? "text-red-600" : "text-slate-400"}`}>{description.length}/100</span>
        </div>
        <input
          id="description"
          placeholder="e.g. Weekly groceries at Trader Joe's"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          onBlur={touch("description")}
          aria-invalid={!!show("description")}
          aria-describedby="description-error"
          className={inputCls("description")}
        />
        {show("description") && <p id="description-error" className="mt-1.5 text-xs text-red-600">{errors.description}</p>}
      </div>

      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={onCancel} className="btn-secondary">
          Cancel
        </button>
        <button type="submit" disabled={saving} className="btn-primary">
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
