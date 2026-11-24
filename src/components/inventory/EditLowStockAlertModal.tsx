"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  Box,
  Check,
  CheckCircle2,
  Package,
  Pencil,
  X,
} from "lucide-react";
import {
  loadStoredProducts,
  saveStoredProducts,
  type Product,
} from "@/data/products";
import { formatNumber } from "@/lib/currency";

interface EditLowStockAlertModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (updatedProduct: Product) => void;
}

export default function EditLowStockAlertModal({
  product,
  isOpen,
  onClose,
  onSuccess,
}: EditLowStockAlertModalProps) {
  const [reorderLevel, setReorderLevel] = useState("10");
  const [stock, setStock] = useState("5");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && product) {
      setReorderLevel(product.reorderLevel.toString());
      setStock(product.stock.toString());
      setError(null);
    }
  }, [isOpen, product]);

  if (!isOpen || !product) return null;

  const Icon = typeof product.icon === "function" || typeof product.icon === "object" ? product.icon : Package;
  const parsedMin = parseInt(reorderLevel, 10) || 0;
  const parsedStock = parseInt(stock, 10) || 0;
  const shortage = Math.max(0, parsedMin - parsedStock);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!product) return;

    if (parsedMin < 0) {
      setError("Please enter a valid minimum stock level (>= 0).");
      return;
    }

    if (parsedStock < 0) {
      setError("Please enter a valid current stock level (>= 0).");
      return;
    }

    const updatedProduct: Product = {
      ...product,
      stock: parsedStock,
      reorderLevel: parsedMin,
    };

    const currentAll = loadStoredProducts();
    const updatedAll = currentAll.map((p) =>
      p.id === product.id || p.code.toLowerCase() === product.code.toLowerCase()
        ? updatedProduct
        : p
    );
    saveStoredProducts(updatedAll);

    if (onSuccess) {
      onSuccess(updatedProduct);
    }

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
        aria-label={`Edit Alert Settings for ${product.name}`}
        className="relative flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl animate-in fade-in"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <span
              className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                product.iconClassName || "bg-amber-50 text-amber-600"
              }`}
            >
              <Pencil className="h-5 w-5" strokeWidth={1.75} />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900">Edit Alert Threshold</h2>
              <p className="text-xs text-slate-500 font-mono">
                {product.code} • {product.name}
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

            <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                  Product Details
                </span>
                <span className="text-sm font-bold text-slate-900">{product.name}</span>
                <span className="text-xs text-slate-500 block">
                  {product.category} • {product.brand}
                </span>
              </div>
              <span className="text-xs font-mono bg-white border border-slate-200 px-2 py-1 rounded text-slate-600 font-bold">
                {product.code}
              </span>
            </div>

            {/* Reorder Level & Current Stock */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="edit-min-level" className="block text-xs font-bold text-slate-700 mb-1">
                  Min. Stock Level (Threshold) *
                </label>
                <input
                  id="edit-min-level"
                  type="number"
                  min="0"
                  required
                  value={reorderLevel}
                  onChange={(e) => setReorderLevel(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                />
                <p className="text-[10px] text-slate-400 mt-1">Minimum safety inventory</p>
              </div>

              <div>
                <label htmlFor="edit-curr-stock" className="block text-xs font-bold text-slate-700 mb-1">
                  Current On-Hand Stock *
                </label>
                <input
                  id="edit-curr-stock"
                  type="number"
                  min="0"
                  required
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                />
                <p className="text-[10px] text-slate-400 mt-1">Actual physical inventory count</p>
              </div>
            </div>

            {/* Live Recalculated Shortage Preview */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 space-y-2">
              <span className="text-[11px] font-bold text-slate-700 block">New Alert Status Preview</span>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg bg-white p-2 border border-slate-100">
                  <span className="block text-[10px] text-slate-400 font-medium">Current Stock</span>
                  <span className="block text-sm font-bold text-slate-800">{parsedStock} pcs</span>
                </div>
                <div className="rounded-lg bg-white p-2 border border-slate-100">
                  <span className="block text-[10px] text-slate-400 font-medium">Min Threshold</span>
                  <span className="block text-sm font-bold text-slate-800">{parsedMin} pcs</span>
                </div>
                <div
                  className={`rounded-lg p-2 border ${
                    shortage > 0
                      ? "bg-rose-50 border-rose-100 text-rose-700"
                      : "bg-emerald-50 border-emerald-100 text-emerald-700"
                  }`}
                >
                  <span className="block text-[10px] font-medium">Shortage</span>
                  <span className="block text-sm font-extrabold">
                    {shortage > 0 ? `-${shortage} pcs` : "0 pcs (OK)"}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-200/60">
                <span className="text-slate-500">Alert Classification:</span>
                <span
                  className={`font-bold ${
                    parsedStock <= 5
                      ? "text-rose-600"
                      : parsedStock <= parsedMin
                      ? "text-amber-600"
                      : "text-emerald-600"
                  }`}
                >
                  {parsedStock <= 5
                    ? "Critical Alert (≤ 5)"
                    : parsedStock <= parsedMin
                    ? "Warning Alert (≤ Min)"
                    : "Normal / Healthy Stock"}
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
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white shadow-xs shadow-blue-200 hover:bg-blue-700 cursor-pointer"
            >
              <Check className="h-4 w-4" strokeWidth={2.5} />
              <span>Save Alert Settings</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
