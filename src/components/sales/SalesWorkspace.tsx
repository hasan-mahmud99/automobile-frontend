"use client";

import { useEffect, useMemo, useState } from "react";
import ColumnsMenu, { type ColumnOption } from "@/components/sales/ColumnsMenu";
import DeleteInvoiceModal from "@/components/sales/DeleteInvoiceModal";
import InvoiceDetailsModal from "@/components/sales/InvoiceDetailsModal";
import PayDueModal from "@/components/sales/PayDueModal";
import SalesFilterBar from "@/components/sales/SalesFilterBar";
import SalesInvoicesTable, {
  type SalesSortField,
  type SortDirection,
} from "@/components/sales/SalesInvoicesTable";
import SalesPageHeader from "@/components/sales/SalesPageHeader";
import SalesStatsRow from "@/components/sales/SalesStatsRow";
import ExportMenu from "@/components/common/ExportMenu";
import Pagination from "@/components/common/Pagination";
import {
  defaultDateFrom,
  deleteStoredSalesInvoice,
  getStoredSalesInvoices,
  saveStoredSalesInvoices,
  initialSalesInvoices,
  totalInvoiceCount,
  type SalesInvoice,
} from "@/data/sales";
import { printSalesInvoiceReceipt } from "@/lib/printSalesInvoice";

const columnOptions: ColumnOption[] = [
  { id: "items", label: "Items" },
  { id: "paid", label: "Paid" },
  { id: "due", label: "Due" },
  { id: "paymentMethod", label: "Payment Method" },
];

interface ActionMessage {
  type: "success" | "error";
  text: string;
}

const PAGE_SIZE = 10;

function getTodayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export default function SalesWorkspace() {
  const [invoices, setInvoices] = useState<SalesInvoice[]>(initialSalesInvoices);

  const [dateFrom, setDateFrom] = useState(defaultDateFrom);
  const [dateTo, setDateTo] = useState(getTodayISO);
  const [customer, setCustomer] = useState("all");
  const [paymentMethod, setPaymentMethod] = useState("all");
  const [status, setStatus] = useState("all");
  const [searchDraft, setSearchDraft] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [sortField, setSortField] = useState<SalesSortField>("serial");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [visibleColumns, setVisibleColumns] = useState<Set<string>>(
    () => new Set(columnOptions.map((option) => option.id)),
  );
  const [actionMessage, setActionMessage] = useState<ActionMessage | null>(null);

  // Modals state
  const [detailsModalInvoice, setDetailsModalInvoice] = useState<SalesInvoice | null>(null);
  const [deleteModalInvoice, setDeleteModalInvoice] = useState<SalesInvoice | null>(null);
  const [payDueInvoice, setPayDueInvoice] = useState<SalesInvoice | null>(null);

  // Dynamic customer options from active invoices list
  const customerOptions = useMemo(() => {
    const names = new Set(invoices.map((inv) => inv.customer).filter(Boolean));
    return Array.from(names).sort((a, b) => a.localeCompare(b));
  }, [invoices]);

  // Hydrate stored invoices from localStorage & listen for real-time sales updates
  useEffect(() => {
    function refreshInvoices(customList?: SalesInvoice[]) {
      const loaded = customList || getStoredSalesInvoices();
      if (loaded && loaded.length > 0) {
        setInvoices(loaded);
        const maxDate = loaded.reduce((max, inv) => (inv.dateISO > max ? inv.dateISO : max), "");
        setDateTo((current) => (maxDate && maxDate > current ? maxDate : current));
      }
    }

    refreshInvoices();

    function handleSalesUpdated(e: Event) {
      const customEvent = e as CustomEvent<SalesInvoice[]>;
      if (customEvent.detail && Array.isArray(customEvent.detail)) {
        refreshInvoices(customEvent.detail);
      } else {
        refreshInvoices();
      }
    }

    function handleStorage(e: StorageEvent) {
      if (e.key === "automobile_erp_sales_invoices") {
        refreshInvoices();
      }
    }

    window.addEventListener("salesUpdated", handleSalesUpdated);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener("salesUpdated", handleSalesUpdated);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const isFiltered =
    customer !== "all" ||
    paymentMethod !== "all" ||
    status !== "all" ||
    searchDraft.trim().length > 0 ||
    dateFrom !== defaultDateFrom;

  // Real-time dynamic search and filter
  const filteredInvoices = useMemo(() => {
    const query = searchDraft.trim().toLowerCase();

    return invoices.filter((invoice) => {
      const matchesDate =
        (!dateFrom || invoice.dateISO >= dateFrom) &&
        (!dateTo || invoice.dateISO <= dateTo);
      const matchesCustomer = customer === "all" || invoice.customer === customer;
      const matchesPaymentMethod = paymentMethod === "all" || invoice.paymentMethod === paymentMethod;
      const matchesStatus = status === "all" || invoice.status === status;
      const matchesLines =
        invoice.lines &&
        invoice.lines.some(
          (line) =>
            line.product.name.toLowerCase().includes(query) ||
            line.product.code.toLowerCase().includes(query) ||
            line.product.brand.toLowerCase().includes(query)
        );
      const matchesQuery =
        query.length === 0 ||
        invoice.invoiceNo.toLowerCase().includes(query) ||
        invoice.customer.toLowerCase().includes(query) ||
        invoice.paymentMethod.toLowerCase().includes(query) ||
        invoice.status.toLowerCase().includes(query) ||
        invoice.date.toLowerCase().includes(query) ||
        invoice.totalAmount.toString().includes(query) ||
        invoice.paid.toString().includes(query) ||
        invoice.due.toString().includes(query) ||
        Boolean(matchesLines);

      return matchesDate && matchesCustomer && matchesPaymentMethod && matchesStatus && matchesQuery;
    });
  }, [invoices, dateFrom, dateTo, customer, paymentMethod, status, searchDraft]);

  // Sort filtered invoices
  const sortedInvoices = useMemo(() => {
    return [...filteredInvoices].sort((a, b) => {
      if (sortField === "serial") {
        const numA = (a.serial && a.serial > 100) ? a.serial : (parseInt(a.invoiceNo?.replace(/\D/g, "") || "0", 10) || a.serial || 0);
        const numB = (b.serial && b.serial > 100) ? b.serial : (parseInt(b.invoiceNo?.replace(/\D/g, "") || "0", 10) || b.serial || 0);
        return sortDirection === "asc" ? numA - numB : numB - numA;
      }

      const rawA = a[sortField];
      const rawB = b[sortField];

      if (typeof rawA === "string" && typeof rawB === "string") {
        return sortDirection === "asc"
          ? rawA.localeCompare(rawB)
          : rawB.localeCompare(rawA);
      }

      if (typeof rawA === "number" && typeof rawB === "number") {
        return sortDirection === "asc" ? rawA - rawB : rawB - rawA;
      }

      return 0;
    });
  }, [filteredInvoices, sortField, sortDirection]);

  // Paginate sorted invoices
  const totalPages = Math.max(1, Math.ceil(sortedInvoices.length / PAGE_SIZE));
  const activePage = Math.min(currentPage, totalPages);
  const startIndex = (activePage - 1) * PAGE_SIZE;
  const paginatedInvoices = sortedInvoices.slice(startIndex, startIndex + PAGE_SIZE);

  function showMessage(message: ActionMessage) {
    setActionMessage(message);
    window.setTimeout(() => setActionMessage(null), 4000);
  }

  function handleToggleColumn(id: string) {
    setVisibleColumns((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function handleSort(field: SalesSortField) {
    if (sortField === field) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      // Sensible default directions: amounts/dates/serials descend first, names ascend
      if (field === "totalAmount" || field === "due" || field === "paid" || field === "dateISO" || field === "serial") {
        setSortDirection("desc");
      } else {
        setSortDirection("asc");
      }
    }
  }

  function handleResetFilters() {
    setDateFrom(defaultDateFrom);
    const today = getTodayISO();
    const maxDate = invoices.reduce((max, inv) => (inv.dateISO > max ? inv.dateISO : max), today);
    setDateTo(maxDate >= today ? maxDate : today);
    setCustomer("all");
    setPaymentMethod("all");
    setStatus("all");
    setSearchDraft("");
    setCurrentPage(1);
    showMessage({ type: "success", text: "All filters reset to default." });
  }

  function handleViewInvoice(invoice: SalesInvoice) {
    setDetailsModalInvoice(invoice);
  }

  function handlePrintInvoice(invoice: SalesInvoice) {
    printSalesInvoiceReceipt(invoice);
    showMessage({ type: "success", text: `Print dialog opened for ${invoice.invoiceNo}.` });
  }

  function handleDownloadPdfInvoice(invoice: SalesInvoice) {
    printSalesInvoiceReceipt(invoice);
    showMessage({
      type: "success",
      text: `In the print dialog, choose "Save as PDF" to download ${invoice.invoiceNo}.`,
    });
  }

  function handleRequestDelete(invoice: SalesInvoice) {
    setDeleteModalInvoice(invoice);
  }

  function handleConfirmDelete(invoice: SalesInvoice) {
    const updated = deleteStoredSalesInvoice(invoice.id);
    setInvoices(updated);
    showMessage({ type: "success", text: `Invoice ${invoice.invoiceNo} successfully deleted.` });
  }

  function handlePayDue(invoice: SalesInvoice) {
    setPayDueInvoice(invoice);
  }

  function handlePayDueSuccess(updatedInvoice: SalesInvoice, paidAmount: number) {
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.invoiceNo === updatedInvoice.invoiceNo || inv.id === updatedInvoice.id ? updatedInvoice : inv
      )
    );
    showMessage({
      type: "success",
      text: `Payment of ৳${paidAmount.toLocaleString()} successfully recorded for ${updatedInvoice.invoiceNo}. Outstanding due: ৳${updatedInvoice.due.toLocaleString()}.`,
    });
  }

  function handlePrintAllTable() {
    window.print();
  }

  return (
    <div className="flex flex-col gap-6" suppressHydrationWarning>
      <SalesPageHeader />
      <SalesStatsRow
        invoices={invoices}
        onTotalSalesClick={() => {
          handleResetFilters();
          const tableElem = document.getElementById("sales-invoice-table");
          tableElem?.scrollIntoView({ behavior: "smooth" });
        }}
        onTotalInvoicesClick={() => {
          const tableElem = document.getElementById("sales-invoice-table");
          tableElem?.scrollIntoView({ behavior: "smooth" });
        }}
      />

      {/* Filter bar with dynamic real-time search */}
      <SalesFilterBar
        dateFrom={dateFrom}
        dateTo={dateTo}
        onDateFromChange={(val) => {
          setDateFrom(val);
          setCurrentPage(1);
        }}
        onDateToChange={(val) => {
          setDateTo(val);
          setCurrentPage(1);
        }}
        customer={customer}
        customerOptions={customerOptions}
        onCustomerChange={(val) => {
          setCustomer(val);
          setCurrentPage(1);
        }}
        paymentMethod={paymentMethod}
        onPaymentMethodChange={(val) => {
          setPaymentMethod(val);
          setCurrentPage(1);
        }}
        status={status}
        onStatusChange={(val) => {
          setStatus(val);
          setCurrentPage(1);
        }}
        searchDraft={searchDraft}
        onSearchDraftChange={(val) => {
          setSearchDraft(val);
          setCurrentPage(1);
        }}
        onSearchSubmit={() => setCurrentPage(1)}
        onResetFilters={handleResetFilters}
        isFiltered={isFiltered}
      />

      {/* Action Notification Toast */}
      {actionMessage && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-700 animate-in fade-in duration-200"
        >
          {actionMessage.text}
        </div>
      )}

      {/* Main Table Card */}
      <div id="sales-invoice-table" className="rounded-2xl border border-slate-100 bg-white p-5 shadow-xs sm:p-6" suppressHydrationWarning>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Sales Invoices ({isFiltered ? filteredInvoices.length : (invoices.length > 0 ? invoices.length : totalInvoiceCount)})
            </h2>
            {isFiltered && (
              <p className="text-xs text-slate-500 mt-0.5">
                Filtered from {invoices.length} total invoices &bull;{" "}
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="font-semibold text-blue-600 hover:underline cursor-pointer"
                >
                  Reset filters
                </button>
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <ExportMenu
              filename="sales-invoices.csv"
              getCsvRows={() => [
                ["#", "Invoice No", "Date", "Time", "Customer", "Items", "Total Amount", "Paid", "Due", "Payment Method", "Status"],
                ...sortedInvoices.map((invoice, index) => [
                  index + 1,
                  invoice.invoiceNo,
                  invoice.date,
                  invoice.time,
                  invoice.customer,
                  invoice.items,
                  invoice.totalAmount,
                  invoice.paid,
                  invoice.due,
                  invoice.paymentMethod,
                  invoice.status,
                ]),
              ]}
              onExported={(format) =>
                showMessage({ type: "success", text: `Exported ${sortedInvoices.length} invoices as ${format}.` })
              }
            />
            <button
              type="button"
              onClick={handlePrintAllTable}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 cursor-pointer"
            >
              Print
            </button>
            <ColumnsMenu options={columnOptions} visibleIds={visibleColumns} onToggle={handleToggleColumn} />
          </div>
        </div>

        {/* Table Content */}
        <div className="mt-4">
          <SalesInvoicesTable
            invoices={paginatedInvoices}
            visibleColumns={visibleColumns}
            startIndex={startIndex + 1}
            sortField={sortField}
            sortDirection={sortDirection}
            onSort={handleSort}
            onView={handleViewInvoice}
            onPayDue={handlePayDue}
            onPrint={handlePrintInvoice}
            onDownloadPdf={handleDownloadPdfInvoice}
            onDelete={handleRequestDelete}
            onResetFilters={isFiltered ? handleResetFilters : undefined}
          />
        </div>

        {/* Dynamic Interactive Pagination */}
        <div className="mt-4">
          <Pagination
            currentPage={activePage}
            onPageChange={setCurrentPage}
            startIndex={startIndex + 1}
            visibleCount={paginatedInvoices.length}
            totalCount={sortedInvoices.length}
            totalPages={totalPages}
            itemLabel="invoices"
          />
        </div>
      </div>

      {/* Invoice Details Modal */}
      <InvoiceDetailsModal
        isOpen={!!detailsModalInvoice}
        invoice={detailsModalInvoice}
        onClose={() => setDetailsModalInvoice(null)}
        onPayDue={handlePayDue}
        onDeleteRequest={(inv) => {
          setDetailsModalInvoice(null);
          setDeleteModalInvoice(inv);
        }}
      />

      {/* Pay Due Modal */}
      <PayDueModal
        isOpen={!!payDueInvoice}
        invoice={payDueInvoice}
        onClose={() => setPayDueInvoice(null)}
        onSuccess={handlePayDueSuccess}
      />

      {/* Delete Invoice Confirmation Modal */}
      <DeleteInvoiceModal
        isOpen={!!deleteModalInvoice}
        invoice={deleteModalInvoice}
        onClose={() => setDeleteModalInvoice(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
