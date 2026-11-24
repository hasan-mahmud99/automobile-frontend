"use client";

import { ArrowDownLeft, ArrowUpRight, Eye, FileText, Printer, Trash2 } from "lucide-react";
import type { CashTransaction } from "@/data/accounts";
import { formatCurrency } from "@/lib/currency";

export type CashTransactionWithBalance = CashTransaction & {
  runningBalance?: number;
};

interface CashBookTableProps {
  transactions: CashTransactionWithBalance[];
  showRunningBalance?: boolean;
  onView?: (transaction: CashTransaction) => void;
  onPrint?: (transaction: CashTransaction) => void;
  onDelete?: (transaction: CashTransaction) => void;
}

export default function CashBookTable({
  transactions,
  showRunningBalance = false,
  onView,
  onPrint,
  onDelete,
}: CashBookTableProps) {
  if (transactions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <FileText className="h-10 w-10 text-slate-300 mb-2" />
        <p className="text-sm font-semibold text-slate-700">No transactions found</p>
        <p className="max-w-xs text-xs text-slate-400 mt-1">
          Adjust your filters or record a new transaction entry.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[920px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-slate-100 text-left text-xs font-semibold text-slate-400">
            <th className="py-3 px-3">Txn #</th>
            <th className="py-3 px-3">Date</th>
            <th className="py-3 px-3">Account</th>
            <th className="py-3 px-3">Category</th>
            <th className="py-3 px-3">Description</th>
            <th className="py-3 px-3">Ref #</th>
            <th className="py-3 px-3 text-right">Debit (+)</th>
            <th className="py-3 px-3 text-right">Credit (-)</th>
            {showRunningBalance && (
              <th className="py-3 px-3 text-right font-medium text-slate-700">Running Balance</th>
            )}
            <th className="py-3 px-3 text-center font-medium w-36">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-slate-700">
          {transactions.map((t) => (
            <tr key={t.id} className="transition hover:bg-slate-50/80">
              <td className="whitespace-nowrap py-3 px-3 font-bold text-slate-900">
                <button
                  type="button"
                  onClick={() => onView?.(t)}
                  className="font-mono text-xs text-slate-800 hover:text-blue-600 hover:underline cursor-pointer transition"
                  title={`View ${t.txnNo} voucher`}
                >
                  {t.txnNo}
                </button>
              </td>
              <td className="whitespace-nowrap py-3 px-3 text-xs text-slate-500">
                {t.date}
              </td>
              <td className="whitespace-nowrap py-3 px-3 text-xs font-medium text-slate-800">
                {t.accountName}
              </td>
              <td className="whitespace-nowrap py-3 px-3">
                <span
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-0.5 text-xs font-semibold ${
                    t.type === "Inflow"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-rose-50 text-rose-700"
                  }`}
                >
                  {t.type === "Inflow" ? (
                    <ArrowDownLeft className="h-3 w-3" />
                  ) : (
                    <ArrowUpRight className="h-3 w-3" />
                  )}
                  {t.category}
                </span>
              </td>
              <td className="py-3 px-3 text-xs text-slate-700 max-w-xs truncate">
                {t.description}
              </td>
              <td className="whitespace-nowrap py-3 px-3 text-xs font-mono text-slate-400">
                {t.referenceNo || "—"}
              </td>
              <td className="whitespace-nowrap py-3 px-3 text-right font-bold text-emerald-600">
                {t.type === "Inflow" ? `+${formatCurrency(t.amount)}` : "—"}
              </td>
              <td className="whitespace-nowrap py-3 px-3 text-right font-bold text-rose-600">
                {t.type === "Outflow" ? `-${formatCurrency(t.amount)}` : "—"}
              </td>
              {showRunningBalance && (
                <td className="whitespace-nowrap py-3 px-3 text-right font-mono font-bold text-slate-900">
                  {t.runningBalance !== undefined ? formatCurrency(t.runningBalance) : "—"}
                </td>
              )}
              <td
                className="whitespace-nowrap py-3 px-3 text-center"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-center gap-1.5">
                  {/* View Details */}
                  <button
                    type="button"
                    onClick={() => onView?.(t)}
                    title={`View voucher for ${t.txnNo}`}
                    aria-label={`View ${t.txnNo}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 shadow-2xs transition hover:bg-blue-600 hover:text-white hover:scale-105 active:scale-95 cursor-pointer"
                  >
                    <Eye className="h-4 w-4" strokeWidth={2} />
                  </button>

                  {/* Print Voucher */}
                  <button
                    type="button"
                    onClick={() => onPrint?.(t)}
                    title={`Print voucher for ${t.txnNo}`}
                    aria-label={`Print ${t.txnNo}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 shadow-2xs transition hover:bg-indigo-600 hover:text-white hover:scale-105 active:scale-95 cursor-pointer"
                  >
                    <Printer className="h-4 w-4" strokeWidth={2} />
                  </button>

                  {/* Delete / Void */}
                  <button
                    type="button"
                    onClick={() => onDelete?.(t)}
                    title={`Void transaction ${t.txnNo}`}
                    aria-label={`Delete ${t.txnNo}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600 shadow-2xs transition hover:bg-rose-600 hover:text-white hover:scale-105 active:scale-95 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" strokeWidth={2} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
