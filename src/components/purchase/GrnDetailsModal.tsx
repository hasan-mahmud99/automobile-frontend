"use client";

import {
  AlertTriangle,
  Ban,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileDown,
  Package,
  PackageCheck,
  Printer,
  ShoppingBag,
  Truck,
  Warehouse,
  X,
} from "lucide-react";
import type { GoodsReceivedRecord } from "@/data/goodsReceived";
import GrnStatusBadge from "@/components/purchase/GrnStatusBadge";
import { formatCurrency } from "@/lib/currency";
import { printGrnSlip } from "@/lib/printGrn";

interface GrnDetailsModalProps {
  record: GoodsReceivedRecord | null;
  isOpen: boolean;
  onClose: () => void;
  onCancel?: (record: GoodsReceivedRecord) => void;
  onReceiveRemaining?: (poNo: string) => void;
}

export default function GrnDetailsModal({
  record,
  isOpen,
  onClose,
  onCancel,
  onReceiveRemaining,
}: GrnDetailsModalProps) {
  if (!isOpen || !record) return null;

  const totalQuantity = record.items.reduce((sum, item) => sum + item.quantity, 0);
  const totalMissing = record.totalMissingUnits ?? record.items.reduce((sum, item) => sum + (item.missingQty || 0), 0);
  const totalOrdered = record.totalOrderedUnits ?? record.items.reduce((sum, item) => sum + (item.orderedQty || item.quantity + (item.missingQty || 0)), 0);
  const isPartial = record.status === "Partial" || totalMissing > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="flex h-[90vh] w-full max-w-4xl flex-col rounded-2xl border border-slate-100 bg-white p-5 sm:p-6 shadow-2xl animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 shadow-inner">
              <ClipboardList className="h-6 w-6" strokeWidth={2} />
            </span>
            <div>
              <div className="flex items-center gap-2.5">
                <h3 className="text-xl font-bold font-mono tracking-tight text-slate-900">
                  {record.grnNo}
                </h3>
                <GrnStatusBadge status={record.status} />
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                Against PO: <strong className="font-mono text-blue-600 font-semibold">{record.poNo}</strong> &bull; Received on {record.date}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" strokeWidth={2} />
          </button>
        </div>

        {/* Quick Info Grid */}
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Supplier</p>
            <p className="mt-1 text-sm font-bold text-slate-900 truncate" title={record.supplierName}>
              {record.supplierName}
            </p>
            <p className="text-[11px] font-mono text-slate-400">ID: {record.supplierId}</p>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Warehouse</p>
            <p className="mt-1 text-sm font-bold text-slate-900 truncate">{record.warehouse}</p>
            <p className="text-[11px] text-slate-400">Received by: {record.receivedBy}</p>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Total Items</p>
            <p className="mt-1 text-sm font-bold text-blue-600">
              {record.items.length} items
            </p>
            <p className="text-[11px] text-slate-400">{totalQuantity} units verified</p>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Total Value</p>
            <p className="mt-1 text-base font-bold text-emerald-600">
              {formatCurrency(record.totalValue)}
            </p>
            <p className="text-[11px] text-emerald-700/70 font-medium">Inventory Valued</p>
          </div>
        </div>

        {/* Payment & Settlement Summary */}
        {record.paymentStatus && (
          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 text-xs">
            <div className="flex items-center gap-3">
              <span className={`inline-block rounded-md px-2.5 py-1 text-xs font-bold border ${
                record.paymentStatus === "Paid"
                  ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                  : record.paymentStatus === "Partial"
                  ? "bg-amber-100 text-amber-800 border-amber-300"
                  : "bg-rose-100 text-rose-800 border-rose-300"
              }`}>
                Payment: {record.paymentStatus === "Paid" ? "Paid in Full" : record.paymentStatus === "Partial" ? "Partially Paid" : "Credit / Due"}
              </span>
              <span className="text-slate-600">
                Paid: <strong className="text-slate-900 font-mono">{formatCurrency(record.paidAmount || 0)}</strong>
              </span>
              {(record.dueAmount || 0) > 0 && (
                <span className="text-rose-600 font-semibold">
                  Due: <strong className="font-mono">{formatCurrency(record.dueAmount || 0)}</strong>
                </span>
              )}
            </div>
            <div className="text-slate-500 text-[11px]">
              {record.paymentAccount && record.paymentAccount !== "N/A" && (
                <span>Account: <strong className="text-slate-700">{record.paymentAccount}</strong> ({record.paymentMethod})</span>
              )}
            </div>
          </div>
        )}

        {/* Partial Delivery Notice Banner */}
        {isPartial && (
          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-xs">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
                <AlertTriangle className="h-4 w-4" />
              </span>
              <div>
                <p className="font-bold text-amber-900">
                  Partial Shipment Received — {totalMissing} units unfulfilled from PO {record.poNo}
                </p>
                <p className="text-amber-700 text-[11px] mt-0.5">
                  This shipment received {totalQuantity} of {totalOrdered} ordered units. {totalMissing} units remain missing / unfulfilled.
                </p>
              </div>
            </div>
            {onReceiveRemaining && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onReceiveRemaining(record.poNo);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-3.5 py-1.5 font-semibold text-white shadow-sm hover:bg-amber-700 transition active:scale-95 cursor-pointer text-xs"
              >
                <PackageCheck className="h-4 w-4" />
                Receive Remaining Items
              </button>
            )}
          </div>
        )}

        {/* Received Products Table */}
        <div className="mt-4 flex-1 overflow-y-auto rounded-xl border border-slate-100">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="sticky top-0 z-10 border-b border-slate-100 bg-slate-50/90 backdrop-blur text-xs font-semibold text-slate-500">
              <tr>
                <th className="py-2.5 pl-4 pr-2">#</th>
                <th className="py-2.5 px-3">Product Name</th>
                <th className="py-2.5 px-3">SKU / Code</th>
                <th className="py-2.5 px-3 text-center">Ordered Qty</th>
                <th className="py-2.5 px-3 text-center">Qty Received</th>
                <th className="py-2.5 px-3 text-center">Missing / Shortfall</th>
                <th className="py-2.5 px-3 text-right">Unit Cost (৳)</th>
                <th className="py-2.5 pr-4 text-right">Line Total (৳)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {record.items.map((item, index) => {
                const Icon = item.icon;
                const lineTotal = item.quantity * item.unitCost;
                const itemOrdered = item.orderedQty ?? (item.quantity + (item.missingQty || 0));
                const itemMissing = item.missingQty ?? Math.max(0, itemOrdered - item.quantity);

                return (
                  <tr key={item.id} className="hover:bg-slate-50/60 transition">
                    <td className="py-3 pl-4 pr-2 font-mono text-xs text-slate-400">{index + 1}</td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${item.iconClassName}`}
                        >
                          <Icon className="h-4 w-4" strokeWidth={1.75} />
                        </span>
                        <span className="font-semibold text-slate-900">{item.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-3 font-mono text-xs text-slate-500">{item.productId.toUpperCase()}</td>
                    <td className="py-3 px-3 text-center font-semibold text-slate-700">
                      {itemOrdered}
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span className="inline-block rounded-lg bg-emerald-50 px-2.5 py-1 font-bold text-emerald-700">
                        {item.quantity}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center">
                      {itemMissing > 0 ? (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700 border border-amber-200">
                          <AlertTriangle className="h-3 w-3 text-amber-600" />
                          {itemMissing} missing
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                          <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                          0 missing
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-right font-medium text-slate-700">
                      {item.unitCost.toLocaleString("en-US")}
                    </td>
                    <td className="py-3 pr-4 text-right font-bold text-slate-900">
                      {formatCurrency(lineTotal)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Footer Actions */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3.5">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Truck className="h-4 w-4 text-slate-400" />
            <span>Goods confirmed received into <strong className="text-slate-700">{record.warehouse}</strong></span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => printGrnSlip(record)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 active:scale-95"
            >
              <Printer className="h-4 w-4 text-slate-500" />
              Print Voucher
            </button>

            <button
              type="button"
              onClick={() => printGrnSlip(record)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 active:scale-95"
            >
              <FileDown className="h-4 w-4 text-slate-500" />
              Download PDF
            </button>

            {onCancel && record.status !== "Cancelled" && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onCancel(record);
                }}
                className="flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-100 active:scale-95"
              >
                <Ban className="h-4 w-4" />
                Cancel GRN
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 active:scale-95"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
