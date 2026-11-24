"use client";

import { Plus, Wallet } from "lucide-react";
import Breadcrumb from "@/components/common/Breadcrumb";

interface ExpensesPageHeaderProps {
  onAddExpense: () => void;
}

export default function ExpensesPageHeader({ onAddExpense }: ExpensesPageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
      <div>
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
            <Wallet className="h-5 w-5" strokeWidth={2.25} />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Expenses</h1>
            <p className="mt-0.5 text-sm text-slate-500">
              Track daily store overhead, showroom rent, utilities, staff wages, and operational costs.
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-start gap-3 lg:items-end">
        <Breadcrumb
          items={[
            { label: "Dashboard", href: "/dashboard" },
            { label: "Expenses" },
          ]}
        />
        <button
          type="button"
          onClick={onAddExpense}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-200 transition hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" strokeWidth={2.5} />
          Add Expense
        </button>
      </div>
    </div>
  );
}
