import { Boxes, ClipboardList, Info } from "lucide-react";
import { formatCurrency } from "@/lib/currency";

interface TransferSummaryCardProps {
  totalItems: number;
  totalQuantity: number;
  totalValue: number;
}

export default function TransferSummaryCard({ totalItems, totalQuantity, totalValue }: TransferSummaryCardProps) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
        <Info className="h-5 w-5 text-slate-700" strokeWidth={2} />
        Transfer Summary
      </h2>

      <div className="mt-3 divide-y divide-slate-50">
        <div className="flex items-center justify-between gap-4 py-2.5">
          <span className="flex items-center gap-2 text-sm text-slate-500">
            <ClipboardList className="h-4 w-4 text-slate-400" strokeWidth={2} />
            Total Items
          </span>
          <span className="text-sm font-bold text-slate-900">{totalItems}</span>
        </div>
        <div className="flex items-center justify-between gap-4 py-2.5">
          <span className="flex items-center gap-2 text-sm text-slate-500">
            <Boxes className="h-4 w-4 text-slate-400" strokeWidth={2} />
            Total Quantity
          </span>
          <span className="text-sm font-bold text-slate-900">{totalQuantity}</span>
        </div>
      </div>

      <div className="mt-2 flex items-center justify-between rounded-xl bg-blue-50 px-4 py-3">
        <span className="text-sm font-bold text-blue-700">Total Value (৳)</span>
        <span className="text-lg font-bold text-blue-700">{formatCurrency(totalValue)}</span>
      </div>
    </div>
  );
}
