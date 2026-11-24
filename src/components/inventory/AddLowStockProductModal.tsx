"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Boxes,
  CheckCircle2,
  Package,
  Plus,
  RefreshCw,
  Search,
  Tag,
  Warehouse as WarehouseIcon,
  X,
} from "lucide-react";
import {
  getCategoryIcon,
  loadStoredProducts,
  productCategories,
  productBrands,
  saveStoredProducts,
  type Product,
} from "@/data/products";
import { loadStoredCategories, loadStoredBrands } from "@/data/categories";
import { warehouses, type Warehouse } from "@/data/stockMovement";
import { formatCurrency, formatNumber } from "@/lib/currency";

interface AddLowStockProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onProductAdded: (product: Product) => void;
}

export default function AddLowStockProductModal({
  isOpen,
  onClose,
  onProductAdded,
}: AddLowStockProductModalProps) {
  const [mode, setMode] = useState<"new" | "existing">("new");

  // New product fields
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [category, setCategory] = useState<string>("Bike Parts");
  const [brand, setBrand] = useState<string>("Yamaha");
  const [currentStock, setCurrentStock] = useState("4");
  const [reorderLevel, setReorderLevel] = useState("15");
  const [purchasePrice, setPurchasePrice] = useState("350");
  const [sellingPrice, setSellingPrice] = useState("480");
  const [warehouse, setWarehouse] = useState<Warehouse>(warehouses[0]);
  const [error, setError] = useState<string | null>(null);

  // Existing products for Track Existing tab
  const [existingProducts, setExistingProducts] = useState<Product[]>([]);
  const [selectedExistingId, setSelectedExistingId] = useState<string>("");
  const [existingSearch, setExistingSearch] = useState("");
  const [adjustedMinLevel, setAdjustedMinLevel] = useState("20");

  // Available categories & brands
  const [availableCategories, setAvailableCategories] = useState<string[]>([...productCategories]);
  const [availableBrands, setAvailableBrands] = useState<string[]>([...productBrands]);

  useEffect(() => {
    if (isOpen) {
      const allProds = loadStoredProducts();
      setExistingProducts(allProds);

      const cats = loadStoredCategories();
      if (cats && cats.length > 0) {
        const merged = Array.from(new Set([...productCategories, ...cats.map((c) => c.name)]));
        setAvailableCategories(merged);
        setCategory(merged[0]);
      }

      const brs = loadStoredBrands();
      if (brs && brs.length > 0) {
        const merged = Array.from(new Set([...productBrands, ...brs.map((b) => b.name)]));
        setAvailableBrands(merged);
        setBrand(merged[0]);
      }

      // Reset new form
      setName("");
      const rand = Math.floor(100 + Math.random() * 900);
      setCode(`LSP-${rand}`);
      setCurrentStock("4");
      setReorderLevel("15");
      setPurchasePrice("350");
      setSellingPrice("480");
      setWarehouse(warehouses[0]);
      setMode("new");
      setError(null);
      setSelectedExistingId("");
      setExistingSearch("");
    }
  }, [isOpen]);

  const stockNum = parseInt(currentStock, 10) || 0;
  const reorderNum = parseInt(reorderLevel, 10) || 0;
  const shortage = stockNum - reorderNum;

  function handleGenerateCode() {
    const initials = category
      .split(" ")
      .map((w) => w[0])
      .join("")
      .toUpperCase();
    const rand = Math.floor(100 + Math.random() * 900);
    setCode(`${initials || "PRD"}-${rand}`);
  }

  // Filter existing products for Tab 2
  const filteredExisting = useMemo(() => {
    const q = existingSearch.trim().toLowerCase();
    return existingProducts.filter((p) => {
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q)
      );
    });
  }, [existingProducts, existingSearch]);

  const selectedExisting = useMemo(() => {
    return existingProducts.find((p) => p.id === selectedExistingId) || null;
  }, [existingProducts, selectedExistingId]);

  useEffect(() => {
    if (selectedExisting) {
      // suggest reorder level higher than current stock to make it alert
      const higherMin = Math.max(selectedExisting.stock + 5, selectedExisting.reorderLevel);
      setAdjustedMinLevel(higherMin.toString());
    }
  }, [selectedExisting]);

  function handleCreateNewSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError("Product Name is required.");
      return;
    }
    if (!code.trim()) {
      setError("Product SKU / Code is required.");
      return;
    }

    const buyPrice = parseFloat(purchasePrice);
    if (isNaN(buyPrice) || buyPrice <= 0) {
      setError("Please enter a valid purchase price.");
      return;
    }

    const sellPrice = parseFloat(sellingPrice) || Math.round(buyPrice * 1.35);

    const newProduct: Product = {
      id: `prd-${Date.now()}`,
      name: name.trim(),
      code: code.trim().toUpperCase(),
      category: category as any,
      brand: brand as any,
      unit: "pcs",
      purchasePrice: buyPrice,
      sellingPrice: sellPrice,
      stock: stockNum,
      reorderLevel: reorderNum,
      warehouse,
      status: "Active",
      icon: getCategoryIcon(category),
      iconClassName: "bg-rose-100 text-rose-700",
    };

    const currentAll = loadStoredProducts();
    const updatedAll = [newProduct, ...currentAll];
    saveStoredProducts(updatedAll);

    onProductAdded(newProduct);
    onClose();
  }

  function handleTrackExistingSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedExisting) {
      setError("Please select a product from the list.");
      return;
    }

    const minLevel = parseInt(adjustedMinLevel, 10);
    if (isNaN(minLevel) || minLevel <= 0) {
      setError("Please enter a valid Minimum Stock Level.");
      return;
    }

    const updatedProduct: Product = {
      ...selectedExisting,
      reorderLevel: minLevel,
    };

    const currentAll = loadStoredProducts();
    const updatedAll = currentAll.map((p) =>
      p.id === selectedExisting.id ? updatedProduct : p
    );
    saveStoredProducts(updatedAll);

    onProductAdded(updatedProduct);
    onClose();
  }

  if (!isOpen) return null;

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
        aria-label="Add Product to Low Stock Alert"
        className="relative flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl animate-in fade-in"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <AlertTriangle className="h-5 w-5" strokeWidth={2.25} />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900">Add Low Stock Product</h2>
              <p className="text-xs text-slate-500">
                Register a new low-stock part or set alert threshold on existing items
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
          >
            <X className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center border-b border-slate-100 bg-slate-50/70 px-6 pt-2">
          <button
            type="button"
            onClick={() => {
              setMode("new");
              setError(null);
            }}
            className={`border-b-2 pb-2.5 px-3 text-xs font-bold transition cursor-pointer ${
              mode === "new"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            + Create New Low-Stock Product
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("existing");
              setError(null);
            }}
            className={`border-b-2 pb-2.5 px-3 text-xs font-bold transition cursor-pointer ${
              mode === "existing"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            Track Existing Inventory Product
          </button>
        </div>

        {error && (
          <div className="mx-6 mt-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
            <span>{error}</span>
          </div>
        )}

        {/* TAB 1: CREATE NEW PRODUCT */}
        {mode === "new" ? (
          <form onSubmit={handleCreateNewSubmit} className="flex flex-col flex-1 overflow-y-auto p-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Product Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Bajaj Pulsar 150 Front Brake Shoe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-700">Product SKU / Code *</label>
                  <button
                    type="button"
                    onClick={handleGenerateCode}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
                  >
                    <RefreshCw className="h-2.5 w-2.5" />
                    Auto SKU
                  </button>
                </div>
                <input
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-mono font-bold text-slate-900 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Category *</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:outline-none"
                >
                  {availableCategories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Brand *</label>
                <select
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:outline-none"
                >
                  {availableBrands.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Warehouse</label>
                <select
                  value={warehouse}
                  onChange={(e) => setWarehouse(e.target.value as any)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:outline-none"
                >
                  {warehouses.map((w) => (
                    <option key={w} value={w}>
                      {w}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Stock & Reorder Levels */}
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-rose-200 bg-rose-50/50 p-3.5">
              <div>
                <label className="block text-xs font-bold text-rose-900 mb-1">
                  Current Stock Qty *
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={currentStock}
                  onChange={(e) => setCurrentStock(e.target.value)}
                  className="w-full rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-900 focus:outline-none"
                />
                <span className="text-[10px] text-rose-600 block mt-0.5">Low inventory count</span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Min. Stock Level (Reorder) *
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={reorderLevel}
                  onChange={(e) => setReorderLevel(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-900 focus:outline-none"
                />
                <span className="text-[10px] text-slate-500 block mt-0.5">
                  Threshold: {reorderNum > 0 ? `${reorderNum} pcs` : "-"}
                </span>
              </div>
            </div>

            {/* Shortage indicator */}
            <div className="flex items-center justify-between text-xs px-1 text-slate-600">
              <span>Projected Shortage:</span>
              <span className="font-bold text-rose-600">
                {shortage} pcs {stockNum <= 5 ? "(Critical Alert)" : "(Warning)"}
              </span>
            </div>

            {/* Pricing */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Purchase Cost (৳) *
                </label>
                <input
                  type="number"
                  min="1"
                  step="any"
                  required
                  placeholder="e.g. 450"
                  value={purchasePrice}
                  onChange={(e) => setPurchasePrice(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Selling Price (৳)
                </label>
                <input
                  type="number"
                  min="1"
                  step="any"
                  placeholder="Auto 35% margin"
                  value={sellingPrice}
                  onChange={(e) => setSellingPrice(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-emerald-600 focus:outline-none"
                />
              </div>
            </div>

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
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-rose-700 cursor-pointer transition"
              >
                <Plus className="h-4 w-4" />
                <span>Add Product to Low Stock Alert</span>
              </button>
            </div>
          </form>
        ) : (
          /* TAB 2: TRACK EXISTING PRODUCT */
          <form onSubmit={handleTrackExistingSubmit} className="flex flex-col flex-1 overflow-y-auto p-6 space-y-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search catalog by product name, code, brand..."
                value={existingSearch}
                onChange={(e) => setExistingSearch(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-4 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
              />
            </div>

            {/* List of existing products */}
            <div className="max-h-48 overflow-y-auto rounded-xl border border-slate-200 divide-y divide-slate-100">
              {filteredExisting.map((p) => {
                const isSelected = p.id === selectedExistingId;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedExistingId(p.id)}
                    className={`flex w-full items-center justify-between p-2.5 text-left text-xs transition cursor-pointer ${
                      isSelected
                        ? "bg-blue-50/80 text-blue-900 font-semibold"
                        : "hover:bg-slate-50 text-slate-700"
                    }`}
                  >
                    <div>
                      <span className="font-semibold block">{p.name}</span>
                      <span className="text-[11px] text-slate-400">
                        {p.code} • {p.category} • {p.brand}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-slate-900">{p.stock} pcs</span>
                      <span className="text-[10px] text-slate-400 block">Min: {p.reorderLevel}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {selectedExisting && (
              <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-4 space-y-3 animate-in fade-in">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 text-xs">{selectedExisting.name}</span>
                  <span className="font-mono text-xs bg-white px-1.5 py-0.5 rounded border border-slate-200 text-slate-700">
                    Current: {selectedExisting.stock} pcs
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    Set New Minimum Alert Threshold (Reorder Level) *
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="1"
                      required
                      value={adjustedMinLevel}
                      onChange={(e) => setAdjustedMinLevel(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-900 focus:outline-none"
                    />
                    <span className="text-xs text-slate-500 whitespace-nowrap">pcs</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Setting this threshold higher than current stock ({selectedExisting.stock} pcs) triggers a low stock alert for this part.
                  </p>
                </div>
              </div>
            )}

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
                disabled={!selectedExisting}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>Track & Add to Low Stock Alert</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
