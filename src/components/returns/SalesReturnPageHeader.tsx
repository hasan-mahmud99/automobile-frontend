"use client";

import { Plus, RotateCcw } from "lucide-react";
import Breadcrumb from "@/components/common/Breadcrumb";

interface SalesReturnPageHeaderProps {
  onNewReturn?: () => void;
}

export default function SalesReturnPageHeader({ onNewReturn }: SalesReturnPageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between" suppressHydrationWarning>
      <div suppressHydrationWarning>
        <div className="flex items-center gap-2.5" suppressHydrationWarning>
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <RotateCcw className="h-5 w-5" strokeWidth={2.25} />
          </span>
          <div suppressHydrationWarning>
            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Sales Return</h1>
            <p className="mt-0.5 text-sm text-slate-500">
              Process customer product returns, refunds, warranty exchanges, and stock restorations.
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-start gap-3 lg:items-end" suppressHydrationWarning>
        <Breadcrumb
          items={[
            { label: "Dashboard", href: "/dashboard" },
            { label: "Sales", href: "/sales" },
            { label: "Sales Return" },
          ]}
        />
        {onNewReturn && (
          <button
            type="button"
            onClick={onNewReturn}
            className="flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-rose-200 transition hover:bg-rose-700 active:scale-95 cursor-pointer"
          >
            <Plus className="h-4 w-4" strokeWidth={2.5} />
            New Sales Return
          </button>
        )}
      </div>
    </div>
  );
}
