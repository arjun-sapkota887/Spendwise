"use client";

import type { ReactNode } from "react";
import { ExpensesProvider } from "@/hooks/useExpenses";
import { ToastProvider } from "@/hooks/useToast";
import { ExpenseActionsProvider } from "@/components/ExpenseActionsProvider";
import { AppShell } from "@/components/AppShell";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <ExpensesProvider>
        <ExpenseActionsProvider>
          <AppShell>{children}</AppShell>
        </ExpenseActionsProvider>
      </ExpensesProvider>
    </ToastProvider>
  );
}
