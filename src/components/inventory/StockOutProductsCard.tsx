"use client";

import { Plus, ScanLine, Search, Trash2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import StockOutLineRow from "@/components/inventory/StockOutLineRow";
import type { StockOutLineItem } from "@/data/stockOut";
import { initialProducts, loadStoredProducts, type Product } from "@/data/products";
import { formatCurrency } from "@/lib/currency";

interface StockOutProductsCardProps {
  lines: StockOutLineItem[];
  isBillable?: boolean;
  onPickProduct: (productId: string) => void;
  onQuantityChange: (id: string, quantity: number) => void;
  onUnitPriceChange: (id: string, unitPrice: number) => void;
  onRemove: (id: string) => void;
  onClearAll: () => void;
  onScanClick: () => void;
}

export default function StockOutProductsCard({
  lines,
  isBillable = true,
  onPickProduct,
  onQuantityChange,
  onUnitPriceChange,
  onRemove,
  onClearAll,
  onScanClick,
}: StockOutProductsCardProps) {
  const [query, setQuery] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [availableProducts, setAvailableProducts] = useState<Product[]>([]);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stored = loadStoredProducts();
    if (stored && stored.length > 0) {
      setAvailableProducts(stored);
    } else {
      setAvailableProducts(initialProducts);
    }
  }, []);

  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return [];
    return availableProducts
      .filter(
        (product) =>
          product.name.toLowerCase().includes(normalized) ||
          product.code.toLowerCase().includes(normalized) ||
          product.brand.toLowerCase().includes(normalized) ||
          (product.barcode && product.barcode.toLowerCase().includes(normalized)),
      )
      .slice(0, 8);
  }, [query, availableProducts]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2.5 text-base font-bold text-slate-900">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
            2
          </span>
          Add Items
        </h2>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => searchInputRef.current?.focus()}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm shadow-blue-200 transition hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" strokeWidth={2.5} />
            Add Item
          </button>
          <button
            type="button"
            onClick={onScanClick}
            aria-label="Scan barcode"
            title="Scan barcode"
            className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-50"
          >
            <ScanLine className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>
      </div>

      <div ref={containerRef} className="relative mt-4">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          strokeWidth={2}
        />
        <input
          ref={searchInputRef}
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setIsDropdownOpen(true);
          }}
          onFocus={() => setIsDropdownOpen(true)}
          placeholder="Search product by name, SKU, or barcode..."
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-700 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
        />

        {isDropdownOpen && query.trim().length > 0 && (
          <div className="absolute left-0 right-0 z-20 mt-2 max-h-72 overflow-y-auto rounded-xl border border-slate-100 bg-white py-1.5 shadow-lg">
            {results.length === 0 ? (
              <p className="px-4 py-3 text-sm text-slate-400">No matching products found.</p>
            ) : (
              results.map((product) => (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => {
                    onPickProduct(product.id);
                    setQuery("");
                    setIsDropdownOpen(false);
                  }}
                  className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm transition hover:bg-slate-50 cursor-pointer"
                >
                  <div>
                    <p className="font-semibold text-slate-900">{product.name}</p>
                    <p className="text-xs text-slate-500">
                      {product.code} • {product.brand} • <span className={product.stock <= product.reorderLevel ? "font-bold text-amber-600" : "text-slate-600"}>Stock: {product.stock} {product.unit}</span>
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <span className="font-bold text-slate-900">
                      {formatCurrency(isBillable ? product.sellingPrice : product.purchasePrice)}
                    </span>
                    <p className="text-[10px] text-slate-400">
                      {isBillable ? "Selling Price" : "Cost (Write-Off)"}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>
        )}
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-sm">
          <thead>
            <tr className="text-left text-xs text-slate-400">
              <th className="pb-2 pr-2 font-medium">#</th>
              <th className="pb-2 pr-3 font-medium">Product</th>
              <th className="pb-2 pr-3 font-medium">SKU</th>
              <th className="pb-2 pr-3 font-medium">Available Stock</th>
              <th className="pb-2 pr-3 font-medium">Issue Qty *</th>
              <th className="pb-2 pr-3 font-medium">{isBillable ? "Unit Price (৳)" : "Unit Cost (৳)"}</th>
              <th className="pb-2 pr-3 font-medium">{isBillable ? "Total (৳)" : "Total Cost (৳)"}</th>
              <th className="pb-2 font-medium">
                <span className="sr-only">Action</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {lines.map((line, index) => (
              <StockOutLineRow
                key={line.id}
                index={index + 1}
                line={line}
                onQuantityChange={onQuantityChange}
                onUnitPriceChange={onUnitPriceChange}
                onRemove={onRemove}
              />
            ))}
          </tbody>
        </table>

        {lines.length === 0 && (
          <p className="py-8 text-center text-sm text-slate-400">
            No products added yet. Search above to issue stock.
          </p>
        )}
      </div>

      {lines.length > 0 && (
        <div className="mt-4">
          <button
            type="button"
            onClick={onClearAll}
            className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-100"
          >
            <Trash2 className="h-4 w-4" strokeWidth={2} />
            Clear All
          </button>
        </div>
      )}
    </div>
  );
}
