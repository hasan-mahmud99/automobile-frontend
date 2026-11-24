import { Plus, RotateCcw } from "lucide-react";
import Link from "next/link";
import Breadcrumb from "@/components/common/Breadcrumb";

export default function SalesPageHeader() {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Sales List</h1>
        <p className="mt-1 text-sm text-slate-500">View, search and manage all sales invoices.</p>
      </div>

      <div className="flex flex-col items-start gap-3 lg:items-end">
        <Breadcrumb
          items={[
            { label: "Dashboard", href: "/dashboard" },
            { label: "Sales", href: "/sales" },
            { label: "Sales List" },
          ]}
        />
        <div className="flex items-center gap-2">
          <Link
            href="/sales/returns"
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50 hover:border-slate-300"
          >
            <RotateCcw className="h-4 w-4 text-slate-500" strokeWidth={2} />
            Sales Return
          </Link>
          <Link
            href="/pos"
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-200 transition hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" strokeWidth={2.5} />
            New Sale (POS)
          </Link>
        </div>
      </div>
    </div>
  );
}
