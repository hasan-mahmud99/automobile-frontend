"use client";

import { Columns3, RotateCcw, Search } from "lucide-react";
import ExportMenu from "@/components/common/ExportMenu";
import { supplierCategories, supplierLocations, supplierStatuses, type Supplier } from "@/data/suppliers";

export type SupplierSortBy = "newest" | "oldest" | "name-asc" | "total-purchase-desc";

export const supplierSortOptions: { value: SupplierSortBy; label: string }[] = [
  { value: "newest", label: "Newest First" },
  { value: "oldest", label: "Oldest First" },
  { value: "name-asc", label: "Name (A-Z)" },
  { value: "total-purchase-desc", label: "Total Purchase (High-Low)" },
];

const SELECT_H = "h-[40px]";
const selectCls =
  `${SELECT_H} rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 ` +
  "focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer shrink-0";

interface SuppliersFilterBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  category: string;
  onCategoryChange: (value: string) => void;
  status: string;
  onStatusChange: (value: string) => void;
  location: string;
  onLocationChange: (value: string) => void;
  sortBy: SupplierSortBy;
  onSortByChange: (value: SupplierSortBy) => void;
  suppliers: Supplier[];
  onExported: (format: "CSV" | "PDF") => void;
  onColumnsClick: () => void;
  isFiltered?: boolean;
  onReset?: () => void;
}

export default function SuppliersFilterBar({
  search,
  onSearchChange,
  category,
  onCategoryChange,
  status,
  onStatusChange,
  location,
  onLocationChange,
  sortBy,
  onSortByChange,
  suppliers,
  onExported,
  onColumnsClick,
  isFiltered,
  onReset,
}: SuppliersFilterBarProps) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white px-4 py-3 shadow-sm">
      <div className="flex flex-wrap items-center gap-2">
        {/* Search */}
        <div className="relative min-w-[180px] flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            strokeWidth={2}
          />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by name, code, phone or email…"
            aria-label="Search suppliers"
            className={`${SELECT_H} w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-700 placeholder-slate-400 outline-none transition focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100`}
          />
        </div>

        {/* Category */}
        <select
          id="supplier-filter-category"
          value={category}
          onChange={(e) => onCategoryChange(e.target.value)}
          className={selectCls}
          aria-label="Filter by category"
        >
          <option value="all">All Categories</option>
          {supplierCategories.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>

        {/* Status */}
        <select
          id="supplier-filter-status"
          value={status}
          onChange={(e) => onStatusChange(e.target.value)}
          className={selectCls}
          aria-label="Filter by status"
        >
          <option value="all">All Status</option>
          {supplierStatuses.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>

        {/* Location */}
        <select
          id="supplier-filter-location"
          value={location}
          onChange={(e) => onLocationChange(e.target.value)}
          className={selectCls}
          aria-label="Filter by location"
        >
          <option value="all">All Locations</option>
          {supplierLocations.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>

        {/* Sort */}
        <select
          id="supplier-filter-sort"
          value={sortBy}
          onChange={(e) => onSortByChange(e.target.value as SupplierSortBy)}
          className={selectCls}
          aria-label="Sort by"
        >
          {supplierSortOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>

        {/* Divider */}
        <div className="h-6 w-px shrink-0 bg-slate-200" />

        {/* Export */}
        <ExportMenu
          filename="suppliers.csv"
          getCsvRows={() => [
            ["#", "Supplier Code", "Supplier Name", "Category", "Phone", "Total Purchase", "Status"],
            ...suppliers.map((s, i) => [i + 1, s.code ?? "", s.name, s.category, s.phone, s.totalPurchase, s.status]),
          ]}
          onExported={onExported}
        />

        {/* Columns */}
        <button
          type="button"
          onClick={onColumnsClick}
          aria-label="Column settings"
          title="Column settings"
          className={`${SELECT_H} flex w-[40px] shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-50`}
        >
          <Columns3 className="h-4 w-4" strokeWidth={2} />
        </button>

        {/* Reset */}
        {isFiltered && onReset && (
          <button
            type="button"
            onClick={onReset}
            className={`${SELECT_H} flex shrink-0 items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 text-xs font-semibold text-rose-600 transition hover:bg-rose-100`}
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={2.5} />
            Reset
          </button>
        )}
      </div>
    </div>
  );
}
