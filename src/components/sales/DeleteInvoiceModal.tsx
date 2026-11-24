"use client";

import { AlertTriangle, Trash2, X } from "lucide-react";
import type { SalesInvoice } from "@/data/sales";
import { formatCurrency } from "@/lib/currency";

interface DeleteInvoiceModalProps {
  invoice: SalesInvoice | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (invoice: SalesInvoice) => void;
}

export default function DeleteInvoiceModal({
  invoice,
  isOpen,
  onClose,
  onConfirm,
}: DeleteInvoiceModalProps) {
  if (!isOpen || !invoice) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl animate-in zoom-in-95 duration-200"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-invoice-title"
      >
        <div className="p-6">
          <div className="flex items-start justify-between">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
              <AlertTriangle className="h-6 w-6" strokeWidth={2} />
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-4">
            <h3 id="delete-invoice-title" className="text-lg font-bold text-slate-900">
              Delete Sales Invoice?
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Are you sure you want to delete invoice{" "}
              <strong className="font-mono text-slate-800">{invoice.invoiceNo}</strong>? This action cannot be undone.
            </p>
          </div>

          <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 text-xs space-y-1.5">
            <div className="flex justify-between">
              <span className="text-slate-500">Invoice Number:</span>
              <span className="font-mono font-bold text-slate-800">{invoice.invoiceNo}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Customer:</span>
              <span className="font-semibold text-slate-800">{invoice.customer}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Invoice Date:</span>
              <span className="text-slate-700">{invoice.date}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Total Value:</span>
              <span className="font-bold text-slate-900">{formatCurrency(invoice.totalAmount)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Payment Status:</span>
              <span className={`font-semibold ${invoice.status === "Paid" ? "text-emerald-600" : "text-rose-600"}`}>
                {invoice.status}
              </span>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                onConfirm(invoice);
                onClose();
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-rose-700 transition cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
              Delete Invoice
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
