"use client";

import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, History, Scale, X } from "lucide-react";
import type { ReceivableRecord } from "@/data/receivables";
import { adjustCustomerBalance } from "@/data/receivables";
import { formatCurrency } from "@/lib/currency";

interface AdjustBalanceModalProps {
  isOpen: boolean;
  record: ReceivableRecord | null;
  onClose: () => void;
  onSuccess: (updatedRecord: ReceivableRecord) => void;
}

export default function AdjustBalanceModal({
  isOpen,
  record,
  onClose,
  onSuccess,
}: AdjustBalanceModalProps) {
  const [adjustmentType, setAdjustmentType] = useState<"set_opening" | "decrease" | "increase">("set_opening");
  const [amount, setAmount] = useState<number | string>("");
  const [reason, setReason] = useState("Opening Balance Correction");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (record) {
      setAmount(record.openingBalance || record.dueAmount || "");
      setAdjustmentType("set_opening");
      setReason("Opening Balance Correction");
      setNotes("");
    }
  }, [record, isOpen]);

  if (!isOpen || !record) return null;

  const numAmount = Math.max(0, Number(amount) || 0);

  let previewNewDue = record.dueAmount;
  let previewNewOpening = record.openingBalance || 0;

  if (adjustmentType === "set_opening") {
    const diff = numAmount - previewNewOpening;
    previewNewOpening = numAmount;
    previewNewDue = Math.max(0, record.dueAmount + diff);
  } else if (adjustmentType === "increase") {
    previewNewDue = record.dueAmount + numAmount;
  } else if (adjustmentType === "decrease") {
    previewNewDue = Math.max(0, record.dueAmount - numAmount);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!record || numAmount < 0) return;

    const updated = adjustCustomerBalance({
      record,
      adjustmentType,
      adjustmentAmount: numAmount,
      reason,
      notes,
    });

    onSuccess(updated);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl border border-slate-100"
        role="dialog"
        aria-modal="true"
        aria-labelledby="adjust-balance-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Scale className="h-5 w-5" strokeWidth={2.2} />
            </span>
            <div>
              <h3 id="adjust-balance-title" className="text-base font-bold text-slate-900">
                Adjust Customer Balance / Opening Due
              </h3>
              <p className="text-xs text-slate-500">
                Correct incorrect opening balances or record audit adjustments
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-y-auto">
          <div className="p-5 space-y-4">
            {/* Customer Summary Card */}
            <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-bold text-slate-900 text-sm">{record.customerName}</p>
                  <p className="text-xs text-slate-500 font-mono">{record.customerCode}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-500">Current Total Due</p>
                  <p className="text-base font-bold text-rose-600 font-mono">
                    {formatCurrency(record.dueAmount)}
                  </p>
                  {typeof record.openingBalance === "number" && record.openingBalance > 0 && (
                    <p className="text-[11px] text-slate-400 font-mono">
                      (Opening: {formatCurrency(record.openingBalance)})
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Adjustment Type */}
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Adjustment Action
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setAdjustmentType("set_opening")}
                  className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-xs font-medium cursor-pointer transition ${
                    adjustmentType === "set_opening"
                      ? "border-amber-500 bg-amber-50/80 text-amber-800 ring-2 ring-amber-100"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <span className="font-bold">Set Opening</span>
                  <span className="text-[10px] text-slate-400 mt-0.5">Correct initial due</span>
                </button>

                <button
                  type="button"
                  onClick={() => setAdjustmentType("decrease")}
                  className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-xs font-medium cursor-pointer transition ${
                    adjustmentType === "decrease"
                      ? "border-emerald-500 bg-emerald-50/80 text-emerald-800 ring-2 ring-emerald-100"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <span className="font-bold">Deduct Due (-)</span>
                  <span className="text-[10px] text-slate-400 mt-0.5">Write-off / Discount</span>
                </button>

                <button
                  type="button"
                  onClick={() => setAdjustmentType("increase")}
                  className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-xs font-medium cursor-pointer transition ${
                    adjustmentType === "increase"
                      ? "border-rose-500 bg-rose-50/80 text-rose-800 ring-2 ring-rose-100"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <span className="font-bold">Add Due (+)</span>
                  <span className="text-[10px] text-slate-400 mt-0.5">Missing invoice</span>
                </button>
              </div>
            </div>

            {/* Amount */}
            <div>
              <label htmlFor="adj-amount" className="mb-1 block text-xs font-semibold text-slate-700">
                {adjustmentType === "set_opening" ? "Correct Opening Balance (৳)" : "Adjustment Amount (৳)"} *
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-bold text-slate-400">
                  ৳
                </span>
                <input
                  id="adj-amount"
                  type="number"
                  min="0"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-8 pr-3 text-base font-bold text-slate-900 focus:border-amber-500 focus:outline-none focus:ring-4 focus:ring-amber-100"
                />
              </div>
            </div>

            {/* Audit Reason */}
            <div>
              <label htmlFor="adj-reason" className="mb-1 block text-xs font-semibold text-slate-700">
                Reason / Justification *
              </label>
              <select
                id="adj-reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-800 focus:border-amber-500 focus:outline-none focus:ring-4 focus:ring-amber-100 cursor-pointer"
              >
                <option value="Opening Balance Correction">Opening Balance Correction (ভুল ওপেনিং ব্যালেন্স সংশোধন)</option>
                <option value="Data Entry Correction">Data Entry Error Correction (ডাটা এন্ট্রি ভুল সংশোধন)</option>
                <option value="Reconciliation Adjustment">Ledger Reconciliation Adjustment (লেজার মেলানো)</option>
                <option value="Bad Debt / Discount Write-off">Bad Debt / Discount Write-off (ছাড় / মওকুফ)</option>
                <option value="Sales Return Settlement">Sales Return Due Adjustment (বিক্রয় ফেরত সমন্বয়)</option>
              </select>
            </div>

            {/* Notes */}
            <div>
              <label htmlFor="adj-notes" className="mb-1 block text-xs font-semibold text-slate-700">
                Remarks / Audit Reference
              </label>
              <input
                id="adj-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Corrected as per manual khata book page 42"
                className="h-10 w-full rounded-xl border border-slate-200 px-3 text-xs text-slate-800 focus:border-amber-500 focus:outline-none focus:ring-4 focus:ring-amber-100"
              />
            </div>

            {/* Impact Preview */}
            <div className="rounded-xl border border-amber-100 bg-amber-50/50 p-3 text-xs space-y-1.5 text-amber-900">
              <div className="flex items-center gap-1.5 font-bold text-amber-800">
                <AlertCircle className="h-4 w-4" />
                <span>Adjustment Impact Preview:</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                <div>
                  <span className="text-slate-500">Previous Due: </span>
                  <span className="font-semibold">{formatCurrency(record.dueAmount)}</span>
                </div>
                <div>
                  <span className="text-slate-500">Updated Total Due: </span>
                  <span className="font-bold text-rose-700">{formatCurrency(previewNewDue)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 bg-slate-50 px-5 py-3.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 cursor-pointer shadow-2xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-amber-700 transition cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4" />
              Apply Balance Correction
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
