import { AlertTriangle } from "lucide-react";
import Breadcrumb from "@/components/common/Breadcrumb";

export default function LowStockAlertPageHeader() {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-600 text-white shadow-sm shadow-rose-200">
          <AlertTriangle className="h-5 w-5" strokeWidth={2} />
        </span>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Low Stock Alert</h1>
          <p className="mt-1 text-sm text-slate-500">Products that are below the minimum stock level.</p>
        </div>
      </div>

      <Breadcrumb
        items={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Inventory" },
          { label: "Low Stock Alert" },
        ]}
      />
    </div>
  );
}
