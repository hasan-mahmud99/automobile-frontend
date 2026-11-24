"use client";

import { Check, Plus, Search, ShoppingBag, X } from "lucide-react";
import { useMemo, useState } from "react";
import CategoryBadge from "@/components/products/CategoryBadge";
import StockBadge from "@/components/products/StockBadge";
import { initialProducts, productCategories, type Product, type ProductCategory } from "@/data/products";
import { formatCurrency } from "@/lib/currency";

interface AddProductCatalogModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddProduct: (productId: string) => void;
  addedProductQuantities: Record<string, number>;
}

export default function AddProductCatalogModal({
  isOpen,
  onClose,
  onAddProduct,
  addedProductQuantities,
}: AddProductCatalogModalProps) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialProducts.filter((product) => {
      const matchCat = selectedCategory === "all" || product.category === selectedCategory;
      const matchQuery =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.code.toLowerCase().includes(q) ||
        product.brand.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [search, selectedCategory]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="flex h-[85vh] w-full max-w-4xl flex-col rounded-2xl border border-slate-100 bg-white p-6 shadow-2xl animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <ShoppingBag className="h-5 w-5" strokeWidth={2} />
            </span>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Select Products to Add</h3>
              <p className="text-xs text-slate-500">
                Browse catalog and click &ldquo;+ Add&rdquo; to add items to this purchase order
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" strokeWidth={2} />
          </button>
        </div>

        {/* Search & Category Filter */}
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              strokeWidth={2}
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products by name, code, brand..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-10 pr-4 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-500 focus:outline-none"
          >
            <option value="all">All Categories</option>
            {productCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Products List Table */}
        <div className="mt-4 flex-1 overflow-y-auto rounded-xl border border-slate-100">
          <table className="w-full border-collapse text-sm">
            <thead className="sticky top-0 bg-slate-50 text-left text-xs font-semibold text-slate-500 border-b border-slate-100">
              <tr>
                <th className="py-2.5 pl-4 pr-3">Product</th>
                <th className="py-2.5 pr-3">SKU</th>
                <th className="py-2.5 pr-3">Category</th>
                <th className="py-2.5 pr-3">Stock</th>
                <th className="py-2.5 pr-3">Purchase Cost</th>
                <th className="py-2.5 pr-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-sm text-slate-400">
                    No products found matching your search.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p) => {
                  const Icon = p.icon;
                  const inPoQty = addedProductQuantities[p.id] || 0;

                  return (
                    <tr key={p.id} className="transition hover:bg-slate-50/80">
                      <td className="py-2.5 pl-4 pr-3">
                        <div className="flex items-center gap-3">
                          <span
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${p.iconClassName}`}
                          >
                            <Icon className="h-4 w-4" strokeWidth={1.5} />
                          </span>
                          <div>
                            <p className="font-semibold text-slate-900">{p.name}</p>
                            <p className="text-xs text-slate-400">{p.brand}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-2.5 pr-3 font-mono text-xs text-slate-600">{p.code}</td>
                      <td className="py-2.5 pr-3">
                        <CategoryBadge category={p.category} />
                      </td>
                      <td className="py-2.5 pr-3">
                        <StockBadge stock={p.stock} />
                      </td>
                      <td className="py-2.5 pr-3 font-semibold text-slate-800">
                        {formatCurrency(p.purchasePrice)}
                      </td>
                      <td className="py-2.5 pr-4 text-right">
                        {inPoQty > 0 ? (
                          <div className="inline-flex items-center gap-1.5">
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                              <Check className="h-3 w-3" strokeWidth={3} />
                              {inPoQty} in PO
                            </span>
                            <button
                              type="button"
                              onClick={() => onAddProduct(p.id)}
                              title="Add more"
                              className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition"
                            >
                              <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onAddProduct(p.id)}
                            className="inline-flex items-center gap-1 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700"
                          >
                            <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
                            Add to PO
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
          <p className="text-xs text-slate-500">
            Showing {filteredProducts.length} of {initialProducts.length} products
          </p>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-slate-900 px-5 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
