"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Box,
  Check,
  CheckCircle2,
  MinusCircle,
  Package,
  Plus,
  PlusCircle,
  Search,
  Tag,
  TrendingDown,
  TrendingUp,
  X,
} from "lucide-react";
import {
  getCategoryIcon,
  loadStoredProducts,
  productCategories,
  type Product,
  type ProductCategory,
} from "@/data/products";
import {
  adjustmentReasons,
  type AdjustmentReason,
  type StockAdjustmentLineItem,
} from "@/data/stockAdjustment";
import { formatCurrency, formatNumber } from "@/lib/currency";

interface AddStockAdjustmentItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddLine: (line: StockAdjustmentLineItem) => void;
  existingProductIds?: string[];
}

export default function AddStockAdjustmentItemModal({
  isOpen,
  onClose,
  onAddLine,
  existingProductIds = [],
}: AddStockAdjustmentItemModalProps) {
  const [activeTab, setActiveTab] = useState<"catalog" | "custom">("catalog");
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [selectedProductId, setSelectedProductId] = useState("");
  
  // Adjustment parameters
  const [direction, setDirection] = useState<"decrease" | "increase">("decrease");
  const [quantity, setQuantity] = useState("1");
  const [unitCost, setUnitCost] = useState("500");
  const [reason, setReason] = useState<AdjustmentReason>("Stock Count Correction");
  const [remarks, setRemarks] = useState("");

  // Custom product tab fields
  const [customName, setCustomName] = useState("");
  const [customCode, setCustomCode] = useState("");
  const [customCategory, setCustomCategory] = useState<ProductCategory>(productCategories[0]);
  const [customCurrentStock, setCustomCurrentStock] = useState("10");
  const [customCost, setCustomCost] = useState("500");
  const [customQty, setCustomQty] = useState("1");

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
      setDirection("decrease");
      setQuantity("1");
      setReason("Stock Count Correction");
      setRemarks("");
      setError(null);
    }
  }, [isOpen]);

  function handleSelectProduct(prod: Product) {
    setSelectedProductId(prod.id);
    setUnitCost(prod.purchasePrice.toString());
    setError(null);
  }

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

  const parsedQty = Math.max(1, parseInt(quantity, 10) || 1);
  const parsedCost = Math.max(0, parseFloat(unitCost) || 0);
  const signedAdjustmentQty = direction === "decrease" ? -parsedQty : parsedQty;
  const currentStock = selectedProduct ? selectedProduct.stock : 0;
  const resultingStock = currentStock + signedAdjustmentQty;
  const totalValueImpact = parsedQty * parsedCost;

  const isAlreadyAdded = selectedProduct
    ? existingProductIds.includes(selectedProduct.id)
    : false;

  function handleSubmitCatalog(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedProduct) {
      setError("Please select a product from the list.");
      return;
    }

    if (parsedQty <= 0) {
      setError("Please specify an adjustment quantity greater than 0.");
      return;
    }

    const newLine: StockAdjustmentLineItem = {
      id: `adj-line-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      productId: selectedProduct.id,
      name: selectedProduct.name,
      code: selectedProduct.code,
      icon: selectedProduct.icon,
      iconClassName: selectedProduct.iconClassName || "bg-blue-50 text-blue-600",
      currentStock: selectedProduct.stock,
      unit: selectedProduct.unit,
      adjustmentQty: signedAdjustmentQty,
      unitCost: parsedCost,
      reason,
      category: selectedProduct.category,
      brand: selectedProduct.brand,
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
    const cQty = Math.max(1, parseInt(customQty, 10) || 1);
    const cStock = Math.max(0, parseInt(customCurrentStock, 10) || 0);
    const cCost = Math.max(0, parseFloat(customCost) || 0);
    const cSignedQty = direction === "decrease" ? -cQty : cQty;

    const generatedCode =
      customCode.trim() ||
      `ADJ-${customName.slice(0, 3).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;

    const newLine: StockAdjustmentLineItem = {
      id: `adj-line-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      productId: `custom-adj-${Date.now()}`,
      name: customName.trim(),
      code: generatedCode,
      icon: getCategoryIcon(customCategory),
      iconClassName: "bg-blue-50 text-blue-600",
      currentStock: cStock,
      unit: "pcs",
      adjustmentQty: cSignedQty,
      unitCost: cCost,
      reason,
      category: customCategory,
      brand: "General",
    };

    onAddLine(newLine);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close dialog"
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs cursor-pointer"
      />

      {/* Modal Dialog */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Add Item to Stock Adjustment"
        className="relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl animate-in fade-in"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Package className="h-5 w-5" strokeWidth={2} />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900">Add Item to Adjust</h2>
              <p className="text-xs text-slate-500">
                Select an item and define count discrepancy or adjustment quantity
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

        {/* Tab Selection */}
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
            From Product Catalog ({products.length})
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
            + Custom / Unlisted Item
          </button>
        </div>

        {error && (
          <div className="mx-6 mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Catalog Tab Content */}
        {activeTab === "catalog" && (
          <form onSubmit={handleSubmitCatalog} className="flex flex-1 flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {/* Live Search */}
              <div>
                <label htmlFor="catalog-product-search" className="block text-xs font-bold text-slate-700 mb-1.5">
                  1. Search & Select Product
                </label>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    id="catalog-product-search"
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search by part name, SKU / barcode, category..."
                    className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-4 text-xs text-slate-700 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                  />
                  {search && (
                    <button
                      type="button"
                      onClick={() => setSearch("")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </div>

              {/* Scrollable Product Picker List */}
              <div className="max-h-48 overflow-y-auto rounded-xl border border-slate-200 divide-y divide-slate-100 bg-white">
                {filteredProducts.length === 0 ? (
                  <p className="p-4 text-center text-xs text-slate-400">
                    No matching products found. Try another search or add as a custom item.
                  </p>
                ) : (
                  filteredProducts.map((p) => {
                    const Icon = typeof p.icon === "function" || typeof p.icon === "object" ? p.icon : Box;
                    const isSelected = selectedProduct?.id === p.id;
                    const inTable = existingProductIds.includes(p.id);

                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => handleSelectProduct(p)}
                        className={`flex w-full items-center justify-between p-2.5 text-left text-xs transition cursor-pointer ${
                          isSelected
                            ? "bg-blue-50/70 border-l-4 border-blue-600 pl-2"
                            : "hover:bg-slate-50"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                              p.iconClassName || "bg-slate-100 text-slate-600"
                            }`}
                          >
                            <Icon className="h-4 w-4" strokeWidth={1.75} />
                          </span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-bold text-slate-900 truncate">{p.name}</span>
                              {inTable && (
                                <span className="rounded bg-amber-100 px-1 py-0.2 text-[10px] font-semibold text-amber-800">
                                  Already in list
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2 text-[11px] text-slate-500">
                              <span className="font-mono">{p.code}</span>
                              <span>•</span>
                              <span>{p.category}</span>
                              <span>•</span>
                              <span>{p.brand}</span>
                            </div>
                          </div>
                        </div>

                        <div className="text-right shrink-0 ml-3">
                          <div className="font-bold text-slate-800">
                            Stock:{" "}
                            <span
                              className={`font-semibold ${
                                p.stock <= (p.reorderLevel || 5) ? "text-amber-600" : "text-emerald-600"
                              }`}
                            >
                              {p.stock}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {formatCurrency(p.purchasePrice)}
                          </div>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>

              {/* Adjustment Direction Toggle */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  2. Adjustment Type (Direction)
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setDirection("decrease")}
                    className={`flex items-center gap-2.5 rounded-xl border p-3 text-left transition cursor-pointer ${
                      direction === "decrease"
                        ? "border-rose-300 bg-rose-50/70 text-rose-900 ring-2 ring-rose-200"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                        direction === "decrease" ? "bg-rose-500 text-white" : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      <TrendingDown className="h-4 w-4" strokeWidth={2.5} />
                    </div>
                    <div>
                      <span className="block text-xs font-bold">Decrease Stock (-)</span>
                      <span className="block text-[11px] text-slate-500 leading-tight">
                        Damaged, expired, loss, or count shortage
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDirection("increase")}
                    className={`flex items-center gap-2.5 rounded-xl border p-3 text-left transition cursor-pointer ${
                      direction === "increase"
                        ? "border-emerald-300 bg-emerald-50/70 text-emerald-900 ring-2 ring-emerald-200"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                        direction === "increase" ? "bg-emerald-500 text-white" : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      <TrendingUp className="h-4 w-4" strokeWidth={2.5} />
                    </div>
                    <div>
                      <span className="block text-xs font-bold">Increase Stock (+)</span>
                      <span className="block text-[11px] text-slate-500 leading-tight">
                        Found inventory, audit surplus, or recovery
                      </span>
                    </div>
                  </button>
                </div>
              </div>

              {/* Quantity, Cost, Reason Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Quantity */}
                <div>
                  <label htmlFor="catalog-adj-qty" className="block text-xs font-bold text-slate-700 mb-1">
                    Qty to {direction === "decrease" ? "Deduct" : "Add"} *
                  </label>
                  <input
                    id="catalog-adj-qty"
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                  />
                  <div className="flex gap-1 mt-1.5 flex-wrap">
                    {[1, 2, 5, 10].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setQuantity(amt.toString())}
                        className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 hover:bg-slate-200"
                      >
                        +{amt}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Unit Cost */}
                <div>
                  <label htmlFor="catalog-adj-unit-cost" className="block text-xs font-bold text-slate-700 mb-1">
                    Unit Cost (৳) *
                  </label>
                  <input
                    id="catalog-adj-unit-cost"
                    type="number"
                    min="0"
                    step="0.01"
                    value={unitCost}
                    onChange={(e) => setUnitCost(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">Per-unit replacement cost</p>
                </div>

                {/* Reason */}
                <div>
                  <label htmlFor="catalog-adj-reason" className="block text-xs font-bold text-slate-700 mb-1">
                    Adjustment Reason *
                  </label>
                  <select
                    id="catalog-adj-reason"
                    value={reason}
                    onChange={(e) => setReason(e.target.value as AdjustmentReason)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                  >
                    {adjustmentReasons.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Live Impact Preview Card */}
              {selectedProduct && (
                <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-2">
                    <span>Stock Impact Preview</span>
                    <span className="font-semibold text-slate-500">
                      Total Impact: <span className="font-bold text-slate-900">{formatCurrency(totalValueImpact)}</span>
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-lg bg-white p-2 border border-slate-100">
                      <span className="block text-[10px] text-slate-400 font-medium">Current Stock</span>
                      <span className="block text-sm font-bold text-slate-800">{currentStock}</span>
                    </div>
                    <div
                      className={`rounded-lg p-2 border ${
                        direction === "decrease"
                          ? "bg-rose-50/80 border-rose-100 text-rose-700"
                          : "bg-emerald-50/80 border-emerald-100 text-emerald-700"
                      }`}
                    >
                      <span className="block text-[10px] font-medium">Adjustment</span>
                      <span className="block text-sm font-extrabold">
                        {signedAdjustmentQty > 0 ? `+${signedAdjustmentQty}` : signedAdjustmentQty}
                      </span>
                    </div>
                    <div className="rounded-lg bg-white p-2 border border-slate-100">
                      <span className="block text-[10px] text-slate-400 font-medium">New Stock</span>
                      <span
                        className={`block text-sm font-extrabold ${
                          resultingStock < 0 ? "text-rose-600" : "text-blue-700"
                        }`}
                      >
                        {resultingStock}
                      </span>
                    </div>
                  </div>
                  {resultingStock < 0 && (
                    <p className="mt-2 text-[11px] text-rose-600 font-medium flex items-center gap-1">
                      <AlertCircle className="h-3 w-3 shrink-0" />
                      Warning: Adjustment would make stock negative ({resultingStock}).
                    </p>
                  )}
                  {isAlreadyAdded && (
                    <p className="mt-2 text-[11px] text-amber-700 font-medium flex items-center gap-1">
                      <AlertCircle className="h-3 w-3 shrink-0" />
                      This item is already in your adjustment table. Submitting will update/merge it.
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 bg-slate-50/50 px-6 py-3.5">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white shadow-sm shadow-blue-200 hover:bg-blue-700 cursor-pointer"
              >
                <Plus className="h-4 w-4" strokeWidth={2.5} />
                <span>Add to Adjustment</span>
              </button>
            </div>
          </form>
        )}

        {/* Custom Item Tab Content */}
        {activeTab === "custom" && (
          <form onSubmit={handleSubmitCustom} className="flex flex-1 flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="custom-item-name" className="block text-xs font-bold text-slate-700 mb-1">
                    Part Name *
                  </label>
                  <input
                    id="custom-item-name"
                    type="text"
                    required
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="e.g. Front Fork Seal"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                  />
                </div>
                <div>
                  <label htmlFor="custom-item-code" className="block text-xs font-bold text-slate-700 mb-1">
                    SKU / Part Code (Optional)
                  </label>
                  <input
                    id="custom-item-code"
                    type="text"
                    value={customCode}
                    onChange={(e) => setCustomCode(e.target.value)}
                    placeholder="e.g. FS-009"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-mono text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="custom-item-category" className="block text-xs font-bold text-slate-700 mb-1">
                    Category
                  </label>
                  <select
                    id="custom-item-category"
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value as ProductCategory)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                  >
                    {productCategories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="custom-item-current-stock" className="block text-xs font-bold text-slate-700 mb-1">
                    Current Recorded Stock
                  </label>
                  <input
                    id="custom-item-current-stock"
                    type="number"
                    min="0"
                    value={customCurrentStock}
                    onChange={(e) => setCustomCurrentStock(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                  />
                </div>
              </div>

              {/* Adjustment Direction Toggle */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Adjustment Type (Direction)
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setDirection("decrease")}
                    className={`flex items-center gap-2 rounded-xl border p-2.5 text-left transition cursor-pointer ${
                      direction === "decrease"
                        ? "border-rose-300 bg-rose-50/70 text-rose-900 ring-2 ring-rose-200"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <TrendingDown className="h-4 w-4 text-rose-600" />
                    <span className="text-xs font-bold">Decrease Stock (-)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDirection("increase")}
                    className={`flex items-center gap-2 rounded-xl border p-2.5 text-left transition cursor-pointer ${
                      direction === "increase"
                        ? "border-emerald-300 bg-emerald-50/70 text-emerald-900 ring-2 ring-emerald-200"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <TrendingUp className="h-4 w-4 text-emerald-600" />
                    <span className="text-xs font-bold">Increase Stock (+)</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="custom-item-qty" className="block text-xs font-bold text-slate-700 mb-1">
                    Adjustment Qty *
                  </label>
                  <input
                    id="custom-item-qty"
                    type="number"
                    min="1"
                    value={customQty}
                    onChange={(e) => setCustomQty(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                  />
                </div>
                <div>
                  <label htmlFor="custom-item-cost" className="block text-xs font-bold text-slate-700 mb-1">
                    Unit Cost (৳) *
                  </label>
                  <input
                    id="custom-item-cost"
                    type="number"
                    min="0"
                    value={customCost}
                    onChange={(e) => setCustomCost(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                  />
                </div>
                <div>
                  <label htmlFor="custom-item-reason" className="block text-xs font-bold text-slate-700 mb-1">
                    Reason *
                  </label>
                  <select
                    id="custom-item-reason"
                    value={reason}
                    onChange={(e) => setReason(e.target.value as AdjustmentReason)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                  >
                    {adjustmentReasons.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 bg-slate-50/50 px-6 py-3.5">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white shadow-sm shadow-blue-200 hover:bg-blue-700 cursor-pointer"
              >
                <Plus className="h-4 w-4" strokeWidth={2.5} />
                <span>Add Custom Item</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
