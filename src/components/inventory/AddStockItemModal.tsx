"use client";

import { useState } from "react";
import {
  AlertCircle,
  Boxes,
  CheckCircle2,
  PackagePlus,
  Tag,
  Warehouse as WarehouseIcon,
  X,
} from "lucide-react";
import {
  getCategoryIcon,
  loadStoredProducts,
  productBrands,
  productCategories,
  productStatuses,
  saveStoredProducts,
  type Product,
  type ProductBrand,
  type ProductCategory,
  type ProductStatus,
  type ProductUnit,
} from "@/data/products";
import { warehouses, type Warehouse } from "@/data/stockMovement";
import { getInventoryStatus } from "@/data/inventory";

interface AddStockItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (newProduct: Product) => void;
}

export default function AddStockItemModal({
  isOpen,
  onClose,
  onSuccess,
}: AddStockItemModalProps) {
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [category, setCategory] = useState<ProductCategory>(productCategories[0]);
  const [brand, setBrand] = useState<ProductBrand>(productBrands[0]);
  const [warehouse, setWarehouse] = useState<Warehouse>(warehouses[0]);
  const [stock, setStock] = useState("20");
  const [reorderLevel, setReorderLevel] = useState("10");
  const [unit, setUnit] = useState<ProductUnit>("pcs");
  const [purchasePrice, setPurchasePrice] = useState("500");
  const [sellingPrice, setSellingPrice] = useState("750");
  const [status, setStatus] = useState<ProductStatus>("Active");
  const [barcode, setBarcode] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const parsedStock = parseInt(stock, 10) || 0;
  const parsedReorder = parseInt(reorderLevel, 10) || 10;
  const initialStockStatus = getInventoryStatus(parsedStock, parsedReorder);

  function handleCategoryChange(newCategory: ProductCategory) {
    setCategory(newCategory);
    // suggest code prefix if code is empty or default
    if (!code || code.startsWith("PRD-") || code.length <= 6) {
      const prefix = newCategory.split(" ")[0].slice(0, 2).toUpperCase();
      const randNum = Math.floor(100 + Math.random() * 900);
      setCode(`${prefix}-${randNum}`);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!name.trim()) {
      setError("Please provide a product name.");
      return;
    }

    const currentProds = loadStoredProducts();
    const finalCode = (code.trim() || `PRD-${Math.floor(1000 + Math.random() * 9000)}`).toUpperCase();

    // Check code uniqueness
    if (currentProds.some((p) => p.code.toLowerCase() === finalCode.toLowerCase())) {
      setError(`A product with SKU/Code "${finalCode}" already exists. Please use a unique code.`);
      return;
    }

    const pPrice = parseFloat(purchasePrice) || 0;
    const sPrice = parseFloat(sellingPrice) || 0;

    const newProduct: Product = {
      id: `prod-${Date.now()}`,
      name: name.trim(),
      code: finalCode,
      category,
      brand,
      warehouse,
      stock: parsedStock,
      reorderLevel: parsedReorder,
      unit,
      purchasePrice: pPrice,
      sellingPrice: sPrice,
      status,
      barcode: barcode.trim() || undefined,
      description: description.trim() || undefined,
      icon: getCategoryIcon(category),
      iconClassName: "bg-blue-50 text-blue-600",
    };

    const nextProducts = [newProduct, ...currentProds];
    saveStoredProducts(nextProducts);

    onSuccess(newProduct);
    onClose();

    // Reset fields
    setName("");
    setCode("");
    setError(null);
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
        aria-label="Add Stock Item Manually"
        className="relative flex max-h-[94vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl animate-in fade-in"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <PackagePlus className="h-5 w-5" strokeWidth={2.25} />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900">Add Stock Item Manually</h2>
              <p className="text-xs text-slate-500">
                Register a new part or merchandise into warehouse inventory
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-y-auto p-6 space-y-4">
          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
              <span>{error}</span>
            </div>
          )}

          {/* Name & Code */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Product Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Master Cylinder Brake Pump"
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
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="e.g. MC-009"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-mono font-bold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
              />
            </div>
          </div>

          {/* Category, Brand, Warehouse */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => handleCategoryChange(e.target.value as ProductCategory)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none"
              >
                {productCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Brand *
              </label>
              <select
                value={brand}
                onChange={(e) => setBrand(e.target.value as ProductBrand)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none"
              >
                {productBrands.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Warehouse *
              </label>
              <select
                value={warehouse}
                onChange={(e) => setWarehouse(e.target.value as Warehouse)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none"
              >
                {warehouses.map((w) => (
                  <option key={w} value={w}>
                    {w}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Quantities & Unit */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Initial Stock *
              </label>
              <input
                type="number"
                min="0"
                required
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-bold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Min Stock (Reorder Level) *
              </label>
              <input
                type="number"
                min="0"
                required
                value={reorderLevel}
                onChange={(e) => setReorderLevel(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-bold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Measurement Unit *
              </label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value as ProductUnit)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none"
              >
                <option value="pcs">pcs (Pieces)</option>
                <option value="set">set (Sets)</option>
                <option value="Liter (L)">Liter (L)</option>
              </select>
            </div>
          </div>

          {/* Pricing & Status */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Purchase Price (৳) *
              </label>
              <input
                type="number"
                min="0"
                step="any"
                required
                value={purchasePrice}
                onChange={(e) => setPurchasePrice(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-bold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Selling Price (৳) *
              </label>
              <input
                type="number"
                min="0"
                step="any"
                required
                value={sellingPrice}
                onChange={(e) => setSellingPrice(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-bold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Item Status *
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ProductStatus)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none"
              >
                {productStatuses.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Barcode & Description */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Barcode / Serial (Optional)
              </label>
              <input
                type="text"
                value={barcode}
                onChange={(e) => setBarcode(e.target.value)}
                placeholder="e.g. 890123456789"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-mono text-slate-800 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Description / Notes (Optional)
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. OEM genuine replacement part"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-800 focus:outline-none"
              />
            </div>
          </div>

          {/* Initial Status Preview */}
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-600">Calculated Stock Health:</span>
              <span
                className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${
                  initialStockStatus === "In Stock"
                    ? "bg-emerald-100 text-emerald-800"
                    : initialStockStatus === "Low Stock"
                    ? "bg-amber-100 text-amber-800"
                    : "bg-rose-100 text-rose-800"
                }`}
              >
                {initialStockStatus} ({parsedStock} {unit} in {warehouse})
              </span>
            </div>
          </div>

          {/* Actions */}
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
              <CheckCircle2 className="h-4 w-4" />
              <span>Save & Add Stock Item</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
