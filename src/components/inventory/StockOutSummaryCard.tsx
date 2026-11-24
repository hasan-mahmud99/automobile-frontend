import { AlertTriangle, Boxes, Building2, ClipboardList, Info } from "lucide-react";
import { formatCurrency } from "@/lib/currency";

interface StockOutSummaryCardProps {
  totalItems: number;
  totalQuantity: number;
  totalValue: number;
  isBillable?: boolean;
  issueType?: string;
}

export default function StockOutSummaryCard({
  totalItems,
  totalQuantity,
  totalValue,
  isBillable = true,
  issueType = "Sales Order",
}: StockOutSummaryCardProps) {
  const isDamaged = issueType === "Damaged / Return";
  const isInternal = issueType === "Internal Use";

  return (
    <div className="flex h-full flex-col rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
        <Info className="h-5 w-5 text-slate-700" strokeWidth={2} />
        Stock Out Summary
      </h2>

      <div className="mt-3 divide-y divide-slate-50">
        <div className="flex items-center justify-between gap-4 py-2.5">
          <span className="flex items-center gap-2 text-sm text-slate-500">
            <ClipboardList className="h-4 w-4 text-slate-400" strokeWidth={2} />
            Total Line Items
          </span>
          <span className="text-sm font-bold text-slate-900">{totalItems}</span>
        </div>
        <div className="flex items-center justify-between gap-4 py-2.5">
          <span className="flex items-center gap-2 text-sm text-slate-500">
            <Boxes className="h-4 w-4 text-slate-400" strokeWidth={2} />
            Total Units to Issue
          </span>
          <span className="text-sm font-bold text-slate-900">{totalQuantity}</span>
        </div>
      </div>

      <div
        className={`mt-3 flex items-center justify-between rounded-xl px-4 py-3 ${
          !isBillable
            ? isDamaged
              ? "bg-rose-50 text-rose-700 border border-rose-200"
              : "bg-violet-50 text-violet-700 border border-violet-200"
            : "bg-blue-50 text-blue-700 border border-blue-100"
        }`}
      >
        <span className="text-sm font-bold">
          {!isBillable ? (isDamaged ? "Write-Off Loss (Cost)" : "Internal Cost Value") : "Total Value (৳)"}
        </span>
        <span className="text-lg font-bold font-mono">{formatCurrency(totalValue)}</span>
      </div>

      {!isBillable && (
        <p className="mt-2 text-[11px] text-slate-500 leading-relaxed">
          {isDamaged
            ? "⚠️ Non-billable: Damaged items are written off at cost without customer charge."
            : "🏢 Non-billable: Consumed internally by workshop/store. No payment collection required."}
        </p>
      )}
    </div>
  );
}
