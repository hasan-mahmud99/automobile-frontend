import { ArrowLeft, FileText, ShoppingCart } from "lucide-react";
import Link from "next/link";
import Breadcrumb from "@/components/common/Breadcrumb";

export default function PurchasePageHeader() {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex items-center gap-3.5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/20 ring-4 ring-blue-50">
          <ShoppingCart className="h-5 w-5" strokeWidth={2} />
        </div>
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Create Purchase Order
            </h1>
            <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700 ring-1 ring-inset ring-blue-700/10">
              Draft
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            Replenish inventory, select suppliers, and issue purchase orders with ease.
          </p>
        </div>
      </div>

      <div className="flex flex-col items-start gap-2.5 sm:flex-row sm:items-center lg:items-end">
        <Breadcrumb
          items={[
            { label: "Dashboard", href: "/dashboard" },
            { label: "Purchase", href: "/purchase" },
            { label: "Create Purchase Order" },
          ]}
        />
        <Link
          href="/purchase/orders"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200/90 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 active:scale-95"
        >
          <FileText className="h-3.5 w-3.5 text-slate-500" strokeWidth={2} />
          <span>Purchase Orders List</span>
        </Link>
      </div>
    </div>
  );
}
