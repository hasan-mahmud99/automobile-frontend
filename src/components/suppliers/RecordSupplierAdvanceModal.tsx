"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, DollarSign, Wallet, X } from "lucide-react";
import type { Supplier } from "@/data/suppliers";
import { loadStoredSuppliers, recordSupplierAdvance } from "@/data/suppliers";
import { formatCurrency } from "@/lib/currency";

interface RecordSupplierAdvanceModalProps {
  isOpen: boolean;
  supplier: Supplier | null;
  onClose: () => void;
  onSuccess: (supplier: Supplier, amount: number) => void;
}

export default function RecordSupplierAdvanceModal({
  isOpen,
  supplier,
  onClose,
  onSuccess,
}: RecordSupplierAdvanceModalProps) {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [selectedSupplierId, setSelectedSupplierId] = useState("");
  const [amount, setAmount] = useState<number | string>("");
  const [paymentMethod, setPaymentMethod] = useState("Bank Transfer (City Bank / DBBL)");
  const [reference, setReference] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (isOpen) {
      const loaded = loadStoredSuppliers();
      setSuppliers(loaded);
      if (supplier) {
        setSelectedSupplierId(supplier.id);
      } else if (loaded.length > 0) {
        setSelectedSupplierId(loaded[0].id);
      }
      setAmount("");
      setReference(`ADV-${Math.floor(100000 + Math.random() * 900000)}`);
      setPaymentMethod("Bank Transfer (City Bank / DBBL)");
      setNotes("");
    }
  }, [isOpen, supplier]);

  if (!isOpen) return null;

  const currentSupplier = suppliers.find((s) => s.id === selectedSupplierId) || supplier;
  const numAmount = Math.max(0, Number(amount) || 0);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!currentSupplier || numAmount <= 0) return;

    const updated = recordSupplierAdvance({
      supplierId: currentSupplier.id,
      amount: numAmount,
      paymentMethod,
      referenceNo: reference,
      notes,
    });

    if (updated) {
      onSuccess(updated, numAmount);
      onClose();
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="flex max-h-[92vh] w-full max-w-md flex-col overflow-hidden rounded-2xl bg-white shadow-2xl border border-slate-100"
        role="dialog"
        aria-modal="true"
        aria-labelledby="record-supplier-advance-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Wallet className="h-5 w-5" strokeWidth={2.2} />
            </span>
            <div>
              <h3 id="record-supplier-advance-title" className="text-base font-bold text-slate-900">
                Pay Supplier Advance (মহাজন অগ্রিম)
              </h3>
              <p className="text-xs text-slate-500">Record prepayment to vendor before bill arrival</p>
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
              <label htmlFor="sup-select" className="mb-1 block text-xs font-semibold text-slate-700">
                Select Supplier / Vendor *
              </label>
              <select
                id="sup-select"
                value={selectedSupplierId}
                onChange={(e) => setSelectedSupplierId(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 cursor-pointer"
              >
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.code || s.id}) — Adv: ৳{(s.advanceBalance || 0).toLocaleString()}
                  </option>
                ))}
              </select>
            </div>

            {/* Current Advance Status */}
            {currentSupplier && (
              <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3 flex items-center justify-between text-xs">
                <div>
                  <span className="text-slate-500 block">Current Available Advance:</span>
                  <span className="font-bold text-blue-700 text-sm font-mono">
                    {formatCurrency(currentSupplier.advanceBalance || 0)}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-slate-500 block">After This Payment:</span>
                  <span className="font-bold text-emerald-700 text-sm font-mono">
                    {formatCurrency((currentSupplier.advanceBalance || 0) + numAmount)}
                  </span>
                </div>
              </div>
            )}

            {/* Advance Amount */}
            <div>
              <label htmlFor="sup-adv-amount" className="mb-1 block text-xs font-semibold text-slate-700">
                Advance Amount (৳) *
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-bold text-slate-400">
                  ৳
                </span>
                <input
                  id="sup-adv-amount"
                  type="number"
                  min="1"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-8 pr-3 text-base font-bold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                />
              </div>
            </div>

            {/* Payment Account */}
            <div>
              <label htmlFor="sup-pay-method" className="mb-1 block text-xs font-semibold text-slate-700">
                Payment Account (Disbursed from) *
              </label>
              <select
                id="sup-pay-method"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 cursor-pointer"
              >
                <option value="City Bank (A/C: 1102938475)">City Bank (A/C: 1102938475)</option>
                <option value="Cash in Hand (Counter Drawer)">Cash in Hand (Counter Drawer)</option>
                <option value="bKash Merchant (01712-345678)">bKash Merchant (01712-345678)</option>
                <option value="Nagad Business (01812-987654)">Nagad Business (01812-987654)</option>
              </select>
            </div>

            {/* Reference & Notes */}
            <div>
              <label htmlFor="sup-adv-ref" className="mb-1 block text-xs font-semibold text-slate-700">
                Bank Trx / Cheque #
              </label>
              <input
                id="sup-adv-ref"
                type="text"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="e.g. CHQ-99124 or BANK-TRX-101"
                className="h-10 w-full rounded-xl border border-slate-200 px-3 text-xs font-mono text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
              />
            </div>

            <div>
              <label htmlFor="sup-adv-notes" className="mb-1 block text-xs font-semibold text-slate-700">
                Purpose / Remarks
              </label>
              <input
                id="sup-adv-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Advance for upcoming engine parts shipment"
                className="h-10 w-full rounded-xl border border-slate-200 px-3 text-xs text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
              />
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
              disabled={numAmount <= 0}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 transition disabled:opacity-50 cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4" />
              Confirm Advance Payment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
