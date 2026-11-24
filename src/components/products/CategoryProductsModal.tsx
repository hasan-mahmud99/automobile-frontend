"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  DollarSign,
  Layers,
  Package,
  Plus,
  Tag,
  Warehouse as WarehouseIcon,
  X,
} from "lucide-react";
import type { ProductCategory } from "@/data/categories";
import {
  getCategoryIcon,
  loadStoredProducts,
  saveStoredProducts,
  type Product,
  type ProductBrand,
} from "@/data/products";
import { loadStoredBrands } from "@/data/categories";
import { warehouses } from "@/data/stockMovement";
import { formatCurrency } from "@/lib/currency";

interface CategoryProductsModalProps {
  category: ProductCategory | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdateCategory: (updatedCat: ProductCategory) => void;
}

export default function CategoryProductsModal({
  category,
  isOpen,
  onClose,
  onUpdateCategory,
}: CategoryProductsModalProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);

  // New product form fields
  const [prodName, setProdName] = useState("");
  const [prodCode, setProdCode] = useState("");
  const [prodBrand, setProdBrand] = useState("Yamaha");
  const [purchasePrice, setPurchasePrice] = useState("");
  const [sellingPrice, setSellingPrice] = useState("");
  const [stock, setStock] = useState("10");
  const [unit, setUnit] = useState<"pcs" | "set" | "Liter (L)">("pcs");
  const [warehouse, setWarehouse] = useState(warehouses[0]);
  const [error, setError] = useState<string | null>(null);

  // Available brands
  const [availableBrands, setAvailableBrands] = useState<string[]>(["Yamaha", "Honda", "Bajaj", "TVS"]);

  useEffect(() => {
    if (isOpen && category) {
      const allProds = loadStoredProducts();
      setProducts(allProds);

      const brandsList = loadStoredBrands();
      if (brandsList && brandsList.length > 0) {
        setAvailableBrands(brandsList.map((b) => b.name));
        setProdBrand(brandsList[0].name);
      }

      // Reset form
      setProdName("");
      const rand = Math.floor(100 + Math.random() * 900);
      setProdCode(`${category.code || "CAT"}-${rand}`);
      setPurchasePrice("");
      setSellingPrice("");
      setStock("10");
      setShowAddForm(false);
      setError(null);
    }
  }, [isOpen, category]);

  // Products belonging to this category
  const categoryProducts = useMemo(() => {
    if (!category) return [];
    const catNameLower = category.name.trim().toLowerCase();
    const catCodeLower = category.code.trim().toLowerCase();

    return products.filter((p) => {
      const pCatLower = (p.category || "").trim().toLowerCase();
      return (
        pCatLower === catNameLower ||
        pCatLower === catCodeLower ||
        (p.code && p.code.toLowerCase().startsWith(catCodeLower))
      );
    });
  }, [products, category]);

  const totalCalculatedStock = categoryProducts.reduce((sum, p) => sum + (p.stock || 0), 0);
  const totalCalculatedValuation = categoryProducts.reduce(
    (sum, p) => sum + (p.stock || 0) * (p.purchasePrice || 0),
    0
  );

  function handleAddProductSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!category) return;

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
      category: category.name as any,
      brand: prodBrand as any,
      unit,
      purchasePrice: buyPrice,
      sellingPrice: sellPrice,
      stock: stockQty,
      reorderLevel: 5,
      warehouse,
      status: "Active",
      icon: getCategoryIcon(category.name),
      iconClassName: "bg-blue-100 text-blue-700",
    };

    const currentAll = loadStoredProducts();
    const updatedAll = [newProduct, ...currentAll];
    saveStoredProducts(updatedAll);
    setProducts(updatedAll);

    // Recalculate category totals
    const nextCategoryProds = [...categoryProducts, newProduct];
    const newTotalValuation = nextCategoryProds.reduce(
      (sum, p) => sum + p.stock * p.purchasePrice,
      0
    );

    const updatedCategory: ProductCategory = {
      ...category,
      totalProducts: nextCategoryProds.length,
      stockValue: newTotalValuation,
    };

    onUpdateCategory(updatedCategory);

    // Reset inputs
    setProdName("");
    const rand = Math.floor(100 + Math.random() * 900);
    setProdCode(`${category.code || "CAT"}-${rand}`);
    setPurchasePrice("");
    setSellingPrice("");
    setStock("10");
    setShowAddForm(false);
    setError(null);
  }

  if (!isOpen || !category) return null;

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
        aria-label={`Products in ${category.name}`}
        className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Tag className="h-5 w-5" strokeWidth={2.25} />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900">{category.name}</h2>
                <span className="font-mono text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                  {category.code}
                </span>
                <span className="inline-flex rounded-full px-2 py-0.5 text-xs font-semibold bg-blue-50 text-blue-700">
                  {category.type}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                View, add, and evaluate products linked to this category.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>

        {/* Body Content */}
        <div className="overflow-y-auto p-6 space-y-5 flex-1">
          {/* Summary Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div>
              <span className="text-xs text-slate-500 block">Catalogued Products</span>
              <span className="text-lg font-bold text-slate-900">
                {categoryProducts.length > 0 ? categoryProducts.length : category.totalProducts} SKUs
              </span>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">Total In-Stock Qty</span>
              <span className="text-lg font-bold text-blue-600">
                {totalCalculatedStock} pcs
              </span>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">Total Stock Valuation</span>
              <span className="text-lg font-bold text-emerald-600">
                {formatCurrency(
                  totalCalculatedValuation > 0 ? totalCalculatedValuation : category.stockValue
                )}
              </span>
            </div>
          </div>

          {/* Action Row */}
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <Package className="h-4 w-4 text-slate-500" />
              Category Products ({categoryProducts.length})
            </h3>

            <button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{showAddForm ? "Close Form" : "Add Product to Category"}</span>
            </button>
          </div>

          {/* Inline Add Product Form */}
          {showAddForm && (
            <form
              onSubmit={handleAddProductSubmit}
              className="rounded-xl border border-blue-200 bg-blue-50/60 p-4 space-y-3 animate-in fade-in"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-blue-900">
                  New Product for &ldquo;{category.name}&rdquo;
                </span>
                <span className="text-[11px] text-blue-600">
                  Stock valuation will update automatically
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
                    placeholder="e.g. Carburetor Assembly 125cc"
                    value={prodName}
                    onChange={(e) => setProdName(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-900 focus:border-blue-500 focus:outline-none"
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
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-mono font-bold text-slate-900 focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Brand
                  </label>
                  <select
                    value={prodBrand}
                    onChange={(e) => setProdBrand(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-900 focus:outline-none"
                  >
                    {availableBrands.map((b) => (
                      <option key={b} value={b}>
                        {b}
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
                    placeholder="e.g. 1200"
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
                    placeholder="e.g. 1650"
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
                  className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-blue-700"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Save Product & Recalculate Valuation</span>
                </button>
              </div>
            </form>
          )}

          {/* Products Table */}
          {categoryProducts.length > 0 ? (
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold">
                  <tr>
                    <th className="py-2.5 px-3">Product Name</th>
                    <th className="py-2.5 px-3">SKU</th>
                    <th className="py-2.5 px-3">Brand</th>
                    <th className="py-2.5 px-3 text-center">Stock</th>
                    <th className="py-2.5 px-3 text-right">Cost Price</th>
                    <th className="py-2.5 px-3 text-right">Selling Price</th>
                    <th className="py-2.5 px-3 text-right">Stock Valuation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {categoryProducts.map((p) => {
                    const lineValuation = (p.stock || 0) * (p.purchasePrice || 0);
                    return (
                      <tr key={p.id} className="hover:bg-slate-50/50">
                        <td className="py-2.5 px-3 font-semibold text-slate-900">{p.name}</td>
                        <td className="py-2.5 px-3 font-mono text-slate-500">{p.code}</td>
                        <td className="py-2.5 px-3 text-slate-700">{p.brand}</td>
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
                  No individual products currently mapped to &ldquo;{category.name}&rdquo;
                </p>
                <p className="text-[11px] text-slate-400 max-w-sm">
                  Click &ldquo;Add Product to Category&rdquo; above to register products and compute live stock valuation.
                </p>
                <button
                  type="button"
                  onClick={() => setShowAddForm(true)}
                  className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-blue-700"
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
            Total Inventory Value:{" "}
            <strong className="text-emerald-700 font-bold">
              {formatCurrency(
                totalCalculatedValuation > 0 ? totalCalculatedValuation : category.stockValue
              )}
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
