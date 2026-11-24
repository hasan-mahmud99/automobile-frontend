"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Box,
  Check,
  CheckCircle2,
  Package,
  Plus,
  Search,
  Tag,
  X,
} from "lucide-react";
import {
  getCategoryIcon,
  loadStoredProducts,
  productCategories,
  type Product,
  type ProductCategory,
} from "@/data/products";
import type { StockInReceiveLine } from "@/data/stockIn";
import { formatCurrency, formatNumber } from "@/lib/currency";

interface AddStockInItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddLine: (line: StockInReceiveLine) => void;
  existingProductIds?: string[];
}

export default function AddStockInItemModal({
  isOpen,
  onClose,
  onAddLine,
  existingProductIds = [],
}: AddStockInItemModalProps) {
  const [activeTab, setActiveTab] = useState<"catalog" | "custom">("catalog");
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [selectedProductId, setSelectedProductId] = useState("");
  const [receiveQty, setReceiveQty] = useState("10");
  const [unitCost, setUnitCost] = useState("500");
  const [orderedQty, setOrderedQty] = useState("0");

  // Custom product fields
  const [customName, setCustomName] = useState("");
  const [customCode, setCustomCode] = useState("");
  const [customCategory, setCustomCategory] = useState<ProductCategory>(productCategories[0]);
  const [customCost, setCustomCost] = useState("500");
  const [customQty, setCustomQty] = useState("10");

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      const prods = loadStoredProducts();
      setProducts(prods);
      setSearch("");
      if (prods.length > 0) {
        setSelectedProductId(prods[0].id);
        setUnitCost(prods[0].purchasePrice.toString());
      }
      setError(null);
    }
  }, [isOpen]);

  // When user selects a product from the list
  function handleSelectProduct(prod: Product) {
    setSelectedProductId(prod.id);
    setUnitCost(prod.purchasePrice.toString());
    setError(null);
  }

  // Filtered products list for catalog tab
  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q)
    );
  }, [products, search]);

  if (!isOpen) return null;

  const selectedProduct =
    products.find((p) => p.id === selectedProductId) ||
    filteredProducts[0] ||
    products[0];

  const parsedQty = parseInt(receiveQty, 10) || 0;
  const parsedCost = parseFloat(unitCost) || 0;
  const totalCost = parsedQty * parsedCost;

  function handleSubmitCatalog(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedProduct) {
      setError("Please select a product from the list.");
      return;
    }
    if (parsedQty <= 0) {
      setError("Please enter a valid receive quantity greater than 0.");
      return;
    }
    if (parsedCost <= 0) {
      setError("Please enter a valid unit cost greater than 0.");
      return;
    }

    const IconComponent =
      typeof selectedProduct.icon === "function" || typeof selectedProduct.icon === "object"
        ? selectedProduct.icon
        : getCategoryIcon(selectedProduct.category) || Box;

    const newLine: StockInReceiveLine = {
      id: `stockin-line-${Date.now()}`,
      productId: selectedProduct.id,
      name: selectedProduct.name,
      code: selectedProduct.code,
      icon: IconComponent,
      iconClassName: selectedProduct.iconClassName || "bg-blue-50 text-blue-600",
      orderedQty: parseInt(orderedQty, 10) || 0,
      alreadyReceivedQty: 0,
      receiveQty: parsedQty,
      unitCost: parsedCost,
    };

    onAddLine(newLine);
    onClose();
  }

  function handleSubmitCustom(e: React.FormEvent) {
    e.preventDefault();
    if (!customName.trim()) {
      setError("Please enter a product name.");
      return;
    }
    const finalCode = (customCode.trim() || `PRD-${Math.floor(100 + Math.random() * 900)}`).toUpperCase();
    const qty = parseInt(customQty, 10) || 0;
    const cost = parseFloat(customCost) || 0;

    if (qty <= 0) {
      setError("Please enter a valid receive quantity greater than 0.");
      return;
    }
    if (cost <= 0) {
      setError("Please enter a valid unit cost greater than 0.");
      return;
    }

    const newLine: StockInReceiveLine = {
      id: `stockin-custom-${Date.now()}`,
      productId: `custom-${Date.now()}`,
      name: customName.trim(),
      code: finalCode,
      icon: getCategoryIcon(customCategory) || Box,
      iconClassName: "bg-blue-50 text-blue-600",
      orderedQty: 0,
      alreadyReceivedQty: 0,
      receiveQty: qty,
      unitCost: cost,
    };

    onAddLine(newLine);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      <button
        type="button"
        aria-label="Close dialog"
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Add Received Item"
        className="relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl animate-in fade-in"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Package className="h-5 w-5" strokeWidth={2.25} />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900">Add Item to Stock In</h2>
              <p className="text-xs text-slate-500">
                Select parts from inventory catalog or register custom inbound items
              </p>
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

        {/* Tab switch */}
        <div className="flex border-b border-slate-100 bg-slate-50/50 px-6 pt-2">
          <button
            type="button"
            onClick={() => {
              setActiveTab("catalog");
              setError(null);
            }}
            className={`border-b-2 px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
              activeTab === "catalog"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
          >
            Select from Catalog ({products.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab("custom");
              setError(null);
            }}
            className={`border-b-2 px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
              activeTab === "custom"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
          >
            + Custom / Unlisted Part
          </button>
        </div>

        {error && (
          <div className="mx-6 mt-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
            <span>{error}</span>
          </div>
        )}

        {/* Catalog Tab Body */}
        {activeTab === "catalog" && (
          <form onSubmit={handleSubmitCatalog} className="flex flex-col flex-1 overflow-y-auto p-6 space-y-4">
            {/* Live Search Input */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Search Product Catalog
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  strokeWidth={2}
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter by product name, SKU, brand, category..."
                  className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-10 pr-4 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                />
              </div>
            </div>

            {/* Product selection list */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Select Product ({filteredProducts.length} available)
              </label>
              <div className="max-h-48 overflow-y-auto rounded-xl border border-slate-200 bg-white divide-y divide-slate-50">
                {filteredProducts.map((p) => {
                  const isSelected = selectedProduct?.id === p.id;
                  const isAlreadyAdded = existingProductIds.includes(p.id);
                  const ItemIcon =
                    typeof p.icon === "function" || typeof p.icon === "object"
                      ? p.icon
                      : getCategoryIcon(p.category) || Box;

                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleSelectProduct(p)}
                      className={`flex w-full items-center justify-between p-3 text-left transition cursor-pointer ${
                        isSelected
                          ? "bg-blue-50/80 text-blue-900 font-semibold"
                          : "hover:bg-slate-50 text-slate-700"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                            p.iconClassName || "bg-slate-100 text-slate-600"
                          }`}
                        >
                          <ItemIcon className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-bold truncate text-slate-900">{p.name}</p>
                          <div className="flex items-center gap-2 text-[11px] text-slate-500 font-mono mt-0.5">
                            <span className="font-bold text-slate-700 bg-slate-100 px-1 rounded">{p.code}</span>
                            <span>•</span>
                            <span>{p.category}</span>
                            <span>•</span>
                            <span>Stock: {p.stock} {p.unit || "pcs"}</span>
                            {isAlreadyAdded && (
                              <span className="text-amber-600 font-bold bg-amber-50 px-1 rounded">In Table</span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0 ml-2">
                        <span className="text-xs font-extrabold text-slate-800">
                          {formatCurrency(p.purchasePrice)}
                        </span>
                        {isSelected && (
                          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-white">
                            <Check className="h-3.5 w-3.5" />
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}

                {filteredProducts.length === 0 && (
                  <p className="p-4 text-center text-xs text-slate-400">
                    No products found matching &ldquo;{search}&rdquo;.
                  </p>
                )}
              </div>
            </div>

            {/* Quantities and Unit Cost */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Receive Qty *
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={receiveQty}
                  onChange={(e) => setReceiveQty(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-bold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Unit Cost (৳) *
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  required
                  value={unitCost}
                  onChange={(e) => setUnitCost(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-bold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Ordered Qty (Ref)
                </label>
                <input
                  type="number"
                  min="0"
                  value={orderedQty}
                  onChange={(e) => setOrderedQty(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                />
              </div>
            </div>

            {/* Total Line Preview */}
            <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-3.5 flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-600">Total Receiving Line Value:</span>
              <span className="text-base font-extrabold text-blue-700">
                {formatCurrency(totalCost)}
              </span>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 cursor-pointer transition"
              >
                <Plus className="h-4 w-4" />
                <span>Add to Received Items</span>
              </button>
            </div>
          </form>
        )}

        {/* Custom Part Tab Body */}
        {activeTab === "custom" && (
          <form onSubmit={handleSubmitCustom} className="flex flex-col flex-1 overflow-y-auto p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Part / Item Name *
                </label>
                <input
                  type="text"
                  required
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="e.g. Fork Oil Seal 37mm"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  SKU / Code *
                </label>
                <input
                  type="text"
                  required
                  value={customCode}
                  onChange={(e) => setCustomCode(e.target.value)}
                  placeholder="e.g. FS-037"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-mono font-bold text-slate-900 focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Category *
              </label>
              <select
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value as ProductCategory)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none"
              >
                {productCategories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Receive Qty *
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={customQty}
                  onChange={(e) => setCustomQty(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-bold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Unit Cost (৳) *
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  required
                  value={customCost}
                  onChange={(e) => setCustomCost(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-bold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                />
              </div>
            </div>

            {/* Total */}
            <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-3.5 flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-600">Total Receiving Line Value:</span>
              <span className="text-base font-extrabold text-blue-700">
                {formatCurrency((parseInt(customQty, 10) || 0) * (parseFloat(customCost) || 0))}
              </span>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 cursor-pointer transition"
              >
                <Plus className="h-4 w-4" />
                <span>Add Custom Item</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
