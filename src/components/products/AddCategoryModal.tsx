"use client";

import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, DollarSign, Layers, Package, RefreshCw, Tag, X } from "lucide-react";
import type { ProductCategory } from "@/data/categories";

interface AddCategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (cat: ProductCategory) => void;
  editingCategory?: ProductCategory | null;
}

export default function AddCategoryModal({
  isOpen,
  onClose,
  onSubmit,
  editingCategory,
}: AddCategoryModalProps) {
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [type, setType] = useState<"Bike Parts" | "Automobile Parts" | "Universal / Fluids">("Bike Parts");
  const [status, setStatus] = useState<"Active" | "Inactive">("Active");
  const [totalProducts, setTotalProducts] = useState("0");
  const [stockValue, setStockValue] = useState("0");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      if (editingCategory) {
        setName(editingCategory.name);
        setCode(editingCategory.code);
        setType(editingCategory.type);
        setStatus(editingCategory.status);
        setTotalProducts(editingCategory.totalProducts?.toString() || "0");
        setStockValue(editingCategory.stockValue?.toString() || "0");
        setDescription(editingCategory.description || "");
      } else {
        setName("");
        setCode("CAT-NEW");
        setType("Bike Parts");
        setStatus("Active");
        setTotalProducts("0");
        setStockValue("0");
        setDescription("");
      }
      setError(null);
    }
  }, [isOpen, editingCategory]);

  function handleAutoCode(catName: string) {
    if (!catName.trim()) {
      setCode("CAT-NEW");
      return;
    }
    const clean = catName
      .trim()
      .replace(/[^a-zA-Z0-9\s]/g, "")
      .split(/\s+/)
      .slice(0, 3)
      .map((w) => w.slice(0, 3).toUpperCase())
      .join("-");
    setCode(`CAT-${clean}`);
  }

  function handleNameChange(val: string) {
    setName(val);
    if (!editingCategory) {
      handleAutoCode(val);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!name.trim()) {
      setError("Category Name is required.");
      return;
    }
    if (!code.trim()) {
      setError("Category Code is required.");
      return;
    }

    const savedCategory: ProductCategory = {
      id: editingCategory?.id || `cat-${Date.now()}`,
      name: name.trim(),
      type,
      code: code.trim().toUpperCase(),
      totalProducts: Math.max(0, parseInt(totalProducts, 10) || 0),
      stockValue: Math.max(0, parseFloat(stockValue) || 0),
      status,
      description: description.trim(),
    };

    onSubmit(savedCategory);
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
        aria-label={editingCategory ? "Edit Product Category" : "Add Product Category"}
        className="relative flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Tag className="h-5 w-5" strokeWidth={2.25} />
            </span>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {editingCategory ? `Edit "${editingCategory.name}"` : "Add Product Category"}
              </h2>
              <p className="text-xs text-slate-500">
                Set category taxonomy, products count, and inventory stock valuation.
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

        {/* Body Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-6 overflow-y-auto">
          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
              <span>{error}</span>
            </div>
          )}

          {/* Category Name */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Category Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="e.g. Carburetor & Fuel System"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 font-semibold"
            />
          </div>

          {/* Code & Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Category Code *
                </label>
                <button
                  type="button"
                  onClick={() => handleAutoCode(name)}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
                >
                  <RefreshCw className="h-2.5 w-2.5" />
                  Auto Code
                </button>
              </div>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="e.g. CAT-CRB"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-mono font-bold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Classification Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as "Active" | "Inactive")}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          {/* Vehicle Type */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Vehicle / Classification Type *
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as any)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
            >
              <option value="Bike Parts">Bike Parts</option>
              <option value="Automobile Parts">Automobile Parts</option>
              <option value="Universal / Fluids">Universal / Fluids</option>
            </select>
          </div>

          {/* Products Count & Stock Valuation (NEW) */}
          <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-3.5 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-bold text-blue-900">
              <Package className="h-4 w-4 text-blue-600" />
              <span>Products & Stock Valuation Setup</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                  Products (SKUs Count)
                </label>
                <div className="relative">
                  <Package className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="number"
                    min="0"
                    value={totalProducts}
                    onChange={(e) => setTotalProducts(e.target.value)}
                    placeholder="e.g. 15"
                    className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs font-bold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                  />
                </div>
                <span className="text-[10px] text-slate-500 mt-1 block">
                  Catalogued parts in this category
                </span>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                  Stock Valuation (৳ BDT)
                </label>
                <div className="relative">
                  <DollarSign className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={stockValue}
                    onChange={(e) => setStockValue(e.target.value)}
                    placeholder="e.g. 150000"
                    className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs font-bold text-emerald-600 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                  />
                </div>
                <span className="text-[10px] text-slate-500 mt-1 block">
                  Total inventory value in stock
                </span>
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Description / Included Items
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Carburetors, jets, fuel filters, intake manifolds, and throttle cables..."
              className="w-full rounded-xl border border-slate-200 p-3 text-xs text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{editingCategory ? "Update Category" : "Save Category"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
