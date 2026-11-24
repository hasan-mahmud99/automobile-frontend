"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  Banknote,
  Calculator,
  CheckCircle2,
  DollarSign,
  Lock,
  RotateCcw,
  Scale,
  X,
} from "lucide-react";
import {
  loadStoredAccountBalances,
  reconcileDailyCash,
  type AccountBalance,
} from "@/data/accounts";
import { formatCurrency } from "@/lib/currency";

interface DailyCashClosingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

const DENOMINATIONS = [1000, 500, 200, 100, 50, 20, 10, 5, 2, 1];

export default function DailyCashClosingModal({
  isOpen,
  onClose,
  onSuccess,
}: DailyCashClosingModalProps) {
  const [cashAccount, setCashAccount] = useState<AccountBalance | null>(null);
  const [reconciledBy, setReconciledBy] = useState("Store Manager");
  const [notes, setNotes] = useState("");
  const [useDenominations, setUseDenominations] = useState(true);
  const [counts, setCounts] = useState<Record<number, number>>({
    1000: 0,
    500: 0,
    200: 0,
    100: 0,
    50: 0,
    20: 0,
    10: 0,
    5: 0,
    2: 0,
    1: 0,
  });
  const [directPhysicalTotal, setDirectPhysicalTotal] = useState<number | "">("");

  useEffect(() => {
    if (isOpen) {
      const balances = loadStoredAccountBalances();
      const cashAcc = balances.find((b) => b.type === "Cash") || balances[0] || null;
      setCashAccount(cashAcc);
      setDirectPhysicalTotal("");
      setCounts({
        1000: 0,
        500: 0,
        200: 0,
        100: 0,
        50: 0,
        20: 0,
        10: 0,
        5: 0,
        2: 0,
        1: 0,
      });
      setNotes("");
    }
  }, [isOpen]);

  if (!isOpen || !cashAccount) return null;

  const denominationTotal = DENOMINATIONS.reduce(
    (sum, d) => sum + d * (counts[d] || 0),
    0
  );

  const physicalCount = useDenominations
    ? denominationTotal
    : Math.max(0, Number(directPhysicalTotal) || 0);

  const systemBalance = cashAccount.balance;
  const discrepancy = physicalCount - systemBalance; // Positive = Surplus, Negative = Shortage

  function handleCountChange(denom: number, value: string) {
    const qty = Math.max(0, parseInt(value, 10) || 0);
    setCounts((prev) => ({ ...prev, [denom]: qty }));
  }

  function handleResetCounts() {
    setCounts({
      1000: 0,
      500: 0,
      200: 0,
      100: 0,
      50: 0,
      20: 0,
      10: 0,
      5: 0,
      2: 0,
      1: 0,
    });
    setDirectPhysicalTotal("");
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (physicalCount < 0) return;

    const result = reconcileDailyCash({
      accountName: cashAccount?.name,
      physicalCount,
      reconciledBy,
      notes,
    });

    if (result.success) {
      onSuccess(result.message);
      onClose();
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close dialog"
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Daily Cash Drawer Closing & Reconciliation"
        className="relative flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl border border-slate-100"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 bg-slate-50/70">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Lock className="h-5 w-5" strokeWidth={2.25} />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                দৈনিক ক্যাশ ক্লোজিং ও মেলানো (Daily Cash Drawer Reconciliation)
              </h2>
              <p className="text-xs text-slate-500">
                কাউন্টার ক্যাশ ড্রয়ার গণনা করে সফটওয়্যারের ব্যালেন্সের সাথে নিখুঁতভাবে সমন্বয় করুন
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
          >
            <X className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-6 overflow-y-auto">
          {/* System vs Physical Summary Banner */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div>
              <span className="text-[11px] font-semibold text-slate-500 block">সফটওয়্যার ক্যাশ ব্যালেন্স</span>
              <span className="text-base font-bold text-slate-900">
                {formatCurrency(systemBalance)}
              </span>
            </div>

            <div>
              <span className="text-[11px] font-semibold text-slate-500 block">হাতে গোনা বাস্তব ক্যাশ</span>
              <span className="text-base font-bold text-blue-700">
                {formatCurrency(physicalCount)}
              </span>
            </div>

            <div>
              <span className="text-[11px] font-semibold text-slate-500 block">অমিল / স্ট্যাটাস (Discrepancy)</span>
              {discrepancy === 0 ? (
                <span className="inline-flex items-center gap-1 text-sm font-bold text-emerald-600">
                  <CheckCircle2 className="h-4 w-4" /> নিখুঁত মিল (৳0)
                </span>
              ) : discrepancy > 0 ? (
                <span className="text-sm font-bold text-emerald-700">
                  উদ্বৃত্ত +{formatCurrency(discrepancy)}
                </span>
              ) : (
                <span className="text-sm font-bold text-rose-600">
                  ঘাটতি -{formatCurrency(Math.abs(discrepancy))}
                </span>
              )}
            </div>
          </div>

          {/* Toggle Denomination Counter vs Direct Input */}
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <span className="text-xs font-bold text-slate-800">
              {useDenominations ? "টাকার নোট গণনা (Note Denominations)" : "সরাসরি মোট টাকা ইনপুট"}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setUseDenominations(!useDenominations)}
                className="text-xs font-semibold text-blue-600 hover:text-blue-800 underline cursor-pointer"
              >
                {useDenominations ? "সরাসরি মোট সংখ্যা লিখুন" : "নোট অনুযায়ী গণনা করুন"}
              </button>
              {useDenominations && (
                <button
                  type="button"
                  onClick={handleResetCounts}
                  className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" /> রিসেট
                </button>
              )}
            </div>
          </div>

          {/* Denominations Grid */}
          {useDenominations ? (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {DENOMINATIONS.map((denom) => (
                <div key={denom} className="rounded-xl border border-slate-200 bg-white p-2 text-center">
                  <span className="text-xs font-bold text-slate-700 block">
                    ৳{denom}
                  </span>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={counts[denom] || ""}
                    onChange={(e) => handleCountChange(denom, e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-1 text-center text-xs font-bold text-slate-900 focus:border-blue-500 focus:outline-none"
                  />
                  <span className="text-[10px] text-slate-400 mt-0.5 block truncate">
                    = ৳{(denom * (counts[denom] || 0)).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                হাতে গোনা মোট ক্যাশ টাকা (Total Physical Count) *
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                  ৳
                </span>
                <input
                  type="number"
                  min="0"
                  step="any"
                  required
                  placeholder="0.00"
                  value={directPhysicalTotal}
                  onChange={(e) =>
                    setDirectPhysicalTotal(e.target.value === "" ? "" : Number(e.target.value))
                  }
                  className="w-full rounded-xl border border-slate-200 py-2 pl-7 pr-3 text-xs font-bold text-slate-900 focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* Reconciled By & Notes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                গণনাকারী / ক্যাশিয়ার (Reconciled By)
              </label>
              <input
                type="text"
                value={reconciledBy}
                onChange={(e) => setReconciledBy(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                ক্লোজিং নোট / মন্তব্য (Closing Notes)
              </label>
              <input
                type="text"
                placeholder="e.g. Evening drawer closing at 9:30 PM"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Audit Note */}
          <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-3 text-xs text-blue-900">
            <p className="flex items-center gap-1.5 font-semibold">
              <Scale className="h-4 w-4 text-blue-600 shrink-0" />
              স্বয়ংক্রিয় অডিট সমন্বয়:
            </p>
            <p className="mt-0.5 text-slate-600">
              ক্লোজিং সম্পন্ন করলে সফটওয়্যারের ক্যাশ ব্যালেন্স বাস্তব গণনার সমান হয়ে যাবে। কোনো অমিল (ঘাটতি বা বাড়তি) থাকলে তা ক্যাশ বুক লেজারে স্বয়ংক্রিয়ভাবে অডিট ভাউচার হিসেবে এন্ট্রি হবে।
            </p>
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-emerald-600 hover:bg-emerald-700 px-5 py-2 text-xs font-semibold text-white shadow-xs transition cursor-pointer"
            >
              Confirm Daily Cash Closing
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
