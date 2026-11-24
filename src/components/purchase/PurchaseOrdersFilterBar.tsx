"use client";

import { RotateCcw, Search, X } from "lucide-react";
import ExportMenu from "@/components/common/ExportMenu";
import type { PurchaseOrderRecord } from "@/data/purchaseOrders";
import { initialSuppliers } from "@/data/suppliers";
import { computePoTotal, computePoTotalQty } from "@/data/purchaseOrders";

interface PurchaseOrdersFilterBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  status: string;
  onStatusChange: (value: string) => void;
  supplierId: string;
  onSupplierChange: (value: string) => void;
  orders: PurchaseOrderRecord[];
  onReset: () => void;
  isFiltered: boolean;
  onExported?: (format: "CSV" | "PDF") => void;
}

export default function PurchaseOrdersFilterBar({
  search,
  onSearchChange,
  status,
  onStatusChange,
  supplierId,
  onSupplierChange,
  orders,
  onReset,
  isFiltered,
  onExported,
}: PurchaseOrdersFilterBarProps) {
  return (
    <div className="relative z-20 rounded-2xl border border-slate-100 bg-white p-3.5 shadow-sm">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-3">
        {/* Dynamic Search Bar */}
        <div className="relative flex-1 min-w-[220px]">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            strokeWidth={2}
          />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by PO Number, Supplier name, or Product SKU..."
            aria-label="Search purchase orders"
            className="h-[42px] w-full rounded-xl border border-slate-200 bg-white pl-10 pr-9 text-sm text-slate-800 placeholder:text-slate-400 transition focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
              title="Clear search"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Order Status Select */}
        <div className="w-full sm:w-40 lg:w-44 shrink-0">
          <select
            id="po-status-filter"
            aria-label="Filter by order status"
            value={status}
            onChange={(e) => onStatusChange(e.target.value)}
            className="h-[42px] w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 transition focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
          >
            <option value="all">All Statuses</option>
            <option value="Approved">Approved</option>
            <option value="Pending">Pending</option>
            <option value="Partially Received">Partially Received</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        {/* Supplier Select */}
        <div className="w-full sm:w-44 lg:w-48 shrink-0">
          <select
            id="po-supplier-filter"
            aria-label="Filter by supplier"
            value={supplierId}
            onChange={(e) => onSupplierChange(e.target.value)}
            className="h-[42px] w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 transition focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
          >
            <option value="all">All Suppliers</option>
            {initialSuppliers.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        {/* Right side controls: Reset + Count + Export in the same single line */}
        <div className="flex items-center gap-2.5 shrink-0 justify-between sm:justify-end">
          {isFiltered && (
            <button
              type="button"
              onClick={onReset}
              title="Reset all filters"
              className="flex h-[42px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-800"
            >
              <RotateCcw className="h-4 w-4 text-slate-500" />
              <span>Reset</span>
            </button>
          )}

          <span className="hidden xl:inline-block text-xs text-slate-500 whitespace-nowrap px-1">
            Showing <strong className="font-semibold text-slate-800">{orders.length}</strong> {orders.length === 1 ? "order" : "orders"}
          </span>

          <ExportMenu
            filename="purchase_orders.csv"
            title="Purchase Orders Report"
            getCsvRows={() => [
              ["PO Number", "Supplier", "Date", "Expected Delivery", "Warehouse", "Items Count", "Total Qty", "Total Amount (BDT)", "Status"],
              ...orders.map((po) => [
                po.poNo,
                po.supplierName,
                po.poDate,
                po.expectedDelivery,
                po.warehouse,
                po.lines.length,
                computePoTotalQty(po.lines),
                computePoTotal(po.lines),
                po.status,
              ]),
            ]}
            onExported={onExported}
          />
        </div>
      </div>
    </div>
  );
}
