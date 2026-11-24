"use client";

import {
  AlertTriangle,
  ArrowRight,
  Boxes,
  Eye,
  Package,
  Pencil,
  Plus,
  ShoppingCart,
  Tag,
  Warehouse as WarehouseIcon,
  X,
} from "lucide-react";
import type { Product } from "@/data/products";
import { formatCurrency, formatNumber } from "@/lib/currency";
import { supplierByProductId } from "@/data/productDetails";

interface LowStockProductDetailsModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onRestock?: (product: Product) => void;
  onReorder?: (product: Product) => void;
  onEditThreshold?: (product: Product) => void;
}

export default function LowStockProductDetailsModal({
  product,
  isOpen,
  onClose,
  onRestock,
  onReorder,
  onEditThreshold,
}: LowStockProductDetailsModalProps) {
  if (!isOpen || !product) return null;

  const Icon = typeof product.icon === "function" || typeof product.icon === "object" ? product.icon : Package;
  const shortage = Math.max(0, product.reorderLevel - product.stock);
  const holdingValue = product.stock * (product.purchasePrice || 0);
  const replenishmentCost = shortage * (product.purchasePrice || 0);

  const isCritical = product.stock <= 5;
  const isOutOfStock = product.stock === 0;

  const supplier = supplierByProductId[product.id] || "Authorized Distributor";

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
        aria-label={`Low Stock Details: ${product.name}`}
        className="relative flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl animate-in fade-in"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <span
              className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                product.iconClassName || "bg-rose-50 text-rose-600"
              }`}
            >
              <Icon className="h-5 w-5" strokeWidth={1.75} />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900">Low Stock Item Details</h2>
              <p className="text-xs text-slate-500 font-mono">{product.code}</p>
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
          {/* Main Product Info Banner */}
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
              Part Description
            </span>
            <p className="text-base font-extrabold text-slate-900">{product.name}</p>
            <div className="mt-1.5 flex items-center gap-2 text-xs text-slate-500 flex-wrap">
              <span className="font-mono bg-white border border-slate-200 px-2 py-0.5 rounded font-bold text-slate-700">
                {product.code}
              </span>
              <span>•</span>
              <span>{product.category}</span>
              <span>•</span>
              <span>{product.brand}</span>
              <span>•</span>
              <span
                className={`inline-flex items-center gap-1 font-semibold rounded-full px-2 py-0.5 text-[11px] ${
                  isOutOfStock
                    ? "bg-rose-100 text-rose-800"
                    : isCritical
                    ? "bg-rose-50 text-rose-700 border border-rose-200"
                    : "bg-amber-50 text-amber-700 border border-amber-200"
                }`}
              >
                <AlertTriangle className="h-3 w-3" strokeWidth={2.5} />
                {isOutOfStock ? "Out of Stock" : isCritical ? "Critical Deficit" : "Warning Level"}
              </span>
            </div>
          </div>

          {/* Stock Metrics Grid */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-xl border border-slate-100 bg-white p-3 text-center shadow-xs">
              <span className="text-[11px] font-medium text-slate-400 block">Current Stock</span>
              <span
                className={`text-base font-extrabold mt-0.5 block ${
                  isCritical ? "text-rose-600" : "text-amber-600"
                }`}
              >
                {formatNumber(product.stock)} {product.unit || "pcs"}
              </span>
            </div>
            <div className="rounded-xl border border-slate-100 bg-white p-3 text-center shadow-xs">
              <span className="text-[11px] font-medium text-slate-400 block">Min Threshold</span>
              <span className="text-base font-bold text-slate-700 mt-0.5 block">
                {formatNumber(product.reorderLevel)} {product.unit || "pcs"}
              </span>
            </div>
            <div className="rounded-xl border border-rose-100 bg-rose-50/60 p-3 text-center shadow-xs">
              <span className="text-[11px] font-semibold text-rose-600 block">Shortage</span>
              <span className="text-base font-extrabold text-rose-700 mt-0.5 block">
                {shortage > 0 ? `-${shortage}` : "0"} {product.unit || "pcs"}
              </span>
            </div>
          </div>

          {/* Financials Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-100 bg-white p-3.5 shadow-xs">
              <span className="text-[11px] font-medium text-slate-400 block uppercase">Unit Purchase Price</span>
              <span className="text-base font-extrabold text-slate-900 mt-1 block">
                {formatCurrency(product.purchasePrice)}
              </span>
              <span className="text-[10px] text-slate-400 block mt-0.5">
                Selling: {formatCurrency(product.sellingPrice)}
              </span>
            </div>
            <div className="rounded-xl border border-slate-100 bg-white p-3.5 shadow-xs">
              <span className="text-[11px] font-medium text-slate-400 block uppercase">Replenish Cost</span>
              <span className="text-base font-extrabold text-rose-700 mt-1 block">
                {formatCurrency(replenishmentCost)}
              </span>
              <span className="text-[10px] text-slate-400 block mt-0.5">
                Cost to restore {shortage} deficit pcs
              </span>
            </div>
          </div>

          {/* Warehouse and Supplier details */}
          <div className="rounded-xl border border-slate-100 bg-white p-4 space-y-2.5 shadow-xs">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 font-medium">Assigned Warehouse</span>
              <span className="font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded">
                {product.warehouse || "Main Warehouse"}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 font-medium">Primary Supplier</span>
              <span className="font-semibold text-slate-700">{supplier}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 font-medium">Total Inventory Value</span>
              <span className="font-bold text-slate-900">{formatCurrency(holdingValue)}</span>
            </div>
          </div>
        </div>

        {/* Footer with action buttons */}
        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/50 px-6 py-3.5 gap-2 flex-wrap">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Close
          </button>

          <div className="flex items-center gap-2">
            {onEditThreshold && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEditThreshold(product);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Edit Threshold</span>
              </button>
            )}

            {onRestock && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onRestock(product);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-emerald-700 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
                <span>Restock</span>
              </button>
            )}

            {onReorder && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onReorder(product);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 cursor-pointer"
              >
                <ShoppingCart className="h-3.5 w-3.5" />
                <span>Reorder</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
