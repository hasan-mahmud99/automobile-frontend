"use client";

import { useMemo, useRef, useState } from "react";
import { Plus, ScanLine, Search, Trash2, X } from "lucide-react";
import StockTransferLineRow from "@/components/inventory/StockTransferLineRow";
import AddStockTransferItemModal from "@/components/inventory/AddStockTransferItemModal";
import StockTransferLineDetailsModal from "@/components/inventory/StockTransferLineDetailsModal";
import EditStockTransferLineModal from "@/components/inventory/EditStockTransferLineModal";
import type { StockTransferLineItem, Warehouse as WarehouseName } from "@/data/stockTransfer";

interface StockTransferProductsCardProps {
  lines: StockTransferLineItem[];
  onAddLine: (line: StockTransferLineItem) => void;
  onUpdateLine?: (line: StockTransferLineItem) => void;
  onPickProduct?: (productId: string) => void;
  onQuantityChange: (id: string, quantity: number) => void;
  onUnitCostChange: (id: string, unitCost: number) => void;
  onRemove: (id: string) => void;
  onClearAll: () => void;
  onScanClick: () => void;
  fromWarehouse?: WarehouseName;
  toWarehouse?: WarehouseName;
}

export default function StockTransferProductsCard({
  lines,
  onAddLine,
  onUpdateLine,
  onPickProduct,
  onQuantityChange,
  onUnitCostChange,
  onRemove,
  onClearAll,
  onScanClick,
  fromWarehouse = "Main Warehouse",
  toWarehouse = "Service Center Warehouse",
}: StockTransferProductsCardProps) {
  const [query, setQuery] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [viewingLine, setViewingLine] = useState<StockTransferLineItem | null>(null);
  const [editingLine, setEditingLine] = useState<StockTransferLineItem | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);

  // Dynamic live search filtering across lines in table
  const filteredLines = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return lines;
    return lines.filter(
      (line) =>
        line.name.toLowerCase().includes(q) ||
        line.code.toLowerCase().includes(q) ||
        (line.category && line.category.toLowerCase().includes(q)) ||
        String(line.availableStock).includes(q) ||
        String(line.quantity).includes(q) ||
        String(line.unitCost).includes(q)
    );
  }, [lines, query]);

  function handleLineSaved(updatedLine: StockTransferLineItem) {
    if (onUpdateLine) {
      onUpdateLine(updatedLine);
    } else {
      onQuantityChange(updatedLine.id, updatedLine.quantity);
      onUnitCostChange(updatedLine.id, updatedLine.unitCost);
    }
  }

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2.5 text-base font-bold text-slate-900">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
            2
          </span>
          <span>Items to Transfer</span>
          {lines.length > 0 && (
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
              {filteredLines.length === lines.length
                ? `${lines.length} items`
                : `${filteredLines.length} of ${lines.length}`}
            </span>
          )}
        </h2>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm shadow-blue-200 transition hover:bg-blue-700 cursor-pointer"
          >
            <Plus className="h-4 w-4" strokeWidth={2.5} />
            <span>Add Item</span>
          </button>

          <button
            type="button"
            onClick={onScanClick}
            aria-label="Scan barcode"
            title="Scan barcode"
            className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-50 cursor-pointer"
          >
            <ScanLine className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>
      </div>

      {/* Dynamic Search Bar */}
      <div className="relative mt-4">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          strokeWidth={2}
        />
        <input
          ref={searchInputRef}
          type="text"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search product by name, SKU, or barcode..."
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-9 text-sm text-slate-700 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 transition"
        />
        {query.trim().length > 0 && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Clear search"
            className="absolute right-3 top-1/2 -translate-y-1/2 flex h-5 w-5 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Table */}
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[800px] border-collapse text-sm">
          <thead>
            <tr className="text-left text-xs text-slate-400">
              <th className="pb-2.5 pr-2 font-medium">#</th>
              <th className="pb-2.5 pr-3 font-medium">Product</th>
              <th className="pb-2.5 pr-3 font-medium">SKU</th>
              <th className="pb-2.5 pr-3 font-medium">Available (From)</th>
              <th className="pb-2.5 pr-3 font-medium">Transfer Qty *</th>
              <th className="pb-2.5 pr-3 font-medium">Unit Cost (৳)</th>
              <th className="pb-2.5 pr-3 font-medium">Total (৳)</th>
              <th className="pb-2.5 pr-2 text-right font-medium">Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredLines.map((line, index) => (
              <StockTransferLineRow
                key={line.id}
                index={index + 1}
                line={line}
                onQuantityChange={onQuantityChange}
                onUnitCostChange={onUnitCostChange}
                onRemove={onRemove}
                onView={(l) => setViewingLine(l)}
                onEdit={(l) => setEditingLine(l)}
              />
            ))}
          </tbody>
        </table>

        {/* Empty state when no items in transfer */}
        {lines.length === 0 && (
          <div className="py-12 text-center text-sm text-slate-400">
            <p>No products added yet. Click &quot;+ Add Item&quot; above to add products to this transfer.</p>
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add First Product</span>
            </button>
          </div>
        )}

        {/* Empty search filter result */}
        {lines.length > 0 && filteredLines.length === 0 && query.trim().length > 0 && (
          <div className="py-8 text-center text-sm text-slate-500">
            <p>No transfer items match &quot;{query}&quot;.</p>
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-600 hover:bg-blue-100 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add product from catalog</span>
            </button>
          </div>
        )}
      </div>

      {/* Clear All Footer */}
      {lines.length > 0 && (
        <div className="mt-4 flex items-center justify-between">
          <button
            type="button"
            onClick={onClearAll}
            className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-100 cursor-pointer"
          >
            <Trash2 className="h-4 w-4" strokeWidth={2} />
            Clear All
          </button>
        </div>
      )}

      {/* Modals */}
      <AddStockTransferItemModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddLine={onAddLine}
        existingProductIds={lines.map((l) => l.productId)}
        fromWarehouse={fromWarehouse}
        toWarehouse={toWarehouse}
      />

      <StockTransferLineDetailsModal
        line={viewingLine}
        isOpen={!!viewingLine}
        onClose={() => setViewingLine(null)}
        onEdit={(l) => {
          setViewingLine(null);
          setEditingLine(l);
        }}
        fromWarehouse={fromWarehouse}
        toWarehouse={toWarehouse}
      />

      <EditStockTransferLineModal
        line={editingLine}
        isOpen={!!editingLine}
        onClose={() => setEditingLine(null)}
        onSave={handleLineSaved}
        fromWarehouse={fromWarehouse}
      />
    </div>
  );
}
