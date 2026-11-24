"use client";

import { Edit, Eye, FileText, Printer, Tag, Trash2, UserCheck } from "lucide-react";
import type { ExpenseRecord } from "@/data/expenses";
import { formatCurrency } from "@/lib/currency";

interface ExpensesTableProps {
  expenses: ExpenseRecord[];
  onView?: (expense: ExpenseRecord) => void;
  onEdit?: (expense: ExpenseRecord) => void;
  onPrint?: (expense: ExpenseRecord) => void;
  onDelete?: (expense: ExpenseRecord) => void;
}

export default function ExpensesTable({
  expenses,
  onView,
  onEdit,
  onPrint,
  onDelete,
}: ExpensesTableProps) {
  if (expenses.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <FileText className="h-10 w-10 text-slate-300 mb-2" />
        <p className="text-sm font-semibold text-slate-700">No expense vouchers found</p>
        <p className="max-w-xs text-xs text-slate-400 mt-1">
          Try adjusting your search query or category filter.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[880px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-slate-100 text-left text-xs font-semibold text-slate-400">
            <th className="py-3 px-4">Voucher #</th>
            <th className="py-3 px-4">Date</th>
            <th className="py-3 px-4">Classification &amp; Category</th>
            <th className="py-3 px-4">Description</th>
            <th className="py-3 px-4">Paid From Account</th>
            <th className="py-3 px-4 text-right">Amount</th>
            <th className="py-3 px-3 text-center font-medium w-40">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-slate-700">
          {expenses.map((exp) => {
            const isPersonal = exp.expenseType === "Owner Drawing / Personal" || exp.category === "Owner Personal Drawing";

            return (
              <tr key={exp.id} className="transition hover:bg-slate-50/80">
                <td className="whitespace-nowrap py-3 px-4 font-bold text-slate-900">
                  {exp.voucherNo}
                </td>
                <td className="whitespace-nowrap py-3 px-4 text-xs text-slate-500">
                  {exp.date}
                </td>
                <td className="whitespace-nowrap py-3 px-4">
                  <div className="flex flex-col gap-1 items-start">
                    <span className="inline-flex items-center gap-1 rounded-lg bg-violet-50 px-2 py-0.5 text-xs font-semibold text-violet-700">
                      <Tag className="h-3 w-3" />
                      {exp.category}
                    </span>
                    {isPersonal ? (
                      <span className="inline-flex items-center gap-1 rounded-md bg-purple-100 px-1.5 py-0.2 text-[10px] font-semibold text-purple-700">
                        <UserCheck className="h-2.5 w-2.5" /> মালিকের ব্যক্তিগত উত্তোলন
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-md bg-slate-100 px-1.5 py-0.2 text-[10px] font-medium text-slate-600">
                        ব্যবসায়িক খরচ (Operating)
                      </span>
                    )}
                  </div>
                </td>
                <td className="py-3 px-4 text-xs text-slate-700 max-w-xs truncate" title={exp.description}>
                  {exp.description}
                </td>
                <td className="whitespace-nowrap py-3 px-4 text-xs">
                  <span className="font-semibold text-slate-800 block">
                    {exp.accountName || (exp.paymentMethod === "Cash" ? "Cash in Hand" : exp.paymentMethod)}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    By {exp.spentBy} ({exp.paymentMethod})
                  </span>
                </td>
                <td className="whitespace-nowrap py-3 px-4 text-right font-bold text-rose-600">
                  {formatCurrency(exp.amount)}
                </td>
                <td className="whitespace-nowrap py-3 px-3 text-center">
                  <div className="flex items-center justify-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onView?.(exp)}
                      title="View Voucher"
                      aria-label={`View Voucher ${exp.voucherNo}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition hover:bg-blue-100 border border-transparent shadow-2xs hover:scale-105 active:scale-95 cursor-pointer"
                    >
                      <Eye className="h-4 w-4" strokeWidth={2.2} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEdit?.(exp)}
                      title="Edit / Reassign Account"
                      aria-label={`Edit Voucher ${exp.voucherNo}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-700 transition hover:bg-amber-100 border border-transparent shadow-2xs hover:scale-105 active:scale-95 cursor-pointer"
                    >
                      <Edit className="h-4 w-4" strokeWidth={2.2} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onPrint?.(exp)}
                      title="Print Voucher"
                      aria-label={`Print Voucher ${exp.voucherNo}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 transition hover:bg-indigo-100 border border-transparent shadow-2xs hover:scale-105 active:scale-95 cursor-pointer"
                    >
                      <Printer className="h-4 w-4" strokeWidth={2.2} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete?.(exp)}
                      title="Delete / Void Expense"
                      aria-label={`Delete Expense ${exp.voucherNo}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600 transition hover:bg-rose-100 border border-transparent shadow-2xs hover:scale-105 active:scale-95 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={2.2} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
