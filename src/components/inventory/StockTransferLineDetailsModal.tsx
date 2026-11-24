"use client";

import {
  ArrowLeftRight,
  ArrowRight,
  Box,
  Eye,
  Package,
  Pencil,
  Tag,
  Warehouse,
  X,
} from "lucide-react";
import type { StockTransferLineItem, Warehouse as WarehouseName } from "@/data/stockTransfer";
import { formatCurrency, formatNumber } from "@/lib/currency";

interface StockTransferLineDetailsModalProps {
  line: StockTransferLineItem | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit?: (line: StockTransferLineItem) => void;
  fromWarehouse?: WarehouseName | string;
  toWarehouse?: WarehouseName | string;
}

export default function StockTransferLineDetailsModal({
  line,
  isOpen,
  onClose,
  onEdit,
  fromWarehouse = "Main Warehouse",
  toWarehouse = "Service Center Warehouse",
}: StockTransferLineDetailsModalProps) {
  if (!isOpen || !line) return null;

  const Icon = typeof line.icon === "function" || typeof line.icon === "object" ? line.icon : Box;
  const remaining = Math.max(0, line.availableStock - line.quantity);
  const totalValue = line.quantity * line.unitCost;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close dialog"
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs cursor-pointer"
      />

      {/* Modal Dialog */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Details for ${line.name}`}
        className="relative flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl animate-in fade-in"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <span
              className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                line.iconClassName || "bg-blue-50 text-blue-600"
              }`}
            >
              <Icon className="h-5 w-5" strokeWidth={1.75} />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900">Transfer Item Details</h2>
              <p className="text-xs text-slate-500 font-mono">{line.code}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
          >
            <X className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {/* Part Banner */}
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
              Part Description
            </span>
            <p className="text-base font-extrabold text-slate-900">{line.name}</p>
            <div className="mt-1.5 flex items-center gap-2 text-xs text-slate-500 flex-wrap">
              <span className="font-mono bg-white border border-slate-200 px-2 py-0.5 rounded font-bold text-slate-700">
                {line.code}
              </span>
              <span>•</span>
              <span>{line.category || "Bike Parts"}</span>
              <span>•</span>
              <span>{line.brand || "General"}</span>
            </div>
          </div>

          {/* Transfer Route */}
          <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-3.5">
            <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider block mb-1">
              Warehouse Transit Route
            </span>
            <div className="flex items-center justify-between text-xs font-bold text-slate-800">
              <div className="flex items-center gap-1.5">
                <Warehouse className="h-3.5 w-3.5 text-slate-500" />
                <span>{fromWarehouse}</span>
              </div>
              <ArrowRight className="h-4 w-4 text-blue-500" strokeWidth={2.5} />
              <div className="flex items-center gap-1.5 text-blue-700">
                <Warehouse className="h-3.5 w-3.5 text-blue-600" />
                <span>{toWarehouse}</span>
              </div>
            </div>
          </div>

          {/* Quantities Grid */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-xl border border-slate-100 bg-white p-3 text-center shadow-xs">
              <span className="text-[11px] font-medium text-slate-400 block">Available (From)</span>
              <span className="text-base font-bold text-slate-700 mt-0.5 block">
                {formatNumber(line.availableStock)} {line.unit || "pcs"}
              </span>
            </div>
            <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-3 text-center shadow-xs">
              <span className="text-[11px] font-semibold text-blue-600 block">Transferring</span>
              <span className="text-base font-extrabold text-blue-700 mt-0.5 block">
                {formatNumber(line.quantity)} {line.unit || "pcs"}
              </span>
            </div>
            <div className="rounded-xl border border-slate-100 bg-white p-3 text-center shadow-xs">
              <span className="text-[11px] font-medium text-slate-400 block">Remaining (From)</span>
              <span className="text-base font-bold text-emerald-700 mt-0.5 block">
                {formatNumber(remaining)} {line.unit || "pcs"}
              </span>
            </div>
          </div>

          {/* Pricing Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-100 bg-white p-3.5 shadow-xs">
              <span className="text-[11px] font-medium text-slate-400 block uppercase">Unit Cost</span>
              <span className="text-base font-extrabold text-slate-900 mt-1 block">
                {formatCurrency(line.unitCost)}
              </span>
              <span className="text-[10px] text-slate-400 block mt-0.5">Recorded transit valuation</span>
            </div>
            <div className="rounded-xl border border-slate-100 bg-white p-3.5 shadow-xs">
              <span className="text-[11px] font-medium text-slate-400 block uppercase">Total Transfer Value</span>
              <span className="text-base font-extrabold text-slate-900 mt-1 block">
                {formatCurrency(totalValue)}
              </span>
              <span className="text-[10px] text-slate-400 block mt-0.5">
                {line.quantity} × {formatCurrency(line.unitCost)}
              </span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 bg-slate-50/50 px-6 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Close
          </button>
          {onEdit && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(line);
              }}
              className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs shadow-blue-200 hover:bg-blue-700 cursor-pointer"
            >
              <Pencil className="h-3.5 w-3.5" strokeWidth={2} />
              <span>Edit Transfer Item</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
