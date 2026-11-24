"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  Banknote,
  CheckCircle2,
  CreditCard,
  DollarSign,
  Receipt,
  User,
  X,
} from "lucide-react";
import type { SalesInvoice } from "@/data/sales";
import { getStoredSalesInvoices, saveStoredSalesInvoices } from "@/data/sales";
import { recordFinancialTransaction } from "@/data/accounts";
import { loadStoredReceivables, updateStoredReceivable } from "@/data/receivables";
import { formatCurrency } from "@/lib/currency";

interface PayDueModalProps {
  isOpen: boolean;
  invoice: SalesInvoice | null;
  onClose: () => void;
  onSuccess: (updatedInvoice: SalesInvoice, paidAmount: number) => void;
}

export default function PayDueModal({
  isOpen,
  invoice,
  onClose,
  onSuccess,
}: PayDueModalProps) {
  const [amount, setAmount] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "bkash" | "nagad" | "bank">("cash");
  const [accountName, setAccountName] = useState<string>("Cash in Hand (Counter Drawer)");
  const [reference, setReference] = useState<string>("");
  const [notes, setNotes] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (invoice && isOpen) {
      setAmount(invoice.due > 0 ? String(invoice.due) : "");
      setPaymentMethod("cash");
      setAccountName("Cash in Hand (Counter Drawer)");
      setReference(`TRX-${Math.floor(100000 + Math.random() * 900000)}`);
      setNotes("");
      setErrorMsg(null);
      setIsSubmitting(false);
    }
  }, [invoice, isOpen]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && isOpen && !isSubmitting) {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen || !invoice) return null;

  const currentDue = invoice.due || 0;
  const payAmountNumber = Math.max(0, parseFloat(amount) || 0);
  const remainingDue = Math.max(0, currentDue - payAmountNumber);
  const isFullyPaid = remainingDue <= 0.01 && payAmountNumber > 0;

  function handleMethodChange(method: "cash" | "bkash" | "nagad" | "bank") {
    setPaymentMethod(method);
    if (method === "cash") {
      setAccountName("Cash in Hand (Counter Drawer)");
    } else if (method === "bkash") {
      setAccountName("bKash Merchant (01712-345678)");
    } else if (method === "nagad") {
      setAccountName("Nagad Business (01812-987654)");
    } else {
      setAccountName("City Bank (A/C: 1102938475)");
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!invoice) return;
    setErrorMsg(null);

    if (payAmountNumber <= 0) {
      setErrorMsg("Please enter a valid payment amount greater than ৳0.");
      return;
    }

    if (payAmountNumber > currentDue + 0.01) {
      setErrorMsg(`Payment amount cannot exceed current outstanding due of ${formatCurrency(currentDue)}.`);
      return;
    }

    setIsSubmitting(true);
    const paidAmount = payAmountNumber;
    const newPaid = invoice.paid + paidAmount;
    const newDue = Math.max(0, currentDue - paidAmount);
    const newStatus: "Paid" | "Due" = newDue <= 0.01 ? "Paid" : "Due";

    const updatedInvoice: SalesInvoice = {
      ...invoice,
      paid: newPaid,
      due: newDue,
      status: newStatus,
    };

    try {
      // 1. Update localStorage stored sales invoices
      const stored = getStoredSalesInvoices();
      const updatedList = stored.map((inv) =>
        inv.invoiceNo === invoice.invoiceNo || inv.id === invoice.id ? updatedInvoice : inv
      );
      saveStoredSalesInvoices(updatedList);

      // 2. Synchronize Cash Book Inflow in accounts.ts
      recordFinancialTransaction({
        type: "Inflow",
        category: "Sales Revenue",
        accountName,
        description: `Due payment collected for invoice ${invoice.invoiceNo} (${invoice.customer})`,
        amount: paidAmount,
        referenceNo: reference || invoice.invoiceNo,
        dateISO: new Date().toISOString().slice(0, 10),
      });

      // 3. Update customer receivables ledger if tracked
      const recs = loadStoredReceivables();
      const matchRec = recs.find(
        (r) =>
          r.customerName.toLowerCase() === invoice.customer.toLowerCase() ||
          (invoice.customerPhone && r.phone === invoice.customerPhone)
      );
      if (matchRec) {
        const updatedRecDue = Math.max(0, matchRec.dueAmount - paidAmount);
        const updatedRecPaid = matchRec.paidAmount + paidAmount;
        updateStoredReceivable({
          ...matchRec,
          paidAmount: updatedRecPaid,
          dueAmount: updatedRecDue,
          status: updatedRecDue === 0 ? "Current" : matchRec.status,
          lastPaymentDateISO: new Date().toISOString().slice(0, 10),
          lastPaymentDate: new Date().toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          }),
        });
      }

      onSuccess(updatedInvoice, paidAmount);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to record due payment.");
      setIsSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl border border-slate-100"
        role="dialog"
        aria-modal="true"
        aria-labelledby="pay-due-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <CreditCard className="h-5 w-5" strokeWidth={2} />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h3 id="pay-due-title" className="text-base font-bold text-slate-900">
                  Pay Due for Invoice
                </h3>
                <span className="rounded-md bg-blue-50 px-2 py-0.5 font-mono text-xs font-bold text-blue-700">
                  {invoice.invoiceNo}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                Customer: <strong className="text-slate-800">{invoice.customer}</strong>
                {invoice.customerPhone ? ` • ${invoice.customerPhone}` : ""}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer disabled:opacity-50"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content Form */}
        <form onSubmit={handleSubmit} className="overflow-y-auto p-5 sm:p-6 space-y-4 flex-1">
          {errorMsg && (
            <div className="flex items-center gap-2 rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Invoice Financial Snapshot */}
          <div className="grid grid-cols-3 gap-2.5 rounded-xl border border-slate-100 bg-slate-50/60 p-3.5 text-center">
            <div>
              <span className="text-[11px] font-medium text-slate-400">Total Invoice</span>
              <p className="mt-0.5 text-sm font-bold text-slate-800">
                {formatCurrency(invoice.totalAmount)}
              </p>
            </div>
            <div>
              <span className="text-[11px] font-medium text-emerald-600">Already Paid</span>
              <p className="mt-0.5 text-sm font-bold text-emerald-700">
                {formatCurrency(invoice.paid)}
              </p>
            </div>
            <div>
              <span className="text-[11px] font-medium text-rose-600">Outstanding Due</span>
              <p className="mt-0.5 text-sm font-bold text-rose-700">
                {formatCurrency(currentDue)}
              </p>
            </div>
          </div>

          {/* Amount Input & Quick Fill */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="pay-due-amount" className="text-xs font-semibold text-slate-800">
                Payment Amount (৳) <span className="text-rose-500">*</span>
              </label>
              <button
                type="button"
                onClick={() => setAmount(String(currentDue))}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer"
              >
                Pay Full Due ({formatCurrency(currentDue)})
              </button>
            </div>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-slate-400">৳</span>
              <input
                id="pay-due-amount"
                type="number"
                min="1"
                max={currentDue}
                step="any"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder={`Max: ${currentDue}`}
                required
                className="w-full rounded-xl border border-slate-200 bg-white pl-8 pr-4 py-2.5 text-sm font-bold text-slate-900 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 focus:outline-none transition"
              />
            </div>
          </div>

          {/* Payment Method Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-800 mb-1.5">
              Payment Method
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[
                { id: "cash" as const, label: "Cash" },
                { id: "bkash" as const, label: "bKash" },
                { id: "nagad" as const, label: "Nagad" },
                { id: "bank" as const, label: "Bank" },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => handleMethodChange(m.id)}
                  className={`rounded-xl border py-2 text-xs font-semibold transition cursor-pointer ${
                    paymentMethod === m.id
                      ? "border-emerald-600 bg-emerald-50 text-emerald-700 shadow-2xs font-bold"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Deposit Account */}
          <div>
            <label htmlFor="pay-due-account" className="block text-xs font-semibold text-slate-800 mb-1.5">
              Receiving Account / Drawer
            </label>
            <select
              id="pay-due-account"
              value={accountName}
              onChange={(e) => setAccountName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 focus:outline-none transition"
            >
              <option value="Cash in Hand (Counter Drawer)">Cash in Hand (Counter Drawer)</option>
              <option value="bKash Merchant (01712-345678)">bKash Merchant (01712-345678)</option>
              <option value="Nagad Business (01812-987654)">Nagad Business (01812-987654)</option>
              <option value="City Bank (A/C: 1102938475)">City Bank (A/C: 1102938475)</option>
            </select>
          </div>

          {/* Reference & Notes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="pay-due-ref" className="block text-xs font-semibold text-slate-800 mb-1.5">
                Reference / Trx ID
              </label>
              <input
                id="pay-due-ref"
                type="text"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="TRX-123456"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 focus:outline-none transition"
              />
            </div>
            <div>
              <label htmlFor="pay-due-notes" className="block text-xs font-semibold text-slate-800 mb-1.5">
                Notes (Optional)
              </label>
              <input
                id="pay-due-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Customer partial clearance..."
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 focus:outline-none transition"
              />
            </div>
          </div>

          {/* Real-time Calculation Summary */}
          <div
            className={`rounded-xl border p-3 flex items-center justify-between text-xs ${
              isFullyPaid
                ? "border-emerald-200 bg-emerald-50/70 text-emerald-800"
                : "border-slate-200 bg-slate-50 text-slate-700"
            }`}
          >
            <div>
              <span className="font-semibold block">
                {isFullyPaid ? "Fully Paid Off!" : "Remaining Due Balance:"}
              </span>
              <span className="text-[11px] opacity-80">
                New Paid: {formatCurrency(invoice.paid + payAmountNumber)}
              </span>
            </div>
            <div className="text-right">
              <span className="text-sm font-bold font-mono">
                {formatCurrency(remainingDue)}
              </span>
              <span
                className={`block text-[10px] font-semibold uppercase ${
                  isFullyPaid ? "text-emerald-700" : "text-amber-700"
                }`}
              >
                {isFullyPaid ? "Status: Paid" : "Status: Due"}
              </span>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || payAmountNumber <= 0}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-emerald-700 transition cursor-pointer disabled:opacity-50"
            >
              <CreditCard className="h-3.5 w-3.5" />
              {isSubmitting
                ? "Recording..."
                : `Collect ${formatCurrency(payAmountNumber || 0)} Payment`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

