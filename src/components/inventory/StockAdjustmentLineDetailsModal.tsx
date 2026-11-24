"use client";

import {
  AlertCircle,
  Box,
  CheckCircle2,
  DollarSign,
  Eye,
  Package,
  Pencil,
  Tag,
  TrendingDown,
  TrendingUp,
  X,
} from "lucide-react";
import type { StockAdjustmentLineItem } from "@/data/stockAdjustment";
import { formatCurrency, formatNumber } from "@/lib/currency";

interface StockAdjustmentLineDetailsModalProps {
  line: StockAdjustmentLineItem | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit?: (line: StockAdjustmentLineItem) => void;
}

export default function StockAdjustmentLineDetailsModal({
  line,
  isOpen,
  onClose,
  onEdit,
}: StockAdjustmentLineDetailsModalProps) {
  if (!isOpen || !line) return null;

  const Icon = typeof line.icon === "function" || typeof line.icon === "object" ? line.icon : Box;
  const isNegative = line.adjustmentQty < 0;
  const newStock = Math.max(0, line.currentStock + line.adjustmentQty);
  const totalValue = Math.abs(line.adjustmentQty) * line.unitCost;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close dialog"
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs cursor-pointer"
      />

      {/* Dialog */}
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
              <h2 className="text-base font-bold text-slate-900">Adjustment Line Details</h2>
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
          {/* Product Banner */}
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
              Adjusted Part
            </span>
            <p className="text-base font-extrabold text-slate-900">{line.name}</p>
            <div className="mt-1.5 flex items-center gap-2 text-xs text-slate-500 flex-wrap">
              <span className="font-mono bg-white border border-slate-200 px-2 py-0.5 rounded font-bold text-slate-700">
                {line.code}
              </span>
              <span>•</span>
              <span className="text-slate-600">{line.category || "Inventory Item"}</span>
              <span>•</span>
              <span
                className={`inline-flex items-center gap-1 font-semibold rounded-full px-2 py-0.5 text-[11px] ${
                  isNegative
                    ? "bg-rose-50 text-rose-700 border border-rose-200"
                    : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                }`}
              >
                {isNegative ? (
                  <TrendingDown className="h-3 w-3" strokeWidth={2.5} />
                ) : (
                  <TrendingUp className="h-3 w-3" strokeWidth={2.5} />
                )}
                {isNegative ? "Stock Deduction" : "Stock Addition"}
              </span>
            </div>
          </div>

          {/* Stock Quantities Grid */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-xl border border-slate-100 bg-white p-3 text-center shadow-xs">
              <span className="text-[11px] font-medium text-slate-400 block">Current Stock</span>
              <span className="text-base font-bold text-slate-700 mt-0.5 block">
                {formatNumber(line.currentStock)} {line.unit || "pcs"}
              </span>
            </div>
            <div
              className={`rounded-xl border p-3 text-center shadow-xs ${
                isNegative
                  ? "border-rose-200 bg-rose-50/60 text-rose-700"
                  : "border-emerald-200 bg-emerald-50/60 text-emerald-700"
              }`}
            >
              <span className="text-[11px] font-semibold block">Adjustment Qty</span>
              <span className="text-base font-extrabold mt-0.5 block">
                {line.adjustmentQty > 0 ? `+${line.adjustmentQty}` : line.adjustmentQty} {line.unit || "pcs"}
              </span>
            </div>
            <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-3 text-center shadow-xs">
              <span className="text-[11px] font-semibold text-blue-600 block">New Resulting Stock</span>
              <span className="text-base font-extrabold text-blue-800 mt-0.5 block">
                {formatNumber(newStock)} {line.unit || "pcs"}
              </span>
            </div>
          </div>

          {/* Financials Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-100 bg-white p-3.5 shadow-xs">
              <span className="text-[11px] font-medium text-slate-400 block uppercase">Unit Cost</span>
              <span className="text-base font-extrabold text-slate-900 mt-1 block">
                {formatCurrency(line.unitCost)}
              </span>
              <span className="text-[10px] text-slate-400 block mt-0.5">Recorded unit valuation</span>
            </div>
            <div className="rounded-xl border border-slate-100 bg-white p-3.5 shadow-xs">
              <span className="text-[11px] font-medium text-slate-400 block uppercase">Total Impact Value</span>
              <span className="text-base font-extrabold text-slate-900 mt-1 block">
                {formatCurrency(totalValue)}
              </span>
              <span className="text-[10px] text-slate-400 block mt-0.5">
                |{line.adjustmentQty}| × {formatCurrency(line.unitCost)}
              </span>
            </div>
          </div>

          {/* Reason and Warehouse Details */}
          <div className="rounded-xl border border-slate-100 bg-white p-4 space-y-2.5 shadow-xs">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 font-medium">Adjustment Reason</span>
              <span className="font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded">
                {line.reason || "Stock Count Correction"}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 font-medium">Measurement Unit</span>
              <span className="font-semibold text-slate-700 uppercase">{line.unit || "pcs"}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 font-medium">Inventory Impact</span>
              <span className={`font-bold ${isNegative ? "text-rose-600" : "text-emerald-600"}`}>
                {isNegative
                  ? `Decreases on-hand inventory by ${Math.abs(line.adjustmentQty)}`
                  : `Increases on-hand inventory by ${line.adjustmentQty}`}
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
              <span>Edit This Line</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
