"use client";

import { Eye, Minus, Pencil } from "lucide-react";
import Link from "next/link";
import RowActionsMenu from "@/components/common/RowActionsMenu";
import CategoryBadge from "@/components/products/CategoryBadge";
import InventoryStatusBadge from "@/components/inventory/InventoryStatusBadge";
import StockBadge from "@/components/products/StockBadge";
import type { InventoryItem } from "@/data/inventory";

interface InventoryTableProps {
  items: InventoryItem[];
  selectedIds: Set<string>;
  onToggleSelect: (id: string) => void;
  onToggleSelectAll: () => void;
  onView: (item: InventoryItem) => void;
  onEdit: (item: InventoryItem) => void;
  onToggleStatus: (item: InventoryItem) => void;
  onDelete: (item: InventoryItem) => void;
  startIndex?: number;
}

export default function InventoryTable({
  items,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
  onView,
  onEdit,
  onToggleStatus,
  onDelete,
  startIndex = 0,
}: InventoryTableProps) {
  const allSelected = items.length > 0 && items.every((item) => selectedIds.has(item.product.id));

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
        <p className="text-sm font-semibold text-slate-700">No stock items found</p>
        <p className="max-w-xs text-sm text-slate-400">
          Try adjusting your filters or search term to find what you&apos;re looking for.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[1080px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-slate-100 text-left text-xs font-semibold text-slate-400">
            <th className="w-10 py-3 pl-1">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={onToggleSelectAll}
                aria-label="Select all stock items"
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-2 focus:ring-blue-200"
              />
            </th>
            <th className="py-3 pr-3 font-semibold">#</th>
            <th className="py-3 pr-3 font-semibold">Image</th>
            <th className="py-3 pr-3 font-semibold">Product Name</th>
            <th className="py-3 pr-3 font-semibold">SKU</th>
            <th className="py-3 pr-3 font-semibold">Category</th>
            <th className="py-3 pr-3 font-semibold">Brand</th>
            <th className="py-3 pr-3 font-semibold">Warehouse</th>
            <th className="py-3 pr-3 font-semibold">Current Stock</th>
            <th className="py-3 pr-3 font-semibold">Min. Stock</th>
            <th className="py-3 pr-3 font-semibold">Status</th>
            <th className="py-3 pr-1 text-right font-semibold">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {items.map((item, index) => {
            const { product } = item;
            const Icon = product.icon;
            const isSelected = selectedIds.has(product.id);

            return (
              <tr key={product.id} className="transition hover:bg-slate-50/60 group">
                <td className="py-3 pl-1">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => onToggleSelect(product.id)}
                    aria-label={`Select ${product.name}`}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-2 focus:ring-blue-200"
                  />
                </td>
                <td className="whitespace-nowrap py-3 pr-3 text-xs font-medium text-slate-400">
                  {startIndex + index + 1}
                </td>
                <td className="whitespace-nowrap py-3 pr-3">
                  <span className={`flex h-10 w-10 items-center justify-center rounded-lg ${product.iconClassName}`}>
                    <Icon className="h-5 w-5" strokeWidth={1.75} />
                  </span>
                </td>
                <td className="whitespace-nowrap py-3 pr-3 font-semibold text-slate-900">{product.name}</td>
                <td className="whitespace-nowrap py-3 pr-3">
                  <span className="font-mono text-xs font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                    {product.code}
                  </span>
                </td>
                <td className="whitespace-nowrap py-3 pr-3">
                  <CategoryBadge category={product.category} />
                </td>
                <td className="whitespace-nowrap py-3 pr-3 text-xs font-medium text-slate-600">{product.brand}</td>
                <td className="whitespace-nowrap py-3 pr-3 text-xs text-slate-600">{product.warehouse ?? "Main Warehouse"}</td>
                <td className="whitespace-nowrap py-3 pr-3">
                  <StockBadge stock={product.stock} />
                </td>
                <td className="whitespace-nowrap py-3 pr-3 text-xs font-semibold text-slate-600">{product.reorderLevel}</td>
                <td className="whitespace-nowrap py-3 pr-3">
                  <InventoryStatusBadge status={item.status} />
                </td>
                <td className="whitespace-nowrap py-3 pl-1 pr-0 text-right">
                  <div className="flex items-center justify-end gap-1.5">
                    {/* View Details */}
                    <button
                      type="button"
                      onClick={() => onView(item)}
                      title={`View details for ${product.name}`}
                      aria-label={`View ${product.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition hover:bg-blue-100 hover:text-blue-700 cursor-pointer"
                    >
                      <Eye className="h-4 w-4" strokeWidth={2} />
                    </button>

                    {/* Edit Stock Item */}
                    <button
                      type="button"
                      onClick={() => onEdit(item)}
                      title={`Edit ${product.name}`}
                      aria-label={`Edit ${product.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600 transition hover:bg-slate-200 hover:text-slate-900 cursor-pointer"
                    >
                      <Pencil className="h-4 w-4" strokeWidth={2} />
                    </button>

                    {/* Stock Out Quick Action */}
                    <Link
                      href={`/inventory/stock-out?productId=${product.id}`}
                      title={`Issue / Stock Out for ${product.name}`}
                      aria-label={`Stock Out ${product.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600 transition hover:bg-rose-100 hover:text-rose-700 cursor-pointer"
                    >
                      <Minus className="h-4 w-4" strokeWidth={2.5} />
                    </Link>

                    {/* More Row Actions */}
                    <RowActionsMenu
                      itemName={product.name}
                      isActive={product.status === "Active"}
                      onToggleActive={() => onToggleStatus(item)}
                      onDelete={() => onDelete(item)}
                    />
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
