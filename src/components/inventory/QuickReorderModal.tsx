"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Boxes,
  CheckCircle2,
  Package,
  ShoppingCart,
  Truck,
  Warehouse as WarehouseIcon,
  X,
} from "lucide-react";
import type { Product } from "@/data/products";
import { warehouses, type Warehouse } from "@/data/stockMovement";
import { formatCurrency, formatNumber } from "@/lib/currency";
import { supplierByProductId } from "@/data/productDetails";

const defaultSuppliers = [
  "Valeo Auto Parts",
  "Sakura Filters",
  "NGK Spark Plug",
  "Exide Batteries",
  "Castrol Lubricants",
  "Toyo Motors Ltd.",
  "Bosch Automotive",
  "Yamaha Genuine Parts",
  "Mitsuba Parts",
  "Aisin Seiki",
];

interface QuickReorderModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (product: Product, orderedQty: number, poNumber: string) => void;
}

export default function QuickReorderModal({
  product,
  isOpen,
  onClose,
  onSuccess,
}: QuickReorderModalProps) {
  const [reorderQty, setReorderQty] = useState("20");
  const [purchasePrice, setPurchasePrice] = useState("");
  const [supplier, setSupplier] = useState(defaultSuppliers[0]);
  const [warehouse, setWarehouse] = useState<Warehouse>(warehouses[0]);
  const [poNumber, setPoNumber] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && product) {
      const shortage = Math.max(0, product.reorderLevel - product.stock);
      const suggested = shortage > 0 ? Math.max(shortage + 10, 15) : 20;
      setReorderQty(suggested.toString());
      setPurchasePrice(product.purchasePrice.toString());

      const knownSupplier =
        supplierByProductId[product.id] ||
        defaultSuppliers.find((s) => s.toLowerCase().includes(product.brand.toLowerCase())) ||
        defaultSuppliers[0];
      setSupplier(knownSupplier);

      const matchedWarehouse =
        warehouses.find((w) => w === product.warehouse) || warehouses[0];
      setWarehouse(matchedWarehouse);

      const randPO = Math.floor(1000 + Math.random() * 9000);
      setPoNumber(`PO-2024-${randPO}`);
      setNotes(`Urgent replenishment for low stock alert (${product.stock} pcs remaining)`);
      setError(null);
    }
  }, [isOpen, product]);

  if (!isOpen || !product) return null;

  const parsedQty = parseInt(reorderQty, 10) || 0;
  const parsedCost = parseFloat(purchasePrice) || 0;
  const totalCost = parsedQty * parsedCost;
  const shortage = Math.max(0, product.reorderLevel - product.stock);
  const projectedStock = product.stock + parsedQty;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!product) return;

    if (parsedQty <= 0) {
      setError("Please enter a valid reorder quantity greater than 0.");
      return;
    }

    if (parsedCost <= 0) {
      setError("Please enter a valid purchase price.");
      return;
    }

    if (onSuccess) {
      onSuccess(product, parsedQty, poNumber);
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
        aria-label={`Create Reorder for ${product.name}`}
        className="relative flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl animate-in fade-in"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <ShoppingCart className="h-5 w-5" strokeWidth={2} />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900">Create Purchase Reorder</h2>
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

            {/* Current Stock vs Threshold status banner */}
            <div className="rounded-xl border border-rose-100 bg-rose-50/60 p-3.5 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold text-rose-800 uppercase tracking-wider block">
                  Replenishment Alert
                </span>
                <span className="text-xs text-rose-900 mt-0.5 block">
                  Current Stock: <strong>{product.stock} pcs</strong> • Min Threshold:{" "}
                  <strong>{product.reorderLevel} pcs</strong>
                </span>
              </div>
              <span className="text-xs font-bold bg-white border border-rose-200 text-rose-700 px-2.5 py-1 rounded-lg">
                Shortage: {shortage} pcs
              </span>
            </div>

            {/* PO Reference & Supplier */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="reorder-po" className="block text-xs font-bold text-slate-700 mb-1">
                  PO Reference No. *
                </label>
                <input
                  id="reorder-po"
                  type="text"
                  required
                  value={poNumber}
                  onChange={(e) => setPoNumber(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-mono font-bold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                />
              </div>

              <div>
                <label htmlFor="reorder-supplier" className="block text-xs font-bold text-slate-700 mb-1">
                  Select Supplier *
                </label>
                <select
                  id="reorder-supplier"
                  value={supplier}
                  onChange={(e) => setSupplier(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                >
                  {defaultSuppliers.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Reorder Quantity & Price */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="reorder-qty" className="text-xs font-bold text-slate-700">
                    Reorder Quantity *
                  </label>
                  <span className="text-[10px] text-slate-500">Deficit: {shortage}</span>
                </div>
                <input
                  id="reorder-qty"
                  type="number"
                  min="1"
                  required
                  value={reorderQty}
                  onChange={(e) => setReorderQty(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                />
                <div className="flex gap-1 mt-1.5 flex-wrap">
                  {[10, 20, 50, 100].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setReorderQty(amt.toString())}
                      className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 hover:bg-slate-200 cursor-pointer"
                    >
                      +{amt}
                    </button>
                  ))}
                  {shortage > 0 && (
                    <button
                      type="button"
                      onClick={() => setReorderQty(shortage.toString())}
                      className="rounded bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
                    >
                      Exact Deficit ({shortage})
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="reorder-price" className="block text-xs font-bold text-slate-700 mb-1">
                  Unit Purchase Price (৳) *
                </label>
                <input
                  id="reorder-price"
                  type="number"
                  min="1"
                  step="any"
                  required
                  value={purchasePrice}
                  onChange={(e) => setPurchasePrice(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                />
                <p className="text-[10px] text-slate-400 mt-1">Estimated vendor price per unit</p>
              </div>
            </div>

            {/* Warehouse destination & Notes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="reorder-warehouse" className="block text-xs font-bold text-slate-700 mb-1">
                  Receiving Warehouse
                </label>
                <select
                  id="reorder-warehouse"
                  value={warehouse}
                  onChange={(e) => setWarehouse(e.target.value as Warehouse)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                >
                  {warehouses.map((w) => (
                    <option key={w} value={w}>
                      {w}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="reorder-notes" className="block text-xs font-bold text-slate-700 mb-1">
                  PO Remarks / Instructions
                </label>
                <input
                  id="reorder-notes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Priority delivery requested"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                />
              </div>
            </div>

            {/* Order Summary Card */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 space-y-2">
              <span className="text-[11px] font-bold text-slate-700 block">Purchase Order Summary</span>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg bg-white p-2 border border-slate-100">
                  <span className="block text-[10px] text-slate-400 font-medium">Ordering</span>
                  <span className="block text-sm font-bold text-slate-800">{parsedQty} pcs</span>
                </div>
                <div className="rounded-lg bg-blue-50 border border-blue-100 text-blue-700 p-2">
                  <span className="block text-[10px] font-medium">Projected Stock</span>
                  <span className="block text-sm font-extrabold">{projectedStock} pcs</span>
                </div>
                <div className="rounded-lg bg-white p-2 border border-slate-100">
                  <span className="block text-[10px] text-slate-400 font-medium">Total Cost</span>
                  <span className="block text-sm font-extrabold text-slate-900">
                    {formatCurrency(totalCost)}
                  </span>
                </div>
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
              <ShoppingCart className="h-4 w-4" strokeWidth={2.5} />
              <span>Create Purchase Order</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
