import { Plus, Truck } from "lucide-react";
import Breadcrumb from "@/components/common/Breadcrumb";

interface SupplierPageHeaderProps {
  onAddClick?: () => void;
}

export default function SupplierPageHeader({ onAddClick }: SupplierPageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white">
          <Truck className="h-5 w-5" strokeWidth={2} />
        </span>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Supplier Management</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your suppliers, view details, performance, and transaction history.
          </p>
        </div>
      </div>

      <div className="flex flex-col items-start gap-3 lg:items-end">
        <Breadcrumb
          items={[
            { label: "Dashboard", href: "/dashboard" },
            { label: "Suppliers", href: "/suppliers" },
            { label: "Supplier Management" },
          ]}
        />
        <button
          type="button"
          onClick={onAddClick}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-200 transition hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" strokeWidth={2.5} />
          Add Supplier
        </button>
      </div>
    </div>
  );
}
