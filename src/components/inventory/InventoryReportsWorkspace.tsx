"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  Printer,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import ExportMenu from "@/components/common/ExportMenu";
import Pagination from "@/components/common/Pagination";
import StatCard from "@/components/common/StatCard";
import InventoryMovementDetailsTable from "@/components/inventory/InventoryMovementDetailsTable";
import InventoryReportsPageHeader from "@/components/inventory/InventoryReportsPageHeader";
import StockMovementByTypeChart from "@/components/inventory/StockMovementByTypeChart";
import StockMovementTrendChart from "@/components/inventory/StockMovementTrendChart";
import MovementDetailsModal from "@/components/inventory/MovementDetailsModal";
import MovementVoucherModal from "@/components/inventory/MovementVoucherModal";
import EditStockMovementModal from "@/components/inventory/EditStockMovementModal";
import AddStockMovementModal from "@/components/inventory/AddStockMovementModal";
import {
  calculateMovementByType,
  calculateMovementStats,
  inventoryMovementRecords,
  loadStoredMovementRecords,
  saveStoredMovementRecords,
  type InventoryMovementRecord,
  type MovementType,
} from "@/data/inventoryReports";
import { productCategories, type Product } from "@/data/products";
import { warehouses } from "@/data/stockMovement";

interface ActionMessage {
  type: "success" | "error";
  text: string;
}

type MovementSortBy = "newest" | "oldest" | "qty-high" | "qty-low";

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

const SELECT_H = "h-[40px]";
const selectCls =
  `${SELECT_H} rounded-xl border border-slate-200 bg-white px-3 text-xs sm:text-sm font-medium text-slate-700 ` +
  "focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer transition hover:border-slate-300 shrink-0";

export default function InventoryReportsWorkspace() {
  const [warehouse, setWarehouse] = useState("all");
  const [category, setCategory] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [sortBy, setSortBy] = useState<MovementSortBy>("newest");
  const [search, setSearch] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [isDateOpen, setIsDateOpen] = useState(false);
  const [actionMessage, setActionMessage] = useState<ActionMessage | null>(null);
  const dateDropdownRef = useRef<HTMLDivElement>(null);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Stored movement records state
  const [records, setRecords] = useState<InventoryMovementRecord[]>(inventoryMovementRecords);

  // Modals state
  const [selectedRecord, setSelectedRecord] = useState<InventoryMovementRecord | null>(null);
  const [selectedVoucherRecord, setSelectedVoucherRecord] = useState<InventoryMovementRecord | null>(null);
  const [selectedEditRecord, setSelectedEditRecord] = useState<InventoryMovementRecord | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [duplicateProduct, setDuplicateProduct] = useState<Product | null>(null);
  const [duplicateType, setDuplicateType] = useState<MovementType>("Stock In");

  const searchInputRef = useRef<HTMLInputElement>(null);
  // Keyboard shortcut Ctrl+K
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

  // Click outside listener for date picker popover
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dateDropdownRef.current && !dateDropdownRef.current.contains(event.target as Node)) {
        setIsDateOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Compute available years from records
  const availableYears = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const years = new Set<string>([String(currentYear), "2025", "2024", "2023"]);
    records.forEach((r) => {
      if (r.dateISO && r.dateISO.length >= 4) {
        years.add(r.dateISO.slice(0, 4));
      }
    });
    return Array.from(years).sort().reverse();
  }, [records]);

  // Determine selected year
  const selectedYear = useMemo(() => {
    if (!dateFrom && !dateTo) return "all";
    const fromY = dateFrom ? dateFrom.slice(0, 4) : "";
    const toY = dateTo ? dateTo.slice(0, 4) : "";
    if (fromY && toY && fromY === toY) return fromY;
    if (fromY && !toY) return fromY;
    return "all";
  }, [dateFrom, dateTo]);

  // Determine selected month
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
      setDateFrom("");
      setDateTo("");
      setCurrentPage(1);
      return;
    }
    const mo = selectedMonth !== "all" ? selectedMonth : null;
    if (mo) {
      const lastDay = new Date(Number(year), Number(mo), 0).getDate();
      setDateFrom(`${year}-${mo}-01`);
      setDateTo(`${year}-${mo}-${String(lastDay).padStart(2, "0")}`);
    } else {
      setDateFrom(`${year}-01-01`);
      setDateTo(`${year}-12-31`);
    }
    setCurrentPage(1);
  }

  function handleMonthChange(month: string) {
    if (month === "all") {
      if (selectedYear !== "all") {
        setDateFrom(`${selectedYear}-01-01`);
        setDateTo(`${selectedYear}-12-31`);
      } else {
        setDateFrom("");
        setDateTo("");
      }
      setCurrentPage(1);
      return;
    }
    const yr = selectedYear !== "all" ? selectedYear : (availableYears.includes("2024") ? "2024" : String(new Date().getFullYear()));
    const lastDay = new Date(Number(yr), Number(month), 0).getDate();
    setDateFrom(`${yr}-${month}-01`);
    setDateTo(`${yr}-${month}-${String(lastDay).padStart(2, "0")}`);
    setCurrentPage(1);
  }

  function handlePreset(preset: "all" | "today" | "yesterday" | "this-month" | "last-month" | "this-year") {
    const today = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    const todayISO = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;

    if (preset === "all") {
      setDateFrom("");
      setDateTo("");
    } else if (preset === "today") {
      setDateFrom(todayISO);
      setDateTo(todayISO);
    } else if (preset === "yesterday") {
      const y = new Date(today);
      y.setDate(y.getDate() - 1);
      const yISO = `${y.getFullYear()}-${pad(y.getMonth() + 1)}-${pad(y.getDate())}`;
      setDateFrom(yISO);
      setDateTo(yISO);
    } else if (preset === "this-month") {
      const yr = today.getFullYear();
      const mo = pad(today.getMonth() + 1);
      const lastDay = new Date(yr, today.getMonth() + 1, 0).getDate();
      setDateFrom(`${yr}-${mo}-01`);
      setDateTo(`${yr}-${mo}-${pad(lastDay)}`);
    } else if (preset === "last-month") {
      const lm = new Date(today.getFullYear(), today.getMonth() - 1, 1);
      const yr = lm.getFullYear();
      const mo = pad(lm.getMonth() + 1);
      const lastDay = new Date(yr, lm.getMonth() + 1, 0).getDate();
      setDateFrom(`${yr}-${mo}-01`);
      setDateTo(`${yr}-${mo}-${pad(lastDay)}`);
    } else if (preset === "this-year") {
      const yr = today.getFullYear();
      setDateFrom(`${yr}-01-01`);
      setDateTo(`${yr}-12-31`);
    }
    setIsDateOpen(false);
    setCurrentPage(1);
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

  // Hydrate stored records on client load
  useEffect(() => {
    const loaded = loadStoredMovementRecords();
    if (loaded && loaded.length > 0) {
      setRecords(loaded);
    }
  }, []);

  function showMessage(message: ActionMessage) {
    setActionMessage(message);
    window.setTimeout(() => setActionMessage(null), 4500);
  }

  // Dynamic stats & chart breakdown from actual records
  const dynamicStats = useMemo(() => calculateMovementStats(records), [records]);
  const { breakdown: movementBreakdown, totalUnits: movementTotalUnits } = useMemo(
    () => calculateMovementByType(records),
    [records]
  );

  const isFiltered =
    warehouse !== "all" ||
    category !== "all" ||
    typeFilter !== "all" ||
    sortBy !== "newest" ||
    dateFrom !== "" ||
    dateTo !== "" ||
    search.trim().length > 0;

  // Live filtering across search and attributes
  const filteredRecords = useMemo(() => {
    const query = search.trim().toLowerCase();
    const terms = query.split(/\s+/).filter(Boolean);

    return records.filter((record) => {
      // Live Warehouse Filter
      const matchesWarehouse =
        warehouse === "all" ||
        record.warehouse.toLowerCase().includes(warehouse.toLowerCase());

      // Live Category Filter
      const matchesCategory =
        category === "all" ||
        record.product.category.toLowerCase() === category.toLowerCase();

      // Live Movement Type Filter
      const matchesType =
        typeFilter === "all" || record.type === typeFilter;

      // Date Range Filter
      const matchesDate =
        (!dateFrom || record.dateISO >= dateFrom) &&
        (!dateTo || record.dateISO <= dateTo);

      if (!matchesWarehouse || !matchesCategory || !matchesType || !matchesDate) return false;

      // Search Query Filter
      if (terms.length === 0) return true;

      // Each search term must match at least one field
      return terms.every((term) => {
        const cleanTerm = term.replace(/^[+-]/, "");
        const nameMatch = record.product.name.toLowerCase().includes(term);
        const codeMatch = record.product.code.toLowerCase().includes(term);
        const categoryMatch = record.product.category.toLowerCase().includes(term);
        const brandMatch = (record.product.brand || "").toLowerCase().includes(term);
        const refMatch = record.referenceNo.toLowerCase().includes(term);
        const typeMatch = record.type.toLowerCase().includes(term);
        const warehouseMatch = record.warehouse.toLowerCase().includes(term);
        const remarksMatch = record.remarks.toLowerCase().includes(term);
        const qtyMatch =
          String(Math.abs(record.quantity)).includes(cleanTerm) ||
          String(record.quantity).includes(term);
        const dateMatch = record.date.toLowerCase().includes(term);
        const performedMatch = (record.performedBy || "").toLowerCase().includes(term);

        return (
          nameMatch ||
          codeMatch ||
          categoryMatch ||
          brandMatch ||
          refMatch ||
          typeMatch ||
          warehouseMatch ||
          remarksMatch ||
          qtyMatch ||
          dateMatch ||
          performedMatch
        );
      });
    });
  }, [records, warehouse, category, typeFilter, dateFrom, dateTo, search]);

  // Sorting
  const sortedRecords = useMemo(() => {
    const list = [...filteredRecords];
    switch (sortBy) {
      case "newest":
        return list.sort((a, b) => b.dateISO.localeCompare(a.dateISO));
      case "oldest":
        return list.sort((a, b) => a.dateISO.localeCompare(b.dateISO));
      case "qty-high":
        return list.sort((a, b) => Math.abs(b.quantity) - Math.abs(a.quantity));
      case "qty-low":
        return list.sort((a, b) => Math.abs(a.quantity) - Math.abs(b.quantity));
      default:
        return list;
    }
  }, [filteredRecords, sortBy]);

  const totalPages = Math.max(1, Math.ceil(sortedRecords.length / pageSize));
  const startIndex = (currentPage - 1) * pageSize;
  const visibleRecords = sortedRecords.slice(startIndex, startIndex + pageSize);

  function handleResetFilters() {
    setSearch("");
    setWarehouse("all");
    setCategory("all");
    setTypeFilter("all");
    setSortBy("newest");
    setDateFrom("");
    setDateTo("");
    setCurrentPage(1);
    showMessage({ type: "success", text: "Filters reset to show all inventory records." });
  }

  function handlePrintClick() {
    window.print();
  }

  function handleView(record: InventoryMovementRecord) {
    setSelectedRecord(record);
  }

  function handlePrintRecord(record: InventoryMovementRecord) {
    setSelectedVoucherRecord(record);
  }

  function handleEditRecord(record: InventoryMovementRecord) {
    setSelectedEditRecord(record);
  }

  function handleDuplicateRecord(record: InventoryMovementRecord) {
    setDuplicateProduct(record.product);
    setDuplicateType(record.type);
    setIsAddModalOpen(true);
    showMessage({
      type: "success",
      text: `Copied "${record.referenceNo}". Opened dialog to record new movement.`,
    });
  }

  function handleDeleteRecord(record: InventoryMovementRecord) {
    const confirmed = window.confirm(
      `Are you sure you want to delete movement record "${record.referenceNo}"?\n\nItem: ${record.product.name} (${record.quantity > 0 ? "+" : ""}${record.quantity} ${record.product.unit || "pcs"})`
    );
    if (!confirmed) return;

    const nextRecords = records.filter((r) => r.id !== record.id);
    setRecords(nextRecords);
    saveStoredMovementRecords(nextRecords);
    showMessage({
      type: "success",
      text: `Deleted movement record "${record.referenceNo}".`,
    });
  }

  function handleMovementAdded(newRecord: InventoryMovementRecord, updatedProduct: Product) {
    const nextRecords = [newRecord, ...records];
    setRecords(nextRecords);
    saveStoredMovementRecords(nextRecords);
    setDuplicateProduct(null);

    // Reset filters and navigate to page 1 to ensure immediate visibility
    setSearch("");
    setWarehouse("all");
    setCategory("all");
    setTypeFilter("all");
    setCurrentPage(1);

    showMessage({
      type: "success",
      text: `Inventory movement "${newRecord.referenceNo}" logged successfully! Stock updated for ${updatedProduct.name}.`,
    });
  }

  function handleRecordUpdated(updatedRecord: InventoryMovementRecord) {
    const nextRecords = records.map((r) =>
      r.id === updatedRecord.id ? updatedRecord : r
    );
    setRecords(nextRecords);
    saveStoredMovementRecords(nextRecords);
    showMessage({
      type: "success",
      text: `Movement record "${updatedRecord.referenceNo}" updated successfully.`,
    });
  }

  function getCsvRows(): (string | number)[][] {
    return [
      ["#", "Date", "Reference No.", "Type", "Product", "SKU", "Warehouse", "Quantity", "Remarks"],
      ...sortedRecords.map((record, index) => [
        index + 1,
        record.date,
        record.referenceNo,
        record.type,
        record.product.name,
        record.product.code,
        record.warehouse,
        record.quantity,
        record.remarks,
      ]),
    ];
  }

  function handleExported(format: "CSV" | "PDF") {
    showMessage({
      type: "success",
      text: `Exported ${sortedRecords.length} movement records as ${format}.`,
    });
  }

  function openAddModal() {
    setDuplicateProduct(null);
    setDuplicateType("Stock In");
    setIsAddModalOpen(true);
  }

  function handleStatCardClick(statId: string) {
    if (statId === "total-in") {
      setTypeFilter("Stock In");
    } else if (statId === "total-out") {
      setTypeFilter("Stock Out");
    } else if (statId === "total-transfer") {
      setTypeFilter("Transfer");
    } else if (statId === "total-adjustments") {
      setTypeFilter("Adjustment");
    }
    setCurrentPage(1);
    document.getElementById("inventory-movement-table")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header with + Inventory Movement button */}
      <InventoryReportsPageHeader onAddMovement={openAddModal} />

      {/* Dynamic Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {dynamicStats.map((stat) => (
          <StatCard
            key={stat.id}
            icon={stat.icon}
            iconClassName={stat.iconClassName}
            label={stat.label}
            value={stat.value}
            trend={stat.trend}
            comparisonLabel={stat.comparisonLabel}
            title={`Click to filter by ${stat.label.toLowerCase()}`}
            onClick={() => handleStatCardClick(stat.id)}
          />
        ))}
      </div>

      {actionMessage && (
        <div
          role={actionMessage.type === "error" ? "alert" : "status"}
          className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium animate-in fade-in ${
            actionMessage.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {actionMessage.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={2.25} />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={2.25} />
          )}
          <span>{actionMessage.text}</span>
        </div>
      )}

      {/* Charts Section */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <StockMovementTrendChart />
        <StockMovementByTypeChart
          customBreakdown={movementBreakdown}
          customTotalUnits={movementTotalUnits}
        />
      </div>

      {/* Inventory Movement Details Table Card */}
      <div id="inventory-movement-table" className="rounded-2xl border border-slate-100 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between mb-4">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <ClipboardList className="h-5 w-5 text-slate-700" strokeWidth={2} />
              Inventory Movement Details
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Live transaction log of stock entries, shipments, transfers, and adjustments
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-500 font-medium">
              {sortedRecords.length} matching movement{sortedRecords.length === 1 ? "" : "s"}
            </span>
          </div>
        </div>

        {/* Dynamic 1-Row Unified Search & Filter Toolbar */}
        <div className="mb-4 flex flex-wrap items-center gap-2.5">
          {/* Elastic Search Bar */}
          <div className="relative min-w-[200px] flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              strokeWidth={2}
            />
            <input
              ref={searchInputRef}
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by name, SKU, ref, warehouse, or remarks…"
              aria-label="Search inventory movement records"
              className={`${SELECT_H} w-full rounded-xl border border-slate-200 bg-slate-50/60 pl-9 pr-14 text-sm text-slate-800 placeholder-slate-400 outline-none transition hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100`}
            />
            {search ? (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setCurrentPage(1);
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
                        className="rounded-lg border border-slate-200 bg-slate-50 py-1 text-center text-xs font-medium text-slate-700 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700 transition cursor-pointer"
                      >
                        All Time
                      </button>
                    </div>
                  </div>

                  {/* Custom Date Range Inputs */}
                  <div className="border-t border-slate-100 pt-3">
                    <span className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Custom Date Range
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="mb-1 block text-[11px] font-medium text-slate-500">From Date</label>
                        <input
                          type="date"
                          value={dateFrom}
                          onChange={(e) => {
                            setDateFrom(e.target.value);
                            setCurrentPage(1);
                          }}
                          className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs text-slate-800 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] font-medium text-slate-500">To Date</label>
                        <input
                          type="date"
                          value={dateTo}
                          onChange={(e) => {
                            setDateTo(e.target.value);
                            setCurrentPage(1);
                          }}
                          className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs text-slate-800 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Done / Apply Button */}
                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={() => setIsDateOpen(false)}
                      className="rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 transition cursor-pointer shadow-xs"
                    >
                      Apply Filter
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Warehouse Filter */}
          <select
            value={warehouse}
            onChange={(e) => {
              setWarehouse(e.target.value);
              setCurrentPage(1);
            }}
            className={selectCls}
            aria-label="Filter by warehouse"
          >
            <option value="all">All Warehouses</option>
            {warehouses.map((w) => (
              <option key={w} value={w}>
                {w}
              </option>
            ))}
          </select>

          {/* Movement Type Filter */}
          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setCurrentPage(1);
            }}
            className={selectCls}
            aria-label="Filter by movement type"
          >
            <option value="all">All Types</option>
            <option value="Stock In">Stock In (+)</option>
            <option value="Stock Out">Stock Out (-)</option>
            <option value="Transfer">Transfer (⇄)</option>
            <option value="Adjustment">Adjustment (±)</option>
          </select>

          {/* Category Filter */}
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setCurrentPage(1);
            }}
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

          {/* Sort Filter */}
          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value as MovementSortBy);
              setCurrentPage(1);
            }}
            className={selectCls}
            aria-label="Sort movements"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="qty-high">Quantity (High to Low)</option>
            <option value="qty-low">Quantity (Low to High)</option>
          </select>

          {/* Divider */}
          <div className="hidden h-6 w-px shrink-0 bg-slate-200 sm:block" />

          {/* Export Menu */}
          <ExportMenu
            filename="inventory-movement.csv"
            title="Inventory Movement Details"
            getCsvRows={getCsvRows}
            onExported={handleExported}
          />

          {/* Print Button */}
          <button
            type="button"
            onClick={handlePrintClick}
            className={`${SELECT_H} flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 cursor-pointer shadow-2xs`}
          >
            <Printer className="h-4 w-4" strokeWidth={2} />
            <span>Print</span>
          </button>

          {/* Reset Filters */}
          {isFiltered && (
            <button
              type="button"
              onClick={handleResetFilters}
              className={`${SELECT_H} flex shrink-0 items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 cursor-pointer shadow-2xs`}
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={2.5} />
              <span>Reset</span>
            </button>
          )}
        </div>

        {/* Table */}
        <div>
          <InventoryMovementDetailsTable
            records={visibleRecords}
            onView={handleView}
            onPrint={handlePrintRecord}
            onDuplicate={handleDuplicateRecord}
            onEdit={handleEditRecord}
            onDelete={handleDeleteRecord}
            onResetFilters={handleResetFilters}
            isFiltered={isFiltered}
            startIndex={startIndex}
          />
        </div>

        {/* Pagination */}
        <div className="mt-4">
          <Pagination
            currentPage={currentPage}
            onPageChange={setCurrentPage}
            visibleCount={visibleRecords.length}
            totalCount={sortedRecords.length}
            totalPages={totalPages}
            itemLabel="records"
            startIndex={sortedRecords.length > 0 ? startIndex + 1 : 0}
          />
        </div>
      </div>

      {/* Movement Details Modal (View) */}
      <MovementDetailsModal
        record={selectedRecord}
        isOpen={Boolean(selectedRecord)}
        onClose={() => setSelectedRecord(null)}
        onPrintSlip={(r) => {
          setSelectedRecord(null);
          setSelectedVoucherRecord(r);
        }}
        onEdit={(r) => {
          setSelectedRecord(null);
          setSelectedEditRecord(r);
        }}
        onDuplicate={(r) => {
          setSelectedRecord(null);
          handleDuplicateRecord(r);
        }}
      />

      {/* Movement Voucher Modal (Print Voucher Slip) */}
      <MovementVoucherModal
        record={selectedVoucherRecord}
        isOpen={Boolean(selectedVoucherRecord)}
        onClose={() => setSelectedVoucherRecord(null)}
      />

      {/* Edit Stock Movement Modal */}
      <EditStockMovementModal
        record={selectedEditRecord}
        isOpen={Boolean(selectedEditRecord)}
        onClose={() => setSelectedEditRecord(null)}
        onSuccess={handleRecordUpdated}
      />

      {/* Add Stock Movement Modal (+ Inventory Movement) */}
      <AddStockMovementModal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setDuplicateProduct(null);
        }}
        onSuccess={handleMovementAdded}
        preSelectedProduct={duplicateProduct}
        preSelectedType={duplicateType}
      />
    </div>
  );
}
