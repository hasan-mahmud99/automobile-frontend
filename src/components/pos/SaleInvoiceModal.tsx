"use client";

import {
  CheckCircle2,
  Download,
  Printer,
  Receipt,
  ShoppingBag,
  X,
} from "lucide-react";
import type { SalesInvoice, SalesInvoiceLineItem } from "@/data/sales";
import { shopInfo } from "@/data/sales";
import { formatCurrency } from "@/lib/currency";
import { printSalesInvoiceReceipt } from "@/lib/printSalesInvoice";

interface SaleInvoiceModalProps {
  isOpen: boolean;
  invoice: SalesInvoice | null;
  lines: SalesInvoiceLineItem[];
  onClose: () => void;
}

export default function SaleInvoiceModal({
  isOpen,
  invoice,
  lines,
  onClose,
}: SaleInvoiceModalProps) {
  if (!isOpen || !invoice) return null;

  const subtotal = lines.reduce(
    (sum, line) => sum + Math.max(line.quantity * line.unitPrice - line.discount, 0),
    0,
  );
  const discountAmount = Math.max(subtotal - invoice.totalAmount, 0);
  const vatAmount = 0;
  const grandTotal = invoice.totalAmount;

  const payMethodLabel: Record<string, string> = {
    cash: "Cash",
    bkash: "bKash",
    nagad: "Nagad",
    bank: "Bank Transfer",
    card: "Card",
    due: "Due / Credit",
  };

  function handlePrint() {
    printSalesInvoiceReceipt(invoice!);
  }

  function handleDownloadPdf() {
    printSalesInvoiceReceipt(invoice!);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="flex max-h-[95vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl animate-in zoom-in-95 duration-200"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sale-invoice-title"
      >
        {/* Success Header */}
        <div className="flex items-center justify-between bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 text-white">
              <CheckCircle2 className="h-6 w-6" strokeWidth={2.5} />
            </span>
            <div>
              <h2 id="sale-invoice-title" className="text-base font-bold text-white sm:text-lg">
                Sale Completed! 🎉
              </h2>
              <p className="text-xs text-emerald-100">
                Invoice <strong className="text-white">{invoice.invoiceNo}</strong> has been saved to the Sales table
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-white/70 hover:bg-white/20 hover:text-white transition cursor-pointer"
            aria-label="Close invoice"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Invoice Body */}
        <div className="flex-1 overflow-y-auto">
          {/* Invoice Header */}
          <div className="flex items-start justify-between border-b border-slate-100 bg-slate-50/60 px-5 py-4 sm:px-6">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <ShoppingBag className="h-4 w-4 text-blue-600" />
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Sales Invoice</span>
              </div>
              <p className="text-2xl font-black text-slate-900">{shopInfo.name}</p>
              <p className="text-xs text-slate-500">{shopInfo.tagline}</p>
              <p className="text-xs text-slate-400 mt-0.5">{shopInfo.address}</p>
              <p className="text-xs text-slate-400">{shopInfo.phone}</p>
            </div>
            <div className="text-right">
              <p className="text-xl font-black font-mono text-blue-700">{invoice.invoiceNo}</p>
              <p className="text-xs text-slate-500 mt-1">{invoice.date}</p>
              <p className="text-xs text-slate-400">{invoice.time}</p>
              <span
                className={`mt-2 inline-flex items-center rounded-lg px-2.5 py-1 text-xs font-bold ${
                  invoice.status === "Paid"
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-rose-100 text-rose-700"
                }`}
              >
                {invoice.status}
              </span>
            </div>
          </div>

          {/* Customer Row */}
          <div className="border-b border-slate-100 bg-white px-5 py-3 sm:px-6">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400 font-medium">Customer:</span>
              <div className="text-right">
                <span className="font-bold text-slate-900">{invoice.customer}</span>
                {invoice.customerPhone && (
                  <p className="text-[11px] text-slate-500 font-mono mt-0.5">📞 {invoice.customerPhone}</p>
                )}
              </div>
            </div>
            <div className="flex items-center justify-between text-xs mt-1">
              <span className="text-slate-400 font-medium">Payment:</span>
              <span className="font-semibold text-slate-700">
                {payMethodLabel[invoice.paymentMethod] || invoice.paymentMethod}
              </span>
            </div>
          </div>

          {/* Line Items Table */}
          <div className="px-5 py-4 sm:px-6">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b-2 border-slate-200 text-left text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="pb-2 pr-2">#</th>
                  <th className="pb-2 pr-3">Item</th>
                  <th className="pb-2 pr-3 text-center">Qty</th>
                  <th className="pb-2 pr-3 text-right">Rate</th>
                  <th className="pb-2 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {lines.map((line, idx) => {
                  const lineTotal = Math.max(line.quantity * line.unitPrice - line.discount, 0);
                  return (
                    <tr key={line.id} className="hover:bg-slate-50/60">
                      <td className="py-2.5 pr-2 font-mono text-slate-400">{idx + 1}</td>
                      <td className="py-2.5 pr-3">
                        <p className="font-semibold text-slate-900 leading-tight">{line.product.name}</p>
                        <p className="text-[11px] font-mono text-slate-400">{line.product.code}</p>
                      </td>
                      <td className="py-2.5 pr-3 text-center font-bold text-slate-900">{line.quantity}</td>
                      <td className="py-2.5 pr-3 text-right text-slate-600">
                        {formatCurrency(line.unitPrice)}
                      </td>
                      <td className="py-2.5 text-right font-bold text-slate-900">
                        {formatCurrency(lineTotal)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-4 sm:px-6">
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-semibold">{formatCurrency(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex items-center justify-between text-rose-600">
                  <span>Discount</span>
                  <span className="font-semibold">−{formatCurrency(discountAmount)}</span>
                </div>
              )}
              {vatAmount > 0 && (
                <div className="flex items-center justify-between text-slate-600">
                  <span>VAT</span>
                  <span className="font-semibold">+{formatCurrency(vatAmount)}</span>
                </div>
              )}
              <div className="flex items-center justify-between border-t border-slate-200 pt-2 mt-2">
                <span className="text-sm font-black text-slate-900">Grand Total</span>
                <span className="text-lg font-black text-blue-700">{formatCurrency(grandTotal)}</span>
              </div>
              <div className="flex items-center justify-between text-emerald-700">
                <span className="font-semibold">Paid</span>
                <span className="font-bold">{formatCurrency(invoice.paid)}</span>
              </div>
              {invoice.due > 0 && (
                <div className="flex items-center justify-between text-rose-600">
                  <span className="font-semibold">Due</span>
                  <span className="font-bold">{formatCurrency(invoice.due)}</span>
                </div>
              )}
            </div>

            <div className="mt-4 border-t border-dashed border-slate-200 pt-3 text-center text-[11px] text-slate-400">
              Thank you for your purchase! • {shopInfo.phone} • {shopInfo.email}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between gap-3 border-t border-slate-100 bg-white px-5 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 transition cursor-pointer"
          >
            Close & New Sale
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadPdf}
              title="Save as PDF"
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 transition cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-emerald-600" />
              PDF
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-blue-700 active:scale-95 cursor-pointer"
            >
              <Printer className="h-4 w-4" />
              Print Invoice
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
