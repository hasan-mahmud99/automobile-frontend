"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, DollarSign, Wallet, X } from "lucide-react";
import type { SupplierBill } from "@/data/supplierBills";
import type { Supplier } from "@/data/suppliers";
import { loadStoredSuppliers } from "@/data/suppliers";
import { formatCurrency } from "@/lib/currency";

interface SupplierPaymentModalProps {
  bill: SupplierBill | null;
  onClose: () => void;
  onPaymentSuccess: (
    billId: string,
    paidAmount: number,
    paymentMethod: string,
    reference?: string,
    notes?: string
  ) => void;
}

export default function SupplierPaymentModal({
  bill,
  onClose,
  onPaymentSuccess,
}: SupplierPaymentModalProps) {
  const [payAmount, setPayAmount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState("Bank Transfer");
  const [reference, setReference] = useState("");
  const [notes, setNotes] = useState("");
  const [supplierAdvance, setSupplierAdvance] = useState(0);

  useEffect(() => {
    if (bill) {
      setPayAmount(bill.balanceDue || 0);
      setReference(`TRX-SUP-${Math.floor(100000 + Math.random() * 900000)}`);
      setNotes("");

      const suppliers = loadStoredSuppliers();
      const matched = suppliers.find(
        (s) =>
          s.id === bill.supplierId ||
          (s.code && s.code.toLowerCase() === bill.supplierCode.toLowerCase()) ||
          s.name.toLowerCase() === bill.supplierName.toLowerCase()
      );

      const adv = matched?.advanceBalance || 0;
      setSupplierAdvance(adv);

      if (adv > 0) {
        setPaymentMethod("Supplier Advance Balance");
        setPayAmount(Math.min(bill.balanceDue, adv));
      } else {
        setPaymentMethod("Bank Transfer");
      }
    }
  }, [bill]);

  if (!bill) return null;

  const isUsingAdvance = paymentMethod === "Supplier Advance Balance";
  const maxPayable = isUsingAdvance ? Math.min(bill.balanceDue, supplierAdvance) : bill.balanceDue;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!bill || payAmount <= 0) return;
    onPaymentSuccess(bill.id, payAmount, paymentMethod, reference, notes);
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
        aria-label="Make Supplier Payment"
        className="relative flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <DollarSign className="h-5 w-5" strokeWidth={2.25} />
            </span>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Pay Supplier Bill</h2>
              <p className="text-xs text-slate-500">{bill.billNo} • {bill.supplierName}</p>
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
          {/* Bill Summary */}
          <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3.5 text-xs">
            <div>
              <span className="text-slate-400 block">Total Bill:</span>
              <span className="font-semibold text-slate-800">{formatCurrency(bill.totalAmount)}</span>
            </div>
            <div>
              <span className="text-slate-400 block">Already Paid:</span>
              <span className="font-semibold text-emerald-600">{formatCurrency(bill.paidAmount)}</span>
            </div>
            <div className="col-span-2 pt-2 border-t border-slate-200 flex justify-between items-center">
              <span className="font-bold text-slate-700">Remaining Balance Due:</span>
              <span className="font-bold text-rose-600 text-sm">{formatCurrency(bill.balanceDue)}</span>
            </div>
          </div>

          {/* Supplier Advance Notification Banner */}
          {supplierAdvance > 0 && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/90 p-3 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <Wallet className="h-4 w-4 text-emerald-600 shrink-0" />
                <div>
                  <span className="font-bold text-emerald-950 block">Prepaid Advance Available</span>
                  <span className="text-[11px] text-emerald-700">
                    You have <strong className="font-mono">{formatCurrency(supplierAdvance)}</strong> advance deposit with this vendor!
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPaymentMethod("Supplier Advance Balance");
                  setPayAmount(Math.min(bill.balanceDue, supplierAdvance));
                }}
                className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700 transition cursor-pointer shrink-0"
              >
                Apply Advance
              </button>
            </div>
          )}

          {/* Payment Method / Account */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Payment Method / Source Account *
            </label>
            <select
              value={paymentMethod}
              onChange={(e) => {
                const method = e.target.value;
                setPaymentMethod(method);
                if (method === "Supplier Advance Balance") {
                  setPayAmount(Math.min(bill.balanceDue, supplierAdvance));
                } else {
                  setPayAmount(bill.balanceDue);
                }
              }}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 cursor-pointer"
            >
              {supplierAdvance > 0 && (
                <option value="Supplier Advance Balance">
                  ⭐ Use Supplier Advance Balance ({formatCurrency(supplierAdvance)} available)
                </option>
              )}
              <option value="Bank Transfer">City Bank Transfer (A/C: 1102938475)</option>
              <option value="Cash">Cash in Hand (Counter Drawer)</option>
              <option value="bKash Merchant">bKash Merchant (01712-345678)</option>
              <option value="Nagad Business">Nagad Business (01812-987654)</option>
              <option value="Cheque">Bank Cheque</option>
            </select>
          </div>

          {/* Payment Amount */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Payment Amount (৳) *
              </label>
              {isUsingAdvance && (
                <span className="text-[11px] text-emerald-600 font-medium">
                  Max advance applicable: {formatCurrency(maxPayable)}
                </span>
              )}
            </div>
            <input
              type="number"
              min={1}
              max={maxPayable}
              value={payAmount}
              onChange={(e) =>
                setPayAmount(Math.min(maxPayable, Math.max(0, parseInt(e.target.value) || 0)))
              }
              required
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-bold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 font-mono"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Payment Reference / Cheque # (Optional)
            </label>
            <input
              type="text"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="e.g. TXN-892348 or Cheque #98234"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-mono text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Remarks (Optional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Payment note, recipient signature..."
              className="w-full rounded-xl border border-slate-200 p-3 text-xs text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={payAmount <= 0}
              className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 cursor-pointer disabled:opacity-50"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Confirm & Settle Bill</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
