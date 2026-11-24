"use client";

import { Plus } from "lucide-react";
import Breadcrumb from "@/components/common/Breadcrumb";

interface PurchaseReportPageHeaderProps {
  onAddReport?: () => void;
}

export default function PurchaseReportPageHeader({ onAddReport }: PurchaseReportPageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Purchase Report</h1>
        <p className="mt-1 text-sm text-slate-500">
          View and analyze your purchase performance with detailed reports and insights.
        </p>
      </div>

      <div className="flex flex-col items-start gap-3 lg:items-end">
        <Breadcrumb
          items={[
            { label: "Dashboard", href: "/dashboard" },
            { label: "Reports" },
            { label: "Purchase Report" },
          ]}
        />
        {onAddReport && (
          <button
            type="button"
            onClick={onAddReport}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-200 transition hover:bg-blue-700 active:scale-95 cursor-pointer"
          >
            <Plus className="h-4 w-4" strokeWidth={2.5} />
            <span>Add Purchase Entry</span>
          </button>
        )}
      </div>
    </div>
  );
}
