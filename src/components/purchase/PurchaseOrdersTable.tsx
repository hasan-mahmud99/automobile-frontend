"use client";

import { Edit3, Eye, PackageSearch, Plus, Trash2, Truck } from "lucide-react";
import Link from "next/link";
import {
  computePoItemCount,
  computePoTotal,
  computePoTotalQty,
  type PurchaseOrderRecord,
  type PurchaseOrderStatus,
} from "@/data/purchaseOrders";
import { formatCurrency } from "@/lib/currency";

interface PurchaseOrdersTableProps {
  orders: PurchaseOrderRecord[];
  onView: (po: PurchaseOrderRecord) => void;
  onDelete: (po: PurchaseOrderRecord) => void;
  onCreateClick?: () => void;
  onReceive?: (po: PurchaseOrderRecord) => void;
  onEdit?: (po: PurchaseOrderRecord) => void;
}

const statusTone: Record<PurchaseOrderStatus, string> = {
  Approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Pending: "bg-amber-50 text-amber-700 border-amber-200",
  "Partially Received": "bg-blue-50 text-blue-700 border-blue-200",
  Completed: "bg-purple-50 text-purple-700 border-purple-200",
  Cancelled: "bg-rose-50 text-rose-700 border-rose-200",
};

export default function PurchaseOrdersTable({
  orders,
  onView,
  onDelete,
  onCreateClick,
  onReceive,
  onEdit,
}: PurchaseOrdersTableProps) {
  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-100 bg-white py-16 text-center shadow-sm">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400">
          <PackageSearch className="h-7 w-7" strokeWidth={1.5} />
        </span>
        <h3 className="mt-3 text-base font-bold text-slate-800">No Purchase Orders Found</h3>
        <p className="max-w-xs text-sm text-slate-400 mt-1">
          No purchase orders match your filter criteria. Try clearing filters or create a new order.
        </p>
        {onCreateClick ? (
          <button
            type="button"
            onClick={onCreateClick}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-200 hover:bg-blue-700 transition"
          >
            <Plus className="h-4 w-4" strokeWidth={2.5} />
            Create Purchase Order
          </button>
        ) : (
          <Link
            href="/purchase"
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-200 hover:bg-blue-700 transition"
          >
            <Plus className="h-4 w-4" strokeWidth={2.5} />
            Create Purchase Order
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[840px] border-collapse text-sm">
          <thead className="bg-slate-50/80 text-left text-xs font-semibold text-slate-500 border-b border-slate-100">
            <tr>
              <th className="py-3.5 pl-5 pr-2">#</th>
              <th className="py-3.5 pr-3">PO Number</th>
              <th className="py-3.5 pr-3">Supplier</th>
              <th className="py-3.5 pr-3">Order Date</th>
              <th className="py-3.5 pr-3">Expected Delivery</th>
              <th className="py-3.5 pr-3">Items / Qty</th>
              <th className="py-3.5 pr-3 text-right">Total Amount (৳)</th>
              <th className="py-3.5 pr-3 text-center">Status</th>
              <th className="py-3.5 pr-5 text-right font-semibold whitespace-nowrap min-w-[150px]">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {orders.map((po, index) => {
              const totalAmount = computePoTotal(po.lines);
              const itemCount = computePoItemCount(po.lines);
              const totalQty = computePoTotalQty(po.lines);

              return (
                <tr key={po.id} className="transition hover:bg-slate-50/60">
                  <td className="py-3.5 pl-5 pr-2 font-mono text-xs text-slate-400">{index + 1}</td>

                  {/* PO Number */}
                  <td className="py-3.5 pr-3">
                    <button
                      type="button"
                      onClick={() => onView(po)}
                      className="font-mono font-bold text-blue-600 hover:underline"
                    >
                      {po.poNo}
                    </button>
                  </td>

                  {/* Supplier */}
                  <td className="py-3.5 pr-3">
                    <div className="flex items-center gap-2">
                      <span className="text-base">{po.supplierCountryFlag || "🏢"}</span>
                      <span className="font-semibold text-slate-900">{po.supplierName}</span>
                    </div>
                  </td>

                  {/* Dates */}
                  <td className="py-3.5 pr-3 text-slate-600">{po.poDate}</td>
                  <td className="py-3.5 pr-3 text-slate-600">{po.expectedDelivery}</td>

                  {/* Items / Qty */}
                  <td className="py-3.5 pr-3">
                    <span className="text-slate-800 font-medium">
                      {itemCount} items
                    </span>
                    <span className="text-xs text-slate-400 ml-1">({totalQty} pcs)</span>
                  </td>

                  {/* Total Amount */}
                  <td className="py-3.5 pr-3 text-right font-bold text-slate-900">
                    {formatCurrency(totalAmount)}
                  </td>

                  {/* Status Badge */}
                  <td className="py-3.5 pr-3 text-center">
                    <span
                      className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                        statusTone[po.status] || "bg-slate-50 text-slate-700 border-slate-200"
                      }`}
                    >
                      {po.status}
                    </span>
                  </td>

                  {/* Action Column */}
                  <td className="py-3.5 pr-5 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5">
                      {/* View */}
                      <button
                        type="button"
                        onClick={() => onView(po)}
                        title={`View ${po.poNo} details`}
                        aria-label={`View ${po.poNo}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition hover:bg-blue-100 hover:scale-105 active:scale-95 cursor-pointer"
                      >
                        <Eye className="h-4 w-4" strokeWidth={2} />
                      </button>

                      {/* Receive Goods */}
                      {onReceive && (
                        <button
                          type="button"
                          onClick={() => {
                            if (po.status !== "Completed" && po.status !== "Cancelled") {
                              onReceive(po);
                            }
                          }}
                          disabled={po.status === "Completed" || po.status === "Cancelled"}
                          title={
                            po.status === "Completed"
                              ? "All goods received (Completed)"
                              : po.status === "Cancelled"
                              ? "Order is cancelled"
                              : `Receive stock for ${po.poNo}`
                          }
                          aria-label={`Receive goods for ${po.poNo}`}
                          className={`flex h-8 w-8 items-center justify-center rounded-lg transition ${
                            po.status === "Completed" || po.status === "Cancelled"
                              ? "bg-slate-100 text-slate-300 cursor-not-allowed"
                              : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100 hover:scale-105 active:scale-95 cursor-pointer"
                          }`}
                        >
                          <Truck className="h-4 w-4" strokeWidth={2} />
                        </button>
                      )}

                      {/* Edit */}
                      {onEdit && (
                        <button
                          type="button"
                          onClick={() => onEdit(po)}
                          title={`Edit ${po.poNo}`}
                          aria-label={`Edit ${po.poNo}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600 transition hover:bg-amber-100 hover:scale-105 active:scale-95 cursor-pointer"
                        >
                          <Edit3 className="h-4 w-4" strokeWidth={2} />
                        </button>
                      )}

                      {/* Delete */}
                      <button
                        type="button"
                        onClick={() => onDelete(po)}
                        title={`Delete ${po.poNo}`}
                        aria-label={`Delete ${po.poNo}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600 transition hover:bg-rose-100 hover:scale-105 active:scale-95 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={2} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Table Footer Summary */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/70 px-5 py-3 text-xs text-slate-500">
        <p>
          Showing <strong className="font-semibold text-slate-800">{orders.length}</strong> purchase {orders.length === 1 ? "order" : "orders"}
        </p>
        <p>
          Total Filtered Value:{" "}
          <strong className="font-semibold text-slate-800">
            {formatCurrency(orders.reduce((sum, po) => sum + computePoTotal(po.lines), 0))}
          </strong>
        </p>
      </div>
    </div>
  );
}
