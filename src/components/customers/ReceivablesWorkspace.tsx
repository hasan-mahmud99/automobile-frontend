"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import Pagination from "@/components/common/Pagination";
import StatCard from "@/components/common/StatCard";
import CollectionActivityCard from "@/components/customers/CollectionActivityCard";
import CustomerDueSummaryPanel from "@/components/customers/CustomerDueSummaryPanel";
import ReceivablesFilterBar from "@/components/customers/ReceivablesFilterBar";
import ReceivablesPageHeader from "@/components/customers/ReceivablesPageHeader";
import ReceivablesTable from "@/components/customers/ReceivablesTable";
import AddReceivableModal from "@/components/customers/AddReceivableModal";
import CollectionActivityModal from "@/components/customers/CollectionActivityModal";
import RecordPaymentModal from "@/components/customers/RecordPaymentModal";
import AdjustBalanceModal from "@/components/customers/AdjustBalanceModal";
import ViewReceivableModal from "@/components/customers/ViewReceivableModal";
import { initialCustomers, loadStoredCustomers, type Customer } from "@/data/customers";
import {
  addStoredReceivable,
  computeReceivableStats,
  deleteStoredReceivable,
  getCollectionActivity,
  initialReceivables,
  loadStoredReceivables,
  updateStoredReceivable,
  type AllocatePaymentResult,
  type ReceivableRecord,
} from "@/data/receivables";
import { formatCurrency } from "@/lib/currency";

interface ActionMessage {
  type: "success" | "error";
  text: string;
}

export default function ReceivablesWorkspace() {
  const [receivables, setReceivables] = useState<ReceivableRecord[]>(initialReceivables);
  const [customers, setCustomers] = useState<Customer[]>(initialCustomers);

  // Search & Filter state
  const [search, setSearch] = useState("");
  const [group, setGroup] = useState("all");
  const [agingStatus, setAgingStatus] = useState("all");
  const [location, setLocation] = useState("all");

  // Selection state
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [selectedId, setSelectedId] = useState<string | null>(initialReceivables[0]?.id ?? null);
  const [actionMessage, setActionMessage] = useState<ActionMessage | null>(null);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isActivityModalOpen, setIsActivityModalOpen] = useState(false);
  const [paymentTargetRecord, setPaymentTargetRecord] = useState<ReceivableRecord | null>(null);
  const [adjustingRecord, setAdjustingRecord] = useState<ReceivableRecord | null>(null);
  const [viewingRecord, setViewingRecord] = useState<ReceivableRecord | null>(null);

  // Local collection activity state
  const [extraActivities, setExtraActivities] = useState<
    { date: string; amount: number; ref: string; customerId: string }[]
  >([]);

  // Hydrate from localStorage on client mount
  useEffect(() => {
    const storedRecs = loadStoredReceivables();
    if (storedRecs && storedRecs.length > 0) {
      setReceivables(storedRecs);
      if (!selectedId || !storedRecs.some((r) => r.id === selectedId)) {
        setSelectedId(storedRecs[0].id);
      }
    }
    const storedCusts = loadStoredCustomers();
    if (storedCusts && storedCusts.length > 0) {
      setCustomers(storedCusts);
    }
  }, []);

  // Listen for storage events
  useEffect(() => {
    function handleSync(event: Event) {
      const customEvt = event as CustomEvent<ReceivableRecord[]>;
      if (customEvt.detail) {
        setReceivables(customEvt.detail);
      } else {
        setReceivables(loadStoredReceivables());
      }
    }
    window.addEventListener("erp_receivables_updated", handleSync);
    return () => window.removeEventListener("erp_receivables_updated", handleSync);
  }, []);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, group, agingStatus, location, pageSize]);

  const isFiltered =
    group !== "all" ||
    agingStatus !== "all" ||
    location !== "all" ||
    search.trim().length > 0;

  const activeFilterCount =
    (search.trim().length > 0 ? 1 : 0) +
    (group !== "all" ? 1 : 0) +
    (agingStatus !== "all" ? 1 : 0) +
    (location !== "all" ? 1 : 0);

  const customersById = useMemo(() => {
    const map = new Map<string, Customer>();
    customers.forEach((customer) => {
      map.set(customer.id, customer);
      map.set(customer.customerId, customer);
    });
    return map;
  }, [customers]);

  // Dynamic real-time filtered list
  const filteredRecords = useMemo(() => {
    const query = search.trim().toLowerCase();

    return receivables.filter((record) => {
      const customer = customersById.get(record.id) || customersById.get(record.customerCode);
      const matchesGroup = group === "all" || (customer ? customer.group === group : true);
      const matchesStatus = agingStatus === "all" || record.status === agingStatus;
      const matchesLocation = location === "all" || (customer ? customer.location === location : true);
      const matchesQuery =
        query.length === 0 ||
        record.customerName.toLowerCase().includes(query) ||
        record.customerCode.toLowerCase().includes(query) ||
        record.phone.toLowerCase().includes(query) ||
        record.contactPerson.toLowerCase().includes(query);

      return matchesGroup && matchesStatus && matchesLocation && matchesQuery;
    });
  }, [receivables, customersById, group, agingStatus, location, search]);

  // Dynamic KPI Stats based on current receivables data
  const computedStats = useMemo(() => {
    return computeReceivableStats(receivables);
  }, [receivables]);

  // Pagination calculation
  const totalCount = filteredRecords.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const validCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (validCurrentPage - 1) * pageSize;
  const visibleRecords = filteredRecords.slice(startIndex, startIndex + pageSize);

  const selectedRecord = receivables.find((record) => record.id === selectedId) ?? receivables[0] ?? null;
  const selectedCustomer = selectedRecord
    ? customersById.get(selectedRecord.id) || customersById.get(selectedRecord.customerCode) || {
        id: selectedRecord.id,
        customerId: selectedRecord.customerCode,
        name: selectedRecord.customerName,
        type: "Regular Customer",
        contactPerson: selectedRecord.contactPerson,
        phone: selectedRecord.phone,
        email: "N/A",
        group: "Retailer",
        location: "Dhaka",
        totalPurchase: selectedRecord.totalSales,
        lastPurchaseDateISO: selectedRecord.lastPaymentDateISO,
        lastPurchase: selectedRecord.lastPaymentDate,
        status: "Active",
        billingAddress: "Dhaka, Bangladesh",
        creditLimit: 50000,
        paymentTerms: "30 Days",
        avatarInitial: selectedRecord.customerName.charAt(0).toUpperCase(),
        avatarClassName: "bg-blue-100 text-blue-700",
      }
    : null;

  const collectionActivity = useMemo(() => {
    if (!selectedCustomer) return [];
    const base = getCollectionActivity(selectedCustomer.customerId);
    const added = extraActivities
      .filter((a) => a.customerId === selectedCustomer.customerId || a.customerId === selectedCustomer.id)
      .map((a) => ({ date: a.date, amount: a.amount, ref: a.ref }));
    return [...added, ...base];
  }, [selectedCustomer, extraActivities]);

  function showMessage(message: ActionMessage) {
    setActionMessage(message);
    window.setTimeout(() => setActionMessage(null), 4000);
  }

  function handleReset() {
    setSearch("");
    setGroup("all");
    setAgingStatus("all");
    setLocation("all");
    showMessage({ type: "success", text: "Receivables filters reset to default." });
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
    const allVisibleSelected = visibleRecords.length > 0 && visibleRecords.every((r) => selectedIds.has(r.id));
    setSelectedIds((current) => {
      const next = new Set(current);
      if (allVisibleSelected) {
        visibleRecords.forEach((r) => next.delete(r.id));
      } else {
        visibleRecords.forEach((r) => next.add(r.id));
      }
      return next;
    });
  }

  function handleSelect(record: ReceivableRecord) {
    setSelectedId(record.id);
  }

  const totalDueAmount = useMemo(() => {
    return filteredRecords.reduce((sum, r) => sum + r.dueAmount, 0);
  }, [filteredRecords]);

  // Action: Add Receivable manually
  function handleSaveReceivable(newRecord: ReceivableRecord) {
    const updated = addStoredReceivable(newRecord);
    setReceivables(updated);
    setSelectedId(newRecord.id);

    // Refresh customers state so customersById map stays immediately up to date
    const storedCusts = loadStoredCustomers();
    if (storedCusts && storedCusts.length > 0) {
      setCustomers(storedCusts);
    }

    showMessage({
      type: "success",
      text: `Receivable entry for "${newRecord.customerName}" (৳${newRecord.dueAmount.toLocaleString()}) saved successfully!`,
    });
  }

  // Action: Record payment & multi-invoice allocation
  function handlePaymentSuccessResult(result: AllocatePaymentResult) {
    const updatedList = loadStoredReceivables();
    setReceivables(updatedList);
    setPaymentTargetRecord(null);

    // Refresh customers
    setCustomers(loadStoredCustomers());

    // Record activity
    setExtraActivities((prev) => [
      {
        date: result.updatedRecord.lastPaymentDate,
        amount: result.updatedRecord.paidAmount,
        ref: `PAY-${Date.now().toString().slice(-5)}`,
        customerId: result.updatedRecord.customerCode,
      },
      ...prev,
    ]);

    const msg =
      result.excessCreditedToAdvance > 0
        ? `Payment processed! Cleared due and credited ৳${result.excessCreditedToAdvance.toLocaleString()} excess to advance wallet.`
        : `Payment allocated across ${result.allocatedInvoices.length} invoice(s)! Remaining due: ৳${result.updatedRecord.dueAmount.toLocaleString()}.`;

    showMessage({
      type: "success",
      text: msg,
    });
  }

  // Action: Handle balance & opening due adjustment
  function handleAdjustSuccess(updatedRecord: ReceivableRecord) {
    const updatedList = loadStoredReceivables();
    setReceivables(updatedList);
    setCustomers(loadStoredCustomers());
    setAdjustingRecord(null);
    showMessage({
      type: "success",
      text: `Balance adjusted for "${updatedRecord.customerName}". Current due: ৳${updatedRecord.dueAmount.toLocaleString()}.`,
    });
  }

  // Action: View Details
  function handleViewRecord(record: ReceivableRecord) {
    setSelectedId(record.id);
    setViewingRecord(record);
  }

  // Action: Delete Entry
  function handleDeleteRecord(record: ReceivableRecord) {
    const confirmed = window.confirm(
      `Remove receivable entry for "${record.customerName}" (${record.customerCode})?`
    );
    if (!confirmed) return;

    const updated = deleteStoredReceivable(record.id);
    setReceivables(updated);
    if (selectedId === record.id) {
      setSelectedId(updated[0]?.id ?? null);
    }
    showMessage({
      type: "success",
      text: `Receivable entry for "${record.customerName}" removed.`,
    });
  }

  function handleMoreActionsClick(action: "edit" | "print" | "export") {
    if (action === "print") {
      window.print();
    } else if (action === "export") {
      showMessage({ type: "success", text: "Exporting statement..." });
    } else {
      if (selectedRecord) {
        setPaymentTargetRecord(selectedRecord);
      }
    }
  }

  function handleExported(format: "CSV" | "PDF") {
    showMessage({ type: "success", text: `Exported ${filteredRecords.length} receivables as ${format}.` });
  }

  function handlePrintClick() {
    window.print();
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header with "+ Add Receivable" button */}
      <ReceivablesPageHeader onAddReceivableClick={() => setIsAddModalOpen(true)} />

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {computedStats.map((stat) => {
          let onClick: (() => void) | undefined;
          let title: string | undefined;

          if (stat.id === "total-receivables") {
            onClick = () => {
              setAgingStatus("all");
              setSearch("");
              setGroup("all");
              setLocation("all");
              document.getElementById("receivables-table")?.scrollIntoView({ behavior: "smooth" });
            };
            title = "Click to view all customer receivables";
          } else if (stat.id === "critical-receivables") {
            onClick = () => {
              setAgingStatus("Critical");
              document.getElementById("receivables-table")?.scrollIntoView({ behavior: "smooth" });
            };
            title = "Click to filter by Critical overdue receivables (30+ days)";
          } else if (stat.id === "overdue-receivables") {
            onClick = () => {
              setAgingStatus("Overdue");
              document.getElementById("receivables-table")?.scrollIntoView({ behavior: "smooth" });
            };
            title = "Click to filter by Overdue receivables (15-30 days)";
          } else if (stat.id === "active-customers") {
            onClick = () => {
              setAgingStatus("all");
              document.getElementById("receivables-table")?.scrollIntoView({ behavior: "smooth" });
            };
            title = "Click to view customers with outstanding dues";
          }

          return (
            <StatCard
              key={stat.id}
              icon={stat.icon}
              iconClassName={stat.iconClassName}
              label={stat.label}
              value={stat.value}
              trend={stat.trend}
              onClick={onClick}
              title={title}
            />
          );
        })}
      </div>

      {/* Dynamic 1-Row Filter Toolbar */}
      <ReceivablesFilterBar
        search={search}
        onSearchChange={setSearch}
        group={group}
        onGroupChange={setGroup}
        agingStatus={agingStatus}
        onAgingStatusChange={setAgingStatus}
        location={location}
        onLocationChange={setLocation}
        onReset={handleReset}
        records={filteredRecords}
        onExported={handleExported}
        onPrintClick={handlePrintClick}
        isFiltered={isFiltered}
        activeFilterCount={activeFilterCount}
      />

      {/* Toast Alert Feedback */}
      {actionMessage && (
        <div
          role={actionMessage.type === "error" ? "alert" : "status"}
          className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium ${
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

      {/* Main Table + Detail Panels */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div id="receivables-table" className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6 xl:col-span-2">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-bold text-slate-900">Customer Receivables List</h2>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                {totalCount} records
              </span>
            </div>
            {totalDueAmount > 0 && (
              <span className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 px-3 py-1 rounded-xl">
                Total Due: <strong className="font-mono">{formatCurrency(totalDueAmount)}</strong>
              </span>
            )}
          </div>

          <div className="mt-4">
            <ReceivablesTable
              records={visibleRecords}
              startIndex={startIndex}
              selectedId={selectedId}
              selectedIds={selectedIds}
              onToggleSelect={handleToggleSelect}
              onToggleSelectAll={handleToggleSelectAll}
              onSelect={handleSelect}
              onRecordPayment={(rec) => setPaymentTargetRecord(rec)}
              onAdjustBalance={(rec) => setAdjustingRecord(rec)}
              onView={handleViewRecord}
              onDelete={handleDeleteRecord}
            />
          </div>

          <div className="mt-4">
            <Pagination
              currentPage={validCurrentPage}
              onPageChange={setCurrentPage}
              pageSize={pageSize}
              onPageSizeChange={(newSize) => {
                setPageSize(newSize);
                setCurrentPage(1);
              }}
              visibleCount={visibleRecords.length}
              totalCount={totalCount}
              totalPages={totalPages}
              itemLabel="receivables"
              startIndex={visibleRecords.length > 0 ? startIndex + 1 : 0}
            />
          </div>
        </div>

        {/* Side Panel: Summary and Collection Log */}
        <div className="flex min-w-0 flex-col gap-6">
          <CustomerDueSummaryPanel
            customer={selectedCustomer}
            record={selectedRecord}
            onMoreActionsClick={handleMoreActionsClick}
          />
          {selectedCustomer && (
            <CollectionActivityCard
              entries={collectionActivity}
              onViewAll={() => setIsActivityModalOpen(true)}
            />
          )}
        </div>
      </div>

      {/* Manual Add Receivable Modal */}
      <AddReceivableModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSave={handleSaveReceivable}
      />

      {/* Record Payment Modal */}
      <RecordPaymentModal
        isOpen={Boolean(paymentTargetRecord)}
        record={paymentTargetRecord}
        onClose={() => setPaymentTargetRecord(null)}
        onPaymentSuccess={handlePaymentSuccessResult}
      />

      {/* Balance & Opening Due Adjustment Modal */}
      <AdjustBalanceModal
        isOpen={Boolean(adjustingRecord)}
        record={adjustingRecord}
        onClose={() => setAdjustingRecord(null)}
        onSuccess={handleAdjustSuccess}
      />

      {/* View Receivable Details Modal */}
      <ViewReceivableModal
        isOpen={Boolean(viewingRecord)}
        record={viewingRecord}
        onClose={() => setViewingRecord(null)}
        onRecordPayment={(rec) => {
          setViewingRecord(null);
          setPaymentTargetRecord(rec);
        }}
      />

      {/* Collection Activity – View All Modal */}
      <CollectionActivityModal
        isOpen={isActivityModalOpen}
        customerName={selectedCustomer?.name ?? ""}
        customerCode={selectedCustomer?.customerId ?? ""}
        entries={collectionActivity}
        onClose={() => setIsActivityModalOpen(false)}
      />
    </div>
  );
}
