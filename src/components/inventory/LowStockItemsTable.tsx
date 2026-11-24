"use client";

import { Box, Eye, Pencil, Plus, ShoppingCart, Trash2 } from "lucide-react";
import StockToneBadge from "@/components/inventory/StockToneBadge";
import type { LowStockRow } from "@/data/lowStockAlert";
import type { Product } from "@/data/products";
import { formatCurrency, formatNumber } from "@/lib/currency";

interface LowStockItemsTableProps {
  rows: LowStockRow[];
  onRestock: (product: Product) => void;
  onReorder: (product: Product) => void;
  onView: (product: Product) => void;
  onEdit: (product: Product) => void;
  onDismiss?: (product: Product) => void;
}

export default function LowStockItemsTable({
  rows,
  onRestock,
  onReorder,
  onView,
  onEdit,
  onDismiss,
}: LowStockItemsTableProps) {
  if (rows.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
        <p className="text-sm font-semibold text-slate-700">No low stock items found</p>
        <p className="max-w-xs text-sm text-slate-400">
          All inventory items are currently healthy or match your filter criteria.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[1040px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-slate-100 text-left text-xs text-slate-400">
            <th className="py-3 pr-3 font-medium">#</th>
            <th className="py-3 pr-3 font-medium">Product</th>
            <th className="py-3 pr-3 font-medium">SKU</th>
            <th className="py-3 pr-3 font-medium">Current Stock</th>
            <th className="py-3 pr-3 font-medium">Min. Stock Level</th>
            <th className="py-3 pr-3 font-medium">Shortage</th>
            <th className="py-3 pr-3 font-medium">Unit Price (৳)</th>
            <th className="py-3 pr-3 font-medium">Total Value (৳)</th>
            <th className="py-3 pr-3 font-medium">Status</th>
            <th className="py-3 pl-1 text-right font-medium">Action</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => {
            const { product } = row;
            const Icon = typeof product.icon === "function" || typeof product.icon === "object" ? product.icon : Box;
            const shortage = Math.max(0, product.reorderLevel - product.stock);
            const totalValue = product.stock * (product.purchasePrice || 0);

            return (
              <tr key={product.id} className="border-b border-slate-50 last:border-b-0 hover:bg-slate-50/60 transition group">
                <td className="whitespace-nowrap py-3 pr-3 text-xs font-medium text-slate-400">{index + 1}</td>
                <td className="py-3 pr-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                        product.iconClassName || "bg-slate-100 text-slate-600"
                      }`}
                    >
                      <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
                    </span>
                    <div>
                      <span className="whitespace-nowrap font-semibold text-slate-900 block">{product.name}</span>
                      <span className="text-[11px] text-slate-400 block font-normal">
                        {product.category} • {product.brand}
                      </span>
                    </div>
                  </div>
                </td>
                <td className="whitespace-nowrap py-3 pr-3 text-slate-500 font-mono text-xs font-semibold">{product.code}</td>
                <td className="whitespace-nowrap py-3 pr-3 font-bold text-slate-900">
                  <span className={product.stock <= 5 ? "text-rose-600" : "text-slate-900"}>
                    {formatNumber(product.stock)} {product.unit || "pcs"}
                  </span>
                </td>
                <td className="whitespace-nowrap py-3 pr-3 text-slate-700 font-medium">
                  {formatNumber(product.reorderLevel)}
                </td>
                <td className="whitespace-nowrap py-3 pr-3">
                  {shortage > 0 ? (
                    <span className="inline-flex items-center rounded-md bg-rose-50 px-2 py-0.5 text-xs font-bold text-rose-700 border border-rose-200">
                      -{shortage}
                    </span>
                  ) : (
                    <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">
                      0
                    </span>
                  )}
                </td>
                <td className="whitespace-nowrap py-3 pr-3 text-slate-700 font-medium">
                  {formatNumber(product.purchasePrice)}
                </td>
                <td className="whitespace-nowrap py-3 pr-3 font-bold text-slate-900">
                  {formatCurrency(totalValue)}
                </td>
                <td className="whitespace-nowrap py-3 pr-3">
                  <StockToneBadge tone={row.tone} />
                </td>
                <td className="whitespace-nowrap py-3 pl-1 text-right">
                  <div className="flex items-center justify-end gap-1.5">
                    {/* Restock Button */}
                    <button
                      type="button"
                      onClick={() => onRestock(product)}
                      className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 shadow-2xs hover:bg-emerald-100 hover:border-emerald-400 transition cursor-pointer"
                      title="Quick Restock / Add Stock to Inventory"
                    >
                      <Plus className="h-3 w-3" strokeWidth={2.5} />
                      Restock
                    </button>

                    {/* Reorder Button */}
                    <button
                      type="button"
                      onClick={() => onReorder(product)}
                      className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700 shadow-2xs hover:bg-blue-100 transition cursor-pointer"
                      title="Create Purchase Order"
                    >
                      <ShoppingCart className="h-3 w-3" strokeWidth={2} />
                      Reorder
                    </button>

                    {/* View Button */}
                    <button
                      type="button"
                      onClick={() => onView(product)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-100 transition cursor-pointer"
                      title="View Low Stock Details"
                    >
                      <Eye className="h-3 w-3" strokeWidth={2} />
                      View
                    </button>

                    {/* Edit Threshold Button */}
                    <button
                      type="button"
                      onClick={() => onEdit(product)}
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 shadow-2xs hover:bg-slate-100 hover:text-slate-800 transition cursor-pointer"
                      title="Edit Alert Threshold & Stock"
                    >
                      <Pencil className="h-3 w-3" strokeWidth={2} />
                    </button>

                    {/* Dismiss Button */}
                    {onDismiss && (
                      <button
                        type="button"
                        onClick={() => onDismiss(product)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-rose-100 bg-rose-50 text-rose-500 shadow-2xs hover:bg-rose-100 hover:text-rose-700 transition cursor-pointer"
                        title="Dismiss from Low Stock Alert"
                      >
                        <Trash2 className="h-3 w-3" strokeWidth={2} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
