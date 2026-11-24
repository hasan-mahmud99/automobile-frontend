"use client";

import { Plus, Undo2 } from "lucide-react";
import Breadcrumb from "@/components/common/Breadcrumb";

interface PurchaseReturnPageHeaderProps {
  onNewReturn: () => void;
}

export default function PurchaseReturnPageHeader({ onNewReturn }: PurchaseReturnPageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
      <div>
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <Undo2 className="h-5 w-5" strokeWidth={2.25} />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Purchase Returns</h1>
            <p className="mt-0.5 text-sm text-slate-500">
              Return damaged or incorrect parts to suppliers, issue debit notes, and adjust payables.
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-start gap-3 lg:items-end">
        <Breadcrumb
          items={[
            { label: "Dashboard", href: "/dashboard" },
            { label: "Purchase", href: "/purchase/orders" },
            { label: "Purchase Returns" },
          ]}
        />
        <button
          type="button"
          onClick={onNewReturn}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-200 transition hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" strokeWidth={2.5} />
          New Supplier Return
        </button>
      </div>
    </div>
  );
}
