"use client";

import { useMemo, useState } from "react";
import { AlertCircle, CheckCircle2, ClipboardList, FileText, Plus, ShoppingCart, Users, Wallet } from "lucide-react";
import Pagination from "@/components/common/Pagination";
import StatCard from "@/components/common/StatCard";
import AddPurchaseReportModal from "@/components/reports/AddPurchaseReportModal";
import PurchaseByCategoryChart from "@/components/reports/PurchaseByCategoryChart";
import PurchaseOverviewChart from "@/components/reports/PurchaseOverviewChart";
import PurchaseReportDetailsTable from "@/components/reports/PurchaseReportDetailsTable";
import PurchaseReportFilterBar, {
  type PurchaseReportSortBy,
} from "@/components/reports/PurchaseReportFilterBar";
import PurchaseReportPageHeader from "@/components/reports/PurchaseReportPageHeader";
import ViewPurchaseBillModal from "@/components/reports/ViewPurchaseBillModal";
import {
  defaultPurchaseReportDateFrom,
  defaultPurchaseReportDateTo,
  purchaseReportRows,
  type PurchaseReportRow,
} from "@/data/purchaseReports";
import { formatCurrency, formatNumber } from "@/lib/currency";

interface ActionMessage {
  type: "success" | "error";
  text: string;
}

export default function PurchaseReportWorkspace() {
  const [rows, setRows] = useState<PurchaseReportRow[]>(purchaseReportRows);
  const [search, setSearch] = useState("");
  const [dateFrom, setDateFrom] = useState(defaultPurchaseReportDateFrom);
  const [dateTo, setDateTo] = useState(defaultPurchaseReportDateTo);
  const [supplier, setSupplier] = useState("all");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [sortBy, setSortBy] = useState<PurchaseReportSortBy>("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [selectedRowForView, setSelectedRowForView] = useState<PurchaseReportRow | null>(null);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [actionMessage, setActionMessage] = useState<ActionMessage | null>(null);

  function showMessage(message: ActionMessage) {
    setActionMessage(message);
    window.setTimeout(() => setActionMessage(null), 5000);
  }

  const supplierOptions = useMemo(
    () => Array.from(new Set(rows.map((row) => row.supplierName))).sort(),
    [rows]
  );

  // Dynamic KPI Stats derived directly from active rows
  const currentTotalPurchase = useMemo(
    () => rows.reduce((acc, r) => acc + r.total, 0),
    [rows]
  );
  const currentTotalOrders = rows.length;
  const currentAvgValue =
    currentTotalOrders > 0 ? Math.round(currentTotalPurchase / currentTotalOrders) : 0;
  const currentPendingPayable = Math.round(currentTotalPurchase * 0.25);

  const dynamicStats = useMemo(
    () => [
      {
        id: "total-purchase",
        label: "Total Purchase",
        value: formatCurrency(currentTotalPurchase),
        icon: ShoppingCart,
        iconClassName: "bg-blue-500 text-white",
        trend: { direction: "up" as const, value: "+14%", sentiment: "good" as const },
      },
      {
        id: "total-purchase-orders",
        label: "Total Purchase Orders",
        value: formatNumber(currentTotalOrders),
        icon: FileText,
        iconClassName: "bg-emerald-500 text-white",
        trend: { direction: "up" as const, value: "+8%", sentiment: "good" as const },
      },
      {
        id: "avg-purchase-value",
        label: "Avg. Purchase Value",
        value: formatCurrency(currentAvgValue),
        icon: Users,
        iconClassName: "bg-violet-500 text-white",
        trend: { direction: "up" as const, value: "+6%", sentiment: "good" as const },
      },
      {
        id: "pending-payable",
        label: "Pending Payable",
        value: formatCurrency(currentPendingPayable),
        icon: Wallet,
        iconClassName: "bg-orange-500 text-white",
        trend: { direction: "up" as const, value: "+18%", sentiment: "bad" as const },
      },
    ],
    [currentTotalPurchase, currentTotalOrders, currentAvgValue, currentPendingPayable]
  );

  const isFiltered =
    search.trim() !== "" ||
    dateFrom !== defaultPurchaseReportDateFrom ||
    dateTo !== defaultPurchaseReportDateTo ||
    supplier !== "all" ||
    category !== "all" ||
    status !== "all" ||
    sortBy !== "newest";

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((row) => {
      const matchesSearch =
        !q ||
        row.billNo.toLowerCase().includes(q) ||
        row.supplierName.toLowerCase().includes(q) ||
        row.productName.toLowerCase().includes(q) ||
        row.category.toLowerCase().includes(q) ||
        row.status.toLowerCase().includes(q) ||
        row.total.toString().includes(q);

      const matchesDate =
        (!dateFrom || row.dateISO >= dateFrom) &&
        (!dateTo || row.dateISO <= dateTo);
      const matchesSupplier = supplier === "all" || row.supplierName === supplier;
      const matchesCategory = category === "all" || row.category === category;
      const matchesStatus = status === "all" || row.status === status;

      return matchesSearch && matchesDate && matchesSupplier && matchesCategory && matchesStatus;
    });
  }, [rows, search, dateFrom, dateTo, supplier, category, status]);

  const sortedRows = useMemo(() => {
    const list = [...filteredRows];
    switch (sortBy) {
      case "newest":
        return list.sort((a, b) => b.dateISO.localeCompare(a.dateISO));
      case "oldest":
        return list.sort((a, b) => a.dateISO.localeCompare(b.dateISO));
      case "total-high":
        return list.sort((a, b) => b.total - a.total);
      case "total-low":
        return list.sort((a, b) => a.total - b.total);
      case "qty-high":
        return list.sort((a, b) => b.quantity - a.quantity);
      default:
        return list;
    }
  }, [filteredRows, sortBy]);

  const totalPages = Math.max(1, Math.ceil(sortedRows.length / pageSize));
  const validPage = Math.min(currentPage, totalPages);
  const paginatedRows = useMemo(() => {
    const start = (validPage - 1) * pageSize;
    return sortedRows.slice(start, start + pageSize);
  }, [sortedRows, validPage, pageSize]);

  function handleResetFilters() {
    setSearch("");
    setDateFrom(defaultPurchaseReportDateFrom);
    setDateTo(defaultPurchaseReportDateTo);
    setSupplier("all");
    setCategory("all");
    setStatus("all");
    setSortBy("newest");
    setCurrentPage(1);
  }

  function handleToggleSelect(id: string) {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function handleToggleSelectAll() {
    const allVisibleSelected =
      paginatedRows.length > 0 && paginatedRows.every((row) => selectedIds.has(row.id));
    setSelectedIds((current) => {
      const next = new Set(current);
      if (allVisibleSelected) {
        paginatedRows.forEach((row) => next.delete(row.id));
      } else {
        paginatedRows.forEach((row) => next.add(row.id));
      }
      return next;
    });
  }

  function handleAddReport(newRow: PurchaseReportRow) {
    // 1. Prepend to active rows list
    setRows((prev) => [newRow, ...prev]);

    // 2. Expand date filter so the new entry is NEVER hidden
    if (dateTo && newRow.dateISO > dateTo) {
      setDateTo(newRow.dateISO);
    }
    if (dateFrom && newRow.dateISO < dateFrom) {
      setDateFrom(newRow.dateISO);
    }

    // 3. Clear search query if active
    if (search.trim() !== "") {
      setSearch("");
    }

    // 4. Reset supplier, category, and status filter if they conflict
    if (supplier !== "all" && supplier !== newRow.supplierName) {
      setSupplier("all");
    }
    if (category !== "all" && category !== newRow.category) {
      setCategory("all");
    }
    if (status !== "all" && status !== newRow.status) {
      setStatus("all");
    }

    // 5. Navigate to page 1
    setCurrentPage(1);

    // 6. Show clear toast feedback
    showMessage({
      type: "success",
      text: `Purchase bill "${newRow.billNo}" was recorded and added to the table!`,
    });
  }

  function handleView(row: PurchaseReportRow) {
    setSelectedRowForView(row);
    setIsViewOpen(true);
  }

  function handlePrint(row: PurchaseReportRow) {
    setSelectedRowForView(row);
    setIsViewOpen(true);
  }

  function handleDelete(row: PurchaseReportRow) {
    const confirmed = window.confirm(
      `Are you sure you want to remove purchase bill ${row.billNo} (${formatCurrency(
        row.total
      )}) from this report?`
    );
    if (!confirmed) return;

    setRows((prev) => prev.filter((r) => r.id !== row.id));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.delete(row.id);
      return next;
    });
    showMessage({
      type: "success",
      text: `Purchase record "${row.billNo}" was removed successfully.`,
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <PurchaseReportPageHeader onAddReport={() => setIsAddOpen(true)} />

      {/* Dynamic KPI Stats Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {dynamicStats.map((stat) => (
          <StatCard
            key={stat.id}
            icon={stat.icon}
            iconClassName={stat.iconClassName}
            label={stat.label}
            value={stat.value}
            trend={stat.trend}
            href={stat.id === "pending-payable" ? "/purchase/supplier-bills" : undefined}
            onClick={
              stat.id !== "pending-payable"
                ? () => {
                    setSearch("");
                    setSupplier("all");
                    setCategory("all");
                    setStatus("all");
                    setCurrentPage(1);
                    document.getElementById("purchase-report-table")?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }
                : undefined
            }
            title={stat.id === "pending-payable" ? "View supplier bills & pending payments" : `Click to view ${stat.label.toLowerCase()}`}
          />
        ))}
      </div>

      {/* Overview Charts Grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <PurchaseOverviewChart />
        <PurchaseByCategoryChart />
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
          {actionMessage.text}
        </div>
      )}

      {/* Dynamic 1-Row Filter Toolbar */}
      <PurchaseReportFilterBar
        search={search}
        onSearchChange={(v) => {
          setSearch(v);
          setCurrentPage(1);
        }}
        dateFrom={dateFrom}
        dateTo={dateTo}
        onDateFromChange={(v) => {
          setDateFrom(v);
          setCurrentPage(1);
        }}
        onDateToChange={(v) => {
          setDateTo(v);
          setCurrentPage(1);
        }}
        supplier={supplier}
        onSupplierChange={(v) => {
          setSupplier(v);
          setCurrentPage(1);
        }}
        supplierOptions={supplierOptions}
        category={category}
        onCategoryChange={(v) => {
          setCategory(v);
          setCurrentPage(1);
        }}
        status={status}
        onStatusChange={(v) => {
          setStatus(v);
          setCurrentPage(1);
        }}
        sortBy={sortBy}
        onSortByChange={(v) => {
          setSortBy(v);
          setCurrentPage(1);
        }}
        rows={sortedRows}
        isFiltered={isFiltered}
        onReset={handleResetFilters}
      />

      {/* Report Details Table Card */}
      <div id="purchase-report-table" className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <ClipboardList className="h-5 w-5 text-slate-700" strokeWidth={2} />
              Purchase Report Details
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Detailed itemized list of all supplier purchase orders and receiving bills
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-400 font-medium hidden sm:inline">
              {sortedRows.length} matching record{sortedRows.length === 1 ? "" : "s"}
            </span>
            <button
              type="button"
              onClick={() => setIsAddOpen(true)}
              className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-2xs transition hover:bg-blue-700 active:scale-95 cursor-pointer"
            >
              <Plus className="h-4 w-4" strokeWidth={2.5} />
              <span>Add Report Entry</span>
            </button>
          </div>
        </div>

        <div>
          <PurchaseReportDetailsTable
            rows={paginatedRows}
            selectedIds={selectedIds}
            onToggleSelect={handleToggleSelect}
            onToggleSelectAll={handleToggleSelectAll}
            onView={handleView}
            onPrint={handlePrint}
            onDelete={handleDelete}
          />
        </div>

        {/* Working Pagination */}
        <div className="mt-4">
          <Pagination
            currentPage={validPage}
            totalPages={totalPages}
            visibleCount={paginatedRows.length}
            totalCount={sortedRows.length}
            pageSize={pageSize}
            onPageChange={(page) => setCurrentPage(page)}
            onPageSizeChange={(size) => {
              setPageSize(size);
              setCurrentPage(1);
            }}
            pageSizeOptions={[5, 10, 20, 50]}
            itemLabel="entries"
          />
        </div>
      </div>

      {/* Create / Add Purchase Report Entry Modal */}
      <AddPurchaseReportModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onSubmit={handleAddReport}
        defaultDate={dateTo || "2024-11-24"}
      />

      {/* View & Print Purchase Bill Modal */}
      <ViewPurchaseBillModal
        isOpen={isViewOpen}
        row={selectedRowForView}
        onClose={() => {
          setIsViewOpen(false);
          setSelectedRowForView(null);
        }}
        onPrint={() => window.print()}
      />
    </div>
  );
}
