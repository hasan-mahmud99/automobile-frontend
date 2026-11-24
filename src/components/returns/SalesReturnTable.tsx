"use client";

import { Eye, FileText, PackageCheck, ShieldAlert, Wrench } from "lucide-react";
import type { SalesReturnRecord } from "@/data/returns";
import { formatCurrency } from "@/lib/currency";

interface SalesReturnTableProps {
  returns: SalesReturnRecord[];
  onViewDetails: (record: SalesReturnRecord) => void;
}

export default function SalesReturnTable({
  returns,
  onViewDetails,
}: SalesReturnTableProps) {
  if (returns.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <FileText className="h-10 w-10 text-slate-300 mb-2" />
        <p className="text-sm font-semibold text-slate-700">No return records found</p>
        <p className="max-w-xs text-xs text-slate-400 mt-1">
          No customer returns match your filter or search query.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[850px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-slate-100 text-left text-xs font-semibold text-slate-400">
            <th className="py-3 px-4">Return #</th>
            <th className="py-3 px-4">Date</th>
            <th className="py-3 px-4">Original Invoice</th>
            <th className="py-3 px-4">Customer</th>
            <th className="py-3 px-4 text-center">Qty &amp; Stock Route</th>
            <th className="py-3 px-4 text-right">Return Value</th>
            <th className="py-3 px-4">Settlement</th>
            <th className="py-3 px-4">Status</th>
            <th className="py-3 px-4 text-right">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-slate-700">
          {returns.map((rec) => {
            const totalQty = rec.items.reduce((acc, it) => acc + it.returnQuantity, 0);
            const mainCondition = rec.items[0]?.condition || (rec.restocked ? "Sellable" : "Damaged");

            return (
              <tr key={rec.id} className="transition hover:bg-slate-50/80">
                <td className="whitespace-nowrap py-3 px-4 font-mono font-bold text-slate-900">
                  {rec.returnNo}
                </td>
                <td className="whitespace-nowrap py-3 px-4 text-xs text-slate-500">
                  {rec.date}
                </td>
                <td className="whitespace-nowrap py-3 px-4">
                  <span className="font-mono font-medium text-blue-600 block">{rec.invoiceNo}</span>
                  {rec.netSaleAmount !== undefined && (
                    <span className="text-[11px] text-slate-400">
                      Net: {formatCurrency(rec.netSaleAmount)}
                    </span>
                  )}
                </td>
                <td className="whitespace-nowrap py-3 px-4 font-medium text-slate-800">
                  {rec.customer}
                </td>
                <td className="whitespace-nowrap py-3 px-4 text-center">
                  <span className="font-bold text-rose-600 block text-xs">{totalQty} pcs</span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      mainCondition === "Sellable"
                        ? "bg-emerald-100 text-emerald-800"
                        : mainCondition === "Damaged"
                        ? "bg-rose-100 text-rose-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {mainCondition === "Sellable" && <PackageCheck className="h-2.5 w-2.5" />}
                    {mainCondition === "Damaged" && <ShieldAlert className="h-2.5 w-2.5" />}
                    {mainCondition === "Warranty" && <Wrench className="h-2.5 w-2.5" />}
                    <span>{mainCondition}</span>
                  </span>
                </td>
                <td className="whitespace-nowrap py-3 px-4 text-right font-bold text-slate-900">
                  {formatCurrency(rec.totalRefundAmount)}
                </td>
                <td className="whitespace-nowrap py-3 px-4">
                  <span
                    className={`inline-flex rounded-lg px-2.5 py-1 text-xs font-semibold ${
                      rec.settlementType === "Due Deduction"
                        ? "bg-purple-100 text-purple-800"
                        : rec.settlementType === "Cash Refund"
                        ? "bg-blue-100 text-blue-800"
                        : rec.settlementType === "Customer Credit"
                        ? "bg-teal-100 text-teal-800"
                        : rec.settlementType === "Exchange"
                        ? "bg-amber-100 text-amber-800"
                        : "bg-slate-100 text-slate-800"
                    }`}
                  >
                    {rec.settlementType}
                  </span>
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
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 cursor-pointer"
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
