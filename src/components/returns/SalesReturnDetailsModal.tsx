"use client";

import Link from "next/link";
import {
  Banknote,
  CheckCircle2,
  ExternalLink,
  Layers,
  Package,
  Printer,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  Wallet,
  X,
} from "lucide-react";
import type { SalesReturnRecord } from "@/data/returns";
import { formatCurrency } from "@/lib/currency";

interface SalesReturnDetailsModalProps {
  record: SalesReturnRecord | null;
  onClose: () => void;
}

export default function SalesReturnDetailsModal({
  record,
  onClose,
}: SalesReturnDetailsModalProps) {
  if (!record) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      <button
        type="button"
        aria-label="Close dialog"
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Sales Return Voucher"
        className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl animate-in zoom-in-95 duration-200"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600 shadow-xs">
              <RotateCcw className="h-5 w-5" strokeWidth={2.25} />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-mono font-bold text-slate-900 sm:text-lg">
                  {record.returnNo}
                </h2>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-800">
                  {record.status}
                </span>
              </div>
              <p className="text-xs text-slate-500">Customer Sales Return Voucher &bull; PartsPro ERP</p>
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

        {/* Content */}
        <div className="overflow-y-auto p-6 space-y-5" id="printable-return-voucher">
          {/* Metadata Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-xl border border-slate-200/80 bg-slate-50 p-4 text-xs">
            <div>
              <span className="text-slate-400 block text-[11px]">Return Date</span>
              <span className="font-semibold text-slate-900">{record.date}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px]">Original Invoice</span>
              <Link
                href={`/sales/${record.invoiceNo}`}
                className="font-mono font-bold text-blue-600 hover:underline flex items-center gap-1"
              >
                <span>{record.invoiceNo}</span>
                <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px]">Customer</span>
              <span className="font-semibold text-slate-900">{record.customer}</span>
              {record.customerPhone && (
                <span className="block text-[10px] text-slate-500">{record.customerPhone}</span>
              )}
            </div>
            <div>
              <span className="text-slate-400 block text-[11px]">Settlement Mode</span>
              <span className="font-bold text-emerald-700">{record.settlementType}</span>
            </div>
          </div>

          {/* Returned Items Table */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
              Returned Items ({record.items.length})
            </h3>
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-500 font-semibold">
                  <tr>
                    <th className="py-2.5 px-3">Item / SKU</th>
                    <th className="py-2.5 px-3 text-right">Unit Price</th>
                    <th className="py-2.5 px-3 text-center">Sold Qty</th>
                    <th className="py-2.5 px-3 text-center">Return Qty</th>
                    <th className="py-2.5 px-3">Reason</th>
                    <th className="py-2.5 px-3 text-center">Quality Status</th>
                    <th className="py-2.5 px-3 text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {record.items.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50">
                      <td className="py-2.5 px-3">
                        <span className="font-semibold text-slate-900 block">{item.productName}</span>
                        <span className="font-mono text-[11px] text-slate-400">SKU: {item.sku}</span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-medium text-slate-700">
                        {formatCurrency(item.unitPrice)}
                      </td>
                      <td className="py-2.5 px-3 text-center text-slate-500">
                        {item.soldQuantity} pcs
                      </td>
                      <td className="py-2.5 px-3 text-center font-bold text-rose-600">
                        {item.returnQuantity} pcs
                      </td>
                      <td className="py-2.5 px-3 text-slate-700">{item.reason}</td>
                      <td className="py-2.5 px-3 text-center">
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            item.condition === "Sellable"
                              ? "bg-emerald-100 text-emerald-700"
                              : item.condition === "Damaged"
                              ? "bg-rose-100 text-rose-700"
                              : "bg-amber-100 text-amber-700"
                          }`}
                        >
                          {item.condition}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-bold text-slate-900">
                        {formatCurrency(item.returnQuantity * item.unitPrice)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Exchange Details Section (if applicable) */}
          {record.exchange && (
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs space-y-2">
              <div className="flex items-center gap-1.5 font-bold text-amber-900 uppercase tracking-wider">
                <RefreshCw className="h-4 w-4 text-amber-600" />
                <span>Product Exchange Replacement Details</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-white p-3 rounded-lg border border-amber-200/80">
                <div>
                  <span className="text-slate-400 block text-[11px]">Replacement Item</span>
                  <span className="font-semibold text-slate-900">{record.exchange.replacementProductName}</span>
                  <span className="text-[10px] text-slate-400 block">SKU: {record.exchange.replacementProductSku}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Replacement Qty</span>
                  <span className="font-bold text-slate-900">{record.exchange.replacementQuantity} pcs</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Replacement Total</span>
                  <span className="font-bold text-slate-900">{formatCurrency(record.exchange.replacementTotal)}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Difference Settlement</span>
                  <span
                    className={`font-bold ${
                      record.exchange.priceDifference > 0 ? "text-amber-700" : "text-emerald-700"
                    }`}
                  >
                    {record.exchange.priceDifference > 0
                      ? `Customer Paid +${formatCurrency(record.exchange.priceDifference)}`
                      : record.exchange.priceDifference < 0
                      ? `Refunded -${formatCurrency(Math.abs(record.exchange.priceDifference))}`
                      : "Even Exchange (৳0)"}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Multi-Module Downstream Impact Audit */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Interconnected ERP System Adjustments:
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {/* 1. Sales Invoice Impact */}
              <div className="rounded-xl border border-slate-200/80 bg-white p-3 shadow-2xs">
                <div className="flex items-center gap-1.5 font-bold text-blue-700 mb-1.5">
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Original Sales Invoice Linked</span>
                </div>
                <div className="space-y-1 text-slate-600 text-[11px]">
                  <div className="flex justify-between">
                    <span>Original Invoice Total:</span>
                    <span className="font-semibold text-slate-900">
                      {formatCurrency(record.originalInvoiceTotal || 0)}
                    </span>
                  </div>
                  <div className="flex justify-between text-rose-600">
                    <span>Sales Return Deduction:</span>
                    <span className="font-semibold">-{formatCurrency(record.totalRefundAmount)}</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-100 pt-1 font-bold text-blue-800">
                    <span>Net Sale Amount:</span>
                    <span>{formatCurrency(record.netSaleAmount || 0)}</span>
                  </div>
                </div>
              </div>

              {/* 2. Inventory / Stock Impact */}
              <div className="rounded-xl border border-slate-200/80 bg-white p-3 shadow-2xs">
                <div className="flex items-center gap-1.5 font-bold text-emerald-700 mb-1.5">
                  <Package className="h-3.5 w-3.5" />
                  <span>Inventory / Stock Movement</span>
                </div>
                <div className="space-y-1 text-slate-600 text-[11px]">
                  <div className="flex justify-between">
                    <span>Inventory Routing:</span>
                    <span className="font-semibold text-slate-900">
                      {record.stockRouting || (record.restocked ? "Sellable Stock" : "Damaged / Quarantine Stock")}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Restock Status:</span>
                    <span
                      className={`font-semibold ${
                        record.restocked ? "text-emerald-700" : "text-rose-700"
                      }`}
                    >
                      {record.restocked
                        ? "Restocked to Main Warehouse"
                        : "Quarantined (Excluded from sellable stock)"}
                    </span>
                  </div>
                  <div className="border-t border-slate-100 pt-1 text-[10px] text-slate-400">
                    Log Ref: {record.returnNo} in Inventory Movement Reports
                  </div>
                </div>
              </div>

              {/* 3. Customer Due & Ledger */}
              <div className="rounded-xl border border-slate-200/80 bg-white p-3 shadow-2xs">
                <div className="flex items-center gap-1.5 font-bold text-purple-700 mb-1.5">
                  <Wallet className="h-3.5 w-3.5" />
                  <span>Customer Ledger &amp; Due</span>
                </div>
                <div className="space-y-1 text-slate-600 text-[11px]">
                  <div className="flex justify-between">
                    <span>Previous Outstanding Due:</span>
                    <span className="font-semibold text-slate-900">
                      {formatCurrency(record.previousCustomerDue ?? 0)}
                    </span>
                  </div>
                  <div className="flex justify-between text-emerald-600">
                    <span>Return Adjustment:</span>
                    <span className="font-semibold">
                      {record.previousCustomerDue !== undefined && record.newCustomerDue !== undefined && record.previousCustomerDue > record.newCustomerDue
                        ? `Due Reduced: -${formatCurrency(record.previousCustomerDue - record.newCustomerDue)}`
                        : record.settlementType === "Due Deduction"
                        ? `-${formatCurrency(record.totalRefundAmount)}`
                        : "Settled via Refund"}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-slate-100 pt-1 font-bold text-purple-900">
                    <span>New Customer Due:</span>
                    <span>{formatCurrency(record.newCustomerDue ?? 0)}</span>
                  </div>
                </div>
              </div>

              {/* 4. Accounts & Cash Ledger */}
              <div className="rounded-xl border border-slate-200/80 bg-white p-3 shadow-2xs">
                <div className="flex items-center gap-1.5 font-bold text-amber-700 mb-1.5">
                  <Banknote className="h-3.5 w-3.5" />
                  <span>Accounts &amp; Cashflow</span>
                </div>
                <div className="space-y-1 text-slate-600 text-[11px]">
                  <div className="flex justify-between">
                    <span>Payment Channel:</span>
                    <span className="font-semibold text-slate-900">
                      {record.refundAccount || record.settlementType}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Cashflow Impact:</span>
                    <span className="font-semibold text-slate-900">
                      {record.settlementType === "Cash Refund" || record.settlementType === "bKash/Bank Refund"
                        ? `Outflow: -${formatCurrency(record.totalRefundAmount)}`
                        : record.settlementType === "Customer Credit"
                        ? "Credit Note (No Drawer Outflow)"
                        : "Due Adjusted"}
                    </span>
                  </div>
                  <div className="border-t border-slate-100 pt-1 text-[10px] text-slate-400">
                    Audited &amp; Approved by: {record.approvedBy || "Store Manager"}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Notes */}
          {record.notes && (
            <div className="rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-600">
              <span className="font-semibold text-slate-900 block mb-0.5">Remarks / Audit Note:</span>
              <p>{record.notes}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-6 py-3.5">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-100"
          >
            <Printer className="h-3.5 w-3.5" />
            Print Return Voucher
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
