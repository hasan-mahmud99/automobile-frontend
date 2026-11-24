"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowUpRight,
  Boxes,
  CheckCircle2,
  Package,
  Plus,
  Warehouse as WarehouseIcon,
  X,
} from "lucide-react";
import {
  loadStoredProducts,
  saveStoredProducts,
  type Product,
} from "@/data/products";
import { warehouses, type Warehouse } from "@/data/stockMovement";
import { formatCurrency, formatNumber } from "@/lib/currency";

interface QuickRestockModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (updatedProduct: Product, addedQuantity: number) => void;
}

export default function QuickRestockModal({
  product,
  isOpen,
  onClose,
  onSuccess,
}: QuickRestockModalProps) {
  const [restockQty, setRestockQty] = useState("15");
  const [purchasePrice, setPurchasePrice] = useState("");
  const [warehouse, setWarehouse] = useState<Warehouse>(warehouses[0]);
  const [reference, setReference] = useState("");
  const [supplier, setSupplier] = useState("Direct Factory Delivery");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && product) {
      const shortage = Math.max(0, product.reorderLevel - product.stock);
      const suggestedQty = shortage > 0 ? shortage + 10 : 15;
      setRestockQty(suggestedQty.toString());
      setPurchasePrice(product.purchasePrice.toString());
      const matched = warehouses.find((w) => w === product.warehouse) || warehouses[0];
      setWarehouse(matched);
      setReference(`PO-RESTOCK-${Math.floor(1000 + Math.random() * 9000)}`);
      setSupplier("Direct Factory Delivery");
      setError(null);
    }
  }, [isOpen, product]);

  if (!isOpen || !product) return null;

  const qtyToAdd = parseInt(restockQty, 10) || 0;
  const newStock = product.stock + qtyToAdd;
  const isHealthyStock = newStock > product.reorderLevel;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!product) return;

    if (qtyToAdd <= 0) {
      setError("Please enter a valid quantity greater than 0.");
      return;
    }

    const price = parseFloat(purchasePrice);
    if (isNaN(price) || price <= 0) {
      setError("Please enter a valid purchase price.");
      return;
    }

    const allProducts = loadStoredProducts();
    const updatedProduct: Product = {
      ...product,
      stock: newStock,
      purchasePrice: price,
      warehouse,
      status: "Active",
    };

    const nextProducts = allProducts.map((p) =>
      p.id === product.id || p.code.toLowerCase() === product.code.toLowerCase()
        ? updatedProduct
        : p
    );

    saveStoredProducts(nextProducts);
    onSuccess(updatedProduct, qtyToAdd);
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
        aria-label={`Quick Restock ${product.name}`}
        className="relative flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl animate-in fade-in"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Boxes className="h-5 w-5" strokeWidth={2.25} />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900">Quick Restock / Stock In</h2>
              <p className="text-xs text-slate-500">
                Instantly replenish stock for low-inventory parts
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
          >
            <X className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>

        {/* Product Identity Strip */}
        <div className="bg-slate-50/80 border-b border-slate-100 px-6 py-3.5">
          <div className="flex items-center justify-between">
            <div>
              <span className="font-bold text-slate-900 text-sm block">{product.name}</span>
              <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-500">
                <span className="font-mono bg-white px-1.5 py-0.5 rounded border border-slate-200 font-semibold text-slate-700">
                  {product.code}
                </span>
                <span>•</span>
                <span>{product.category}</span>
                <span>•</span>
                <span className="font-medium text-slate-700">{product.brand}</span>
              </div>
            </div>

            <div className="text-right">
              <span className="text-[11px] text-slate-400 block uppercase font-medium">Current Stock</span>
              <span className="text-base font-bold text-rose-600">
                {formatNumber(product.stock)} {product.unit || "pcs"}
              </span>
              <span className="text-[11px] text-slate-500 block">Min: {product.reorderLevel}</span>
            </div>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-y-auto p-6 space-y-4">
          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Quantity to Add (+) *
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="1"
                  required
                  value={restockQty}
                  onChange={(e) => setRestockQty(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-bold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400">
                  {product.unit || "pcs"}
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Purchase Price (৳ BDT) *
              </label>
              <input
                type="number"
                min="1"
                step="any"
                required
                value={purchasePrice}
                onChange={(e) => setPurchasePrice(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-bold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Destination Warehouse
              </label>
              <select
                value={warehouse}
                onChange={(e) => setWarehouse(e.target.value as any)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:outline-none"
              >
                {warehouses.map((w) => (
                  <option key={w} value={w}>
                    {w}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Supplier / Source
              </label>
              <input
                type="text"
                value={supplier}
                onChange={(e) => setSupplier(e.target.value)}
                placeholder="e.g. Valeo Auto Parts"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              PO / Delivery Reference
            </label>
            <input
              type="text"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="e.g. PO-2024-0091"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-mono font-medium text-slate-800 focus:outline-none"
            />
          </div>

          {/* New Stock Preview Card */}
          <div className="rounded-xl border border-slate-200 bg-emerald-50/60 p-4">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-600 font-medium">Updated Stock Level:</span>
              <span className="font-bold text-slate-900 text-sm">
                {product.stock} + {qtyToAdd} ={" "}
                <span className="text-emerald-700 font-bold">{newStock} {product.unit || "pcs"}</span>
              </span>
            </div>

            <div className="flex items-center justify-between text-xs mt-2 pt-2 border-t border-emerald-100">
              <span className="text-slate-600 font-medium">New Status:</span>
              <span
                className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${
                  isHealthyStock
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {isHealthyStock ? "In Stock (Healthy)" : "Still Low (≤ Min)"}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700 cursor-pointer transition"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Confirm Restock (+{qtyToAdd})</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
