"use client";

import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Scale, X } from "lucide-react";
import type { Supplier } from "@/data/suppliers";
import { adjustSupplierBalance, loadStoredSuppliers } from "@/data/suppliers";
import { formatCurrency } from "@/lib/currency";

interface AdjustSupplierBalanceModalProps {
  isOpen: boolean;
  supplier: Supplier | null;
  onClose: () => void;
  onSuccess: (updatedSupplier: Supplier) => void;
}

export default function AdjustSupplierBalanceModal({
  isOpen,
  supplier,
  onClose,
  onSuccess,
}: AdjustSupplierBalanceModalProps) {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [selectedSupplierId, setSelectedSupplierId] = useState("");
  const [adjustmentType, setAdjustmentType] = useState<"set_opening" | "decrease" | "increase">("set_opening");
  const [amount, setAmount] = useState<number | string>("");
  const [reason, setReason] = useState("Opening Balance Correction");

  useEffect(() => {
    if (isOpen) {
      const loaded = loadStoredSuppliers();
      setSuppliers(loaded);
      if (supplier) {
        setSelectedSupplierId(supplier.id);
        setAmount(supplier.openingBalance || "");
      } else if (loaded.length > 0) {
        setSelectedSupplierId(loaded[0].id);
        setAmount(loaded[0].openingBalance || "");
      }
      setAdjustmentType("set_opening");
      setReason("Opening Balance Correction");
    }
  }, [isOpen, supplier]);

  if (!isOpen) return null;

  const currentSupplier = suppliers.find((s) => s.id === selectedSupplierId) || supplier;
  const numAmount = Math.max(0, Number(amount) || 0);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!currentSupplier || numAmount < 0) return;

    const updated = adjustSupplierBalance({
      supplierId: currentSupplier.id,
      adjustmentType,
      adjustmentAmount: numAmount,
      reason,
    });

    if (updated) {
      onSuccess(updated);
      onClose();
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl border border-slate-100"
        role="dialog"
        aria-modal="true"
        aria-labelledby="adjust-supplier-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Scale className="h-5 w-5" strokeWidth={2.2} />
            </span>
            <div>
              <h3 id="adjust-supplier-title" className="text-base font-bold text-slate-900">
                Adjust Supplier Opening Balance / Payable
              </h3>
              <p className="text-xs text-slate-500">Correct vendor opening due or ledger entry errors</p>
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
            {/* Supplier Selector */}
            <div>
              <label htmlFor="sup-adj-select" className="mb-1 block text-xs font-semibold text-slate-700">
                Select Supplier / Vendor *
              </label>
              <select
                id="sup-adj-select"
                value={selectedSupplierId}
                onChange={(e) => setSelectedSupplierId(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-800 focus:border-amber-500 focus:outline-none focus:ring-4 focus:ring-amber-100 cursor-pointer"
              >
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.code || s.id})
                  </option>
                ))}
              </select>
            </div>

            {/* Current Supplier Status */}
            {currentSupplier && (
              <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3 flex items-center justify-between text-xs">
                <div>
                  <span className="text-slate-500 block">Current Opening Balance:</span>
                  <span className="font-bold text-slate-800 text-sm font-mono">
                    {formatCurrency(currentSupplier.openingBalance || 0)}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-slate-500 block">Advance Wallet:</span>
                  <span className="font-bold text-emerald-700 text-sm font-mono">
                    {formatCurrency(currentSupplier.advanceBalance || 0)}
                  </span>
                </div>
              </div>
            )}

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
                  <span className="text-[10px] text-slate-400 mt-0.5">Discount / Return</span>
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
                  <span className="text-[10px] text-slate-400 mt-0.5">Missing bill</span>
                </button>
              </div>
            </div>

            {/* Amount */}
            <div>
              <label htmlFor="sup-adj-amount" className="mb-1 block text-xs font-semibold text-slate-700">
                {adjustmentType === "set_opening" ? "Correct Opening Balance (৳)" : "Adjustment Amount (৳)"} *
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-bold text-slate-400">
                  ৳
                </span>
                <input
                  id="sup-adj-amount"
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

            {/* Reason */}
            <div>
              <label htmlFor="sup-adj-reason" className="mb-1 block text-xs font-semibold text-slate-700">
                Reason / Justification *
              </label>
              <select
                id="sup-adj-reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-800 focus:border-amber-500 focus:outline-none focus:ring-4 focus:ring-amber-100 cursor-pointer"
              >
                <option value="Opening Balance Correction">Opening Balance Correction (ভুল ওপেনিং ব্যালেন্স সংশোধন)</option>
                <option value="Data Entry Correction">Data Entry Error Correction (ডাটা এন্ট্রি ভুল সংশোধন)</option>
                <option value="Purchase Return Adjustment">Purchase Return Settlement (পণ্য ফেরত সমন্বয়)</option>
                <option value="Supplier Rebate / Discount">Vendor Rebate / Trade Discount (মহাজন ছাড়)</option>
              </select>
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
              Apply Supplier Adjustment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
