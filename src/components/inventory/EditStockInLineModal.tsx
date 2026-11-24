"use client";

import { useEffect, useState } from "react";
import { AlertCircle, Box, CheckCircle2, Edit, Pencil, X } from "lucide-react";
import type { StockInReceiveLine } from "@/data/stockIn";
import { formatCurrency, formatNumber } from "@/lib/currency";

interface EditStockInLineModalProps {
  line: StockInReceiveLine | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedLine: StockInReceiveLine) => void;
}

export default function EditStockInLineModal({
  line,
  isOpen,
  onClose,
  onSave,
}: EditStockInLineModalProps) {
  const [receiveQty, setReceiveQty] = useState("1");
  const [unitCost, setUnitCost] = useState("0");
  const [orderedQty, setOrderedQty] = useState("0");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && line) {
      setReceiveQty(line.receiveQty.toString());
      setUnitCost(line.unitCost.toString());
      setOrderedQty(line.orderedQty.toString());
      setError(null);
    }
  }, [isOpen, line]);

  if (!isOpen || !line) return null;

  const Icon = typeof line.icon === "function" || typeof line.icon === "object" ? line.icon : Box;
  const parsedQty = parseInt(receiveQty, 10) || 0;
  const parsedCost = parseFloat(unitCost) || 0;
  const total = parsedQty * parsedCost;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!line) return;

    if (parsedQty <= 0) {
      setError("Please enter a valid receive quantity greater than 0.");
      return;
    }

    if (parsedCost <= 0) {
      setError("Please enter a valid unit cost greater than 0.");
      return;
    }

    const updatedLine: StockInReceiveLine = {
      ...line,
      receiveQty: parsedQty,
      unitCost: parsedCost,
      orderedQty: parseInt(orderedQty, 10) || 0,
    };

    onSave(updatedLine);
    onClose();
  }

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
        aria-label={`Edit ${line.name}`}
        className="relative flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl animate-in fade-in"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${line.iconClassName || "bg-blue-50 text-blue-600"}`}>
              <Icon className="h-5 w-5" strokeWidth={1.75} />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900">Edit Received Item</h2>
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-y-auto p-6 space-y-4">
          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
              <span>{error}</span>
            </div>
          )}

          {/* Product Info Strip */}
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-bold text-sm text-slate-900 block">{line.name}</span>
                <span className="text-xs font-mono font-medium text-slate-500">{line.code}</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Already Received</span>
                <span className="font-bold text-slate-700 text-sm">
                  {formatNumber(line.alreadyReceivedQty)}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Receive Quantity *
              </label>
              <input
                type="number"
                min="1"
                required
                value={receiveQty}
                onChange={(e) => setReceiveQty(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-bold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Unit Cost (৳) *
              </label>
              <input
                type="number"
                min="0"
                step="any"
                required
                value={unitCost}
                onChange={(e) => setUnitCost(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-bold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Ordered Quantity (PO Reference)
            </label>
            <input
              type="number"
              min="0"
              value={orderedQty}
              onChange={(e) => setOrderedQty(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
            />
          </div>

          {/* Subtotal Preview */}
          <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-3.5 flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-600">Calculated Line Total:</span>
            <span className="text-base font-extrabold text-blue-700">
              {formatCurrency(total)}
            </span>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 cursor-pointer transition"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Save Changes</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
