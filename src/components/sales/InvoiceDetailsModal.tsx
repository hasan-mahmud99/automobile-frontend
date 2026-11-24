"use client";

import { useMemo } from "react";
import { Building2, Calendar, Clock, CreditCard, ExternalLink, FileDown, Package, Phone, Printer, RotateCcw, User, X } from "lucide-react";
import Link from "next/link";
import PaymentMethodBadge from "@/components/sales/PaymentMethodBadge";
import StatusBadge from "@/components/common/StatusBadge";
import {
  getCustomerProfile,
  getInvoiceDetailForRecord,
  type SalesInvoice,
} from "@/data/sales";
import { loadStoredSalesReturns, type SalesReturnRecord } from "@/data/returns";
import { formatCurrency } from "@/lib/currency";
import { printSalesInvoiceReceipt } from "@/lib/printSalesInvoice";

interface InvoiceDetailsModalProps {
  invoice: SalesInvoice | null;
  isOpen: boolean;
  onClose: () => void;
  onDeleteRequest?: (invoice: SalesInvoice) => void;
  onPayDue?: (invoice: SalesInvoice) => void;
}

export default function InvoiceDetailsModal({
  invoice,
  isOpen,
  onClose,
  onDeleteRequest,
  onPayDue,
}: InvoiceDetailsModalProps) {
  if (!isOpen || !invoice) return null;

  const detail = getInvoiceDetailForRecord(invoice);
  const customer = getCustomerProfile(invoice.customer);
  const { lines, subtotal, discountAmount, vatAmount, grandTotal } = detail;

  const linkedReturns = useMemo(() => {
    if (!invoice) return [];
    const stored = loadStoredSalesReturns();
    return stored.filter(
      (r: SalesReturnRecord) => r.invoiceNo.toLowerCase() === invoice.invoiceNo.toLowerCase()
    );
  }, [invoice]);

  const totalReturned = linkedReturns.reduce(
    (sum: number, r: SalesReturnRecord) => sum + r.totalRefundAmount,
    0
  );
  const netSale = Math.max(0, invoice.totalAmount - totalReturned);

  function handlePrint() {
    if (invoice) {
      printSalesInvoiceReceipt(invoice);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl animate-in zoom-in-95 duration-200"
        role="dialog"
        aria-modal="true"
        aria-labelledby="invoice-details-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-600 font-bold text-base">
              ৳
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h3 id="invoice-details-title" className="font-mono text-lg font-bold text-slate-900">
                  {invoice.invoiceNo}
                </h3>
                <StatusBadge status={invoice.status} />
              </div>
              <p className="text-xs text-slate-500">
                Created on {invoice.date} at {invoice.time}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-200/60 hover:text-slate-700 transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="overflow-y-auto p-5 sm:p-6 space-y-5">
          {/* Customer & Info Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                <User className="h-3.5 w-3.5 text-slate-400" />
                Customer Information
              </p>
              <h4 className="text-sm font-bold text-slate-900">{invoice.customer || customer.name}</h4>
              <p className="mt-1 text-xs text-slate-600 flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 text-slate-400" />
                {invoice.customerPhone || customer.phone || "Walk-in Customer"}
              </p>
              <p className="mt-0.5 text-xs text-slate-600 flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5 text-slate-400" />
                {invoice.customerAddress || customer.address || "Dhaka, Bangladesh"}
              </p>
              <span className="mt-2 inline-block rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700">
                {customer.customerType}
              </span>
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                Payment &amp; Time
              </p>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="text-xs text-slate-500">Method:</span>
                <PaymentMethodBadge method={invoice.paymentMethod} />
              </div>
              <div className="flex items-center gap-1.5 text-xs text-slate-600 mb-1">
                <Clock className="h-3.5 w-3.5 text-slate-400" />
                <span>Recorded: {invoice.date}, {invoice.time}</span>
              </div>
              <div className="mt-2 flex items-center justify-between border-t border-slate-200/60 pt-2 text-xs">
                <span className="text-slate-500">Payment Status:</span>
                <span className={`font-semibold ${invoice.status === "Paid" ? "text-emerald-600" : "text-rose-600"}`}>
                  {invoice.status}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Metrics Strip */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-100 bg-white p-3 shadow-xs">
              <span className="text-[11px] font-medium text-slate-400">Total Items</span>
              <p className="mt-1 text-base font-bold text-slate-900">{invoice.items} items</p>
            </div>
            <div className="rounded-xl border border-slate-100 bg-white p-3 shadow-xs">
              <span className="text-[11px] font-medium text-slate-400">
                {totalReturned > 0 ? "Net Sale" : "Total Amount"}
              </span>
              <p className="mt-1 text-base font-bold text-slate-900">
                {formatCurrency(totalReturned > 0 ? netSale : invoice.totalAmount)}
              </p>
              {totalReturned > 0 && (
                <span className="text-[10px] text-slate-400">Gross: {formatCurrency(invoice.totalAmount)}</span>
              )}
            </div>
            <div className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-3 shadow-xs">
              <span className="text-[11px] font-medium text-emerald-600">Paid Amount</span>
              <p className="mt-1 text-base font-bold text-emerald-700">{formatCurrency(invoice.paid)}</p>
            </div>
            <div
              className={`rounded-xl border p-3 shadow-xs ${
                invoice.due > 0
                  ? "border-rose-200 bg-rose-50/50"
                  : "border-slate-100 bg-slate-50/40"
              }`}
            >
              <span className={`text-[11px] font-medium ${invoice.due > 0 ? "text-rose-600" : "text-slate-400"}`}>
                Due Amount
              </span>
              <p
                className={`mt-1 text-base font-bold ${
                  invoice.due > 0 ? "text-rose-700" : "text-slate-700"
                }`}
              >
                {formatCurrency(invoice.due)}
              </p>
              {invoice.due > 0 && onPayDue && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onPayDue(invoice);
                  }}
                  className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 hover:text-rose-800 hover:underline cursor-pointer"
                >
                  <CreditCard className="h-3 w-3" />
                  Pay Due Now →
                </button>
              )}
            </div>
          </div>

          {/* Sales Return Adjustment History Banner (Point 1 of User Request) */}
          {totalReturned > 0 && (
            <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <RotateCcw className="h-4 w-4 text-blue-600" />
                  <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    Linked Sales Return History
                  </span>
                </div>
                <Link
                  href={`/sales/returns?invoiceNo=${invoice.invoiceNo}`}
                  className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1"
                >
                  <span>View Return Vouchers ({linkedReturns.length})</span>
                  <ExternalLink className="h-3 w-3" />
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-3 text-xs bg-white rounded-lg p-3 border border-blue-100 shadow-2xs">
                <div>
                  <span className="text-slate-400 block text-[11px]">Original Sale</span>
                  <span className="font-bold text-slate-800">{formatCurrency(invoice.totalAmount)}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Sales Return</span>
                  <span className="font-bold text-rose-600">-{formatCurrency(totalReturned)}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Net Sale</span>
                  <span className="font-bold text-blue-700 text-sm">{formatCurrency(netSale)}</span>
                </div>
              </div>
            </div>
          )}


          {/* Items Table */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Package className="h-3.5 w-3.5 text-slate-400" />
                Line Items ({lines.length})
              </h4>
            </div>
            <div className="overflow-x-auto rounded-xl border border-slate-100">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 border-b border-slate-100">
                  <tr>
                    <th className="py-2.5 pl-3 pr-2 w-10">#</th>
                    <th className="py-2.5 pr-3">Product Name &amp; Code</th>
                    <th className="py-2.5 pr-3 text-center w-16">Qty</th>
                    <th className="py-2.5 pr-3 text-right w-24">Unit Price</th>
                    <th className="py-2.5 pr-3 text-right w-28">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {lines.map((line, index) => (
                    <tr key={line.id} className="hover:bg-slate-50/60">
                      <td className="py-2.5 pl-3 pr-2 text-slate-400 font-mono">{index + 1}</td>
                      <td className="py-2.5 pr-3">
                        <span className="font-semibold text-slate-900 block">{line.product.name}</span>
                        <span className="text-[11px] font-mono text-slate-400">SKU: {line.product.code}</span>
                      </td>
                      <td className="py-2.5 pr-3 text-center font-bold text-slate-800">{line.quantity}</td>
                      <td className="py-2.5 pr-3 text-right text-slate-600">{formatCurrency(line.unitPrice)}</td>
                      <td className="py-2.5 pr-3 text-right font-bold text-slate-900">
                        {formatCurrency(Math.max(line.quantity * line.unitPrice - line.discount, 0))}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-slate-50/80 border-t border-slate-100 font-medium">
                  <tr>
                    <td colSpan={4} className="py-2 pl-3 text-right text-slate-500">Subtotal:</td>
                    <td className="py-2 pr-3 text-right font-semibold text-slate-800">{formatCurrency(subtotal)}</td>
                  </tr>
                  {discountAmount > 0 && (
                    <tr>
                      <td colSpan={4} className="py-1 pl-3 text-right text-emerald-600">Discount:</td>
                      <td className="py-1 pr-3 text-right font-semibold text-emerald-600">-{formatCurrency(discountAmount)}</td>
                    </tr>
                  )}
                  {vatAmount > 0 && (
                    <tr>
                      <td colSpan={4} className="py-1 pl-3 text-right text-slate-500">VAT / Tax:</td>
                      <td className="py-1 pr-3 text-right font-semibold text-slate-800">+{formatCurrency(vatAmount)}</td>
                    </tr>
                  )}
                  <tr className="border-t border-slate-200 text-sm font-bold text-slate-900">
                    <td colSpan={4} className="py-2.5 pl-3 text-right text-blue-700">Grand Total:</td>
                    <td className="py-2.5 pr-3 text-right text-blue-700">{formatCurrency(grandTotal)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-3.5 sm:px-6">
          <div className="flex items-center gap-2">
            <Link
              href={`/sales/${invoice.invoiceNo}`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline"
            >
              Open Full Invoice Page
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="flex items-center gap-2">
            {invoice.due > 0 && onPayDue && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onPayDue(invoice);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 shadow-xs cursor-pointer"
              >
                <CreditCard className="h-3.5 w-3.5" />
                Pay Due ({formatCurrency(invoice.due)})
              </button>
            )}
            <Link
              href={`/sales/returns?invoiceNo=${invoice.invoiceNo}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-700 transition hover:bg-amber-100 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Process Return
            </Link>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5 text-slate-500" />
              Print Invoice
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-blue-700 shadow-xs cursor-pointer"
            >
              <FileDown className="h-3.5 w-3.5" />
              Download PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
