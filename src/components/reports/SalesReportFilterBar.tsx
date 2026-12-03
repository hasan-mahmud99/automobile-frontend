"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Calendar, ChevronDown, RotateCcw, Search, X } from "lucide-react";
import ExportMenu from "@/components/common/ExportMenu";
import { productCategories } from "@/data/products";
import type { SalesReportRow } from "@/data/salesReports";

export type SalesReportSortBy =
  | "newest"
  | "oldest"
  | "total-high"
  | "total-low"
  | "qty-high";

function formatDisplayDate(isoDate: string): string {
  try {
    const date = new Date(`${isoDate}T00:00:00`);
    return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  } catch {
    return isoDate;
  }
}

const MONTH_OPTIONS = [
  { value: "01", label: "January" },
  { value: "02", label: "February" },
  { value: "03", label: "March" },
  { value: "04", label: "April" },
  { value: "05", label: "May" },
  { value: "06", label: "June" },
  { value: "07", label: "July" },
  { value: "08", label: "August" },
  { value: "09", label: "September" },
  { value: "10", label: "October" },
  { value: "11", label: "November" },
  { value: "12", label: "December" },
];

interface SalesReportFilterBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  dateFrom: string;
  dateTo: string;
  onDateFromChange: (value: string) => void;
  onDateToChange: (value: string) => void;
  category: string;
  onCategoryChange: (value: string) => void;
  salesChannel?: string;
  onSalesChannelChange?: (value: string) => void;
  status: string;
  onStatusChange: (value: string) => void;
  sortBy: SalesReportSortBy;
  onSortByChange: (value: SalesReportSortBy) => void;
  rows: SalesReportRow[];
  isFiltered?: boolean;
  onReset: () => void;
}

const SELECT_H = "h-[40px]";
const selectCls =
  `${SELECT_H} rounded-xl border border-slate-200 bg-white px-3 text-xs sm:text-sm font-medium text-slate-700 ` +
  "focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer transition hover:border-slate-300 shrink-0";

export default function SalesReportFilterBar({
  search,
  onSearchChange,
  dateFrom,
  dateTo,
  onDateFromChange,
  onDateToChange,
  category,
  onCategoryChange,
  salesChannel = "all",
  onSalesChannelChange,
  status,
  onStatusChange,
  sortBy,
  onSortByChange,
  rows,
  isFiltered,
  onReset,
}: SalesReportFilterBarProps) {
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [isDateOpen, setIsDateOpen] = useState(false);
  const dateDropdownRef = useRef<HTMLDivElement>(null);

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

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dateDropdownRef.current && !dateDropdownRef.current.contains(event.target as Node)) {
        setIsDateOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Compute available years from rows + default years
  const availableYears = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const years = new Set<string>([String(currentYear), "2025", "2024", "2023"]);
    rows.forEach((r) => {
      if (r.dateISO && r.dateISO.length >= 4) {
        years.add(r.dateISO.slice(0, 4));
      }
    });
    return Array.from(years).sort().reverse();
  }, [rows]);

  // Determine selected year if date range spans a specific year
  const selectedYear = useMemo(() => {
    if (!dateFrom && !dateTo) return "all";
    const fromY = dateFrom ? dateFrom.slice(0, 4) : "";
    const toY = dateTo ? dateTo.slice(0, 4) : "";
    if (fromY && toY && fromY === toY) return fromY;
    if (fromY && !toY) return fromY;
    return "all";
  }, [dateFrom, dateTo]);

  // Determine selected month if date range spans a specific month
  const selectedMonth = useMemo(() => {
    if (!dateFrom || !dateTo) return "all";
    const fromY = dateFrom.slice(0, 4);
    const toY = dateTo.slice(0, 4);
    const fromM = dateFrom.slice(5, 7);
    const toM = dateTo.slice(5, 7);
    if (fromY === toY && fromM === toM) return fromM;
    return "all";
  }, [dateFrom, dateTo]);

  function handleYearChange(year: string) {
    if (year === "all") {
      onDateFromChange("");
      onDateToChange("");
      return;
    }
    const mo = selectedMonth !== "all" ? selectedMonth : null;
    if (mo) {
      const lastDay = new Date(Number(year), Number(mo), 0).getDate();
      onDateFromChange(`${year}-${mo}-01`);
      onDateToChange(`${year}-${mo}-${String(lastDay).padStart(2, "0")}`);
    } else {
      onDateFromChange(`${year}-01-01`);
      onDateToChange(`${year}-12-31`);
    }
  }

  function handleMonthChange(month: string) {
    if (month === "all") {
      if (selectedYear !== "all") {
        onDateFromChange(`${selectedYear}-01-01`);
        onDateToChange(`${selectedYear}-12-31`);
      } else {
        onDateFromChange("");
        onDateToChange("");
      }
      return;
    }
    const yr = selectedYear !== "all" ? selectedYear : (availableYears.includes("2024") ? "2024" : String(new Date().getFullYear()));
    const lastDay = new Date(Number(yr), Number(month), 0).getDate();
    onDateFromChange(`${yr}-${month}-01`);
    onDateToChange(`${yr}-${month}-${String(lastDay).padStart(2, "0")}`);
  }

  function handlePreset(preset: "all" | "today" | "yesterday" | "this-month" | "last-month" | "this-year") {
    const today = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    const todayISO = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;

    if (preset === "all") {
      onDateFromChange("");
      onDateToChange("");
    } else if (preset === "today") {
      onDateFromChange(todayISO);
      onDateToChange(todayISO);
    } else if (preset === "yesterday") {
      const y = new Date(today);
      y.setDate(y.getDate() - 1);
      const yISO = `${y.getFullYear()}-${pad(y.getMonth() + 1)}-${pad(y.getDate())}`;
      onDateFromChange(yISO);
      onDateToChange(yISO);
    } else if (preset === "this-month") {
      const yr = today.getFullYear();
      const mo = pad(today.getMonth() + 1);
      const lastDay = new Date(yr, today.getMonth() + 1, 0).getDate();
      onDateFromChange(`${yr}-${mo}-01`);
      onDateToChange(`${yr}-${mo}-${pad(lastDay)}`);
    } else if (preset === "last-month") {
      const lm = new Date(today.getFullYear(), today.getMonth() - 1, 1);
      const yr = lm.getFullYear();
      const mo = pad(lm.getMonth() + 1);
      const lastDay = new Date(yr, lm.getMonth() + 1, 0).getDate();
      onDateFromChange(`${yr}-${mo}-01`);
      onDateToChange(`${yr}-${mo}-${pad(lastDay)}`);
    } else if (preset === "this-year") {
      const yr = today.getFullYear();
      onDateFromChange(`${yr}-01-01`);
      onDateToChange(`${yr}-12-31`);
    }
    setIsDateOpen(false);
  }

  function getDateButtonLabel(): string {
    if (!dateFrom && !dateTo) return "All Dates";
    if (dateFrom && dateTo) {
      if (dateFrom === dateTo) return formatDisplayDate(dateFrom);
      return `${formatDisplayDate(dateFrom)} – ${formatDisplayDate(dateTo)}`;
    }
    if (dateFrom) return `From ${formatDisplayDate(dateFrom)}`;
    if (dateTo) return `To ${formatDisplayDate(dateTo)}`;
    return "Date Filter";
  }

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-3 sm:p-3.5 shadow-xs">
      {/* Dynamic 1-Row Unified Search & Filter Toolbar */}
      <div className="flex flex-wrap items-center gap-2.5">
        {/* Dynamic Search Bar */}
        <div className="relative min-w-[200px] flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            strokeWidth={2}
          />
          <input
            ref={searchInputRef}
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search invoice #, customer, product, category…"
            aria-label="Search sales records"
            className={`${SELECT_H} w-full rounded-xl border border-slate-200 bg-slate-50/60 pl-9 pr-14 text-sm text-slate-800 placeholder-slate-400 outline-none transition hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100`}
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
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 hidden font-mono text-[10px] text-slate-400 border border-slate-200 bg-white rounded px-1.5 py-0.5 lg:inline-block shadow-2xs">
              Ctrl+K
            </span>
          )}
        </div>

        {/* 1. Year Filter Dropdown */}
        <select
          value={selectedYear}
          onChange={(e) => handleYearChange(e.target.value)}
          className={selectCls}
          aria-label="Filter by year"
          title="Filter by year"
        >
          <option value="all">Year: All</option>
          {availableYears.map((yr) => (
            <option key={yr} value={yr}>
              Year {yr}
            </option>
          ))}
        </select>

        {/* 2. Month Filter Dropdown */}
        <select
          value={selectedMonth}
          onChange={(e) => handleMonthChange(e.target.value)}
          className={selectCls}
          aria-label="Filter by month"
          title="Filter by month"
        >
          <option value="all">Month: All</option>
          {MONTH_OPTIONS.map((m) => (
            <option key={m.value} value={m.value}>
              {m.label}
            </option>
          ))}
        </select>

        {/* 3. Date Range Picker Dropdown */}
        <div ref={dateDropdownRef} className="relative shrink-0">
          <button
            type="button"
            onClick={() => setIsDateOpen((prev) => !prev)}
            className={`${SELECT_H} flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs sm:text-sm font-medium text-slate-700 transition hover:border-slate-300 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer ${
              dateFrom || dateTo ? "border-blue-300 bg-blue-50/50 text-blue-900" : ""
            }`}
          >
            <Calendar className={`h-4 w-4 shrink-0 ${dateFrom || dateTo ? "text-blue-600" : "text-slate-400"}`} strokeWidth={2} />
            <span className="truncate max-w-[170px]">
              {getDateButtonLabel()}
            </span>
            <ChevronDown className="h-3.5 w-3.5 text-slate-400 shrink-0" strokeWidth={2} />
          </button>

          {isDateOpen && (
            <div className="absolute left-0 top-full z-30 mt-2 w-80 rounded-2xl border border-slate-100 bg-white p-4 shadow-xl">
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-slate-800 uppercase tracking-wider">Date &amp; Period Filter</p>
                  {(dateFrom || dateTo) && (
                    <button
                      type="button"
                      onClick={() => handlePreset("all")}
                      className="text-[11px] font-semibold text-rose-600 hover:underline cursor-pointer"
                    >
                      Clear Range
                    </button>
                  )}
                </div>

                {/* Quick Presets Grid */}
                <div>
                  <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Quick Presets
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      onClick={() => handlePreset("today")}
                      className="rounded-lg border border-slate-200 bg-slate-50 py-1 text-center text-xs font-medium text-slate-700 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition cursor-pointer"
                    >
                      Today
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePreset("yesterday")}
                      className="rounded-lg border border-slate-200 bg-slate-50 py-1 text-center text-xs font-medium text-slate-700 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition cursor-pointer"
                    >
                      Yesterday
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePreset("this-month")}
                      className="rounded-lg border border-slate-200 bg-slate-50 py-1 text-center text-xs font-medium text-slate-700 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition cursor-pointer"
                    >
                      This Month
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePreset("last-month")}
                      className="rounded-lg border border-slate-200 bg-slate-50 py-1 text-center text-xs font-medium text-slate-700 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition cursor-pointer"
                    >
                      Last Month
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePreset("this-year")}
                      className="rounded-lg border border-slate-200 bg-slate-50 py-1 text-center text-xs font-medium text-slate-700 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition cursor-pointer"
                    >
                      This Year
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePreset("all")}
                      className="rounded-lg border border-slate-200 bg-slate-50 py-1 text-center text-xs font-medium text-slate-700 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition cursor-pointer"
                    >
                      All Time
                    </button>
                  </div>
                </div>

                {/* Custom Date Range */}
                <div className="border-t border-slate-100 pt-2">
                  <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Custom Date Range
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-500">From</label>
                      <input
                        type="date"
                        value={dateFrom}
                        max={dateTo || undefined}
                        onChange={(e) => onDateFromChange(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-500">To</label>
                      <input
                        type="date"
                        value={dateTo}
                        min={dateFrom || undefined}
                        onChange={(e) => onDateToChange(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      onDateFromChange("");
                      onDateToChange("");
                      setIsDateOpen(false);
                    }}
                    className="text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
                  >
                    Reset Date
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsDateOpen(false)}
                    className="rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-700 cursor-pointer shadow-2xs"
                  >
                    Apply Filter
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 4. Category Filter */}
        <select
          value={category}
          onChange={(e) => onCategoryChange(e.target.value)}
          className={selectCls}
          aria-label="Filter by category"
        >
          <option value="all">All Categories</option>
          {productCategories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        {/* Sales Channel / Report Type Filter */}
        {onSalesChannelChange && (
          <select
            value={salesChannel}
            onChange={(e) => onSalesChannelChange(e.target.value)}
            className={selectCls}
            aria-label="Filter by sales channel"
          >
            <option value="all">All Channels (Retail + Wholesale)</option>
            <option value="Retail">Retail Sales</option>
            <option value="Wholesale">Wholesale Sales</option>
            <option value="Dealer">Dealer / Distributor Sales</option>
            <option value="wholesale-dealer">Wholesale + Dealer Combined</option>
            <option value="bulk">Bulk Orders (10+ Qty)</option>
          </select>
        )}

        {/* 5. Status Filter */}
        <select
          value={status}
          onChange={(e) => onStatusChange(e.target.value)}
          className={selectCls}
          aria-label="Filter by order status"
        >
          <option value="all">All Statuses</option>
          <option value="Completed">Completed</option>
          <option value="Pending">Pending</option>
          <option value="Processing">Processing</option>
        </select>

        {/* 6. Sort Filter */}
        <select
          value={sortBy}
          onChange={(e) => onSortByChange(e.target.value as SalesReportSortBy)}
          className={selectCls}
          aria-label="Sort sales report"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="total-high">Total (High to Low)</option>
          <option value="total-low">Total (Low to High)</option>
          <option value="qty-high">Quantity (High to Low)</option>
        </select>

        {/* Divider */}
        <div className="hidden h-6 w-px shrink-0 bg-slate-200 sm:block" />

        {/* Export Menu */}
        <ExportMenu
          filename="sales-report.csv"
          title="Sales Report Details"
          getCsvRows={() => [
            [
              "#",
              "Date",
              "Invoice No.",
              "Customer Name",
              "Product Name",
              "Category",
              "Qty",
              "Unit Price (BDT)",
              "Total (BDT)",
              "Status",
            ],
            ...rows.map((row, index) => [
              index + 1,
              row.date,
              row.invoiceNo,
              row.customerName,
              row.productName,
              row.category,
              row.quantity,
              row.unitPrice,
              row.total,
              row.status,
            ]),
          ]}
        />

        {/* Reset Button */}
        {isFiltered && (
          <button
            type="button"
            onClick={onReset}
            className={`${SELECT_H} flex shrink-0 items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 cursor-pointer shadow-2xs`}
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={2.5} />
            <span>Reset</span>
          </button>
        )}
      </div>
    </div>
  );
}
