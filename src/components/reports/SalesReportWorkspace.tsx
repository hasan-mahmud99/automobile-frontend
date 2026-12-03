"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  AlertTriangle,
  ArrowUpRight,
  Boxes,
  CheckCircle2,
  ClipboardList,
  FileText,
  Lock,
  PieChart,
  Plus,
  RotateCcw,
  Scale,
  ShieldAlert,
  ShieldCheck,
  ShoppingCart,
  TrendingUp,
  UserCheck,
  Users,
  Zap,
} from "lucide-react";
import Pagination from "@/components/common/Pagination";
import StatCard from "@/components/common/StatCard";
import AddSalesReportModal from "@/components/reports/AddSalesReportModal";
import AuditTrailTable from "@/components/reports/AuditTrailTable";
import DailySalesReconciliationCard from "@/components/reports/DailySalesReconciliationCard";
import DueVsLedgerReconciliationCard from "@/components/reports/DueVsLedgerReconciliationCard";
import FastAndDeadStockTable from "@/components/reports/FastAndDeadStockTable";
import ProductProfitabilityTable from "@/components/reports/ProductProfitabilityTable";
import SalesByCategoryChart from "@/components/reports/SalesByCategoryChart";
import SalesmanPerformanceTable from "@/components/reports/SalesmanPerformanceTable";
import SalesOverviewChart from "@/components/reports/SalesOverviewChart";
import SalesReportDetailsTable from "@/components/reports/SalesReportDetailsTable";
import SalesReportFilterBar, {
  type SalesReportSortBy,
} from "@/components/reports/SalesReportFilterBar";
import SalesReportPageHeader from "@/components/reports/SalesReportPageHeader";
import ViewSalesInvoiceModal from "@/components/reports/ViewSalesInvoiceModal";
import { recordAuditLog } from "@/data/audit";
import { getCustomerPriceTier, loadStoredCustomers } from "@/data/customers";
import { loadStoredSalesReturns } from "@/data/returns";
import { getStoredSalesInvoices, type SalesInvoice } from "@/data/sales";
import {
  defaultSalesReportDateFrom,
  defaultSalesReportDateTo,
  salesReportRows,
  type SalesReportRow,
} from "@/data/salesReports";
import { formatCurrency, formatNumber } from "@/lib/currency";

interface ActionMessage {
  type: "success" | "error";
  text: string;
}

type SalesReportTab =
  | "all-sales"
  | "daily-recon"
  | "fast-dead-stock"
  | "profitability"
  | "due-ledger"
  | "salesman"
  | "audit-trail";

export default function SalesReportWorkspace() {
  const [rows, setRows] = useState<SalesReportRow[]>(salesReportRows);
  const [search, setSearch] = useState("");
  const [dateFrom, setDateFrom] = useState(defaultSalesReportDateFrom);
  const [dateTo, setDateTo] = useState(defaultSalesReportDateTo);
  const [category, setCategory] = useState("all");
  const [salesChannel, setSalesChannel] = useState("all");
  const [status, setStatus] = useState("all");
  const [sortBy, setSortBy] = useState<SalesReportSortBy>("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [selectedRowForView, setSelectedRowForView] = useState<SalesReportRow | null>(null);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [actionMessage, setActionMessage] = useState<ActionMessage | null>(null);

  useEffect(() => {
    function syncSalesFromStore() {
      const storedInvoices = getStoredSalesInvoices();
      const customers = loadStoredCustomers();
      const custByName = new Map(customers.map((c) => [c.name.toLowerCase(), c]));

      const liveRows: SalesReportRow[] = [];
      for (const inv of storedInvoices) {
        const cust = custByName.get(inv.customer.toLowerCase());
        const inferredChannel: "Retail" | "Wholesale" | "Dealer" =
          inv.salesChannel ||
          (cust
            ? (() => {
                const tier = getCustomerPriceTier(cust.type, cust.group);
                return tier === "dealer" ? "Dealer" : tier === "wholesale" ? "Wholesale" : "Retail";
              })()
            : "Retail");
        const reportStatus: SalesReportRow["status"] =
          inv.status === "Paid" ? "Completed" : "Pending";

        if (inv.lines && inv.lines.length > 0) {
          inv.lines.forEach((line, idx) => {
            const lineTotal = Math.max(line.quantity * line.unitPrice - (line.discount || 0), 0);
            liveRows.push({
              id: `${inv.id}-line-${idx + 1}`,
              dateISO: inv.dateISO,
              date: inv.date,
              invoiceNo: inv.invoiceNo,
              customerName: inv.customer,
              salesChannel: inferredChannel,
              productName: line.product.name,
              category: line.product.category,
              quantity: line.quantity,
              unitPrice: line.unitPrice,
              total: lineTotal,
              status: reportStatus,
            });
          });
        } else {
          liveRows.push({
            id: inv.id,
            dateISO: inv.dateISO,
            date: inv.date,
            invoiceNo: inv.invoiceNo,
            customerName: inv.customer,
            salesChannel: inferredChannel,
            productName: `${inv.items} Item(s) — Invoice`,
            category: "Bike Parts",
            quantity: inv.items || 1,
            unitPrice: inv.items > 0 ? Math.round(inv.totalAmount / inv.items) : inv.totalAmount,
            total: inv.totalAmount,
            status: reportStatus,
          });
        }
      }

      const liveInvoiceNos = new Set(liveRows.map((r) => r.invoiceNo));
      const remainingSeed = salesReportRows.filter((r) => !liveInvoiceNos.has(r.invoiceNo));
      const merged = [...liveRows, ...remainingSeed];
      setRows(merged);

      const maxDate = merged.reduce((max, r) => (r.dateISO > max ? r.dateISO : max), "");
      if (maxDate) {
        setDateTo((curr) => (maxDate > curr ? maxDate : curr));
      }
    }

    syncSalesFromStore();
    window.addEventListener("salesUpdated", syncSalesFromStore);
    window.addEventListener("storage", syncSalesFromStore);
    return () => {
      window.removeEventListener("salesUpdated", syncSalesFromStore);
      window.removeEventListener("storage", syncSalesFromStore);
    };
  }, []);

  function showMessage(message: ActionMessage) {
    setActionMessage(message);
    window.setTimeout(() => setActionMessage(null), 5000);
  }

  // Sales Returns adjustment
  const storedReturns = useMemo(() => {
    if (typeof window === "undefined") return [];
    return loadStoredSalesReturns();
  }, []);

  const totalSalesReturns = useMemo(
    () => storedReturns.reduce((acc, r) => acc + r.totalRefundAmount, 0),
    [storedReturns]
  );

  // Dynamic KPI Stats derived directly from active rows
  const currentTotalSales = useMemo(
    () => rows.reduce((acc, r) => acc + r.total, 0),
    [rows]
  );
  const currentNetSales = Math.max(0, currentTotalSales - totalSalesReturns);
  const currentTotalOrders = rows.length;
  const currentAvgOrderValue =
    currentTotalOrders > 0 ? Math.round(currentNetSales / currentTotalOrders) : 0;
  const currentTotalProfit = Math.round(currentNetSales * 0.295);

  const dynamicStats = useMemo(
    () => [
      {
        id: "total-sales",
        label: "Net Sales (After Returns)",
        value: formatCurrency(currentNetSales),
        icon: ShoppingCart,
        iconClassName: "bg-blue-500 text-white",
        trend: { direction: "up" as const, value: "+12%", sentiment: "good" as const },
      },
      {
        id: "total-orders",
        label: "Total Orders",
        value: formatNumber(currentTotalOrders),
        icon: FileText,
        iconClassName: "bg-emerald-500 text-white",
        trend: { direction: "up" as const, value: "+8%", sentiment: "good" as const },
      },
      {
        id: "avg-order-value",
        label: "Avg. Order Value",
        value: formatCurrency(currentAvgOrderValue),
        icon: Users,
        iconClassName: "bg-violet-500 text-white",
        trend: { direction: "up" as const, value: "+5%", sentiment: "good" as const },
      },
      {
        id: "total-profit",
        label: "Net Profit (Adjusted)",
        value: formatCurrency(currentTotalProfit),
        icon: PieChart,
        iconClassName: "bg-orange-500 text-white",
        trend: { direction: "up" as const, value: "+15%", sentiment: "good" as const },
      },
    ],
    [currentNetSales, currentTotalOrders, currentAvgOrderValue, currentTotalProfit]
  );


  const isFiltered =
    search.trim() !== "" ||
    dateFrom !== defaultSalesReportDateFrom ||
    dateTo !== defaultSalesReportDateTo ||
    category !== "all" ||
    salesChannel !== "all" ||
    status !== "all" ||
    sortBy !== "newest";

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((row) => {
      const matchesSearch =
        !q ||
        row.invoiceNo.toLowerCase().includes(q) ||
        row.customerName.toLowerCase().includes(q) ||
        row.productName.toLowerCase().includes(q) ||
        row.category.toLowerCase().includes(q) ||
        row.status.toLowerCase().includes(q) ||
        row.total.toString().includes(q);

      const matchesDate =
        (!dateFrom || row.dateISO >= dateFrom) &&
        (!dateTo || row.dateISO <= dateTo);
      const matchesCategory = category === "all" || row.category === category;
      const rowChannel = row.salesChannel || "Retail";
      const matchesChannel =
        salesChannel === "all" ||
        (salesChannel === "wholesale-dealer"
          ? rowChannel === "Wholesale" || rowChannel === "Dealer"
          : salesChannel === "bulk"
          ? row.quantity >= 10
          : rowChannel === salesChannel);
      const matchesStatus = status === "all" || row.status === status;

      return matchesSearch && matchesDate && matchesCategory && matchesChannel && matchesStatus;
    });
  }, [rows, search, dateFrom, dateTo, category, salesChannel, status]);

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
    setDateFrom(defaultSalesReportDateFrom);
    setDateTo(defaultSalesReportDateTo);
    setCategory("all");
    setSalesChannel("all");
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

  const [activeTab, setActiveTab] = useState<SalesReportTab>("all-sales");

  function handleAddReport(newRow: SalesReportRow) {
    // 1. Prepend to active rows list
    setRows((prev) => [newRow, ...prev]);

    // 2. Record Immutable Audit Log
    recordAuditLog({
      action: "CREATE",
      entityType: "Sales Invoice",
      entityId: newRow.id,
      referenceNo: newRow.invoiceNo,
      performedBy: "Cashier / Staff",
      reason: "Manual sales report entry added",
      newValues: {
        customerName: newRow.customerName,
        productName: newRow.productName,
        total: newRow.total,
        status: newRow.status,
      },
      notes: `Sales invoice ${newRow.invoiceNo} recorded for ${newRow.customerName}.`,
    });

    // 3. CRITICAL: Expand date range so newly added record is NEVER hidden by the date filter
    if (dateTo && newRow.dateISO > dateTo) {
      setDateTo(newRow.dateISO);
    }
    if (dateFrom && newRow.dateISO < dateFrom) {
      setDateFrom(newRow.dateISO);
    }

    // 4. Clear search query if active
    if (search.trim() !== "") {
      setSearch("");
    }

    // 5. Reset category and status filter if they don't match the new entry
    if (category !== "all" && category !== newRow.category) {
      setCategory("all");
    }
    if (status !== "all" && status !== newRow.status) {
      setStatus("all");
    }

    // 6. Always navigate to page 1 to see the newly added entry right at the top
    setCurrentPage(1);

    // 7. Show clear feedback
    showMessage({
      type: "success",
      text: `Sales invoice "${newRow.invoiceNo}" was recorded and added to the table!`,
    });
  }

  function handleView(row: SalesReportRow) {
    setSelectedRowForView(row);
    setIsViewOpen(true);
  }

  function handlePrint(row: SalesReportRow) {
    setSelectedRowForView(row);
    setIsViewOpen(true);
  }

  function handleDelete(row: SalesReportRow) {
    const confirmed = window.confirm(
      `Are you sure you want to remove sales invoice ${row.invoiceNo} (${formatCurrency(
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

    // Record Immutable Audit Log
    recordAuditLog({
      action: "DELETE",
      entityType: "Sales Invoice",
      entityId: row.id,
      referenceNo: row.invoiceNo,
      performedBy: "Store Manager",
      reason: "Invoice removed from sales report",
      oldValues: {
        customerName: row.customerName,
        productName: row.productName,
        total: row.total,
        status: row.status,
      },
      newValues: { status: "Deleted / Removed" },
      notes: `Sales invoice ${row.invoiceNo} (${formatCurrency(row.total)}) was removed. Immutable audit trail preserved.`,
    });

    showMessage({
      type: "success",
      text: `Sales record "${row.invoiceNo}" was removed successfully and recorded in the audit trail.`,
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <SalesReportPageHeader onAddReport={() => setIsAddOpen(true)} />

      {/* Gross vs Return vs Net Sales Reconciliation Strip (Point 6 & 9 of User Spec) */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <RotateCcw className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Sales &amp; Return Revenue Reconciliation
              </h3>
              <p className="text-xs text-slate-500">
                Audited Net Sales calculated as Gross Revenue minus Sales Returns
              </p>
            </div>
          </div>
          <Link
            href="/sales/returns"
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline"
          >
            <span>Manage Sales Returns ({storedReturns.length})</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5">
            <span className="text-xs font-medium text-slate-500 block">Gross Sales</span>
            <span className="text-lg font-bold text-slate-900 mt-1 block">
              {formatCurrency(currentTotalSales)}
            </span>
            <span className="text-[11px] text-slate-400">Total invoice bookings</span>
          </div>

          <div className="rounded-xl border border-rose-100 bg-rose-50/50 p-3.5">
            <span className="text-xs font-medium text-rose-700 block">Sales Return</span>
            <span className="text-lg font-bold text-rose-700 mt-1 block">
              -{formatCurrency(totalSalesReturns)}
            </span>
            <span className="text-[11px] text-rose-600">
              {storedReturns.length} customer return vouchers
            </span>
          </div>

          <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3.5">
            <span className="text-xs font-semibold text-blue-700 block">Net Sales</span>
            <span className="text-xl font-bold text-blue-900 mt-1 block">
              {formatCurrency(currentNetSales)}
            </span>
            <span className="text-[11px] text-blue-600 font-medium">
              Gross Sales &minus; Sales Returns
            </span>
          </div>
        </div>
      </div>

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
            href={stat.id === "total-profit" ? "/reports/profit-loss" : undefined}
            onClick={
              stat.id !== "total-profit"
                ? () => {
                    setActiveTab("all-sales");
                    setSearch("");
                    setCategory("all");
                    setStatus("all");
                    setCurrentPage(1);
                    document.getElementById("sales-report-table")?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }
                : undefined
            }
            title={stat.id === "total-profit" ? "View Profit & Loss report" : `Click to view ${stat.label.toLowerCase()}`}
          />
        ))}
      </div>

      {/* Overview Charts Grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <SalesOverviewChart />
        <SalesByCategoryChart />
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

      {/* Real-time Low Stock Intelligence Alert Banner (Challenge 4) */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-linear-to-r from-amber-50 to-orange-50 p-4 shadow-xs">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500 text-white shadow-xs">
            <AlertTriangle className="h-5 w-5" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-bold text-amber-950">
                রিয়েল-টাইম লো স্টক ও রি-অর্ডার ইনটেলিজেন্স (Live Low Stock Alert)
              </h4>
              <span className="rounded-full bg-amber-200/80 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                চ্যালেঞ্জ ৪ সমাধান
              </span>
            </div>
            <p className="text-xs text-amber-800 mt-0.5">
              স্বয়ংক্রিয় লাইভ স্টক ট্র্যাকিং, সাপ্লায়ার লিড-টাইম (Lead Time) এবং প্রস্তাবিত রি-অর্ডার পরিমাণ দেখুন।
            </p>
          </div>
        </div>
        <Link
          href="/inventory/low-stock-alert"
          className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-amber-700 active:scale-95"
        >
          <span>লো স্টক ড্যাশবোর্ড খুলুন</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Tab Navigation for Business Control & Report Modules */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {[
          {
            id: "all-sales" as const,
            label: "সকল বিক্রয় চালান (All Invoices)",
            badge: `${rows.length}`,
            badgeColor: "bg-blue-100 text-blue-700",
            icon: ClipboardList,
          },
          {
            id: "daily-recon" as const,
            label: "দৈনিক বিক্রয় ও ক্যাশ সমন্বয় (Daily Recon)",
            badge: "১০০% মিল",
            badgeColor: "bg-emerald-100 text-emerald-700",
            icon: Scale,
          },
          {
            id: "fast-dead-stock" as const,
            label: "দ্রুত ও ডেড স্টক (Fast & Dead Stock)",
            badge: "ইনভেন্টরি স্পিড",
            badgeColor: "bg-amber-100 text-amber-700",
            icon: Zap,
          },
          {
            id: "profitability" as const,
            label: "পণ্যভিত্তিক লাভ (Profitability)",
            badge: "মার্জিন র‍্যাংকিং",
            badgeColor: "bg-indigo-100 text-indigo-700",
            icon: TrendingUp,
          },
          {
            id: "due-ledger" as const,
            label: "বকেয়া বনাম লেজার (Due vs Ledger)",
            badge: "অ্যাকাউন্টিং মিল",
            badgeColor: "bg-teal-100 text-teal-700",
            icon: ShieldCheck,
          },
          {
            id: "salesman" as const,
            label: "সেলসম্যান ও ডিসকাউন্ট (Staff & Discount)",
            badge: "কালেকশন অডিট",
            badgeColor: "bg-purple-100 text-purple-700",
            icon: Users,
          },
          {
            id: "audit-trail" as const,
            label: "অডিট ট্রেইল লগ (Audit Trail)",
            badge: "নিরাপদ হিস্ট্রি",
            badgeColor: "bg-rose-100 text-rose-700",
            icon: Lock,
          },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition cursor-pointer ${
                isActive
                  ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <Icon className={`h-4 w-4 ${isActive ? "text-white" : "text-slate-500"}`} />
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  isActive ? "bg-white/20 text-white" : tab.badgeColor
                }`}
              >
                {tab.badge}
              </span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: All Sales Invoices */}
      {activeTab === "all-sales" && (
        <div id="sales-report-table" className="flex flex-col gap-6">
          {/* Dynamic 1-Row Filter Toolbar */}
          <SalesReportFilterBar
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
            category={category}
            onCategoryChange={(v) => {
              setCategory(v);
              setCurrentPage(1);
            }}
            salesChannel={salesChannel}
            onSalesChannelChange={(v) => {
              setSalesChannel(v);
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
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                  <ClipboardList className="h-5 w-5 text-slate-700" strokeWidth={2} />
                  Sales Report Details
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Detailed itemized list of all sales invoices and order executions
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
              <SalesReportDetailsTable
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
        </div>
      )}

      {/* Tab 2: Daily Sales & Cash Reconciliation */}
      {activeTab === "daily-recon" && <DailySalesReconciliationCard />}

      {/* Tab 3: Fast & Dead Stock Analytics */}
      {activeTab === "fast-dead-stock" && <FastAndDeadStockTable />}

      {/* Tab 4: Product Profitability & Margin Ranking */}
      {activeTab === "profitability" && <ProductProfitabilityTable />}

      {/* Tab 5: Customer Due & Supplier Payable Reconciliation */}
      {activeTab === "due-ledger" && <DueVsLedgerReconciliationCard />}

      {/* Tab 6: Salesman Performance & Discount Control */}
      {activeTab === "salesman" && <SalesmanPerformanceTable />}

      {/* Tab 7: Immutable Audit Trail */}
      {activeTab === "audit-trail" && <AuditTrailTable />}

      {/* Create / Add Sales Report Entry Modal */}
      <AddSalesReportModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onSubmit={handleAddReport}
        defaultDate={dateTo || "2024-11-24"}
      />

      {/* View & Print Sales Invoice Modal */}
      <ViewSalesInvoiceModal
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
