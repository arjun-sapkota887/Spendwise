"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { LayoutDashboard, Plus, Receipt, Wallet } from "lucide-react";
import { useExpenseActions } from "./ExpenseActionsProvider";
import { useExpenses } from "@/hooks/useExpenses";

const NAV = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/expenses", label: "Expenses", icon: Receipt },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { openAdd } = useExpenseActions();
  const { error } = useExpenses();

  return (
    <div className="min-h-screen">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="flex h-16 items-center gap-2.5 px-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
            <Wallet className="h-5 w-5" />
          </div>
          <span className="text-lg font-semibold tracking-tight text-slate-900">Spendwise</span>
        </div>
        <nav className="flex-1 space-y-1 px-3 py-4">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  active ? "bg-brand-50 text-brand-700" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Icon className="h-5 w-5" />
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="p-4">
          <button onClick={openAdd} className="btn-primary w-full">
            <Plus className="h-4 w-4" /> Add expense
          </button>
          <p className="mt-4 text-center text-xs text-slate-400">Data is stored locally in your browser.</p>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur lg:hidden">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
            <Wallet className="h-4 w-4" />
          </div>
          <span className="font-semibold text-slate-900">Spendwise</span>
        </div>
      </header>

      <main className="pb-24 lg:pb-10 lg:pl-64">
        {error && (
          <div role="alert" className="mx-auto mt-4 max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
          </div>
        )}
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</div>
      </main>

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
        <div className="grid h-16 grid-cols-3 items-center">
          {NAV.slice(0, 1).map(({ href, label, icon: Icon }) => (
            <MobileLink key={href} href={href} label={label} active={pathname === href} icon={<Icon className="h-5 w-5" />} />
          ))}
          <div className="flex justify-center">
            <button
              onClick={openAdd}
              aria-label="Add expense"
              className="-mt-6 flex h-14 w-14 items-center justify-center rounded-full bg-brand-600 text-white shadow-lg shadow-brand-600/30 transition active:scale-95"
            >
              <Plus className="h-6 w-6" />
            </button>
          </div>
          {NAV.slice(1).map(({ href, label, icon: Icon }) => (
            <MobileLink key={href} href={href} label={label} active={pathname === href} icon={<Icon className="h-5 w-5" />} />
          ))}
        </div>
      </nav>
    </div>
  );
}

function MobileLink({ href, label, active, icon }: { href: string; label: string; active: boolean; icon: ReactNode }) {
  return (
    <Link
      href={href}
      className={`flex flex-col items-center gap-1 text-xs font-medium ${active ? "text-brand-600" : "text-slate-500"}`}
    >
      {icon}
      {label}
    </Link>
  );
}
