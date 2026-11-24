"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Barcode,
  Check,
  CheckCircle2,
  Download,
  Filter,
  Loader2,
  Printer,
  Search,
  Sparkles,
  Tag,
  X,
} from "lucide-react";
import type { Product } from "@/data/products";
import {
  downloadMultipleBarcodesPNG,
  generateEAN13Barcode,
  getProductBarcode,
  printBarcodeLabels,
} from "@/lib/barcode";
import { formatCurrency } from "@/lib/currency";

interface BulkBarcodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  selectedIds?: Set<string>;
  onUpdateProducts?: (updatedList: Product[]) => void;
}

export default function BulkBarcodeModal({
  isOpen,
  onClose,
  products,
  selectedIds,
  onUpdateProducts,
}: BulkBarcodeModalProps) {
  // Products currently in bulk selection or all
  const initialSelected = useMemo(() => {
    if (selectedIds && selectedIds.size > 0) {
      return products.filter((p) => selectedIds.has(p.id));
    }
    return products.slice(0, 15); // default to first 15 if none selected
  }, [products, selectedIds]);

  const [activeProducts, setActiveProducts] = useState<Product[]>([]);
  const [checkedIds, setCheckedIds] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState("");
  const [useStockQuantity, setUseStockQuantity] = useState(false);
  const [showPrice, setShowPrice] = useState(true);
  const [showStoreName, setShowStoreName] = useState(true);
  const [showSku, setShowSku] = useState(true);

  // Download progress state
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState({ current: 0, total: 0 });
  const [notification, setNotification] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setActiveProducts(initialSelected);
      setCheckedIds(new Set(initialSelected.map((p) => p.id)));
      setSearchQuery("");
      setNotification(null);
    }
  }, [isOpen, initialSelected]);

  if (!isOpen) return null;

  const filteredItems = activeProducts.filter((p) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.code.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q)
    );
  });

  const selectedCount = checkedIds.size;
  const totalLabelsToPrint = activeProducts
    .filter((p) => checkedIds.has(p.id))
    .reduce((sum, p) => sum + (useStockQuantity ? Math.max(1, p.stock) : 1), 0);

  function handleToggle(id: string) {
    setCheckedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function handleToggleAll() {
    if (checkedIds.size === filteredItems.length) {
      setCheckedIds(new Set());
    } else {
      setCheckedIds(new Set(filteredItems.map((p) => p.id)));
    }
  }

  // 1-Click Auto Generate Missing Barcodes
  function handleGenerateMissing() {
    let generatedCount = 0;
    const updated = activeProducts.map((p) => {
      if (!p.barcode || !p.barcode.trim()) {
        generatedCount++;
        return { ...p, barcode: generateEAN13Barcode() };
      }
      return p;
    });

    setActiveProducts(updated);
    if (onUpdateProducts) {
      onUpdateProducts(updated);
    }
    setNotification(
      generatedCount > 0
        ? `Successfully generated ${generatedCount} new EAN-13 barcodes!`
        : "All selected products already have valid barcodes!"
    );
    setTimeout(() => setNotification(null), 4000);
  }

  // Multiple / Bulk Download PNG Images
  async function handleDownloadAll() {
    const targets = activeProducts.filter((p) => checkedIds.has(p.id));
    if (targets.length === 0) return;

    setIsDownloading(true);
    setDownloadProgress({ current: 0, total: targets.length });

    try {
      await downloadMultipleBarcodesPNG(targets, (current, total) => {
        setDownloadProgress({ current, total });
      });
      setNotification(`Downloaded ${targets.length} barcode PNG images successfully!`);
    } catch {
      setNotification("Download interrupted. Please check browser download permissions.");
    } finally {
      setIsDownloading(false);
      setTimeout(() => setNotification(null), 4000);
    }
  }

  // Print All Labels
  function handlePrintAll() {
    const targets = activeProducts.filter((p) => checkedIds.has(p.id));
    if (targets.length === 0) return;

    const printItems = targets.map((p) => ({
      product: p,
      quantity: useStockQuantity ? Math.max(1, p.stock) : 1,
    }));

    printBarcodeLabels(printItems, {
      showPrice,
      showStoreName,
      showSku,
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
      <div className="relative w-full max-w-4xl max-h-[90vh] overflow-hidden rounded-3xl bg-white shadow-2xl border border-slate-100 flex flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 bg-slate-50/80">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-md shadow-blue-200">
              <Barcode className="h-5 w-5" strokeWidth={2} />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900">
                  Multiple Barcode Center (বারকোড ম্যানেজমেন্ট)
                </h2>
                <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-bold text-blue-800">
                  {selectedCount} Selected
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Generate, preview, batch download and print barcodes for multiple inventory items
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-200/60 hover:text-slate-700 transition cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Toolbar & Filter Bar */}
        <div className="border-b border-slate-100 p-4 space-y-3 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Search Input */}
            <div className="relative flex-1 min-w-[220px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search by product name, SKU, or brand..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-slate-200 pl-9 pr-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
              />
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleGenerateMissing}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100 transition cursor-pointer"
                title="Automatically generate EAN-13 barcodes for any items that don't have one yet"
              >
                <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                <span>Auto-Generate Missing (অনুপস্থিত বারকোড তৈরি)</span>
              </button>

              <button
                type="button"
                onClick={handleToggleAll}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition cursor-pointer"
              >
                {checkedIds.size === filteredItems.length ? "Deselect All" : "Select All"}
              </button>
            </div>
          </div>

          {/* Label Printing Configuration Options */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs">
            <div className="flex items-center gap-4">
              <span className="font-bold text-slate-700">Display Options:</span>
              <label className="flex items-center gap-1.5 text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showStoreName}
                  onChange={(e) => setShowStoreName(e.target.checked)}
                  className="rounded text-blue-600 focus:ring-blue-200 h-3.5 w-3.5"
                />
                <span>Store Name</span>
              </label>
              <label className="flex items-center gap-1.5 text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showPrice}
                  onChange={(e) => setShowPrice(e.target.checked)}
                  className="rounded text-blue-600 focus:ring-blue-200 h-3.5 w-3.5"
                />
                <span>Price (৳)</span>
              </label>
              <label className="flex items-center gap-1.5 text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showSku}
                  onChange={(e) => setShowSku(e.target.checked)}
                  className="rounded text-blue-600 focus:ring-blue-200 h-3.5 w-3.5"
                />
                <span>SKU Code</span>
              </label>
            </div>

            <label className="flex items-center gap-2 font-medium text-slate-700 cursor-pointer bg-slate-100 px-2.5 py-1 rounded-lg">
              <input
                type="checkbox"
                checked={useStockQuantity}
                onChange={(e) => setUseStockQuantity(e.target.checked)}
                className="rounded text-blue-600 focus:ring-blue-200 h-3.5 w-3.5"
              />
              <span>Quantity: Match Stock Quantity ({totalLabelsToPrint} Labels total)</span>
            </label>
          </div>
        </div>

        {/* Notification Toast */}
        {notification && (
          <div className="mx-6 mt-3 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800 animate-in fade-in">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>{notification}</span>
          </div>
        )}

        {/* Product Cards Grid */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {filteredItems.map((product) => {
              const isChecked = checkedIds.has(product.id);
              const barcodeValue = getProductBarcode(product);

              return (
                <div
                  key={product.id}
                  onClick={() => handleToggle(product.id)}
                  className={`relative flex flex-col justify-between rounded-2xl border p-3.5 transition cursor-pointer ${
                    isChecked
                      ? "border-blue-500 bg-blue-50/30 shadow-xs"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleToggle(product.id)}
                        onClick={(e) => e.stopPropagation()}
                        className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-200 cursor-pointer shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="font-bold text-xs text-slate-900 truncate">
                          {product.name}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">
                          {product.brand} • <span className="font-mono text-slate-700">{product.code}</span>
                        </p>
                      </div>
                    </div>
                    <span className="font-bold text-xs text-emerald-700 shrink-0">
                      {formatCurrency(product.sellingPrice)}
                    </span>
                  </div>

                  {/* Barcode visual preview strip */}
                  <div className="mt-3 rounded-xl border border-slate-100 bg-slate-50 p-2 text-center">
                    <div className="flex items-center justify-center gap-[2px] h-9 overflow-hidden px-2">
                      {barcodeValue.split("").map((digit, idx) => {
                        const d = parseInt(digit, 10) || 1;
                        return (
                          <div
                            key={idx}
                            style={{
                              width: `${(d % 3) + 1}px`,
                              height: "100%",
                              backgroundColor: "#1e293b",
                            }}
                          />
                        );
                      })}
                    </div>
                    <span className="block font-mono text-[11px] font-bold text-slate-800 tracking-wider mt-1">
                      {barcodeValue}
                    </span>
                  </div>

                  <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100">
                    <span>Stock: <strong className="text-slate-800">{product.stock} {product.unit}</strong></span>
                    <span>Labels: <strong>{useStockQuantity ? Math.max(1, product.stock) : 1}</strong></span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Modal Footer Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-6 py-4 bg-slate-50/80">
          <div className="text-xs text-slate-600">
            <strong>{selectedCount}</strong> items selected • <strong>{totalLabelsToPrint}</strong> total labels ready
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition cursor-pointer"
            >
              Cancel
            </button>

            {/* Multiple Download Button */}
            <button
              type="button"
              disabled={selectedCount === 0 || isDownloading}
              onClick={handleDownloadAll}
              className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-white px-4 py-2 text-xs font-semibold text-blue-700 shadow-2xs hover:bg-blue-50 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isDownloading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                  <span>
                    Downloading ({downloadProgress.current}/{downloadProgress.total})...
                  </span>
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" />
                  <span>Download Multiple PNGs ({selectedCount})</span>
                </>
              )}
            </button>

            {/* Bulk Print Button */}
            <button
              type="button"
              disabled={selectedCount === 0}
              onClick={handlePrintAll}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-blue-200 hover:bg-blue-700 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Printer className="h-4 w-4" />
              <span>Print {totalLabelsToPrint} Labels (A4 / Sticker)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
