import { useEffect, useState } from "react";
import { Filter, RotateCcw, Search, X } from "lucide-react";
import { lowStockStatusOptions } from "@/data/lowStockAlert";
import { productCategories } from "@/data/products";
import { loadStoredCategories } from "@/data/categories";

interface LowStockFilterBarProps {
  category: string;
  onCategoryChange: (value: string) => void;
  status: string;
  onStatusChange: (value: string) => void;
  search: string;
  onSearchChange: (value: string) => void;
  onFilterSubmit: () => void;
  onReset: () => void;
}

const selectClassName =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100";
const labelClassName = "mb-1.5 block text-sm font-semibold text-slate-800";

export default function LowStockFilterBar({
  category,
  onCategoryChange,
  status,
  onStatusChange,
  search,
  onSearchChange,
  onFilterSubmit,
  onReset,
}: LowStockFilterBarProps) {
  const [availableCategories, setAvailableCategories] = useState<string[]>([...productCategories]);

  useEffect(() => {
    const storedCats = loadStoredCategories();
    if (storedCats && storedCats.length > 0) {
      const merged = Array.from(new Set([...productCategories, ...storedCats.map((c) => c.name)]));
      setAvailableCategories(merged);
    }
  }, []);
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onFilterSubmit();
        }}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_auto_auto]"
      >
        <div>
          <label htmlFor="low-stock-search" className={labelClassName}>
            Search Product
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              strokeWidth={2}
            />
            <input
              id="low-stock-search"
              type="text"
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search by name, SKU, or barcode..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-9 text-sm text-slate-700 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
            />
            {search && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                title="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="low-stock-category" className={labelClassName}>
            Category
          </label>
          <select
            id="low-stock-category"
            value={category}
            onChange={(event) => onCategoryChange(event.target.value)}
            className={selectClassName}
          >
            <option value="all">All Categories</option>
            {availableCategories.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="low-stock-status" className={labelClassName}>
            Status
          </label>
          <select
            id="low-stock-status"
            value={status}
            onChange={(event) => onStatusChange(event.target.value)}
            className={selectClassName}
          >
            {lowStockStatusOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-end">
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-200 transition hover:bg-blue-700 lg:w-auto"
          >
            <Filter className="h-4 w-4" strokeWidth={2} />
            Filter
          </button>
        </div>

        <div className="flex items-end">
          <button
            type="button"
            onClick={onReset}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 lg:w-auto"
          >
            <RotateCcw className="h-4 w-4" strokeWidth={2} />
            Reset
          </button>
        </div>
      </form>
    </div>
  );
}
