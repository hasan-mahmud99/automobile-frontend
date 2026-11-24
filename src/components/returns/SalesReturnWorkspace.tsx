"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Plus, RotateCcw, Search } from "lucide-react";
import ExportMenu from "@/components/common/ExportMenu";
import {
  initialSalesReturns,
  loadStoredSalesReturns,
  saveStoredSalesReturns,
  type SalesReturnRecord,
} from "@/data/returns";
import SalesReturnDetailsModal from "@/components/returns/SalesReturnDetailsModal";
import NewSalesReturnModal from "@/components/returns/NewSalesReturnModal";
import SalesReturnPageHeader from "@/components/returns/SalesReturnPageHeader";
import SalesReturnStatsRow from "@/components/returns/SalesReturnStatsRow";
import SalesReturnTable from "@/components/returns/SalesReturnTable";

export default function SalesReturnWorkspace() {
  const searchParams = useSearchParams();
  const paramInvoiceNo = searchParams.get("invoiceNo") || undefined;
  const paramNew = searchParams.get("new") === "true";

  const [returns, setReturns] = useState<SalesReturnRecord[]>(initialSalesReturns);
  const [searchTerm, setSearchTerm] = useState("");
  const [settlementFilter, setSettlementFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isNewReturnOpen, setIsNewReturnOpen] = useState(false);
  const [initialInvoiceNo, setInitialInvoiceNo] = useState<string | undefined>(undefined);
  const [selectedRecord, setSelectedRecord] = useState<SalesReturnRecord | null>(null);
  const [notification, setNotification] = useState<string | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  // Hydrate stored sales returns from localStorage and listen to background events
  useEffect(() => {
    setIsMounted(true);
    const stored = loadStoredSalesReturns();
    if (stored && stored.length > 0) {
      setReturns(stored);
    }

    if (paramInvoiceNo) {
      setInitialInvoiceNo(paramInvoiceNo);
      setIsNewReturnOpen(true);
    } else if (paramNew) {
      setIsNewReturnOpen(true);
    }

    function handleSync() {
      setReturns(loadStoredSalesReturns());
    }

    window.addEventListener("erp_sales_returns_updated", handleSync);
    return () => {
      window.removeEventListener("erp_sales_returns_updated", handleSync);
    };
  }, [paramInvoiceNo, paramNew]);

  const filteredReturns = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return returns.filter((rec) => {
      const matchesSearch =
        rec.returnNo.toLowerCase().includes(q) ||
        rec.invoiceNo.toLowerCase().includes(q) ||
        rec.customer.toLowerCase().includes(q);

      const matchesSettlement =
        settlementFilter === "all" || rec.settlementType === settlementFilter;

      const matchesStatus =
        statusFilter === "all" || rec.status === statusFilter;

      return matchesSearch && matchesSettlement && matchesStatus;
    });
  }, [returns, searchTerm, settlementFilter, statusFilter]);

  function handleCreateReturn(newRecord: SalesReturnRecord) {
    const updated = [newRecord, ...returns];
    setReturns(updated);
    saveStoredSalesReturns(updated);
    setNotification(
      `Return voucher ${newRecord.returnNo} created! Net sales, inventory stock, customer balance & accounts ledger updated.`
    );
    setTimeout(() => setNotification(null), 6000);
  }

  return (
    <div className="flex flex-col gap-6" suppressHydrationWarning>
      <SalesReturnPageHeader onNewReturn={() => setIsNewReturnOpen(true)} />

      {notification && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 shadow-xs animate-in fade-in">
          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      <SalesReturnStatsRow
        returns={returns}
        onFilterAll={() => {
          setSearchTerm("");
          setSettlementFilter("all");
          setStatusFilter("all");
          document.getElementById("sales-returns-table")?.scrollIntoView({ behavior: "smooth", block: "start" });
        }}
        onFilterRestocked={() => {
          setSearchTerm("");
          setSettlementFilter("all");
          setStatusFilter("Approved");
          document.getElementById("sales-returns-table")?.scrollIntoView({ behavior: "smooth", block: "start" });
        }}
        onFilterDamaged={() => {
          setSearchTerm("damaged");
          setSettlementFilter("all");
          setStatusFilter("all");
          document.getElementById("sales-returns-table")?.scrollIntoView({ behavior: "smooth", block: "start" });
        }}
        onFilterDueDeductions={() => {
          setSearchTerm("");
          setSettlementFilter("Due Deduction");
          setStatusFilter("all");
          document.getElementById("sales-returns-table")?.scrollIntoView({ behavior: "smooth", block: "start" });
        }}
      />

      {/* Main Table Card */}
      <div id="sales-returns-table" className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs" suppressHydrationWarning>
        {/* Filters Strip */}
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between" suppressHydrationWarning>
          <div className="flex flex-1 flex-wrap items-center gap-3" suppressHydrationWarning>
            <div className="relative min-w-[220px] flex-1 sm:max-w-xs" suppressHydrationWarning>
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search return #, invoice #, customer..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-10 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
              />
            </div>

            <select
              value={settlementFilter}
              onChange={(e) => setSettlementFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
            >
              <option value="all">All Settlements</option>
              <option value="Due Deduction">Due Deduction</option>
              <option value="Cash Refund">Cash Refund</option>
              <option value="bKash/Bank Refund">bKash/Bank Refund</option>
              <option value="Customer Credit">Customer Credit</option>
              <option value="Exchange">Exchange</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="Completed">Completed</option>
              <option value="Pending">Pending</option>
            </select>
          </div>

          <div className="flex items-center gap-2" suppressHydrationWarning>
            <ExportMenu
              filename="sales-returns-report.csv"
              title="Sales Returns Report"
              getCsvRows={() => [
                ["Return No", "Original Invoice", "Customer", "Date", "Refund (BDT)", "Settlement", "Status"],
                ...filteredReturns.map((r) => [
                  r.returnNo,
                  r.invoiceNo,
                  r.customer,
                  r.date,
                  r.totalRefundAmount,
                  r.settlementType,
                  r.status,
                ]),
              ]}
            />
            <button
              type="button"
              onClick={() => setIsNewReturnOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-rose-700 active:scale-95 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
              New Sales Return
            </button>
          </div>
        </div>

        <SalesReturnTable
          returns={filteredReturns}
          onViewDetails={(rec) => setSelectedRecord(rec)}
        />
      </div>

      <NewSalesReturnModal
        isOpen={isNewReturnOpen}
        onClose={() => {
          setIsNewReturnOpen(false);
          setInitialInvoiceNo(undefined);
        }}
        onSubmit={handleCreateReturn}
        initialInvoiceNo={initialInvoiceNo}
      />

      <SalesReturnDetailsModal
        record={selectedRecord}
        onClose={() => setSelectedRecord(null)}
      />
    </div>
  );
}
