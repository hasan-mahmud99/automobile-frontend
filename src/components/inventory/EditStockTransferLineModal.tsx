"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  Box,
  Check,
  CheckCircle2,
  Package,
  Pencil,
  Warehouse,
  X,
} from "lucide-react";
import type { StockTransferLineItem, Warehouse as WarehouseName } from "@/data/stockTransfer";
import { formatCurrency, formatNumber } from "@/lib/currency";

interface EditStockTransferLineModalProps {
  line: StockTransferLineItem | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedLine: StockTransferLineItem) => void;
  fromWarehouse?: WarehouseName | string;
}

export default function EditStockTransferLineModal({
  line,
  isOpen,
  onClose,
  onSave,
  fromWarehouse = "Main Warehouse",
}: EditStockTransferLineModalProps) {
  const [quantity, setQuantity] = useState("1");
  const [unitCost, setUnitCost] = useState("0");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && line) {
      setQuantity(line.quantity.toString());
      setUnitCost(line.unitCost.toString());
      setError(null);
    }
  }, [isOpen, line]);

  if (!isOpen || !line) return null;

  const Icon = typeof line.icon === "function" || typeof line.icon === "object" ? line.icon : Box;
  const parsedQty = Math.max(1, parseInt(quantity, 10) || 1);
  const parsedCost = Math.max(0, parseFloat(unitCost) || 0);
  const remaining = line.availableStock - parsedQty;
  const totalValue = parsedQty * parsedCost;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!line) return;

    if (parsedQty <= 0) {
      setError("Please enter a valid transfer quantity greater than 0.");
      return;
    }

    if (parsedQty > line.availableStock) {
      setError(`Cannot transfer ${parsedQty} units. Only ${line.availableStock} units available in ${fromWarehouse}.`);
      return;
    }

    if (parsedCost < 0) {
      setError("Please enter a valid unit cost.");
      return;
    }

    const updatedLine: StockTransferLineItem = {
      ...line,
      quantity: parsedQty,
      unitCost: parsedCost,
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

      {/* Modal Dialog */}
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
              <h2 className="text-base font-bold text-slate-900">Edit Transfer Item</h2>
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

            {/* Warehouse stock info banner */}
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                  Available in {fromWarehouse}
                </span>
                <span className="text-sm font-bold text-slate-900">
                  {formatNumber(line.availableStock)} {line.unit || "pcs"}
                </span>
              </div>
              <span className="text-xs font-mono bg-white border border-slate-200 px-2 py-1 rounded text-slate-600 font-semibold">
                SKU: {line.code}
              </span>
            </div>

            {/* Quantity and Cost */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="edit-trf-qty" className="block text-xs font-bold text-slate-700 mb-1">
                  Transfer Qty *
                </label>
                <input
                  id="edit-trf-qty"
                  type="number"
                  min="1"
                  max={line.availableStock}
                  required
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                />
                <div className="flex gap-1 mt-1.5 flex-wrap">
                  {[1, 5, 10].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      disabled={amt > line.availableStock}
                      onClick={() => setQuantity(amt.toString())}
                      className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 hover:bg-slate-200 disabled:opacity-40"
                    >
                      {amt}
                    </button>
                  ))}
                  {line.availableStock > 0 && (
                    <button
                      type="button"
                      onClick={() => setQuantity(line.availableStock.toString())}
                      className="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-bold text-blue-700 hover:bg-blue-100"
                    >
                      Max ({line.availableStock})
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="edit-trf-cost" className="block text-xs font-bold text-slate-700 mb-1">
                  Unit Cost (৳) *
                </label>
                <input
                  id="edit-trf-cost"
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  value={unitCost}
                  onChange={(e) => setUnitCost(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                />
                <p className="text-[10px] text-slate-400 mt-1">Cost valuation per unit</p>
              </div>
            </div>

            {/* Live Stock Impact Preview */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2">
              <span className="text-[11px] font-bold text-slate-700 block">Stock Transfer Impact</span>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg bg-white p-2 border border-slate-100">
                  <span className="block text-[10px] text-slate-400 font-medium">Available</span>
                  <span className="block text-sm font-bold text-slate-800">{line.availableStock}</span>
                </div>
                <div className="rounded-lg bg-blue-50 border border-blue-100 text-blue-700 p-2">
                  <span className="block text-[10px] font-medium">Transferring</span>
                  <span className="block text-sm font-extrabold">{parsedQty}</span>
                </div>
                <div className="rounded-lg bg-white p-2 border border-slate-100">
                  <span className="block text-[10px] text-slate-400 font-medium">Remaining</span>
                  <span
                    className={`block text-sm font-extrabold ${
                      remaining < 0 ? "text-rose-600" : "text-emerald-700"
                    }`}
                  >
                    {remaining}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-200/60">
                <span className="text-slate-500">Total Value:</span>
                <span className="font-bold text-slate-900">{formatCurrency(totalValue)}</span>
              </div>

              {remaining < 0 && (
                <p className="text-[11px] text-rose-600 font-medium flex items-center gap-1">
                  <AlertCircle className="h-3 w-3 shrink-0" />
                  Warning: Transfer quantity exceeds available stock.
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
              disabled={remaining < 0}
              className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white shadow-xs shadow-blue-200 hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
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
