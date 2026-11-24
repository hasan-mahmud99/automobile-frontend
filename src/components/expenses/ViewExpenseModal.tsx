"use client";

import { useEffect } from "react";
import { ArrowUpRight, Calendar, CreditCard, Printer, Receipt, Tag, User, X } from "lucide-react";
import type { ExpenseRecord } from "@/data/expenses";
import { formatCurrency } from "@/lib/currency";

interface ViewExpenseModalProps {
  isOpen: boolean;
  expense: ExpenseRecord | null;
  onClose: () => void;
  onPrint?: () => void;
}

export default function ViewExpenseModal({
  isOpen,
  expense,
  onClose,
  onPrint,
}: ViewExpenseModalProps) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && isOpen) {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !expense) return null;

  function handlePrint() {
    if (onPrint) {
      onPrint();
    } else {
      window.print();
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl border border-slate-100"
        role="dialog"
        aria-modal="true"
        aria-labelledby="expense-modal-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <Receipt className="h-5 w-5" strokeWidth={2.25} />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h3 id="expense-modal-title" className="text-base font-bold text-slate-900">
                  Expense Voucher
                </h3>
                <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700">
                  {expense.voucherNo}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                {expense.date} • {expense.category}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Voucher Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Amount Hero Card */}
          <div className="rounded-2xl p-5 border border-rose-100 bg-rose-50/60 text-center text-rose-800">
            <span className="text-xs font-semibold uppercase tracking-wider block opacity-75">
              Debit / Expense Outflow
            </span>
            <div className="mt-1 text-3xl font-extrabold font-mono tracking-tight text-rose-700">
              -{formatCurrency(expense.amount)}
            </div>
            <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-0.5 text-xs font-medium shadow-2xs text-slate-700">
              <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
              <span>
                Disbursed via <strong>{expense.paymentMethod}</strong> • Incurred by{" "}
                <strong>{expense.spentBy}</strong>
              </span>
            </div>
          </div>

          {/* Expense Metadata Grid */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3">
              <span className="flex items-center gap-1 text-slate-400 font-medium">
                <Tag className="h-3.5 w-3.5" />
                Category
              </span>
              <span className="font-semibold text-slate-900 mt-1 block truncate">
                {expense.category}
              </span>
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3">
              <span className="flex items-center gap-1 text-slate-400 font-medium">
                <CreditCard className="h-3.5 w-3.5" />
                Payment Method
              </span>
              <span className="font-semibold text-slate-900 mt-1 block">
                {expense.paymentMethod}
              </span>
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3">
              <span className="flex items-center gap-1 text-slate-400 font-medium">
                <Calendar className="h-3.5 w-3.5" />
                Voucher Date
              </span>
              <span className="font-semibold text-slate-900 mt-1 block">
                {expense.date}
              </span>
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3">
              <span className="flex items-center gap-1 text-slate-400 font-medium">
                <User className="h-3.5 w-3.5" />
                Spent / Paid By
              </span>
              <span className="font-semibold text-slate-900 mt-1 block truncate">
                {expense.spentBy}
              </span>
            </div>
          </div>

          {/* Description / Memo */}
          <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-3.5">
            <span className="text-xs font-medium text-slate-400 block mb-1">
              Purpose / Description
            </span>
            <p className="text-xs text-slate-700 leading-relaxed font-normal">
              {expense.description}
            </p>
          </div>

          {/* Signatures placeholder for printed voucher */}
          <div className="pt-6 border-t border-dashed border-slate-200 grid grid-cols-2 gap-8 text-center text-[10px] text-slate-400">
            <div className="border-t border-slate-300 pt-2">
              <span className="font-medium text-slate-600 block">Prepared By / Cashier</span>
              <span>Store Counter Register</span>
            </div>
            <div className="border-t border-slate-300 pt-2">
              <span className="font-medium text-slate-600 block">Authorized Signature</span>
              <span>Shop Manager / Owner</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/60 px-6 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 cursor-pointer"
          >
            Close
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700 cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print Voucher</span>
          </button>
        </div>
      </div>
    </div>
  );
}
