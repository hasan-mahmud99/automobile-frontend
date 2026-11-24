"use client";

import { useState } from "react";
import { CheckCircle2, FileText, X } from "lucide-react";
import type { CashTransaction } from "@/data/accounts";

interface AddTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (transaction: CashTransaction) => void;
  accounts: string[];
}

export default function AddTransactionModal({
  isOpen,
  onClose,
  onSubmit,
  accounts,
}: AddTransactionModalProps) {
  const [type, setType] = useState<"Inflow" | "Outflow">("Inflow");
  const [category, setCategory] = useState<any>("Sales Revenue");
  const [accountName, setAccountName] = useState(accounts[0] || "Cash in Hand (Counter Drawer)");
  const [amount, setAmount] = useState<number | "">("");
  const [description, setDescription] = useState("");
  const [referenceNo, setReferenceNo] = useState("");

  if (!isOpen) return null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!amount || amount <= 0 || !description.trim()) return;

    const newTxn: CashTransaction = {
      id: `txn-${Date.now()}`,
      txnNo: `TXN-2024-${Math.floor(100 + Math.random() * 900)}`,
      dateISO: new Date().toISOString().slice(0, 10),
      date: new Date().toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      type,
      category,
      accountName,
      description: description.trim(),
      amount: Number(amount),
      referenceNo: referenceNo.trim() || undefined,
    };

    onSubmit(newTxn);
    setDescription("");
    setAmount("");
    setReferenceNo("");
    onClose();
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
        aria-label="New Transaction Entry"
        className="relative flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <FileText className="h-5 w-5" strokeWidth={2.25} />
            </span>
            <div>
              <h2 className="text-lg font-bold text-slate-900">New Cash / Bank Entry</h2>
              <p className="text-xs text-slate-500">Record a fund movement in the accounts ledger</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-6 overflow-y-auto">
          {/* Transaction Type Radio */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Transaction Flow
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setType("Inflow");
                  setCategory("Sales Revenue");
                }}
                className={`rounded-xl border py-2.5 text-xs font-bold transition ${
                  type === "Inflow"
                    ? "border-emerald-600 bg-emerald-50 text-emerald-700 shadow-xs"
                    : "border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                + Cash Inflow (Money In)
              </button>
              <button
                type="button"
                onClick={() => {
                  setType("Outflow");
                  setCategory("Store Expense");
                }}
                className={`rounded-xl border py-2.5 text-xs font-bold transition ${
                  type === "Outflow"
                    ? "border-rose-600 bg-rose-50 text-rose-700 shadow-xs"
                    : "border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                - Cash Outflow (Money Out)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
              >
                {type === "Inflow" ? (
                  <>
                    <option value="Sales Revenue">Sales Revenue</option>
                    <option value="Customer Due Collection">Customer Due Collection</option>
                    <option value="Capital / Owner Deposit">Capital / Owner Deposit</option>
                    <option value="Bank Withdrawal">Bank Withdrawal to Cash</option>
                    <option value="Other Income">Other Income</option>
                  </>
                ) : (
                  <>
                    <option value="Supplier Payment">Supplier Bill Payment</option>
                    <option value="Store Expense">Store Overhead / Expense</option>
                    <option value="Customer Refund">Customer Return Refund</option>
                    <option value="Bank Deposit">Deposit Cash to Bank</option>
                  </>
                )}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Account Channel
              </label>
              <select
                value={accountName}
                onChange={(e) => setAccountName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
              >
                {accounts.map((acc) => (
                  <option key={acc} value={acc}>
                    {acc}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Amount (৳)
            </label>
            <input
              type="number"
              required
              min={1}
              value={amount}
              onChange={(e) => setAmount(e.target.value === "" ? "" : Number(e.target.value))}
              placeholder="0"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-bold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Description
            </label>
            <input
              type="text"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Due settlement from Customer Alif Enterprise"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Reference / Voucher # (Optional)
            </label>
            <input
              type="text"
              value={referenceNo}
              onChange={(e) => setReferenceNo(e.target.value)}
              placeholder="e.g. SL-000125 or CHQ-9283"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-blue-700"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Save Transaction</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
