"use client";

import {
  Box,
  Check,
  Download,
  FileSpreadsheet,
  Layers,
  Loader2,
  PackageSearch,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import ProductSearchBar from "@/components/common/ProductSearchBar";
import AddProductCatalogModal from "@/components/purchase/AddProductCatalogModal";
import EditPurchaseLineModal from "@/components/purchase/EditPurchaseLineModal";
import PurchaseLineRow from "@/components/purchase/PurchaseLineRow";
import ViewProductModal from "@/components/purchase/ViewProductModal";
import type { PurchaseLineItem } from "@/data/purchase";
import { initialProducts } from "@/data/products";
import { downloadSamplePurchaseItemsExcel, parsePurchaseItemsFile } from "@/lib/purchaseExcel";
import { formatCurrency } from "@/lib/currency";

interface AddProductsCardProps {
  lines: PurchaseLineItem[];
  onPickProduct: (productId: string) => void;
  onQuantityChange: (id: string, quantity: number) => void;
  onUnitPriceChange: (id: string, unitPrice: number) => void;
  onRemove: (id: string) => void;
  onClearAll: () => void;
  onScanClick: () => void;
  onImportLines?: (lines: PurchaseLineItem[]) => void;
}

export default function AddProductsCard({
  lines,
  onPickProduct,
  onQuantityChange,
  onUnitPriceChange,
  onRemove,
  onClearAll,
  onScanClick,
  onImportLines,
}: AddProductsCardProps) {
  const [query, setQuery] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isCatalogModalOpen, setIsCatalogModalOpen] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const excelInputRef = useRef<HTMLInputElement>(null);

  async function handleExcelFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsImporting(true);
    try {
      const items = await parsePurchaseItemsFile(file);
      if (items.length > 0 && onImportLines) {
        onImportLines(items);
      }
    } catch (err) {
      console.error("Failed to parse items file:", err);
    } finally {
      setIsImporting(false);
      if (excelInputRef.current) excelInputRef.current.value = "";
    }
  }

  // Modals state for View and Edit
  const [viewingLine, setViewingLine] = useState<PurchaseLineItem | null>(null);
  const [editingLine, setEditingLine] = useState<PurchaseLineItem | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Map of productId to quantity in the current purchase order
  const addedQuantities = useMemo(() => {
    const map: Record<string, number> = {};
    for (const l of lines) {
      map[l.productId] = (map[l.productId] || 0) + l.quantity;
    }
    return map;
  }, [lines]);

  // Dynamic real-time search across catalog
  const catalogResults = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return [];

    return initialProducts
      .filter((product) => {
        return (
          product.name.toLowerCase().includes(normalized) ||
          product.code.toLowerCase().includes(normalized) ||
          product.brand.toLowerCase().includes(normalized) ||
          product.category.toLowerCase().includes(normalized) ||
          (product.barcode && product.barcode.toLowerCase().includes(normalized)) ||
          (product.description && product.description.toLowerCase().includes(normalized))
        );
      })
      .slice(0, 8);
  }, [query]);

  // Matching items inside the existing PO table
  const matchingLineIds = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return new Set<string>();

    const matches = new Set<string>();
    for (const l of lines) {
      if (
        l.name.toLowerCase().includes(normalized) ||
        l.code.toLowerCase().includes(normalized) ||
        l.category.toLowerCase().includes(normalized)
      ) {
        matches.add(l.id);
      }
    }
    return matches;
  }, [query, lines]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleSelectProduct(productId: string) {
    onPickProduct(productId);
    setQuery("");
    setIsDropdownOpen(false);
    setActiveIndex(0);
    searchInputRef.current?.focus();
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (!isDropdownOpen && query.trim().length > 0) {
      setIsDropdownOpen(true);
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) => Math.min(prev + 1, catalogResults.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) => Math.max(prev - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (activeIndex >= 0 && catalogResults[activeIndex]) {
        handleSelectProduct(catalogResults[activeIndex].id);
      } else if (catalogResults.length > 0) {
        handleSelectProduct(catalogResults[0].id);
      }
    } else if (event.key === "Escape") {
      setIsDropdownOpen(false);
    }
  }

  function handleIncreaseLine(id: string) {
    const target = lines.find((l) => l.id === id);
    if (target) {
      onQuantityChange(id, target.quantity + 1);
    }
  }

  function handleSaveEdit(id: string, quantity: number, unitPrice: number) {
    onQuantityChange(id, quantity);
    onUnitPriceChange(id, unitPrice);
  }

  const totalPoQuantity = lines.reduce((sum, l) => sum + l.quantity, 0);
  const totalPoAmount = lines.reduce((sum, l) => sum + l.quantity * l.unitPrice, 0);

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-4 ring-blue-50/50">
            <Box className="h-5 w-5" strokeWidth={2} />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-900">Purchase Order Items</h2>
              <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-blue-700">
                {lines.length} {lines.length === 1 ? "item" : "items"}
              </span>
            </div>
            <p className="text-xs text-slate-400">Search and add automobile & bike spare parts to this order</p>
          </div>
        </div>

        {/* Excel Import & Sample Actions */}
        <div className="flex items-center gap-2">
          <input
            ref={excelInputRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={handleExcelFile}
            className="hidden"
            aria-label="Upload Purchase Items File"
          />
          <button
            type="button"
            onClick={downloadSamplePurchaseItemsExcel}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-2xs transition hover:border-slate-300 hover:bg-slate-50 cursor-pointer"
            title="Download sample purchase items Excel template"
          >
            <Download className="h-3.5 w-3.5 text-emerald-600" />
            <span className="hidden sm:inline">Sample (.xlsx)</span>
          </button>

          {onImportLines && (
            <button
              type="button"
              onClick={() => excelInputRef.current?.click()}
              disabled={isImporting}
              className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50/70 px-3.5 py-1.5 text-xs font-semibold text-blue-700 shadow-2xs transition hover:bg-blue-100 disabled:opacity-60 cursor-pointer"
              title="Upload Excel spreadsheet to add items into this purchase order"
            >
              {isImporting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-600" />
              ) : (
                <Upload className="h-3.5 w-3.5 text-blue-600" />
              )}
              <span>Import Excel</span>
            </button>
          )}
        </div>
      </div>

      {/* Unified Searchbar & Catalog Browser Toolbar */}
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <div ref={containerRef} className="relative flex-1">
          <ProductSearchBar
            value={query}
            onChange={(value) => {
              setQuery(value);
              setIsDropdownOpen(value.trim().length > 0);
              setActiveIndex(0);
            }}
            onFocus={() => {
              if (query.trim().length > 0) setIsDropdownOpen(true);
            }}
            onKeyDown={handleKeyDown}
            onScanClick={onScanClick}
            placeholder="Type product name, SKU / part number, or click barcode icon..."
            inputRef={searchInputRef}
          />

          {/* Auto-Suggest Dropdown */}
          {isDropdownOpen && query.trim().length > 0 && (
            <div className="absolute left-0 right-0 z-30 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl ring-1 ring-black/5 animate-in fade-in zoom-in-95 duration-100">
              <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/80 px-4 py-2 text-xs font-semibold text-slate-500">
                <span>Catalog Matches ({catalogResults.length})</span>
                <span className="text-[11px] font-normal text-slate-400">
                  ↑↓ navigate · Press ↵ to add to order
                </span>
              </div>

              <div className="max-h-72 overflow-y-auto p-1.5 divide-y divide-slate-50">
                {catalogResults.length === 0 ? (
                  <div className="p-4 text-center text-sm text-slate-400">
                    No matching products found for &ldquo;{query}&rdquo;
                  </div>
                ) : (
                  catalogResults.map((product, idx) => {
                    const Icon = product.icon;
                    const inPoQty = addedQuantities[product.id] || 0;
                    const isItemActive = idx === activeIndex;

                    return (
                      <div
                        key={product.id}
                        onClick={() => handleSelectProduct(product.id)}
                        onMouseEnter={() => setActiveIndex(idx)}
                        className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl p-2.5 text-sm transition ${
                          isItemActive ? "bg-blue-50/70" : "hover:bg-slate-50"
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${product.iconClassName}`}
                          >
                            <Icon className="h-5 w-5" strokeWidth={1.5} />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-slate-900">{product.name}</p>
                            <p className="text-xs text-slate-400">
                              <span className="font-mono font-medium text-slate-600">{product.code}</span>
                              <span> · {product.brand}</span>
                              <span> · {product.category}</span>
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <div className="text-right">
                            <p className="font-bold text-slate-800">
                              {formatCurrency(product.purchasePrice)}
                            </p>
                            <p className="text-[11px] text-slate-400">Stock: {product.stock}</p>
                          </div>

                          {inPoQty > 0 ? (
                            <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800">
                              <Check className="h-3 w-3" strokeWidth={3} />
                              {inPoQty} in PO
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSelectProduct(product.id);
                              }}
                              className="inline-flex items-center gap-1 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700"
                            >
                              <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
                              Add
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {matchingLineIds.size > 0 && (
                <div className="border-t border-slate-100 bg-blue-50/50 px-4 py-2 text-xs text-blue-700 flex items-center justify-between">
                  <span>
                    💡 {matchingLineIds.size} {matchingLineIds.size === 1 ? "item" : "items"} in current table highlighted
                  </span>
                  <span className="text-[11px] text-blue-500">Scroll table to review</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Add Product from Catalog Button */}
        <button
          type="button"
          onClick={() => setIsCatalogModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700 active:scale-95 shrink-0 cursor-pointer"
        >
          <Plus className="h-4 w-4" strokeWidth={2.5} />
          <span>Add Product</span>
        </button>
      </div>

      {/* Query notification if matching items in PO */}
      {query.trim() && matchingLineIds.size > 0 && (
        <div className="mt-2.5 flex items-center justify-between text-xs text-blue-700 bg-blue-50/60 rounded-xl px-3.5 py-2 border border-blue-100">
          <span>
            Highlighting <strong>{matchingLineIds.size}</strong> matching products in the purchase order table.
          </span>
          <button
            type="button"
            onClick={() => setQuery("")}
            className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
          >
            Clear Search
          </button>
        </div>
      )}

      {/* Products Table with rounded container */}
      <div className="mt-4 overflow-hidden rounded-xl border border-slate-200/80 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-500">
                <th className="py-3 pl-4 pr-2 font-mono">#</th>
                <th className="py-3 pr-4">Product Details</th>
                <th className="py-3 pr-3">SKU</th>
                <th className="py-3 pr-3">Category</th>
                <th className="py-3 pr-3">Stock</th>
                <th className="py-3 pr-3">Order Qty</th>
                <th className="py-3 pr-3">Unit Cost</th>
                <th className="py-3 pr-4">Total</th>
                <th className="py-3 pr-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {lines.map((line, index) => (
                <PurchaseLineRow
                  key={line.id}
                  index={index + 1}
                  line={line}
                  onQuantityChange={onQuantityChange}
                  onUnitPriceChange={onUnitPriceChange}
                  onIncrease={handleIncreaseLine}
                  onView={(item) => setViewingLine(item)}
                  onEdit={(item) => setEditingLine(item)}
                  onRemove={onRemove}
                  isHighlighted={matchingLineIds.has(line.id)}
                />
              ))}
            </tbody>
          </table>
        </div>

        {/* Empty state when no products in PO */}
        {lines.length === 0 && (
          <div className="flex flex-col items-center justify-center py-14 text-center px-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-500 ring-4 ring-blue-50/50 mb-3">
              <PackageSearch className="h-6 w-6" strokeWidth={1.5} />
            </span>
            <p className="text-base font-bold text-slate-800">No items added to this purchase order</p>
            <p className="max-w-md text-xs text-slate-400 mt-1">
              Search above by part name or SKU, import from Excel, or browse the product catalog to start building your order.
            </p>
            <div className="mt-4 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsCatalogModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 transition cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Browse Catalog
              </button>
              <button
                type="button"
                onClick={() => excelInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
              >
                <Upload className="h-3.5 w-3.5 text-blue-600" />
                Import Excel
              </button>
            </div>
          </div>
        )}

        {/* Table summary footer */}
        {lines.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/60 px-4 py-3 text-xs">
            <button
              type="button"
              onClick={onClearAll}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-semibold text-red-600 hover:bg-red-50 hover:text-red-700 transition cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear Table
            </button>

            <div className="flex items-center gap-4 text-slate-600 font-medium">
              <span>
                Total Lines: <strong className="text-slate-900">{lines.length}</strong>
              </span>
              <span>·</span>
              <span>
                Total Units: <strong className="text-slate-900">{totalPoQuantity} pcs</strong>
              </span>
              <span>·</span>
              <span>
                Items Subtotal:{" "}
                <strong className="text-blue-700 font-bold">{formatCurrency(totalPoAmount)}</strong>
              </span>
            </div>
          </div>
        )}
      </div>

      {/* View Product Details Modal */}
      <ViewProductModal
        line={viewingLine}
        onClose={() => setViewingLine(null)}
        onEditClick={(item) => setEditingLine(item)}
      />

      {/* Edit Purchase Line Modal */}
      <EditPurchaseLineModal
        line={editingLine}
        isOpen={Boolean(editingLine)}
        onClose={() => setEditingLine(null)}
        onSave={handleSaveEdit}
      />

      {/* Add Product Catalog Modal */}
      <AddProductCatalogModal
        isOpen={isCatalogModalOpen}
        onClose={() => setIsCatalogModalOpen(false)}
        onAddProduct={onPickProduct}
        addedProductQuantities={addedQuantities}
      />
    </div>
  );
}
