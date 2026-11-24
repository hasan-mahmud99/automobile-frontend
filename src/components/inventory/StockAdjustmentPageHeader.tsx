import { LayoutGrid } from "lucide-react";
import Breadcrumb from "@/components/common/Breadcrumb";

export default function StockAdjustmentPageHeader() {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white">
          <LayoutGrid className="h-5 w-5" strokeWidth={2} />
        </span>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Stock Adjustment</h1>
          <p className="mt-1 text-sm text-slate-500">
            Adjust inventory for damaged items, stock count variance, expiry, or other reasons.
          </p>
        </div>
      </div>

      <Breadcrumb
        items={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Inventory", href: "/inventory" },
          { label: "Stock Adjustment" },
        ]}
      />
    </div>
  );
}
