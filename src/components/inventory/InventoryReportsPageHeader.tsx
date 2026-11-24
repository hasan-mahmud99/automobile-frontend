"use client";

import { BarChart3, Plus } from "lucide-react";
import Breadcrumb from "@/components/common/Breadcrumb";

interface InventoryReportsPageHeaderProps {
  onAddMovement?: () => void;
}

export default function InventoryReportsPageHeader({
  onAddMovement,
}: InventoryReportsPageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white shadow-xs">
          <BarChart3 className="h-5 w-5" strokeWidth={2} />
        </span>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Inventory Reports</h1>
          <p className="mt-1 text-sm text-slate-500">
            Analyze stock, value and movement of your inventory with detailed reports.
          </p>
        </div>
      </div>

      <div className="flex flex-col items-start gap-3 lg:items-end">
        <Breadcrumb
          items={[
            { label: "Dashboard", href: "/dashboard" },
            { label: "Inventory" },
            { label: "Inventory Reports" },
          ]}
        />
        {onAddMovement && (
          <button
            type="button"
            onClick={onAddMovement}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-200 transition hover:bg-blue-700 active:scale-95 cursor-pointer"
          >
            <Plus className="h-4 w-4" strokeWidth={2.5} />
            <span>Inventory Movement</span>
          </button>
        )}
      </div>
    </div>
  );
}
