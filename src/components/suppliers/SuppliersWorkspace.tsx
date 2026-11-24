"use client";

import { AlertCircle, CheckCircle2, Users, UserX, Wallet } from "lucide-react";
import { useMemo, useState } from "react";
import Pagination from "@/components/common/Pagination";
import StatCard from "@/components/common/StatCard";
import AddSupplierModal from "@/components/suppliers/AddSupplierModal";
import SupplierDetailsPanel from "@/components/suppliers/SupplierDetailsPanel";
import SupplierPageHeader from "@/components/suppliers/SupplierPageHeader";
import SuppliersFilterBar, { type SupplierSortBy } from "@/components/suppliers/SuppliersFilterBar";
import SuppliersTable from "@/components/suppliers/SuppliersTable";
import ViewSupplierModal from "@/components/suppliers/ViewSupplierModal";
import { formatCurrency, formatNumber } from "@/lib/currency";
import {
  initialSuppliers,
  supplierStats,
  type Supplier,
} from "@/data/suppliers";

interface ActionMessage {
  type: "success" | "error";
  text: string;
}

export default function SuppliersWorkspace() {
  const [suppliers, setSuppliers] = useState<Supplier[]>(initialSuppliers);
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [location, setLocation] = useState("all");
  const [sortBy, setSortBy] = useState<SupplierSortBy>("newest");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(initialSuppliers[0]?.id ?? null);
  const [actionMessage, setActionMessage] = useState<ActionMessage | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [viewingSupplier, setViewingSupplier] = useState<Supplier | null>(null);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const isFiltered = category !== "all" || status !== "all" || location !== "all" || search.trim().length > 0;

  const filteredSuppliers = useMemo(() => {
    const query = search.trim().toLowerCase();

    const filtered = suppliers.filter((supplier) => {
      const matchesCategory = category === "all" || supplier.category === category;
      const matchesStatus = status === "all" || supplier.status === status;
      const matchesLocation = location === "all" || supplier.country.name === location;
      const matchesQuery =
        query.length === 0 ||
        supplier.name.toLowerCase().includes(query) ||
        (supplier.code ?? "").toLowerCase().includes(query) ||
        supplier.phone.toLowerCase().includes(query) ||
        supplier.email.toLowerCase().includes(query);

      return matchesCategory && matchesStatus && matchesLocation && matchesQuery;
    });

    const sorted = [...filtered];
    switch (sortBy) {
      case "newest":
        sorted.sort((a, b) => b.lastPurchaseDateISO.localeCompare(a.lastPurchaseDateISO));
        break;
      case "oldest":
        sorted.sort((a, b) => a.lastPurchaseDateISO.localeCompare(b.lastPurchaseDateISO));
        break;
      case "name-asc":
        sorted.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "total-purchase-desc":
        sorted.sort((a, b) => b.totalPurchase - a.totalPurchase);
        break;
    }

    return sorted;
  }, [suppliers, category, status, location, search, sortBy]);

  // Pagination
  const totalCount = filteredSuppliers.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const validPage = Math.min(currentPage, totalPages);
  const startIndex = (validPage - 1) * pageSize;
  const visibleSuppliers = filteredSuppliers.slice(startIndex, startIndex + pageSize);

  const selectedSupplier = suppliers.find((s) => s.id === selectedId) ?? null;

  function showMessage(message: ActionMessage) {
    setActionMessage(message);
    window.setTimeout(() => setActionMessage(null), 4000);
  }

  function handleSelect(supplier: Supplier) {
    setSelectedId(supplier.id);
  }

  function handleViewSupplier(supplier: Supplier) {
    setSelectedId(supplier.id);
    setViewingSupplier(supplier);
  }

  function handleEditSupplier(supplier: Supplier) {
    setSelectedId(supplier.id);
    setEditingSupplier(supplier);
    setIsAddModalOpen(true);
  }

  function handleToggleStatus(supplier: Supplier) {
    const nextStatus = supplier.status === "Active" ? "Inactive" : "Active";
    setSuppliers((current) =>
      current.map((item) => (item.id === supplier.id ? { ...item, status: nextStatus } : item)),
    );
    showMessage({ type: "success", text: `"${supplier.name}" marked as ${nextStatus.toLowerCase()}.` });
  }

  function handleDelete(supplier: Supplier) {
    const confirmed = window.confirm(`Remove "${supplier.name}" from the supplier list?`);
    if (!confirmed) return;
    setSuppliers((current) => current.filter((item) => item.id !== supplier.id));
    if (selectedId === supplier.id) setSelectedId(null);
    showMessage({ type: "success", text: `"${supplier.name}" was removed.` });
  }

  function handleColumnsClick() {
    showMessage({ type: "success", text: "Column visibility settings are not available in this demo." });
  }

  function handleReset() {
    setSearch("");
    setCategory("all");
    setStatus("all");
    setLocation("all");
    setCurrentPage(1);
    showMessage({ type: "success", text: "Filters reset to default." });
  }

  function handleSaveSupplier(savedSupplier: Supplier) {
    if (editingSupplier) {
      setSuppliers((prev) =>
        prev.map((s) => (s.id === savedSupplier.id ? savedSupplier : s))
      );
      if (selectedId === savedSupplier.id) {
        setSelectedId(savedSupplier.id);
      }
      setIsAddModalOpen(false);
      setEditingSupplier(null);
      showMessage({
        type: "success",
        text: `Supplier "${savedSupplier.name}" (${savedSupplier.code}) updated successfully!`,
      });
    } else {
      setSuppliers((prev) => [savedSupplier, ...prev]);
      setSelectedId(savedSupplier.id);
      setIsAddModalOpen(false);
      showMessage({
        type: "success",
        text: `Supplier "${savedSupplier.name}" (${savedSupplier.code}) added successfully!`,
      });
    }
  }

  // Dynamic KPI Stats calculated from current suppliers state
  const computedSupplierStats = useMemo(() => {
    const total = suppliers.length;
    const active = suppliers.filter((s) => s.status === "Active").length;
    const inactive = suppliers.filter((s) => s.status === "Inactive").length;
    const totalPurchaseVal = suppliers.reduce((sum, s) => sum + (s.totalPurchase || 0), 0);

    return [
      {
        id: "total-suppliers",
        label: "Total Suppliers",
        value: formatNumber(total),
        icon: Users,
        iconClassName: "bg-violet-500 text-white",
        trend: { direction: "up" as const, value: `+${total}`, sentiment: "good" as const },
      },
      {
        id: "active-suppliers",
        label: "Active Suppliers",
        value: formatNumber(active),
        icon: CheckCircle2,
        iconClassName: "bg-emerald-500 text-white",
        trend: { direction: "up" as const, value: `+${active}`, sentiment: "good" as const },
      },
      {
        id: "inactive-suppliers",
        label: "Inactive Suppliers",
        value: formatNumber(inactive),
        icon: UserX,
        iconClassName: "bg-rose-500 text-white",
        trend: { direction: "down" as const, value: `${inactive}`, sentiment: "bad" as const },
      },
      {
        id: "total-purchase-value",
        label: "Total Purchase (৳)",
        value: formatCurrency(totalPurchaseVal),
        icon: Wallet,
        iconClassName: "bg-blue-500 text-white",
        trend: { direction: "up" as const, value: "+18%", sentiment: "good" as const },
      },
    ];
  }, [suppliers]);

  function handleStatCardClick(statId: string) {
    if (statId === "total-suppliers") {
      setSearch("");
      setCategory("all");
      setStatus("all");
      setLocation("all");
      setCurrentPage(1);
    } else if (statId === "active-suppliers") {
      setSearch("");
      setCategory("all");
      setStatus("Active");
      setLocation("all");
      setCurrentPage(1);
    } else if (statId === "inactive-suppliers") {
      setSearch("");
      setCategory("all");
      setStatus("Inactive");
      setLocation("all");
      setCurrentPage(1);
    } else if (statId === "total-purchase-value") {
      setSortBy("total-purchase-desc");
      setCurrentPage(1);
    }
    document.getElementById("suppliers-table")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="flex flex-col gap-6">
      <SupplierPageHeader
        onAddClick={() => {
          setEditingSupplier(null);
          setIsAddModalOpen(true);
        }}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {computedSupplierStats.map((stat) => (
          <StatCard
            key={stat.id}
            icon={stat.icon}
            iconClassName={stat.iconClassName}
            label={stat.label}
            value={stat.value}
            trend={stat.trend}
            comparisonLabel="from last month"
            title={`Click to view ${stat.label.toLowerCase()}`}
            onClick={() => handleStatCardClick(stat.id)}
          />
        ))}
      </div>

      <SuppliersFilterBar
        search={search}
        onSearchChange={(v) => { setSearch(v); setCurrentPage(1); }}
        category={category}
        onCategoryChange={(v) => { setCategory(v); setCurrentPage(1); }}
        status={status}
        onStatusChange={(v) => { setStatus(v); setCurrentPage(1); }}
        location={location}
        onLocationChange={(v) => { setLocation(v); setCurrentPage(1); }}
        sortBy={sortBy}
        onSortByChange={setSortBy}
        suppliers={filteredSuppliers}
        onExported={(format) => showMessage({ type: "success", text: `Exported ${filteredSuppliers.length} suppliers as ${format}.` })}
        onColumnsClick={handleColumnsClick}
        isFiltered={isFiltered}
        onReset={handleReset}
      />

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

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div id="suppliers-table" className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6 xl:col-span-2">
          {/* Table header */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-bold text-slate-900">Supplier List</h2>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                {totalCount} records
              </span>
            </div>
          </div>

          <SuppliersTable
            suppliers={visibleSuppliers}
            selectedId={selectedId}
            startIndex={startIndex}
            onSelect={handleSelect}
            onToggleStatus={handleToggleStatus}
            onDelete={handleDelete}
            onEdit={handleEditSupplier}
            onView={handleViewSupplier}
          />

          <div className="mt-4">
            <Pagination
              currentPage={validPage}
              onPageChange={setCurrentPage}
              pageSize={pageSize}
              onPageSizeChange={(newSize) => { setPageSize(newSize); setCurrentPage(1); }}
              visibleCount={visibleSuppliers.length}
              totalCount={totalCount}
              totalPages={totalPages}
              itemLabel="suppliers"
              startIndex={visibleSuppliers.length > 0 ? startIndex + 1 : 0}
            />
          </div>
        </div>

        <SupplierDetailsPanel
          supplier={selectedSupplier}
          onEditClick={() => {
            if (selectedSupplier) handleEditSupplier(selectedSupplier);
          }}
        />
      </div>

      {/* Add / Edit Supplier Modal */}
      <AddSupplierModal
        isOpen={isAddModalOpen}
        supplierToEdit={editingSupplier}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingSupplier(null);
        }}
        onSave={handleSaveSupplier}
      />

      {/* View Supplier Modal */}
      <ViewSupplierModal
        isOpen={!!viewingSupplier}
        supplier={viewingSupplier}
        onClose={() => setViewingSupplier(null)}
        onEdit={(sup) => {
          setViewingSupplier(null);
          handleEditSupplier(sup);
        }}
      />
    </div>
  );
}
