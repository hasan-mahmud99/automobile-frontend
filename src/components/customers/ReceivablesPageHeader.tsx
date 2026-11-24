import { Plus, Wallet } from "lucide-react";
import Breadcrumb from "@/components/common/Breadcrumb";

interface ReceivablesPageHeaderProps {
  onAddReceivableClick?: () => void;
}

export default function ReceivablesPageHeader({ onAddReceivableClick }: ReceivablesPageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white shadow-xs">
          <Wallet className="h-5 w-5" strokeWidth={2} />
        </span>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Customer Receivables</h1>
          <p className="mt-1 text-sm text-slate-500">
            Track outstanding customer balances, overdue invoices, and collection progress.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Breadcrumb
          items={[
            { label: "Dashboard", href: "/dashboard" },
            { label: "Customers", href: "/customers" },
            { label: "Customer Receivables" },
          ]}
        />

        {onAddReceivableClick && (
          <button
            type="button"
            onClick={onAddReceivableClick}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-200 transition hover:bg-blue-700 hover:shadow-md cursor-pointer shrink-0"
          >
            <Plus className="h-4 w-4" strokeWidth={2.5} />
            Add Receivable
          </button>
        )}
      </div>
    </div>
  );
}
