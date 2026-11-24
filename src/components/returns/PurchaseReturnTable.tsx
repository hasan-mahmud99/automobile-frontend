"use client";

import { Eye, FileText } from "lucide-react";
import type { PurchaseReturnRecord } from "@/data/returns";
import { formatCurrency } from "@/lib/currency";

interface PurchaseReturnTableProps {
  returns: PurchaseReturnRecord[];
  onViewDetails: (record: PurchaseReturnRecord) => void;
}

export default function PurchaseReturnTable({
  returns,
  onViewDetails,
}: PurchaseReturnTableProps) {
  if (returns.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <FileText className="h-10 w-10 text-slate-300 mb-2" />
        <p className="text-sm font-semibold text-slate-700">No purchase return records</p>
        <p className="max-w-xs text-xs text-slate-400 mt-1">
          No supplier debit notes or returns found.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-slate-100 text-left text-xs font-semibold text-slate-400">
            <th className="py-3 px-4">Debit Note #</th>
            <th className="py-3 px-4">Date</th>
            <th className="py-3 px-4">PO Reference</th>
            <th className="py-3 px-4">Supplier</th>
            <th className="py-3 px-4 text-center">Items Returned</th>
            <th className="py-3 px-4 text-right">Debit Note Value</th>
            <th className="py-3 px-4">Status</th>
            <th className="py-3 px-4 text-right">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-slate-700">
          {returns.map((rec) => {
            const totalQty = rec.items.reduce((acc, it) => acc + it.returnQuantity, 0);

            return (
              <tr key={rec.id} className="transition hover:bg-slate-50/80">
                <td className="whitespace-nowrap py-3 px-4 font-bold text-slate-900">
                  {rec.returnNo}
                </td>
                <td className="whitespace-nowrap py-3 px-4 text-xs text-slate-500">
                  {rec.date}
                </td>
                <td className="whitespace-nowrap py-3 px-4 font-medium text-blue-600">
                  {rec.poNo}
                </td>
                <td className="whitespace-nowrap py-3 px-4 font-medium text-slate-800">
                  {rec.supplierName}
                </td>
                <td className="whitespace-nowrap py-3 px-4 text-center font-semibold text-amber-600">
                  {totalQty} pcs
                </td>
                <td className="whitespace-nowrap py-3 px-4 text-right font-bold text-slate-900">
                  {formatCurrency(rec.totalDebitAmount)}
                </td>
                <td className="whitespace-nowrap py-3 px-4">
                  <span className="inline-flex rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                    {rec.status}
                  </span>
                </td>
                <td className="whitespace-nowrap py-3 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => onViewDetails(rec)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>View Voucher</span>
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
