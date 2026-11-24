"use client";

import { Barcode, Eye, Package, Pencil, Plus, Trash2 } from "lucide-react";
import RowActionsMenu from "@/components/common/RowActionsMenu";
import CategoryBadge from "@/components/products/CategoryBadge";
import { getInventoryStatus } from "@/data/inventory";
import InventoryStatusBadge from "@/components/inventory/InventoryStatusBadge";
import type { Product } from "@/data/products";
import { formatCurrency } from "@/lib/currency";

interface ProductsTableProps {
  products: Product[];
  selectedId: string | null;
  selectedIds: Set<string>;
  onToggleSelect: (id: string) => void;
  onToggleSelectAll: () => void;
  onSelect: (product: Product) => void;
  onEdit: (product: Product) => void;
  onToggleStatus: (product: Product) => void;
  onDelete: (product: Product) => void;
  onAddProduct?: () => void;
  onViewBarcode?: (product: Product) => void;
  startIndex?: number;
}

export default function ProductsTable({
  products,
  selectedId,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
  onSelect,
  onEdit,
  onToggleStatus,
  onDelete,
  onAddProduct,
  onViewBarcode,
  startIndex = 1,
}: ProductsTableProps) {
  const allSelected =
    products.length > 0 && products.every((product) => selectedIds.has(product.id));

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
          <Package className="h-6 w-6" />
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-800">No products found</p>
          <p className="max-w-xs text-xs text-slate-400 mt-0.5">
            Try adjusting your search terms or filters, or add a new product to your inventory.
          </p>
        </div>
        {onAddProduct && (
          <button
            type="button"
            onClick={onAddProduct}
            className="mt-1 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            Add New Product
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[940px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-slate-100 text-left text-xs font-semibold text-slate-400">
            <th className="w-10 py-3 pl-2">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={onToggleSelectAll}
                aria-label="Select all products"
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-2 focus:ring-blue-200 cursor-pointer"
              />
            </th>
            <th className="py-3 px-2 font-medium w-10 text-center">#</th>
            <th className="py-3 px-3 font-medium">Product Name</th>
            <th className="py-3 px-3 font-medium">SKU / Code</th>
            <th className="py-3 px-3 font-medium">Category</th>
            <th className="py-3 px-3 font-medium">Brand</th>
            <th className="py-3 px-3 font-medium text-center">Stock</th>
            <th className="py-3 px-3 font-medium text-right">Selling Price</th>
            <th className="py-3 px-3 font-medium text-right">Cost Price</th>
            <th className="py-3 px-3 font-medium text-center">Status</th>
            <th className="py-3 px-3 text-right font-medium">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {products.map((product, index) => {
            const Icon = product.icon;
            const isChecked = selectedIds.has(product.id);
            const isSelected = selectedId === product.id;
            const stockStatus = getInventoryStatus(product.stock, product.reorderLevel);

            return (
              <tr
                key={product.id}
                onClick={() => onSelect(product)}
                className={`transition cursor-pointer ${
                  isSelected
                    ? "bg-blue-50/70 border-l-4 border-l-blue-600"
                    : "hover:bg-slate-50/70"
                }`}
              >
                {/* Checkbox */}
                <td
                  className="py-3 pl-2"
                  onClick={(e) => {
                    e.stopPropagation();
                  }}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => onToggleSelect(product.id)}
                    aria-label={`Select ${product.name}`}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-2 focus:ring-blue-200 cursor-pointer"
                  />
                </td>

                {/* Index */}
                <td className="whitespace-nowrap py-3 px-2 text-center text-xs text-slate-400 font-mono">
                  {startIndex + index}
                </td>

                {/* Product Name & Icon */}
                <td className="py-3 px-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        product.iconClassName || "bg-slate-100 text-slate-600"
                      }`}
                    >
                      <Icon className="h-4 w-4" strokeWidth={1.75} />
                    </span>
                    <div className="min-w-0">
                      <span className="font-semibold text-slate-900 hover:text-blue-600 transition block truncate max-w-[200px]">
                        {product.name}
                      </span>
                      {product.warehouse && (
                        <span className="text-[11px] text-slate-400 block truncate">
                          {product.warehouse}
                        </span>
                      )}
                    </div>
                  </div>
                </td>

                {/* SKU Code */}
                <td className="whitespace-nowrap py-3 px-3">
                  <span className="font-mono text-xs font-medium text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md">
                    {product.code}
                  </span>
                </td>

                {/* Category */}
                <td className="whitespace-nowrap py-3 px-3">
                  <CategoryBadge category={product.category} />
                </td>

                {/* Brand */}
                <td className="whitespace-nowrap py-3 px-3 text-xs font-medium text-slate-700">
                  {product.brand}
                </td>

                {/* Stock with Unit & Status indicator */}
                <td className="whitespace-nowrap py-3 px-3 text-center">
                  <span
                    className={`inline-flex items-center gap-1 font-bold text-xs ${
                      product.stock === 0
                        ? "text-rose-600"
                        : product.stock <= product.reorderLevel
                        ? "text-amber-600"
                        : "text-slate-900"
                    }`}
                  >
                    {product.stock}{" "}
                    <span className="text-[11px] font-normal text-slate-500">
                      {product.unit || "pcs"}
                    </span>
                  </span>
                </td>

                {/* Selling Price */}
                <td className="whitespace-nowrap py-3 px-3 text-right font-bold text-slate-900 text-xs">
                  {formatCurrency(product.sellingPrice)}
                </td>

                {/* Purchase Cost */}
                <td className="whitespace-nowrap py-3 px-3 text-right text-xs text-slate-500 font-medium">
                  {formatCurrency(product.purchasePrice)}
                </td>

                {/* Stock Status Badge */}
                <td className="whitespace-nowrap py-3 px-3 text-center">
                  <InventoryStatusBadge status={stockStatus} />
                </td>

                {/* Actions */}
                <td
                  className="whitespace-nowrap py-3 px-3 text-right"
                  onClick={(e) => {
                    e.stopPropagation();
                  }}
                >
                  <div className="flex items-center justify-end gap-1">
                    {/* View/Print Barcode */}
                    {onViewBarcode && (
                      <button
                        type="button"
                        onClick={() => onViewBarcode(product)}
                        aria-label={`Barcode for ${product.name}`}
                        title="View & Print Barcode Label (বারকোড দেখুন)"
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-blue-200 bg-blue-50/60 text-blue-700 shadow-2xs hover:bg-blue-100 hover:text-blue-800 transition cursor-pointer"
                      >
                        <Barcode className="h-3.5 w-3.5" strokeWidth={2} />
                      </button>
                    )}

                    {/* View Details */}
                    <button
                      type="button"
                      onClick={() => onSelect(product)}
                      aria-label={`View ${product.name}`}
                      title="View Details"
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-2xs hover:bg-slate-50 hover:text-blue-600 cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" strokeWidth={2} />
                    </button>

                    {/* Edit */}
                    <button
                      type="button"
                      onClick={() => onEdit(product)}
                      aria-label={`Edit ${product.name}`}
                      title="Edit Product"
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-2xs hover:bg-slate-50 hover:text-blue-600 cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" strokeWidth={2} />
                    </button>

                    {/* Delete */}
                    <button
                      type="button"
                      onClick={() => onDelete(product)}
                      aria-label={`Delete ${product.name}`}
                      title="Delete Product"
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400 shadow-2xs hover:bg-rose-50 hover:border-rose-200 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={2} />
                    </button>

                    {/* Dropdown Menu */}
                    <RowActionsMenu
                      itemName={product.name}
                      isActive={product.status === "Active"}
                      onToggleActive={() => onToggleStatus(product)}
                      onDelete={() => onDelete(product)}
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
