"use client";

import { Box, Check, Eye, Package, Tag, Truck, Warehouse, X } from "lucide-react";
import CategoryBadge from "@/components/products/CategoryBadge";
import StockBadge from "@/components/products/StockBadge";
import type { PurchaseLineItem } from "@/data/purchase";
import { initialProducts } from "@/data/products";
import { supplierByProductId } from "@/data/productDetails";
import { formatCurrency } from "@/lib/currency";

interface ViewProductModalProps {
  line: PurchaseLineItem | null;
  onClose: () => void;
  onEditClick: (line: PurchaseLineItem) => void;
}

export default function ViewProductModal({
  line,
  onClose,
  onEditClick,
}: ViewProductModalProps) {
  if (!line) return null;

  const product = initialProducts.find((p) => p.id === line.productId);
  const Icon = line.icon;
  const supplier = supplierByProductId[line.productId] || "Authorized Distributor";
  const lineTotal = line.quantity * line.unitPrice;
  const sellingPrice = product?.sellingPrice || line.unitPrice * 1.3;
  const profitMargin = sellingPrice > line.unitPrice 
    ? Math.round(((sellingPrice - line.unitPrice) / sellingPrice) * 100) 
    : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-lg rounded-2xl border border-slate-100 bg-white p-6 shadow-2xl animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${line.iconClassName}`}>
              <Icon className="h-6 w-6" strokeWidth={1.5} />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900">{line.name}</h3>
                <CategoryBadge category={line.category} />
              </div>
              <p className="text-xs text-slate-400">
                SKU: <span className="font-mono font-medium text-slate-600">{line.code}</span>
                {product?.brand && <span> · Brand: {product.brand}</span>}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" strokeWidth={2} />
          </button>
        </div>

        {/* PO Line Summary Cards */}
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-center">
            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Purchase Qty</p>
            <p className="mt-1 text-lg font-bold text-slate-900">{line.quantity}</p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-center">
            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Unit Cost</p>
            <p className="mt-1 text-lg font-bold text-blue-600">{formatCurrency(line.unitPrice)}</p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-center">
            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Line Total</p>
            <p className="mt-1 text-lg font-bold text-emerald-600">{formatCurrency(lineTotal)}</p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-center">
            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Current Stock</p>
            <div className="mt-1 flex justify-center">
              <StockBadge stock={line.currentStock} />
            </div>
          </div>
        </div>

        {/* Product Details Grid */}
        <div className="mt-4 space-y-2.5 rounded-xl border border-slate-100 bg-slate-50/50 p-4 text-xs">
          <div className="flex items-center justify-between py-1 border-b border-slate-200/50">
            <span className="flex items-center gap-1.5 text-slate-500">
              <Truck className="h-3.5 w-3.5" /> Supplier
            </span>
            <span className="font-semibold text-slate-800">{supplier}</span>
          </div>

          <div className="flex items-center justify-between py-1 border-b border-slate-200/50">
            <span className="flex items-center gap-1.5 text-slate-500">
              <Warehouse className="h-3.5 w-3.5" /> Warehouse Location
            </span>
            <span className="font-semibold text-slate-800">{product?.warehouse || "Main Warehouse"}</span>
          </div>

          <div className="flex items-center justify-between py-1 border-b border-slate-200/50">
            <span className="flex items-center gap-1.5 text-slate-500">
              <Tag className="h-3.5 w-3.5" /> Selling Price
            </span>
            <span className="font-semibold text-slate-800">{formatCurrency(sellingPrice)}</span>
          </div>

          <div className="flex items-center justify-between py-1">
            <span className="flex items-center gap-1.5 text-slate-500">
              <Package className="h-3.5 w-3.5" /> Projected Margin
            </span>
            <span className="font-bold text-emerald-600">{profitMargin}% margin</span>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="mt-6 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onEditClick(line);
            }}
            className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-blue-200 hover:bg-blue-700"
          >
            Edit Line Item
          </button>
        </div>
      </div>
    </div>
  );
}
