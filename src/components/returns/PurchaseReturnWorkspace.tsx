"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Search } from "lucide-react";
import ExportMenu from "@/components/common/ExportMenu";
import {
  initialPurchaseReturns,
  loadStoredPurchaseReturns,
  saveStoredPurchaseReturns,
  type PurchaseReturnRecord,
} from "@/data/returns";
import NewPurchaseReturnModal from "@/components/returns/NewPurchaseReturnModal";
import PurchaseReturnDetailsModal from "@/components/returns/PurchaseReturnDetailsModal";
import PurchaseReturnPageHeader from "@/components/returns/PurchaseReturnPageHeader";
import PurchaseReturnStatsRow from "@/components/returns/PurchaseReturnStatsRow";
import PurchaseReturnTable from "@/components/returns/PurchaseReturnTable";
import { executePurchaseReturn } from "@/lib/processPurchaseReturn";
import { formatCurrency } from "@/lib/currency";

export default function PurchaseReturnWorkspace() {
  const searchParams = useSearchParams();
  const paramPoNo = searchParams.get("poNo") || undefined;
  const paramNew = searchParams.get("new") === "true";

  const [returns, setReturns] = useState<PurchaseReturnRecord[]>(initialPurchaseReturns);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isNewReturnOpen, setIsNewReturnOpen] = useState(Boolean(paramPoNo || paramNew));
  const [selectedRecord, setSelectedRecord] = useState<PurchaseReturnRecord | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  // Hydrate stored purchase returns from localStorage
  useEffect(() => {
    const stored = loadStoredPurchaseReturns();
    if (stored && stored.length > 0) {
      setReturns(stored);
    }
  }, []);

  useEffect(() => {
    if (paramPoNo || paramNew) {
      setIsNewReturnOpen(true);
    }
  }, [paramPoNo, paramNew]);

  const filteredReturns = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return returns.filter((rec) => {
      const matchesSearch =
        rec.returnNo.toLowerCase().includes(q) ||
        rec.poNo.toLowerCase().includes(q) ||
        rec.supplierName.toLowerCase().includes(q);

      const matchesStatus =
        statusFilter === "all" || rec.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [returns, searchTerm, statusFilter]);

  function handleCreateReturn(newRecord: PurchaseReturnRecord) {
    const result = executePurchaseReturn(newRecord);
    const updated = [newRecord, ...returns.filter((r) => r.id !== newRecord.id)];
    setReturns(updated);
    setNotification(
      `Debit note ${newRecord.returnNo} issued! Stock reduced (${result.stockEffect.totalQtyDeducted} pcs) & supplier payable adjusted by ${formatCurrency(newRecord.totalDebitAmount)}.`
    );
    setTimeout(() => setNotification(null), 6000);
  }

  return (
    <div className="flex flex-col gap-6">
      <PurchaseReturnPageHeader onNewReturn={() => setIsNewReturnOpen(true)} />

      {notification && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 shadow-xs">
          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      <PurchaseReturnStatsRow
        returns={returns}
        onFilterAll={() => {
          setSearchTerm("");
          setStatusFilter("all");
          document.getElementById("purchase-returns-table")?.scrollIntoView({ behavior: "smooth", block: "start" });
        }}
        onFilterApproved={() => {
          setSearchTerm("");
          setStatusFilter("Completed");
          document.getElementById("purchase-returns-table")?.scrollIntoView({ behavior: "smooth", block: "start" });
        }}
        onFilterPending={() => {
          setSearchTerm("");
          setStatusFilter("Pending");
          document.getElementById("purchase-returns-table")?.scrollIntoView({ behavior: "smooth", block: "start" });
        }}
      />

      <div id="purchase-returns-table" className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 flex-wrap items-center gap-3">
            <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search debit note #, PO #, supplier..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-10 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
              />
            </div>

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

          <div className="flex items-center gap-2">
            <ExportMenu
              filename="purchase-returns-debit-notes.csv"
              title="Purchase Returns & Debit Notes"
              getCsvRows={() => [
                ["Debit Note", "PO Ref", "Supplier", "Date", "Debit Amount (BDT)", "Status"],
                ...filteredReturns.map((r) => [
                  r.returnNo,
                  r.poNo,
                  r.supplierName,
                  r.date,
                  r.totalDebitAmount,
                  r.status,
                ]),
              ]}
            />
          </div>
        </div>

        <PurchaseReturnTable
          returns={filteredReturns}
          onViewDetails={(rec) => setSelectedRecord(rec)}
        />
      </div>

      <NewPurchaseReturnModal
        isOpen={isNewReturnOpen}
        onClose={() => setIsNewReturnOpen(false)}
        onSubmit={handleCreateReturn}
      />

      <PurchaseReturnDetailsModal
        record={selectedRecord}
        onClose={() => setSelectedRecord(null)}
      />
    </div>
  );
}
