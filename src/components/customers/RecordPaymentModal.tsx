"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  DollarSign,
  FileText,
  Layers,
  Sparkles,
  Wallet,
  X,
} from "lucide-react";
import type {
  AllocatePaymentResult,
  CustomerInvoiceDueItem,
  ReceivableRecord,
} from "@/data/receivables";
import {
  getCustomerDueInvoices,
  processCustomerPaymentAllocation,
} from "@/data/receivables";
import { formatCurrency } from "@/lib/currency";

interface RecordPaymentModalProps {
  isOpen: boolean;
  record: ReceivableRecord | null;
  onClose: () => void;
  onPaymentSuccess?: (result: AllocatePaymentResult) => void;
  onSavePayment?: (
    record: ReceivableRecord,
    paidAmount: number,
    paymentMethod: string,
    ref: string
  ) => void;
}

export default function RecordPaymentModal({
  isOpen,
  record,
  onClose,
  onPaymentSuccess,
  onSavePayment,
}: RecordPaymentModalProps) {
  const [amount, setAmount] = useState<number | string>("");
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [reference, setReference] = useState("");
  const [paymentDate, setPaymentDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [allocationMode, setAllocationMode] = useState<"fifo" | "manual">("fifo");
  const [manualAllocations, setManualAllocations] = useState<Record<string, number>>({});
  const [dueInvoices, setDueInvoices] = useState<CustomerInvoiceDueItem[]>([]);

  useEffect(() => {
    if (record && isOpen) {
      const invoices = getCustomerDueInvoices(record.customerName || record.customerCode);
      setDueInvoices(invoices);
      setAmount(record.dueAmount > 0 ? record.dueAmount : "");
      setReference(`TRX-${Math.floor(100000 + Math.random() * 900000)}`);
      setPaymentMethod("Cash");
      setPaymentDate(new Date().toISOString().split("T")[0]);
      setAllocationMode("fifo");
      setManualAllocations({});
    }
  }, [record, isOpen]);

  const numAmount = Math.max(0, Number(amount) || 0);
  const totalCustomerDue = record?.dueAmount ?? 0;
  const excessAmount = Math.max(0, numAmount - totalCustomerDue);
  const remainingDue = Math.max(0, totalCustomerDue - numAmount);

  // Compute invoice allocation breakdown in real time
  const allocationPreview = useMemo(() => {
    let unallocated = numAmount;
    const preview: {
      invoiceNo: string;
      date: string;
      totalAmount: number;
      due: number;
      allocated: number;
      newDue: number;
    }[] = [];

    if (allocationMode === "fifo") {
      for (const inv of dueInvoices) {
        const alloc = Math.min(inv.due, Math.max(0, unallocated));
        preview.push({
          invoiceNo: inv.invoiceNo,
          date: inv.date,
          totalAmount: inv.totalAmount,
          due: inv.due,
          allocated: alloc,
          newDue: Math.max(0, inv.due - alloc),
        });
        unallocated -= alloc;
      }
    } else {
      // Manual mode
      for (const inv of dueInvoices) {
        const manualAlloc = manualAllocations[inv.invoiceNo] || 0;
        const alloc = Math.min(inv.due, manualAlloc);
        preview.push({
          invoiceNo: inv.invoiceNo,
          date: inv.date,
          totalAmount: inv.totalAmount,
          due: inv.due,
          allocated: alloc,
          newDue: Math.max(0, inv.due - alloc),
        });
      }
    }

    return preview;
  }, [dueInvoices, numAmount, allocationMode, manualAllocations]);

  if (!isOpen || !record) return null;

  function handleManualChange(invoiceNo: string, val: string, maxDue: number) {
    const parsed = Math.min(maxDue, Math.max(0, Number(val) || 0));
    setManualAllocations((prev) => {
      const next = { ...prev, [invoiceNo]: parsed };
      const totalManual = Object.values(next).reduce((sum, v) => sum + v, 0);
      setAmount(totalManual);
      return next;
    });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!record || numAmount <= 0) return;

    const result = processCustomerPaymentAllocation({
      record,
      paidAmount: numAmount,
      paymentMethod,
      reference,
      allocationMode,
      manualAllocations,
    });

    if (onPaymentSuccess) {
      onPaymentSuccess(result);
    } else if (onSavePayment) {
      onSavePayment(record, numAmount, paymentMethod, reference);
    }

    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl border border-slate-100"
        role="dialog"
        aria-modal="true"
        aria-labelledby="record-payment-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <CreditCard className="h-5 w-5" strokeWidth={2.2} />
            </span>
            <div>
              <h3 id="record-payment-title" className="text-base font-bold text-slate-900">
                {totalCustomerDue > 0 ? "Collect Due / Record Payment" : "Record Customer Advance Deposit"}
              </h3>
              <p className="text-xs text-slate-500">
                Multi-invoice settlement, FIFO auto-allocation & wallet deposit
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
            aria-label="Close"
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
                <div className="flex items-center gap-4 text-right">
                  {typeof record.advanceBalance === "number" && record.advanceBalance > 0 && (
                    <div>
                      <p className="text-[11px] text-emerald-600 font-medium">Advance Wallet</p>
                      <p className="text-sm font-bold text-emerald-700 font-mono">
                        +{formatCurrency(record.advanceBalance)}
                      </p>
                    </div>
                  )}
                  <div>
                    <p className="text-xs text-slate-500">Current Due</p>
                    <p className="text-base font-bold text-rose-600 font-mono">
                      {formatCurrency(record.dueAmount)}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Amount & Quick Actions */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="pay-amount" className="text-xs font-semibold text-slate-700">
                  Payment Amount (৳) *
                </label>
                {totalCustomerDue > 0 ? (
                  <button
                    type="button"
                    onClick={() => {
                      setAmount(totalCustomerDue);
                      if (allocationMode === "manual") {
                        const allManual: Record<string, number> = {};
                        dueInvoices.forEach((inv) => {
                          allManual[inv.invoiceNo] = inv.due;
                        });
                        setManualAllocations(allManual);
                      }
                    }}
                    className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
                  >
                    Pay Full Due ({formatCurrency(totalCustomerDue)})
                  </button>
                ) : (
                  <span className="text-[11px] text-emerald-600 font-medium">
                    No active due — Deposit goes to Advance Balance
                  </span>
                )}
              </div>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-bold text-slate-400">
                  ৳
                </span>
                <input
                  id="pay-amount"
                  type="number"
                  min="1"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-8 pr-3 text-base font-bold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                />
              </div>

              {/* Excess / Overpayment Banner */}
              {excessAmount > 0 && (
                <div className="mt-2.5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/90 p-2.5 text-xs text-emerald-800 animate-in fade-in">
                  <Sparkles className="h-4 w-4 shrink-0 text-emerald-600" />
                  <div>
                    <span className="font-bold">Overpayment Detected: </span>
                    <span>
                      All due ({formatCurrency(totalCustomerDue)}) will be cleared, and excess{" "}
                      <strong className="font-mono text-emerald-950 font-bold">
                        {formatCurrency(excessAmount)}
                      </strong>{" "}
                      will be credited to Customer Advance Wallet for future sales!
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Invoices Breakdown & Multi-Invoice Allocation Mode */}
            {dueInvoices.length > 0 && (
              <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/80 px-3.5 py-2.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                    <FileText className="h-4 w-4 text-blue-600" />
                    <span>Due Invoices ({dueInvoices.length})</span>
                  </div>

                  {/* Mode Selector */}
                  <div className="flex items-center rounded-lg bg-slate-200/70 p-0.5 text-[11px] font-semibold">
                    <button
                      type="button"
                      onClick={() => setAllocationMode("fifo")}
                      className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
                        allocationMode === "fifo"
                          ? "bg-white text-blue-700 shadow-2xs font-bold"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      FIFO Auto (Oldest First)
                    </button>
                    <button
                      type="button"
                      onClick={() => setAllocationMode("manual")}
                      className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
                        allocationMode === "manual"
                          ? "bg-white text-blue-700 shadow-2xs font-bold"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      Manual Select
                    </button>
                  </div>
                </div>

                {/* Invoices Table */}
                <div className="max-h-48 overflow-y-auto divide-y divide-slate-100 text-xs">
                  {allocationPreview.map((item) => (
                    <div
                      key={item.invoiceNo}
                      className="flex items-center justify-between p-3 hover:bg-slate-50 transition"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-800 font-mono">{item.invoiceNo}</span>
                          <span className="text-[11px] text-slate-400">{item.date}</span>
                        </div>
                        <div className="mt-0.5 text-[11px] text-slate-500">
                          Total: {formatCurrency(item.totalAmount)} •{" "}
                          <span className="text-rose-600 font-medium">Due: {formatCurrency(item.due)}</span>
                        </div>
                      </div>

                      <div className="text-right">
                        {allocationMode === "fifo" ? (
                          <div>
                            <div className="flex items-center gap-1.5 justify-end">
                              <span className="text-[11px] text-slate-400">Allocated:</span>
                              <span
                                className={`font-bold font-mono ${
                                  item.allocated > 0 ? "text-emerald-600" : "text-slate-400"
                                }`}
                              >
                                {formatCurrency(item.allocated)}
                              </span>
                            </div>
                            <span className="text-[10px] text-slate-400">
                              {item.newDue === 0 ? "Will be Paid" : `Remaining: ${formatCurrency(item.newDue)}`}
                            </span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] text-slate-400">Pay:</span>
                            <input
                              type="number"
                              min="0"
                              max={item.due}
                              value={manualAllocations[item.invoiceNo] ?? ""}
                              placeholder="0"
                              onChange={(e) => handleManualChange(item.invoiceNo, e.target.value, item.due)}
                              className="h-7 w-20 rounded-lg border border-slate-200 px-2 text-right font-bold font-mono text-xs focus:border-blue-500 focus:outline-none"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Payment Method */}
            <div>
              <label htmlFor="pay-method" className="mb-1 block text-xs font-semibold text-slate-700">
                Payment Method / Deposit Account *
              </label>
              <select
                id="pay-method"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 cursor-pointer"
              >
                <option value="Cash">Cash in Hand (Counter Drawer)</option>
                <option value="Bank Transfer">City Bank Transfer (A/C: 1102938475)</option>
                <option value="bKash">bKash Merchant (01712-345678)</option>
                <option value="Nagad">Nagad Business (01812-987654)</option>
                <option value="Cheque">Bank Cheque</option>
                <option value="POS / Card">POS / Card Terminal</option>
              </select>
            </div>

            {/* Reference Number & Date */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="pay-ref" className="mb-1 block text-xs font-semibold text-slate-700">
                  Reference / Trx ID
                </label>
                <input
                  id="pay-ref"
                  type="text"
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  placeholder="TRX-00000"
                  className="h-10 w-full rounded-xl border border-slate-200 px-3 text-xs font-mono text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                />
              </div>
              <div>
                <label htmlFor="pay-date" className="mb-1 block text-xs font-semibold text-slate-700">
                  Payment Date
                </label>
                <input
                  id="pay-date"
                  type="date"
                  value={paymentDate}
                  onChange={(e) => setPaymentDate(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 px-3 text-xs text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-5 py-3.5">
            <div className="text-xs">
              <span className="text-slate-400">Remaining Customer Due: </span>
              <span className="font-bold text-slate-800 font-mono">
                {formatCurrency(remainingDue)}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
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
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700 transition disabled:opacity-50 cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" />
                Confirm Payment & Sync Cash Book
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
