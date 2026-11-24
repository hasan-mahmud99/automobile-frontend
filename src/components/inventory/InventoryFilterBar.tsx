import { Search, X } from "lucide-react";
import { inventoryStatusOptions } from "@/data/inventory";
import { productBrands, productCategories } from "@/data/products";
import { warehouses } from "@/data/stockMovement";

interface InventoryFilterBarProps {
  warehouse: string;
  onWarehouseChange: (value: string) => void;
  category: string;
  onCategoryChange: (value: string) => void;
  brand: string;
  onBrandChange: (value: string) => void;
  status: string;
  onStatusChange: (value: string) => void;
  search: string;
  onSearchChange: (value: string) => void;
  onSearchSubmit?: () => void;
  onClearSearch?: () => void;
}

export default function InventoryFilterBar({
  warehouse,
  onWarehouseChange,
  category,
  onCategoryChange,
  brand,
  onBrandChange,
  status,
  onStatusChange,
  search,
  onSearchChange,
  onSearchSubmit,
  onClearSearch,
}: InventoryFilterBarProps) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSearchSubmit?.();
        }}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-[repeat(4,minmax(0,1fr))_2fr_auto]"
      >
        <div>
          <label htmlFor="inventory-filter-warehouse" className="mb-1.5 block text-sm font-semibold text-slate-800">
            Warehouse
          </label>
          <select
            id="inventory-filter-warehouse"
            value={warehouse}
            onChange={(event) => onWarehouseChange(event.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
          >
            <option value="all">All Warehouses</option>
            {warehouses.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="inventory-filter-category" className="mb-1.5 block text-sm font-semibold text-slate-800">
            Category
          </label>
          <select
            id="inventory-filter-category"
            value={category}
            onChange={(event) => onCategoryChange(event.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
          >
            <option value="all">All Categories</option>
            {productCategories.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="inventory-filter-brand" className="mb-1.5 block text-sm font-semibold text-slate-800">
            Brand
          </label>
          <select
            id="inventory-filter-brand"
            value={brand}
            onChange={(event) => onBrandChange(event.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
          >
            <option value="all">All Brands</option>
            {productBrands.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="inventory-filter-status" className="mb-1.5 block text-sm font-semibold text-slate-800">
            Stock Status
          </label>
          <select
            id="inventory-filter-status"
            value={status}
            onChange={(event) => onStatusChange(event.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
          >
            <option value="all">All Status</option>
            {inventoryStatusOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="inventory-filter-search" className="mb-1.5 block text-sm font-semibold text-slate-800">
            Search
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              strokeWidth={2}
            />
            <input
              id="inventory-filter-search"
              type="text"
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search by product name, SKU, or barcode..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-9 text-sm text-slate-700 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 transition"
            />
            {search.trim().length > 0 && (
              <button
                type="button"
                onClick={onClearSearch}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 flex h-5 w-5 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="flex items-end">
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-200 transition hover:bg-blue-700 cursor-pointer lg:w-auto"
          >
            <Search className="h-4 w-4" strokeWidth={2} />
            Search
          </button>
        </div>
      </form>
    </div>
  );
}
