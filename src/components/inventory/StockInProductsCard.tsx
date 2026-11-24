"use client";

import { FilterX, Package, Plus, ScanLine, Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import StockInLineRow from "@/components/inventory/StockInLineRow";
import AddStockInItemModal from "@/components/inventory/AddStockInItemModal";
import StockInLineDetailsModal from "@/components/inventory/StockInLineDetailsModal";
import EditStockInLineModal from "@/components/inventory/EditStockInLineModal";
import type { StockInReceiveLine } from "@/data/stockIn";

interface StockInProductsCardProps {
  lines: StockInReceiveLine[];
  onAddLine: (line: StockInReceiveLine) => void;
  onUpdateLine?: (line: StockInReceiveLine) => void;
  onReceiveQtyChange: (id: string, receiveQty: number) => void;
  onUnitCostChange: (id: string, unitCost: number) => void;
  onRemove: (id: string) => void;
  onScanClick: () => void;
}

export default function StockInProductsCard({
  lines,
  onAddLine,
  onUpdateLine,
  onReceiveQtyChange,
  onUnitCostChange,
  onRemove,
  onScanClick,
}: StockInProductsCardProps) {
  const [search, setSearch] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [viewingLine, setViewingLine] = useState<StockInReceiveLine | null>(null);
  const [editingLine, setEditingLine] = useState<StockInReceiveLine | null>(null);

  // Dynamic live search filtering across lines
  const filteredLines = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return lines;

    return lines.filter(
      (line) =>
        line.name.toLowerCase().includes(q) ||
        line.code.toLowerCase().includes(q) ||
        String(line.receiveQty).includes(q) ||
        String(line.unitCost).includes(q)
    );
  }, [lines, search]);

  const existingProductIds = useMemo(() => lines.map((l) => l.productId), [lines]);

  function handleLineAdded(line: StockInReceiveLine) {
    onAddLine(line);
  }

  function handleLineSaved(updatedLine: StockInReceiveLine) {
    if (onUpdateLine) {
      onUpdateLine(updatedLine);
    } else {
      onReceiveQtyChange(updatedLine.id, updatedLine.receiveQty);
      onUnitCostChange(updatedLine.id, updatedLine.unitCost);
    }
  }

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Package className="h-5 w-5 text-slate-700" strokeWidth={2} />
            Received Items ({lines.length})
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Verify shipment quantities and purchase costs
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Dynamic Search Bar */}
          <div className="relative w-full sm:w-64">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              strokeWidth={2}
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, SKU..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-8 text-xs text-slate-700 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 transition"
            />
            {search.trim().length > 0 && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 flex h-5 w-5 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>

          {/* Barcode scanner */}
          <button
            type="button"
            onClick={onScanClick}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 cursor-pointer"
          >
            <ScanLine className="h-3.5 w-3.5" strokeWidth={2} />
            Scan Barcode
          </button>

          {/* Add Item Button */}
          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs shadow-blue-200 transition hover:bg-blue-700 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
            <span>Add Item</span>
          </button>
        </div>
      </div>

      {/* Filter Feedback Chip */}
      {search.trim().length > 0 && (
        <div className="mt-3 flex items-center justify-between rounded-xl bg-blue-50/70 border border-blue-100 px-3.5 py-1.5 text-xs text-blue-800">
          <span>
            Found <strong>{filteredLines.length}</strong> of {lines.length} items matching &ldquo;<strong>{search}</strong>&rdquo;
          </span>
          <button
            type="button"
            onClick={() => setSearch("")}
            className="inline-flex items-center gap-1 font-bold text-blue-700 hover:text-blue-900 cursor-pointer"
          >
            <FilterX className="h-3 w-3" />
            <span>Clear</span>
          </button>
        </div>
      )}

      {/* Received Items Table */}
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[860px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-100 text-left text-xs font-semibold text-slate-400">
              <th className="pb-2.5 pr-2">#</th>
              <th className="pb-2.5 pr-3">Product</th>
              <th className="pb-2.5 pr-3">SKU</th>
              <th className="pb-2.5 pr-3">Ordered Qty</th>
              <th className="pb-2.5 pr-3">Already Received</th>
              <th className="pb-2.5 pr-3">Receive Qty *</th>
              <th className="pb-2.5 pr-3">Unit Cost (৳)</th>
              <th className="pb-2.5 pr-3">Total (৳)</th>
              <th className="pb-2.5 text-right font-semibold">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filteredLines.map((line, index) => (
              <StockInLineRow
                key={line.id}
                index={index + 1}
                line={line}
                onReceiveQtyChange={onReceiveQtyChange}
                onUnitCostChange={onUnitCostChange}
                onRemove={onRemove}
                onView={(item) => setViewingLine(item)}
                onEdit={(item) => setEditingLine(item)}
              />
            ))}
          </tbody>
        </table>

        {filteredLines.length === 0 && (
          <div className="flex flex-col items-center justify-center gap-2 py-10 text-center">
            <p className="text-sm font-semibold text-slate-600">
              {search.trim().length > 0 ? "No received items match your search" : "No items to receive"}
            </p>
            <p className="text-xs text-slate-400">
              {search.trim().length > 0
                ? "Try clearing the search term or adding a new part."
                : "Select a purchase order or click '+ Add Item' above."}
            </p>
          </div>
        )}
      </div>

      {/* Add Stock In Item Modal */}
      <AddStockInItemModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddLine={handleLineAdded}
        existingProductIds={existingProductIds}
      />

      {/* View Item Details Modal */}
      <StockInLineDetailsModal
        line={viewingLine}
        isOpen={Boolean(viewingLine)}
        onClose={() => setViewingLine(null)}
      />

      {/* Edit Line Modal */}
      <EditStockInLineModal
        line={editingLine}
        isOpen={Boolean(editingLine)}
        onClose={() => setEditingLine(null)}
        onSave={handleLineSaved}
      />
    </div>
  );
}
