"use client";

import { Check, Filter, PackageSearch, Plus, RotateCcw, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import CategoryTabs from "@/components/pos/CategoryTabs";
import ProductCard from "@/components/pos/ProductCard";
import ProductSearchBar from "@/components/common/ProductSearchBar";
import { productBrands, type Product } from "@/data/products";
import type { CategoryFilter } from "@/data/pos";
import { formatCurrency } from "@/lib/currency";

export type PosSortOption = "default" | "price-asc" | "price-desc" | "name-asc" | "stock-desc";

interface ProductCatalogPanelProps {
  products: Product[];
  totalProductsCount: number;
  activeCategory: CategoryFilter;
  onCategoryChange: (category: CategoryFilter) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedBrand: string;
  onBrandChange: (brand: string) => void;
  stockFilter: "all" | "in-stock" | "low-stock";
  onStockFilterChange: (filter: "all" | "in-stock" | "low-stock") => void;
  sortBy: PosSortOption;
  onSortByChange: (sort: PosSortOption) => void;
  onResetFilters: () => void;
  onScanClick: () => void;
  onAddNewProductClick?: () => void;
  onAddProduct: (productId: string) => void;
  onIncreaseProduct?: (productId: string) => void;
  onDecreaseProduct?: (productId: string) => void;
  cartMap: Record<string, number>;
  getProductDisplayPrice?: (product: Product) => { price: number; badge?: string };
}

export default function ProductCatalogPanel({
  products,
  totalProductsCount,
  activeCategory,
  onCategoryChange,
  searchQuery,
  onSearchChange,
  selectedBrand,
  onBrandChange,
  stockFilter,
  onStockFilterChange,
  sortBy,
  onSortByChange,
  onResetFilters,
  onScanClick,
  onAddNewProductClick,
  onAddProduct,
  onIncreaseProduct,
  onDecreaseProduct,
  cartMap,
  getProductDisplayPrice,
}: ProductCatalogPanelProps) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [showFilterBar, setShowFilterBar] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const isFiltered =
    activeCategory !== "all" ||
    searchQuery.trim().length > 0 ||
    selectedBrand !== "all" ||
    stockFilter !== "all" ||
    sortBy !== "default";

  // Dropdown suggestions matches based on search query
  const suggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return products.slice(0, 6);
  }, [products, searchQuery]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleSelectFromDropdown(product: Product) {
    onAddProduct(product.id);
    setIsDropdownOpen(false);
    setActiveIndex(-1);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (!isDropdownOpen && searchQuery.trim().length > 0) {
      setIsDropdownOpen(true);
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) => Math.min(prev + 1, suggestions.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) => Math.max(prev - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (activeIndex >= 0 && suggestions[activeIndex]) {
        handleSelectFromDropdown(suggestions[activeIndex]);
      } else if (suggestions.length > 0) {
        handleSelectFromDropdown(suggestions[0]);
      }
    } else if (event.key === "Escape") {
      setIsDropdownOpen(false);
      setActiveIndex(-1);
    }
  }

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5">
      {/* Category Tabs */}
      <CategoryTabs activeCategory={activeCategory} onChange={onCategoryChange} />

      {/* Dynamic Searchbar with Dropdown and Filters */}
      <div ref={containerRef} className="relative flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <div className="flex-1">
            <ProductSearchBar
              value={searchQuery}
              onChange={(val) => {
                onSearchChange(val);
                setIsDropdownOpen(val.trim().length > 0);
                setActiveIndex(0);
              }}
              onFocus={() => {
                if (searchQuery.trim().length > 0) setIsDropdownOpen(true);
              }}
              onKeyDown={handleKeyDown}
              onScanClick={onScanClick}
              inputRef={searchInputRef}
              placeholder="Search part by name, SKU/code (e.g. BP-001), brand or barcode..."
            />
          </div>

          <button
            type="button"
            onClick={() => setShowFilterBar((v) => !v)}
            aria-expanded={showFilterBar}
            aria-label="Toggle filter options"
            className={`flex h-11 items-center gap-2 rounded-xl border px-3 text-sm font-semibold transition ${
              showFilterBar || selectedBrand !== "all" || stockFilter !== "all" || sortBy !== "default"
                ? "border-blue-300 bg-blue-50 text-blue-700"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" strokeWidth={2} />
            <span className="hidden sm:inline">Filters</span>
            {(selectedBrand !== "all" || stockFilter !== "all" || sortBy !== "default") && (
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white">
                {(selectedBrand !== "all" ? 1 : 0) +
                  (stockFilter !== "all" ? 1 : 0) +
                  (sortBy !== "default" ? 1 : 0)}
              </span>
            )}
          </button>

          {onAddNewProductClick && (
            <button
              type="button"
              onClick={onAddNewProductClick}
              className="flex h-11 items-center gap-1.5 rounded-xl border border-blue-600 bg-blue-600 px-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 active:scale-95"
            >
              <Plus className="h-4 w-4" strokeWidth={2.5} />
              <span className="hidden sm:inline">Add Part</span>
            </button>
          )}
        </div>

        {/* Live Auto-Suggest Dropdown */}
        {isDropdownOpen && searchQuery.trim().length > 0 && (
          <div className="absolute left-0 right-14 top-12 z-50 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl ring-1 ring-black/5">
            <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/80 px-4 py-2 text-xs font-semibold text-slate-500">
              <span>
                Matching Products ({suggestions.length} of {products.length})
              </span>
              <span className="text-[11px] font-normal text-slate-400">
                Press ↵ to add highlighted item to sale
              </span>
            </div>

            <div className="max-h-72 overflow-y-auto p-1.5 divide-y divide-slate-50">
              {suggestions.length === 0 ? (
                <div className="p-4 text-center text-sm text-slate-400">
                  No parts found matching &ldquo;{searchQuery}&rdquo;
                </div>
              ) : (
                suggestions.map((item, idx) => {
                  const Icon = item.icon;
                  const inCartQty = cartMap[item.id] || 0;
                  const isItemActive = idx === activeIndex;

                  return (
                    <div
                      key={item.id}
                      onClick={() => handleSelectFromDropdown(item)}
                      onMouseEnter={() => setActiveIndex(idx)}
                      className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl p-2.5 transition ${
                        isItemActive ? "bg-blue-50/70" : "hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.iconClassName}`}
                        >
                          <Icon className="h-5 w-5" strokeWidth={1.5} />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900">{item.name}</p>
                          <p className="text-xs text-slate-400">
                            <span className="font-mono font-medium text-slate-600">{item.code}</span>
                            <span> · {item.brand}</span>
                            <span> · {item.category}</span>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <div className="text-right">
                          <p className="text-sm font-bold text-slate-900">
                            {formatCurrency(item.sellingPrice)}
                          </p>
                          <p className="text-[11px] text-slate-400">Stock: {item.stock}</p>
                        </div>

                        {inCartQty > 0 ? (
                          <span className="flex items-center gap-1 rounded-xl bg-blue-100 px-2.5 py-1 text-xs font-bold text-blue-700">
                            <Check className="h-3 w-3" strokeWidth={3} />
                            {inCartQty} in cart
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onAddProduct(item.id);
                            }}
                            className="flex items-center gap-1 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700"
                          >
                            <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
                            Add
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {searchQuery.trim().length > 0 && products.length > 6 && (
              <div className="border-t border-slate-100 bg-slate-50/70 px-4 py-2 text-center text-xs text-slate-500">
                +{products.length - 6} more matching parts shown below in catalog
              </div>
            )}
          </div>
        )}

        {/* Dynamic Filter Controls Row */}
        {(showFilterBar || isFiltered) && (
          <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 sm:grid-cols-3">
            <div>
              <label htmlFor="pos-brand-filter" className="mb-1 block text-xs font-semibold text-slate-600">
                Filter by Brand
              </label>
              <select
                id="pos-brand-filter"
                value={selectedBrand}
                onChange={(e) => onBrandChange(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              >
                <option value="all">All Brands</option>
                {productBrands.map((brand) => (
                  <option key={brand} value={brand}>
                    {brand}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="pos-stock-filter" className="mb-1 block text-xs font-semibold text-slate-600">
                Stock Availability
              </label>
              <select
                id="pos-stock-filter"
                value={stockFilter}
                onChange={(e) => onStockFilterChange(e.target.value as "all" | "in-stock" | "low-stock")}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              >
                <option value="all">All Products</option>
                <option value="in-stock">In Stock Only (&gt; 0)</option>
                <option value="low-stock">Low Stock (&lt; 10)</option>
              </select>
            </div>

            <div>
              <label htmlFor="pos-sort-filter" className="mb-1 block text-xs font-semibold text-slate-600">
                Sort By
              </label>
              <select
                id="pos-sort-filter"
                value={sortBy}
                onChange={(e) => onSortByChange(e.target.value as PosSortOption)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              >
                <option value="default">Default Order</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name-asc">Name (A-Z)</option>
                <option value="stock-desc">Highest Stock</option>
              </select>
            </div>
          </div>
        )}

        {/* Dynamic Filter Summary & Reset Pill Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-semibold text-slate-700">
              Showing {products.length} of {totalProductsCount} parts
            </span>

            {searchQuery.trim() && (
              <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2 py-0.5 font-medium text-blue-700">
                Query: &ldquo;{searchQuery}&rdquo;
                <button
                  type="button"
                  onClick={() => onSearchChange("")}
                  className="rounded-full hover:bg-blue-200 p-0.5"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}

            {activeCategory !== "all" && (
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-2 py-0.5 font-medium text-slate-700">
                Category: {activeCategory}
                <button
                  type="button"
                  onClick={() => onCategoryChange("all")}
                  className="rounded-full hover:bg-slate-300 p-0.5"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}

            {selectedBrand !== "all" && (
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-2 py-0.5 font-medium text-slate-700">
                Brand: {selectedBrand}
                <button
                  type="button"
                  onClick={() => onBrandChange("all")}
                  className="rounded-full hover:bg-slate-300 p-0.5"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}

            {stockFilter !== "all" && (
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-2 py-0.5 font-medium text-slate-700">
                Stock: {stockFilter === "in-stock" ? "In Stock" : "Low Stock"}
                <button
                  type="button"
                  onClick={() => onStockFilterChange("all")}
                  className="rounded-full hover:bg-slate-300 p-0.5"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}
          </div>

          {isFiltered && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1 font-semibold text-blue-600 hover:text-blue-700 hover:underline"
            >
              <RotateCcw className="h-3 w-3" />
              Reset All Filters
            </button>
          )}
        </div>
      </div>

      {/* Catalog Grid */}
      {products.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <PackageSearch className="h-7 w-7" strokeWidth={1.5} />
          </span>
          <p className="text-base font-semibold text-slate-800">No parts found</p>
          <p className="max-w-xs text-sm text-slate-400">
            No products match your current search &ldquo;{searchQuery}&rdquo; and active filters.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            <RotateCcw className="h-4 w-4" strokeWidth={2} />
            Reset Search &amp; Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 xl:grid-cols-4 max-h-[calc(100vh-220px)] overflow-y-auto pr-1 scrollbar-thin">
          {products.map((product) => {
            const priceInfo = getProductDisplayPrice ? getProductDisplayPrice(product) : undefined;
            return (
              <ProductCard
                key={product.id}
                product={product}
                displayPrice={priceInfo?.price}
                priceBadge={priceInfo?.badge}
                quantityInCart={cartMap[product.id] || 0}
                onAdd={onAddProduct}
                onIncrease={onIncreaseProduct}
                onDecrease={onDecreaseProduct}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
