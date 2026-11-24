"use client";

import { CheckCircle2, Clock, Edit3, Eye, Package, Printer, ShoppingBag, Truck, Warehouse, X } from "lucide-react";
import Link from "next/link";
import { computePoTotal, computePoTotalQty, type PurchaseOrderRecord } from "@/data/purchaseOrders";
import { formatCurrency } from "@/lib/currency";

interface PurchaseOrderDetailsModalProps {
  po: PurchaseOrderRecord | null;
  onClose: () => void;
  onReceiveStock?: (po: PurchaseOrderRecord) => void;
  onEditOrder?: (po: PurchaseOrderRecord) => void;
}

const statusTone = {
  Approved: "bg-emerald-100 text-emerald-800 border-emerald-200",
  Pending: "bg-amber-100 text-amber-800 border-amber-200",
  "Partially Received": "bg-blue-100 text-blue-800 border-blue-200",
  Completed: "bg-purple-100 text-purple-800 border-purple-200",
  Cancelled: "bg-rose-100 text-rose-800 border-rose-200",
};

export default function PurchaseOrderDetailsModal({
  po,
  onClose,
  onReceiveStock,
  onEditOrder,
}: PurchaseOrderDetailsModalProps) {
  if (!po) return null;

  const totalAmount = computePoTotal(po.lines);
  const totalQty = computePoTotalQty(po.lines);
  const totalReceivedQty = po.lines.reduce((sum, l) => sum + l.alreadyReceivedQty, 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="flex h-[90vh] w-full max-w-4xl flex-col rounded-2xl border border-slate-100 bg-white p-6 shadow-2xl animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <ShoppingBag className="h-6 w-6" strokeWidth={1.75} />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-slate-900">{po.poNo}</h3>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                    statusTone[po.status] || "bg-slate-100 text-slate-700"
                  }`}
                >
                  {po.status}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Supplier: <strong className="text-slate-700">{po.supplierName}</strong> {po.supplierCountryFlag} ·
                Ordered: {po.poDate} · Expected: {po.expectedDelivery}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" strokeWidth={2} />
          </button>
        </div>

        {/* Quick Summary Cards */}
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-center">
            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Line Items</p>
            <p className="mt-1 text-base font-bold text-slate-900">{po.lines.length} items</p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-center">
            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Ordered Qty</p>
            <p className="mt-1 text-base font-bold text-slate-900">{totalQty} pcs</p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-center">
            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Received Qty</p>
            <p className="mt-1 text-base font-bold text-blue-600">
              {totalReceivedQty} / {totalQty} pcs
            </p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-center">
            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Total Value</p>
            <p className="mt-1 text-base font-bold text-emerald-600">{formatCurrency(totalAmount)}</p>
          </div>
        </div>

        {/* Line Items Table */}
        <div className="mt-4 flex-1 overflow-y-auto rounded-xl border border-slate-100">
          <table className="w-full border-collapse text-sm">
            <thead className="sticky top-0 bg-slate-50 text-left text-xs font-semibold text-slate-500 border-b border-slate-100">
              <tr>
                <th className="py-2.5 pl-4 pr-3">Product</th>
                <th className="py-2.5 pr-3">SKU</th>
                <th className="py-2.5 pr-3 text-right">Unit Cost</th>
                <th className="py-2.5 pr-3 text-center">Ordered</th>
                <th className="py-2.5 pr-3 text-center">Received</th>
                <th className="py-2.5 pr-4 text-right">Total Cost</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {po.lines.map((line) => {
                const Icon = line.icon;
                const lineTotal = line.orderedQty * line.unitCost;
                const isFullyReceived = line.alreadyReceivedQty >= line.orderedQty;

                return (
                  <tr key={line.productId} className="hover:bg-slate-50/60 transition">
                    <td className="py-2.5 pl-4 pr-3">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${line.iconClassName}`}
                        >
                          <Icon className="h-4 w-4" strokeWidth={1.5} />
                        </span>
                        <span className="font-semibold text-slate-900">{line.name}</span>
                      </div>
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-xs text-slate-500">{line.code}</td>
                    <td className="py-2.5 pr-3 text-right font-medium text-slate-700">
                      {formatCurrency(line.unitCost)}
                    </td>
                    <td className="py-2.5 pr-3 text-center font-bold text-slate-900">{line.orderedQty}</td>
                    <td className="py-2.5 pr-3 text-center font-semibold">
                      <span
                        className={
                          isFullyReceived
                            ? "text-emerald-600"
                            : line.alreadyReceivedQty > 0
                            ? "text-blue-600"
                            : "text-slate-400"
                        }
                      >
                        {line.alreadyReceivedQty}
                      </span>
                    </td>
                    <td className="py-2.5 pr-4 text-right font-bold text-slate-900">
                      {formatCurrency(lineTotal)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Warehouse className="h-4 w-4" />
            <span>Warehouse: <strong className="text-slate-700">{po.warehouse}</strong></span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (typeof window !== "undefined") {
                  window.print();
                }
              }}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Printer className="h-4 w-4 text-slate-500" />
              Print
            </button>
            {onEditOrder && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEditOrder(po);
                }}
                className="flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-sm font-semibold text-amber-700 hover:bg-amber-100"
              >
                <Edit3 className="h-4 w-4" />
                Edit Order
              </button>
            )}
            {onReceiveStock && po.status !== "Completed" && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onReceiveStock(po);
                }}
                className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-emerald-200 hover:bg-emerald-700"
              >
                <Truck className="h-4 w-4" strokeWidth={2} />
                Receive Stock
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
