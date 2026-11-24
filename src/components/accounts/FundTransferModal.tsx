"use client";

import { useEffect, useState } from "react";
import {
  ArrowRightLeft,
  Building2,
  CheckCircle2,
  DollarSign,
  Smartphone,
  Wallet,
  X,
} from "lucide-react";
import {
  loadStoredAccountBalances,
  transferFunds,
  type AccountBalance,
} from "@/data/accounts";
import { formatCurrency } from "@/lib/currency";

interface FundTransferModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

export default function FundTransferModal({
  isOpen,
  onClose,
  onSuccess,
}: FundTransferModalProps) {
  const [accounts, setAccounts] = useState<AccountBalance[]>([]);
  const [fromAccount, setFromAccount] = useState("");
  const [toAccount, setToAccount] = useState("");
  const [amount, setAmount] = useState<number | "">("");
  const [notes, setNotes] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (isOpen) {
      const loaded = loadStoredAccountBalances();
      setAccounts(loaded);
      if (loaded.length >= 2) {
        setFromAccount(loaded[0].name);
        setToAccount(loaded[1].name);
      }
      setAmount("");
      setNotes("");
      setErrorMsg("");
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const fromAccObj = accounts.find((a) => a.name === fromAccount);
  const toAccObj = accounts.find((a) => a.name === toAccount);
  const numAmount = Math.max(0, Number(amount) || 0);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!fromAccObj || !toAccObj) return;

    if (fromAccount === toAccount) {
      setErrorMsg("Source and destination accounts must be different.");
      return;
    }

    if (numAmount <= 0) {
      setErrorMsg("Transfer amount must be greater than zero.");
      return;
    }

    if (fromAccObj.balance < numAmount) {
      setErrorMsg(
        `Insufficient balance in ${fromAccObj.name}. Available: ${formatCurrency(fromAccObj.balance)}`
      );
      return;
    }

    const result = transferFunds({
      fromAccountName: fromAccount,
      toAccountName: toAccount,
      amount: numAmount,
      notes: notes.trim() || undefined,
    });

    if (result.success) {
      onSuccess(result.message);
      onClose();
    } else {
      setErrorMsg(result.message);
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
        aria-label="Inter-Account Fund Transfer"
        className="relative flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl border border-slate-100"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 bg-slate-50/70">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <ArrowRightLeft className="h-5 w-5" strokeWidth={2.25} />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                আন্তঃঅ্যাকাউন্ট ফান্ড ট্রান্সফার (Inter-Account Transfer)
              </h2>
              <p className="text-xs text-slate-500">
                ক্যাশ ড্রয়ার, ব্যাংক এবং বিকাশ/নগদের মধ্যে তহবিল স্থানান্তর করুন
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
          {errorMsg && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
              {errorMsg}
            </div>
          )}

          {/* From & To Accounts */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Source */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                যে অ্যাকাউন্ট থেকে টাকা যাবে (From) *
              </label>
              <select
                value={fromAccount}
                onChange={(e) => {
                  setFromAccount(e.target.value);
                  setErrorMsg("");
                }}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-blue-500 focus:outline-none"
              >
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.name}>
                    {acc.name} ({formatCurrency(acc.balance)})
                  </option>
                ))}
              </select>
              {fromAccObj && (
                <span className="mt-1 block text-[11px] font-semibold text-slate-500">
                  বর্তমান স্থিতি: {formatCurrency(fromAccObj.balance)}
                </span>
              )}
            </div>

            {/* Destination */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                যে অ্যাকাউন্টে টাকা জমা হবে (To) *
              </label>
              <select
                value={toAccount}
                onChange={(e) => {
                  setToAccount(e.target.value);
                  setErrorMsg("");
                }}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-blue-500 focus:outline-none"
              >
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.name}>
                    {acc.name} ({formatCurrency(acc.balance)})
                  </option>
                ))}
              </select>
              {toAccObj && (
                <span className="mt-1 block text-[11px] font-semibold text-slate-500">
                  বর্তমান স্থিতি: {formatCurrency(toAccObj.balance)}
                </span>
              )}
            </div>
          </div>

          {/* Amount */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              স্থানান্তর পরিমাণ (Transfer Amount in BDT) *
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                ৳
              </span>
              <input
                type="number"
                min="1"
                step="any"
                required
                placeholder="0.00"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value === "" ? "" : Number(e.target.value));
                  setErrorMsg("");
                }}
                className="w-full rounded-xl border border-slate-200 py-2 pl-7 pr-3 text-xs font-bold text-slate-900 focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              বিবরণ / নোট (Notes / Reference)
            </label>
            <input
              type="text"
              placeholder="e.g. Counter drawer cash deposited into City Bank current account"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-blue-500 focus:outline-none"
            />
          </div>

          {/* Explanation Banner */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
            <p className="font-semibold text-slate-800">হিসাব সংরক্ষণ সুবিধা:</p>
            <p className="mt-0.5">
              ফান্ড ট্রান্সফারে কোনো আয় বা খরচ প্রভাবিত হয় না। এটি শুধুমাত্র ক্যাশ, ব্যাংক বা বিকাশ অ্যাকাউন্টের ব্যালেন্স নিরাপদভাবে এক স্থান থেকে অন্য স্থানে স্থানান্তর করে।
            </p>
          </div>

          {/* Actions */}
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
              className="rounded-xl bg-blue-600 hover:bg-blue-700 px-5 py-2 text-xs font-semibold text-white shadow-xs transition cursor-pointer"
            >
              Execute Transfer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
