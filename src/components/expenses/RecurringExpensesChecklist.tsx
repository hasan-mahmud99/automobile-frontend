"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  DollarSign,
  Plus,
  Zap,
} from "lucide-react";
import {
  computeRecurringExpensesStatus,
  initialExpenses,
  loadStoredExpenses,
  type ExpenseRecord,
  type RecurringExpenseItem,
  type RecurringExpenseStatus,
} from "@/data/expenses";
import { formatCurrency } from "@/lib/currency";

const banglaMonths = [
  "জানুয়ারি",
  "ফেব্রুয়ারি",
  "মার্চ",
  "এপ্রিল",
  "মে",
  "জুন",
  "জুলাই",
  "আগস্ট",
  "সেপ্টেম্বর",
  "অক্টোবর",
  "নভেম্বর",
  "ডিসেম্বর",
];

interface RecurringExpensesChecklistProps {
  expenses?: ExpenseRecord[];
  onQuickPay: (item: RecurringExpenseItem) => void;
}

export default function RecurringExpensesChecklist({
  expenses,
  onQuickPay,
}: RecurringExpensesChecklistProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const effectiveExpenses = isMounted
    ? expenses ?? (typeof window !== "undefined" ? loadStoredExpenses() : initialExpenses)
    : initialExpenses;

  const checklist = computeRecurringExpensesStatus(effectiveExpenses);

  const currentMonthIndex = new Date().getMonth();
  const currentMonthName = banglaMonths[currentMonthIndex];
  const pendingCount = checklist.filter((item) => !item.isPaidThisMonth).length;
  const totalPendingAmount = checklist
    .filter((item) => !item.isPaidThisMonth)
    .reduce((sum, it) => sum + it.typicalAmount, 0);

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <Zap className="h-5 w-5" strokeWidth={2.25} />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-900">
                মাসিক নিয়মিত খরচ ও রিমাইন্ডার চেকলিস্ট ({currentMonthName})
              </h3>
              {pendingCount > 0 ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
                  <Clock className="h-3 w-3" />
                  {pendingCount}টি খরচ বাকি ({formatCurrency(totalPendingAmount)})
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">
                  <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                  সব নিয়মিত খরচ পরিশোধিত
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500">
              দোকান ভাড়া, বিদ্যুৎ বিল, কর্মচারীদের বেতন ও পরিবহন খরচ যেন বাদ না পড়ে তার নিয়মিত ট্র্যাকার।
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
        >
          {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>
      </div>

      {isExpanded && (
        <div className="p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {checklist.map((item) => (
              <div
                key={item.id}
                className={`flex flex-col justify-between rounded-xl border p-3.5 transition ${
                  item.isPaidThisMonth
                    ? "border-emerald-200 bg-emerald-50/40"
                    : "border-slate-200 bg-white hover:border-amber-300 shadow-2xs"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-xs font-bold text-slate-900">{item.name}</h4>
                    {item.isPaidThisMonth ? (
                      <span className="shrink-0 inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                        <CheckCircle2 className="h-3 w-3" /> পেইড
                      </span>
                    ) : (
                      <span className="shrink-0 inline-flex items-center gap-1 rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
                        <AlertCircle className="h-3 w-3" /> ডিউ
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-slate-500 flex items-center gap-1">
                    <Calendar className="h-3 w-3 text-slate-400" />
                    প্রতি মাসের {item.dueDayOfMonth} তারিখের মধ্যে
                  </p>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5">
                  <div>
                    <span className="text-[10px] text-slate-400 block">আনুমানিক খরচ</span>
                    <span className="text-xs font-bold text-slate-800">
                      {formatCurrency(item.typicalAmount)}
                    </span>
                  </div>

                  {item.isPaidThisMonth ? (
                    <span className="text-[11px] font-medium text-emerald-700">
                      ভাউচার: {item.paidVoucherNo}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onQuickPay(item)}
                      className="inline-flex items-center gap-1 rounded-lg bg-amber-500 hover:bg-amber-600 px-2.5 py-1.5 text-xs font-semibold text-white shadow-2xs transition cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      রেকর্ড করুন
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
