"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Award,
  CheckCircle2,
  DollarSign,
  Package,
  Plus,
  Tag,
  Warehouse as WarehouseIcon,
  X,
} from "lucide-react";
import type { ProductBrand } from "@/data/categories";
import {
  getCategoryIcon,
  loadStoredProducts,
  productCategories,
  saveStoredProducts,
  type Product,
} from "@/data/products";
import { loadStoredCategories } from "@/data/categories";
import { warehouses } from "@/data/stockMovement";
import { formatCurrency } from "@/lib/currency";

interface BrandProductsModalProps {
  brand: ProductBrand | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdateBrand: (updatedBrand: ProductBrand) => void;
}

export default function BrandProductsModal({
  brand,
  isOpen,
  onClose,
  onUpdateBrand,
}: BrandProductsModalProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);

  // New product form fields
  const [prodName, setProdName] = useState("");
  const [prodCode, setProdCode] = useState("");
  const [prodCategory, setProdCategory] = useState<string>("Bike Parts");
  const [purchasePrice, setPurchasePrice] = useState("");
  const [sellingPrice, setSellingPrice] = useState("");
  const [stock, setStock] = useState("10");
  const [unit, setUnit] = useState<"pcs" | "set" | "Liter (L)">("pcs");
  const [warehouse, setWarehouse] = useState(warehouses[0]);
  const [error, setError] = useState<string | null>(null);

  // Available categories
  const [availableCategories, setAvailableCategories] = useState<string[]>([...productCategories]);

  useEffect(() => {
    if (isOpen && brand) {
      const allProds = loadStoredProducts();
      setProducts(allProds);

      const catsList = loadStoredCategories();
      if (catsList && catsList.length > 0) {
        const merged = Array.from(new Set([...productCategories, ...catsList.map((c) => c.name)]));
        setAvailableCategories(merged);
        setProdCategory(merged[0]);
      }

      // Generate suggested SKU prefix from brand name
      const initials = brand.name
        .split(" ")
        .map((w) => w[0])
        .join("")
        .toUpperCase()
        .slice(0, 4);
      const rand = Math.floor(100 + Math.random() * 900);

      // Reset form
      setProdName("");
      setProdCode(`${initials || "BRD"}-${rand}`);
      setPurchasePrice("");
      setSellingPrice("");
      setStock("10");
      setShowAddForm(false);
      setError(null);
    }
  }, [isOpen, brand]);

  // Products belonging to this brand (case-insensitive fuzzy match)
  const brandProducts = useMemo(() => {
    if (!brand) return [];
    const bNameLower = brand.name.trim().toLowerCase();
    const firstWord = bNameLower.split(" ")[0]; // e.g. "Bajaj" from "Bajaj Genuine Parts"

    return products.filter((p) => {
      const pBrandLower = (p.brand || "").trim().toLowerCase();
      return (
        pBrandLower === bNameLower ||
        pBrandLower.includes(bNameLower) ||
        bNameLower.includes(pBrandLower) ||
        (firstWord.length > 2 && pBrandLower.includes(firstWord)) ||
        (firstWord.length > 2 && p.name.toLowerCase().includes(firstWord))
      );
    });
  }, [products, brand]);

  const totalCalculatedStock = brandProducts.reduce((sum, p) => sum + (p.stock || 0), 0);
  const totalCalculatedValuation = brandProducts.reduce(
    (sum, p) => sum + (p.stock || 0) * (p.purchasePrice || 0),
    0
  );

  function handleAddProductSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!brand) return;

    if (!prodName.trim()) {
      setError("Product Name is required.");
      return;
    }
    if (!prodCode.trim()) {
      setError("Product Code / SKU is required.");
      return;
    }

    const buyPrice = parseFloat(purchasePrice);
    if (isNaN(buyPrice) || buyPrice <= 0) {
      setError("Please enter a valid Purchase Price.");
      return;
    }

    const sellPrice = parseFloat(sellingPrice);
    if (isNaN(sellPrice) || sellPrice <= 0) {
      setError("Please enter a valid Selling Price.");
      return;
    }

    const stockQty = parseInt(stock, 10);
    if (isNaN(stockQty) || stockQty < 0) {
      setError("Please enter a valid Stock quantity.");
      return;
    }

    const newProduct: Product = {
      id: `prd-${Date.now()}`,
      name: prodName.trim(),
      code: prodCode.trim().toUpperCase(),
      category: prodCategory as any,
      brand: brand.name as any,
      unit,
      purchasePrice: buyPrice,
      sellingPrice: sellPrice,
      stock: stockQty,
      reorderLevel: 5,
      warehouse,
      status: "Active",
      icon: getCategoryIcon(prodCategory),
      iconClassName: "bg-violet-100 text-violet-700",
    };

    const currentAll = loadStoredProducts();
    const updatedAll = [newProduct, ...currentAll];
    saveStoredProducts(updatedAll);
    setProducts(updatedAll);

    // Recalculate brand total SKUs
    const nextBrandProds = [...brandProducts, newProduct];
    const updatedBrand: ProductBrand = {
      ...brand,
      totalProducts: nextBrandProds.length,
    };

    onUpdateBrand(updatedBrand);

    // Reset inputs
    setProdName("");
    const initials = brand.name
      .split(" ")
      .map((w) => w[0])
      .join("")
      .toUpperCase()
      .slice(0, 4);
    const rand = Math.floor(100 + Math.random() * 900);
    setProdCode(`${initials || "BRD"}-${rand}`);
    setPurchasePrice("");
    setSellingPrice("");
    setStock("10");
    setShowAddForm(false);
    setError(null);
  }

  if (!isOpen || !brand) return null;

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
        aria-label={`Products for ${brand.name}`}
        className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <Award className="h-5 w-5" strokeWidth={2.25} />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900">{brand.name}</h2>
                <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                  {brand.origin}
                </span>
                <span className="inline-flex rounded-full px-2 py-0.5 text-xs font-semibold bg-violet-50 text-violet-700">
                  {brand.categoryFocus}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                View catalogued SKUs and register new parts under this manufacturer brand.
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

        {/* Body Content */}
        <div className="overflow-y-auto p-6 space-y-5 flex-1">
          {/* Summary Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div>
              <span className="text-xs text-slate-500 block">Catalogued SKUs</span>
              <span className="text-lg font-bold text-slate-900">
                {brandProducts.length > 0 ? brandProducts.length : brand.totalProducts} SKUs
              </span>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">Total In-Stock Qty</span>
              <span className="text-lg font-bold text-blue-600">
                {totalCalculatedStock} pcs
              </span>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">Total Brand Stock Valuation</span>
              <span className="text-lg font-bold text-emerald-600">
                {formatCurrency(totalCalculatedValuation)}
              </span>
            </div>
          </div>

          {/* Action Row */}
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <Package className="h-4 w-4 text-slate-500" />
              Brand Products ({brandProducts.length})
            </h3>

            <button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-violet-700 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{showAddForm ? "Close Form" : "Add Product to Brand"}</span>
            </button>
          </div>

          {/* Inline Add Product Form */}
          {showAddForm && (
            <form
              onSubmit={handleAddProductSubmit}
              className="rounded-xl border border-violet-200 bg-violet-50/60 p-4 space-y-3 animate-in fade-in"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-violet-900">
                  New Product for Brand &ldquo;{brand.name}&rdquo;
                </span>
                <span className="text-[11px] text-violet-600">
                  SKU count will update automatically
                </span>
              </div>

              {error && (
                <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0 text-rose-500" />
                  <span>{error}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Front Disc Brake Rotor"
                    value={prodName}
                    onChange={(e) => setProdName(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-900 focus:border-violet-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Product SKU / Code *
                  </label>
                  <input
                    type="text"
                    required
                    value={prodCode}
                    onChange={(e) => setProdCode(e.target.value.toUpperCase())}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-mono font-bold text-slate-900 focus:border-violet-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Category
                  </label>
                  <select
                    value={prodCategory}
                    onChange={(e) => setProdCategory(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-900 focus:outline-none"
                  >
                    {availableCategories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Purchase Price (৳) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="any"
                    required
                    placeholder="e.g. 850"
                    value={purchasePrice}
                    onChange={(e) => setPurchasePrice(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-900 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Selling Price (৳) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="any"
                    required
                    placeholder="e.g. 1150"
                    value={sellingPrice}
                    onChange={(e) => setSellingPrice(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-emerald-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Stock Qty *
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-900 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-lg bg-violet-600 px-4 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-violet-700 cursor-pointer"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Save Product & Update Brand SKUs</span>
                </button>
              </div>
            </form>
          )}

          {/* Products Table */}
          {brandProducts.length > 0 ? (
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold">
                  <tr>
                    <th className="py-2.5 px-3">Product Name</th>
                    <th className="py-2.5 px-3">SKU</th>
                    <th className="py-2.5 px-3">Category</th>
                    <th className="py-2.5 px-3 text-center">Stock</th>
                    <th className="py-2.5 px-3 text-right">Cost Price</th>
                    <th className="py-2.5 px-3 text-right">Selling Price</th>
                    <th className="py-2.5 px-3 text-right">Stock Valuation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {brandProducts.map((p) => {
                    const lineValuation = (p.stock || 0) * (p.purchasePrice || 0);
                    return (
                      <tr key={p.id} className="hover:bg-slate-50/50">
                        <td className="py-2.5 px-3 font-semibold text-slate-900">{p.name}</td>
                        <td className="py-2.5 px-3 font-mono text-slate-500">{p.code}</td>
                        <td className="py-2.5 px-3 text-slate-700">{p.category}</td>
                        <td className="py-2.5 px-3 text-center font-bold text-slate-900">
                          {p.stock} {p.unit || "pcs"}
                        </td>
                        <td className="py-2.5 px-3 text-right text-slate-600">
                          {formatCurrency(p.purchasePrice)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-bold text-slate-900">
                          {formatCurrency(p.sellingPrice)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-bold text-emerald-600">
                          {formatCurrency(lineValuation)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center">
              <div className="flex flex-col items-center justify-center gap-2">
                <Package className="h-8 w-8 text-slate-300" />
                <p className="text-xs font-semibold text-slate-700">
                  No individual products currently mapped to &ldquo;{brand.name}&rdquo;
                </p>
                <p className="text-[11px] text-slate-400 max-w-sm">
                  Click &ldquo;Add Product to Brand&rdquo; above to link parts to this manufacturer.
                </p>
                <button
                  type="button"
                  onClick={() => setShowAddForm(true)}
                  className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-violet-700 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add First Product
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-6 py-3.5">
          <div className="text-xs text-slate-500">
            Total Brand Valuation:{" "}
            <strong className="text-emerald-700 font-bold">
              {formatCurrency(totalCalculatedValuation)}
            </strong>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
