"use client";

import { useEffect, useRef } from "react";
import { Columns3, RotateCcw, Search, X } from "lucide-react";
import ExportMenu from "@/components/common/ExportMenu";
import { customerGroups, customerLocations, customerStatuses, type Customer } from "@/data/customers";

export type CustomerSortBy = "newest" | "oldest" | "name-asc" | "total-purchase-desc";

export const customerSortOptions: { value: CustomerSortBy; label: string }[] = [
  { value: "newest", label: "Sort: Newest" },
  { value: "oldest", label: "Sort: Oldest" },
  { value: "name-asc", label: "Sort: Name (A-Z)" },
  { value: "total-purchase-desc", label: "Sort: Purchases" },
];

interface CustomersFilterBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  group: string;
  onGroupChange: (value: string) => void;
  status: string;
  onStatusChange: (value: string) => void;
  location: string;
  onLocationChange: (value: string) => void;
  sortBy: CustomerSortBy;
  onSortByChange: (value: CustomerSortBy) => void;
  customers: Customer[];
  onExported: (format: "CSV" | "PDF") => void;
  onColumnsClick: () => void;
  isFiltered?: boolean;
  onReset?: () => void;
  activeFilterCount?: number;
}

export default function CustomersFilterBar({
  search,
  onSearchChange,
  group,
  onGroupChange,
  status,
  onStatusChange,
  location,
  onLocationChange,
  sortBy,
  onSortByChange,
  customers,
  onExported,
  onColumnsClick,
  isFiltered,
  onReset,
  activeFilterCount = 0,
}: CustomersFilterBarProps) {
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Global Ctrl+K / Cmd+K shortcut to instantly focus the dynamic search input
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        const target = event.target as HTMLElement | null;
        if (target && target.tagName === "INPUT" && target !== searchInputRef.current) {
          return;
        }
        event.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const baseSelectClass =
    "h-[40px] rounded-xl border text-xs sm:text-sm transition focus:outline-none focus:ring-4 focus:ring-blue-100 cursor-pointer font-medium";
  const defaultSelectClass = `${baseSelectClass} border-slate-200 bg-white text-slate-700 hover:border-slate-300 focus:border-blue-500`;
  const activeSelectClass = `${baseSelectClass} border-blue-500 bg-blue-50/60 text-blue-700 focus:border-blue-600 shadow-2xs`;

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-3 sm:p-3.5 shadow-sm">
      {/* Dynamic 1-Row Search & Filter Bar */}
      <div className="flex flex-col gap-2.5 md:flex-row md:items-center">
        {/* Dynamic Search Bar: Flexibly expands to fill available row width */}
        <div className="relative flex-1 min-w-[180px]">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            strokeWidth={2}
          />
          <input
            ref={searchInputRef}
            type="text"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search by customer name, code, phone, or email..."
            aria-label="Search customers"
            className="h-[40px] w-full rounded-xl border border-slate-200 bg-white pl-9 pr-14 text-sm text-slate-800 placeholder:text-slate-400 transition hover:border-slate-300 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
          />
          {search ? (
            <button
              type="button"
              onClick={() => {
                onSearchChange("");
                searchInputRef.current?.focus();
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
              title="Clear search"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 hidden font-mono text-[10px] text-slate-400 border border-slate-200 bg-slate-50 rounded px-1.5 py-0.5 lg:inline-block">
              Ctrl+K
            </span>
          )}
        </div>

        {/* Dynamic Filter Selects and Action Controls */}
        <div className="flex flex-wrap items-center gap-2 md:flex-nowrap shrink-0">
          {/* Customer Group Filter */}
          <select
            id="customer-filter-group"
            aria-label="Customer Group"
            value={group}
            onChange={(event) => onGroupChange(event.target.value)}
            className={`${group !== "all" ? activeSelectClass : defaultSelectClass} w-auto sm:w-[115px] px-2.5`}
          >
            <option value="all">All Groups</option>
            {customerGroups.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            id="customer-filter-status"
            aria-label="Status"
            value={status}
            onChange={(event) => onStatusChange(event.target.value)}
            className={`${status !== "all" ? activeSelectClass : defaultSelectClass} w-auto sm:w-[105px] px-2.5`}
          >
            <option value="all">All Status</option>
            {customerStatuses.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>

          {/* Location Filter */}
          <select
            id="customer-filter-location"
            aria-label="Location"
            value={location}
            onChange={(event) => onLocationChange(event.target.value)}
            className={`${location !== "all" ? activeSelectClass : defaultSelectClass} w-auto sm:w-[120px] px-2.5`}
          >
            <option value="all">All Locations</option>
            {customerLocations.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>

          {/* Sort By Filter */}
          <select
            id="customer-filter-sort"
            aria-label="Sort by"
            value={sortBy}
            onChange={(event) => onSortByChange(event.target.value as CustomerSortBy)}
            className={`${sortBy !== "newest" ? activeSelectClass : defaultSelectClass} w-auto sm:w-[130px] px-2.5`}
          >
            {customerSortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          {/* Dynamic Reset Filter Button */}
          {isFiltered && onReset && (
            <button
              type="button"
              onClick={onReset}
              title="Reset all filters to default"
              aria-label="Reset all filters"
              className="flex h-[40px] items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50/70 px-2.5 sm:px-3 text-xs font-semibold text-blue-700 transition hover:bg-blue-100 hover:text-blue-800 cursor-pointer shadow-2xs"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
              {activeFilterCount > 0 && (
                <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-blue-600 px-1 text-[10px] font-bold text-white">
                  {activeFilterCount}
                </span>
              )}
            </button>
          )}

          {/* Export Menu */}
          <ExportMenu
            filename="customers.csv"
            getCsvRows={() => [
              ["#", "Customer Code", "Customer Name", "Group", "Phone", "Total Purchase", "Status"],
              ...customers.map((customer, index) => [
                index + 1,
                customer.customerId,
                customer.name,
                customer.group,
                customer.phone,
                customer.totalPurchase,
                customer.status,
              ]),
            ]}
            onExported={onExported}
          />

          {/* Column Settings Button */}
          <button
            type="button"
            onClick={onColumnsClick}
            aria-label="Column settings"
            title="Column settings"
            className="flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-50 cursor-pointer shadow-2xs"
          >
            <Columns3 className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>
      </div>
    </div>
  );
}
