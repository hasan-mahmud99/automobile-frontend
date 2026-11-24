"use client";

import { Search } from "lucide-react";
import { inventoryStatusOptions } from "@/data/inventory";
import { productBrands, productCategories } from "@/data/products";

export type ProductSortBy = "newest" | "name-asc" | "price-desc" | "stock-asc";

export const productSortOptions: { value: ProductSortBy; label: string }[] = [
  { value: "newest", label: "Newest First" },
  { value: "name-asc", label: "Name (A-Z)" },
  { value: "price-desc", label: "Price (High-Low)" },
  { value: "stock-asc", label: "Stock (Low-High)" },
];

interface ProductsFilterBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  category: string;
  onCategoryChange: (value: string) => void;
  brand: string;
  onBrandChange: (value: string) => void;
  status: string;
  onStatusChange: (value: string) => void;
  sortBy: ProductSortBy;
  onSortByChange: (value: ProductSortBy) => void;
}

const selectClassName =
  "h-[42px] rounded-xl border border-slate-200 bg-white px-3 text-xs sm:text-sm font-medium text-slate-700 shadow-2xs transition focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 cursor-pointer";

export default function ProductsFilterBar({
  search,
  onSearchChange,
  category,
  onCategoryChange,
  brand,
  onBrandChange,
  status,
  onStatusChange,
  sortBy,
  onSortByChange,
}: ProductsFilterBarProps) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-3.5 sm:p-4 shadow-sm">
      <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
        {/* Search input (takes remaining horizontal space) */}
        <div className="relative flex-1 min-w-[220px]">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            strokeWidth={2}
          />
          <input
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search by product name, SKU, barcode, or category..."
            aria-label="Search products"
            className="w-full h-[42px] rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-xs sm:text-sm text-slate-700 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 shadow-2xs"
          />
        </div>

        {/* All dropdown filters side-by-side in the same line */}
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap lg:flex-nowrap items-center gap-2">
          {/* Category */}
          <select
            id="filter-category"
            value={category}
            onChange={(event) => onCategoryChange(event.target.value)}
            aria-label="Filter by Category"
            className={`${selectClassName} min-w-[130px]`}
          >
            <option value="all">All Categories</option>
            {productCategories.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>

          {/* Brand */}
          <select
            id="filter-brand"
            value={brand}
            onChange={(event) => onBrandChange(event.target.value)}
            aria-label="Filter by Brand"
            className={`${selectClassName} min-w-[115px]`}
          >
            <option value="all">All Brands</option>
            {productBrands.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>

          {/* Stock Status */}
          <select
            id="filter-status"
            value={status}
            onChange={(event) => onStatusChange(event.target.value)}
            aria-label="Filter by Stock Status"
            className={`${selectClassName} min-w-[115px]`}
          >
            <option value="all">All Status</option>
            {inventoryStatusOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>

          {/* Sort By */}
          <select
            id="filter-sort"
            value={sortBy}
            onChange={(event) => onSortByChange(event.target.value as ProductSortBy)}
            aria-label="Sort products"
            className={`${selectClassName} min-w-[125px]`}
          >
            {productSortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
