import { Plus, Users } from "lucide-react";
import Link from "next/link";
import Breadcrumb from "@/components/common/Breadcrumb";

interface CustomerPageHeaderProps {
  onAddCustomerClick?: () => void;
}

export default function CustomerPageHeader({ onAddCustomerClick }: CustomerPageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white">
          <Users className="h-5 w-5" strokeWidth={2} />
        </span>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Customers</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your customers, view details, and track their purchase history.
          </p>
        </div>
      </div>

      <div className="flex flex-col items-start gap-3 lg:items-end">
        <Breadcrumb
          items={[
            { label: "Dashboard", href: "/dashboard" },
            { label: "Customers" },
            { label: "Customer Management" },
          ]}
        />
        <div className="flex items-center gap-2">
          {onAddCustomerClick ? (
            <button
              type="button"
              onClick={onAddCustomerClick}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-200 transition hover:bg-blue-700 cursor-pointer"
            >
              <Plus className="h-4 w-4" strokeWidth={2.5} />
              Add Customer
            </button>
          ) : (
            <Link
              href="/customers/add"
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-200 transition hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" strokeWidth={2.5} />
              Add Customer
            </Link>
          )}
          <Link
            href="/customers/add"
            title="Open full-page add customer form"
            className="hidden sm:inline-flex rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-900 shadow-sm transition"
          >
            Full Page Form
          </Link>
        </div>
      </div>
    </div>
  );
}
