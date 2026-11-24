import { Minus, Plus } from "lucide-react";
import Link from "next/link";
import Breadcrumb from "@/components/common/Breadcrumb";
import ExportMenu from "@/components/common/ExportMenu";

interface InventoryPageHeaderProps {
  onAddStockItemClick: () => void;
  getCsvRows: () => (string | number)[][];
  onExported: (format: "CSV" | "PDF") => void;
}

export default function InventoryPageHeader({
  onAddStockItemClick,
  getCsvRows,
  onExported,
}: InventoryPageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Stock Management</h1>
        <p className="mt-1 text-sm text-slate-500">
          Monitor your inventory, track stock levels, and manage warehouse items.
        </p>
      </div>

      <div className="flex flex-col items-start gap-3 lg:items-end">
        <Breadcrumb
          items={[
            { label: "Dashboard", href: "/dashboard" },
            { label: "Inventory" },
            { label: "Stock Management" },
          ]}
        />
        <div className="flex flex-wrap items-center gap-3">
          {/* Add Stock Item Manually */}
          <button
            type="button"
            onClick={onAddStockItemClick}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-200 transition hover:bg-blue-700 cursor-pointer"
          >
            <Plus className="h-4 w-4" strokeWidth={2.5} />
            Add Stock Item
          </button>

          {/* Export Menu */}
          <ExportMenu filename="stock-management.csv" getCsvRows={getCsvRows} onExported={onExported} />

          {/* Stock In Navigation */}
          <Link
            href="/inventory/stock-in"
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <Plus className="h-4 w-4 text-emerald-600" strokeWidth={2.5} />
            Stock In
          </Link>

          {/* Stock Out Navigation */}
          <Link
            href="/inventory/stock-out"
            className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50/60 px-4 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 hover:border-rose-300"
          >
            <Minus className="h-4 w-4 text-rose-600" strokeWidth={2.5} />
            Stock Out
          </Link>
        </div>
      </div>
    </div>
  );
}
