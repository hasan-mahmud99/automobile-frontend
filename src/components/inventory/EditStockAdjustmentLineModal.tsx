"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  Box,
  Check,
  CheckCircle2,
  Package,
  Pencil,
  TrendingDown,
  TrendingUp,
  X,
} from "lucide-react";
import {
  adjustmentReasons,
  type AdjustmentReason,
  type StockAdjustmentLineItem,
} from "@/data/stockAdjustment";
import { formatCurrency, formatNumber } from "@/lib/currency";

interface EditStockAdjustmentLineModalProps {
  line: StockAdjustmentLineItem | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedLine: StockAdjustmentLineItem) => void;
}

export default function EditStockAdjustmentLineModal({
  line,
  isOpen,
  onClose,
  onSave,
}: EditStockAdjustmentLineModalProps) {
  const [direction, setDirection] = useState<"decrease" | "increase">("decrease");
  const [quantity, setQuantity] = useState("1");
  const [unitCost, setUnitCost] = useState("0");
  const [reason, setReason] = useState<AdjustmentReason>("Stock Count Correction");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && line) {
      setDirection(line.adjustmentQty < 0 ? "decrease" : "increase");
      setQuantity(Math.abs(line.adjustmentQty).toString());
      setUnitCost(line.unitCost.toString());
      setReason(
        (line.reason as AdjustmentReason) ||
          (line.adjustmentQty < 0 ? "Damaged Goods" : "Stock Count Correction")
      );
      setError(null);
    }
  }, [isOpen, line]);

  if (!isOpen || !line) return null;

  const Icon = typeof line.icon === "function" || typeof line.icon === "object" ? line.icon : Box;
  const parsedQty = Math.max(1, parseInt(quantity, 10) || 1);
  const parsedCost = Math.max(0, parseFloat(unitCost) || 0);
  const signedAdjustmentQty = direction === "decrease" ? -parsedQty : parsedQty;
  const resultingStock = line.currentStock + signedAdjustmentQty;
  const totalValue = parsedQty * parsedCost;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!line) return;

    if (parsedQty <= 0) {
      setError("Please enter a valid quantity greater than 0.");
      return;
    }

    if (parsedCost < 0) {
      setError("Please enter a valid unit cost.");
      return;
    }

    const updatedLine: StockAdjustmentLineItem = {
      ...line,
      adjustmentQty: signedAdjustmentQty,
      unitCost: parsedCost,
      reason,
    };

    onSave(updatedLine);
    onClose();
  }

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
        aria-label={`Edit ${line.name}`}
        className="relative flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl animate-in fade-in"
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
              <h2 className="text-base font-bold text-slate-900">Edit Adjustment Item</h2>
              <p className="text-xs text-slate-500 font-mono">
                {line.code} • {line.name}
              </p>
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

        {/* Content Form */}
        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {error && (
              <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Current Stock Snapshot */}
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                  Current On-Hand Stock
                </span>
                <span className="text-sm font-bold text-slate-900">
                  {formatNumber(line.currentStock)} {line.unit || "pcs"}
                </span>
              </div>
              <span className="text-xs font-mono bg-white border border-slate-200 px-2 py-1 rounded text-slate-600 font-semibold">
                SKU: {line.code}
              </span>
            </div>

            {/* Adjustment Type Direction */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Adjustment Type (Direction)
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setDirection("decrease")}
                  className={`flex items-center gap-2 rounded-xl border p-2.5 text-left transition cursor-pointer ${
                    direction === "decrease"
                      ? "border-rose-300 bg-rose-50/80 text-rose-900 ring-2 ring-rose-200"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <TrendingDown className="h-4 w-4 text-rose-600" />
                  <span className="text-xs font-bold">Decrease Stock (-)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDirection("increase")}
                  className={`flex items-center gap-2 rounded-xl border p-2.5 text-left transition cursor-pointer ${
                    direction === "increase"
                      ? "border-emerald-300 bg-emerald-50/80 text-emerald-900 ring-2 ring-emerald-200"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <TrendingUp className="h-4 w-4 text-emerald-600" />
                  <span className="text-xs font-bold">Increase Stock (+)</span>
                </button>
              </div>
            </div>

            {/* Quantity and Unit Cost */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="edit-adj-qty" className="block text-xs font-bold text-slate-700 mb-1">
                  Quantity *
                </label>
                <input
                  id="edit-adj-qty"
                  type="number"
                  min="1"
                  required
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                />
                <div className="flex gap-1 mt-1.5 flex-wrap">
                  {[1, 2, 5, 10].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setQuantity(amt.toString())}
                      className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 hover:bg-slate-200"
                    >
                      {amt}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="edit-adj-cost" className="block text-xs font-bold text-slate-700 mb-1">
                  Unit Cost (৳) *
                </label>
                <input
                  id="edit-adj-cost"
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  value={unitCost}
                  onChange={(e) => setUnitCost(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                />
                <p className="text-[10px] text-slate-400 mt-1">Cost per adjusted unit</p>
              </div>
            </div>

            {/* Adjustment Reason */}
            <div>
              <label htmlFor="edit-adj-reason" className="block text-xs font-bold text-slate-700 mb-1">
                Adjustment Reason *
              </label>
              <select
                id="edit-adj-reason"
                value={reason}
                onChange={(e) => setReason(e.target.value as AdjustmentReason)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
              >
                {adjustmentReasons.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            {/* Live Impact Preview */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2">
              <span className="text-[11px] font-bold text-slate-700 block">Stock Impact Preview</span>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg bg-white p-2 border border-slate-100">
                  <span className="block text-[10px] text-slate-400 font-medium">Current Stock</span>
                  <span className="block text-sm font-bold text-slate-800">{line.currentStock}</span>
                </div>
                <div
                  className={`rounded-lg p-2 border ${
                    direction === "decrease"
                      ? "bg-rose-50 border-rose-100 text-rose-700"
                      : "bg-emerald-50 border-emerald-100 text-emerald-700"
                  }`}
                >
                  <span className="block text-[10px] font-medium">Adjustment</span>
                  <span className="block text-sm font-extrabold">
                    {signedAdjustmentQty > 0 ? `+${signedAdjustmentQty}` : signedAdjustmentQty}
                  </span>
                </div>
                <div className="rounded-lg bg-white p-2 border border-slate-100">
                  <span className="block text-[10px] text-slate-400 font-medium">New Stock</span>
                  <span
                    className={`block text-sm font-extrabold ${
                      resultingStock < 0 ? "text-rose-600" : "text-blue-700"
                    }`}
                  >
                    {resultingStock}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-200/60">
                <span className="text-slate-500">Financial Impact:</span>
                <span className="font-bold text-slate-900">{formatCurrency(totalValue)}</span>
              </div>

              {resultingStock < 0 && (
                <p className="text-[11px] text-rose-600 font-medium flex items-center gap-1">
                  <AlertCircle className="h-3 w-3 shrink-0" />
                  Warning: Resulting stock will become negative ({resultingStock}).
                </p>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 bg-slate-50/50 px-6 py-3.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white shadow-xs shadow-blue-200 hover:bg-blue-700 cursor-pointer"
            >
              <Check className="h-4 w-4" strokeWidth={2.5} />
              <span>Save Changes</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
