"use client";

import { CheckCircle2, Eye, Printer, Undo2, X } from "lucide-react";
import type { PurchaseReturnRecord } from "@/data/returns";
import { formatCurrency } from "@/lib/currency";

interface PurchaseReturnDetailsModalProps {
  record: PurchaseReturnRecord | null;
  onClose: () => void;
}

export default function PurchaseReturnDetailsModal({
  record,
  onClose,
}: PurchaseReturnDetailsModalProps) {
  if (!record) return null;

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
        aria-label="Purchase Return Debit Note"
        className="relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Undo2 className="h-4 w-4" strokeWidth={2.25} />
            </span>
            <div>
              <h2 className="text-lg font-bold text-slate-900">{record.returnNo}</h2>
              <p className="text-xs text-slate-500">Supplier Return Debit Note</p>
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

        <div className="overflow-y-auto p-6 space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4 text-xs">
            <div>
              <span className="text-slate-400 block">Date</span>
              <span className="font-semibold text-slate-900">{record.date}</span>
            </div>
            <div>
              <span className="text-slate-400 block">Purchase Order</span>
              <span className="font-semibold text-blue-600">{record.poNo}</span>
            </div>
            <div>
              <span className="text-slate-400 block">Supplier</span>
              <span className="font-semibold text-slate-900">{record.supplierName}</span>
            </div>
            <div>
              <span className="text-slate-400 block">Status</span>
              <span className="font-semibold text-emerald-600">{record.status}</span>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
              Returned Items to Vendor
            </h3>
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
                  <tr>
                    <th className="py-2.5 px-3">Item / SKU</th>
                    <th className="py-2.5 px-3 text-right">Unit Cost</th>
                    <th className="py-2.5 px-3 text-center">Qty Returned</th>
                    <th className="py-2.5 px-3">Reason</th>
                    <th className="py-2.5 px-3 text-right">Debit Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {record.items.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50">
                      <td className="py-2.5 px-3">
                        <span className="font-medium text-slate-800 block">{item.productName}</span>
                        <span className="text-[11px] text-slate-400">{item.sku}</span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-medium text-slate-700">
                        {formatCurrency(item.unitCost)}
                      </td>
                      <td className="py-2.5 px-3 text-center font-bold text-amber-600">
                        {item.returnQuantity} pcs
                      </td>
                      <td className="py-2.5 px-3 text-slate-600">{item.reason}</td>
                      <td className="py-2.5 px-3 text-right font-bold text-slate-900">
                        {formatCurrency(item.returnQuantity * item.unitCost)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex justify-between items-center rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div>
              <span className="text-xs text-slate-500">Stock Decrement:</span>
              <span className="ml-2 text-xs font-semibold text-slate-800">
                Inventory balance deducted & verified
              </span>
            </div>
            <div className="text-right">
              <span className="text-xs text-slate-500 mr-2">Total Debit Note Value:</span>
              <span className="text-lg font-bold text-emerald-700">
                {formatCurrency(record.totalDebitAmount)}
              </span>
            </div>
          </div>

          {record.notes && (
            <div className="rounded-xl border border-slate-100 bg-white p-3 text-xs text-slate-600">
              <span className="font-semibold text-slate-800 block mb-0.5">Notes:</span>
              <p>{record.notes}</p>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-6 py-3.5">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-100"
          >
            <Printer className="h-3.5 w-3.5" />
            Print Debit Note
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
