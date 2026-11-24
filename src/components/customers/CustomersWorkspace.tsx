"use client";

import { AlertCircle, CheckCircle2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import StatCard from "@/components/common/StatCard";
import CustomerDetailsPanel from "@/components/customers/CustomerDetailsPanel";
import CustomerPageHeader from "@/components/customers/CustomerPageHeader";
import CustomersFilterBar, { type CustomerSortBy } from "@/components/customers/CustomersFilterBar";
import CustomersTable from "@/components/customers/CustomersTable";
import AddCustomerModal from "@/components/customers/AddCustomerModal";
import ViewCustomerModal from "@/components/customers/ViewCustomerModal";
import {
  computeCustomerStats,
  deleteStoredCustomer,
  getCustomerDetail,
  initialCustomers,
  loadStoredCustomers,
  updateStoredCustomer,
  type Customer,
} from "@/data/customers";
import Pagination from "@/components/common/Pagination";

interface ActionMessage {
  type: "success" | "error";
  text: string;
}

export default function CustomersWorkspace() {
  const [customers, setCustomers] = useState<Customer[]>(initialCustomers);
  const [group, setGroup] = useState("all");
  const [status, setStatus] = useState("all");
  const [location, setLocation] = useState("all");
  const [sortBy, setSortBy] = useState<CustomerSortBy>("newest");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(initialCustomers[0]?.id ?? null);
  const [actionMessage, setActionMessage] = useState<ActionMessage | null>(null);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Add / Edit / View Modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [viewingCustomer, setViewingCustomer] = useState<Customer | null>(null);

  // Hydrate from localStorage on client mount & check URL params
  useEffect(() => {
    const stored = loadStoredCustomers();
    if (stored && stored.length > 0) {
      setCustomers(stored);
      
      if (typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search);
        const createdId = params.get("created");
        if (createdId) {
          const match = stored.find((c) => c.id === createdId || c.customerId === createdId);
          if (match) {
            setSelectedId(match.id);
            showMessage({
              type: "success",
              text: `Customer ${match.customerId} ("${match.name}") was created and added to the list!`,
            });
            window.history.replaceState({}, "", "/customers");
            return;
          }
        }
      }

      if (!selectedId || !stored.some((c) => c.id === selectedId)) {
        setSelectedId(stored[0].id);
      }
    }
  }, []);

  // Listen for storage events from other components/pages
  useEffect(() => {
    function handleSync(event: Event) {
      const customEvt = event as CustomEvent<Customer[]>;
      if (customEvt.detail) {
        setCustomers(customEvt.detail);
      } else {
        setCustomers(loadStoredCustomers());
      }
    }
    window.addEventListener("erp_customers_updated", handleSync);
    window.addEventListener("storage", handleSync);
    return () => {
      window.removeEventListener("erp_customers_updated", handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, []);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [group, status, location, search, sortBy, pageSize]);

  const isFiltered =
    group !== "all" ||
    status !== "all" ||
    location !== "all" ||
    search.trim().length > 0 ||
    sortBy !== "newest";

  const activeFilterCount =
    (search.trim().length > 0 ? 1 : 0) +
    (group !== "all" ? 1 : 0) +
    (status !== "all" ? 1 : 0) +
    (location !== "all" ? 1 : 0) +
    (sortBy !== "newest" ? 1 : 0);

  function handleResetFilters() {
    setSearch("");
    setGroup("all");
    setStatus("all");
    setLocation("all");
    setSortBy("newest");
    showMessage({ type: "success", text: "All search and filter criteria have been reset." });
  }

  const filteredCustomers = useMemo(() => {
    const query = search.trim().toLowerCase();

    const filtered = customers.filter((customer) => {
      const matchesGroup = group === "all" || customer.group === group;
      const matchesStatus = status === "all" || customer.status === status;
      const matchesLocation = location === "all" || customer.location === location;
      const matchesQuery =
        query.length === 0 ||
        customer.name.toLowerCase().includes(query) ||
        customer.customerId.toLowerCase().includes(query) ||
        customer.phone.toLowerCase().includes(query) ||
        customer.email.toLowerCase().includes(query);

      return matchesGroup && matchesStatus && matchesLocation && matchesQuery;
    });

    const sorted = [...filtered];
    switch (sortBy) {
      case "newest":
        sorted.sort((a, b) => (b.lastPurchaseDateISO || "").localeCompare(a.lastPurchaseDateISO || ""));
        break;
      case "oldest":
        sorted.sort((a, b) => (a.lastPurchaseDateISO || "").localeCompare(b.lastPurchaseDateISO || ""));
        break;
      case "name-asc":
        sorted.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "total-purchase-desc":
        sorted.sort((a, b) => b.totalPurchase - a.totalPurchase);
        break;
    }

    return sorted;
  }, [customers, group, status, location, search, sortBy]);

  // Pagination calculation
  const totalCount = filteredCustomers.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const validCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (validCurrentPage - 1) * pageSize;
  const visibleCustomers = filteredCustomers.slice(startIndex, startIndex + pageSize);

  const selectedCustomer = customers.find((customer) => customer.id === selectedId) ?? null;
  const selectedDetail = selectedCustomer ? getCustomerDetail(selectedCustomer.customerId, customers) : null;

  // Dynamic KPI Stats based on stored customers
  const computedStats = useMemo(() => {
    return computeCustomerStats(customers);
  }, [customers]);

  function showMessage(message: ActionMessage) {
    setActionMessage(message);
    window.setTimeout(() => setActionMessage(null), 4000);
  }

  function handleSelect(customer: Customer) {
    setSelectedId(customer.id);
  }

  function handleOpenAddModal() {
    setEditingCustomer(null);
    setIsAddModalOpen(true);
  }

  function handleViewCustomer(customer: Customer) {
    setSelectedId(customer.id);
    setViewingCustomer(customer);
  }

  function handleEditCustomer(customer: Customer) {
    setEditingCustomer(customer);
    setIsAddModalOpen(true);
  }

  function handleSaveCustomerFromModal(savedCustomer: Customer) {
    if (editingCustomer) {
      setCustomers((current) =>
        current.map((item) => (item.id === savedCustomer.id ? savedCustomer : item)),
      );
      showMessage({ type: "success", text: `Customer "${savedCustomer.name}" was updated successfully.` });
    } else {
      setCustomers((current) => [savedCustomer, ...current]);
      setSelectedId(savedCustomer.id);
      showMessage({
        type: "success",
        text: `Customer ${savedCustomer.customerId} ("${savedCustomer.name}") was created successfully!`,
      });
    }
  }

  function handleToggleStatus(customer: Customer) {
    const nextStatus = customer.status === "Active" ? "Inactive" : "Active";
    const updated = { ...customer, status: nextStatus as "Active" | "Inactive" };
    updateStoredCustomer(updated);
    setCustomers((current) =>
      current.map((item) => (item.id === customer.id ? updated : item)),
    );
    showMessage({ type: "success", text: `"${customer.name}" marked as ${nextStatus.toLowerCase()}.` });
  }

  function handleDelete(customer: Customer) {
    const confirmed = window.confirm(`Remove "${customer.name}" from the customer list?`);
    if (!confirmed) return;

    deleteStoredCustomer(customer.id);
    setCustomers((current) => current.filter((item) => item.id !== customer.id));
    if (selectedId === customer.id) {
      const remaining = customers.filter((item) => item.id !== customer.id);
      setSelectedId(remaining[0]?.id ?? null);
    }
    showMessage({ type: "success", text: `"${customer.name}" was removed.` });
  }

  function handleColumnsClick() {
    showMessage({ type: "success", text: "All columns are currently visible." });
  }

  function handleStatCardClick(statId: string) {
    if (statId === "total-customers") {
      setSearch("");
      setGroup("all");
      setStatus("all");
      setLocation("all");
      setCurrentPage(1);
    } else if (statId === "active-customers") {
      setSearch("");
      setGroup("all");
      setStatus("Active");
      setLocation("all");
      setCurrentPage(1);
    } else if (statId === "new-customers") {
      setSearch("");
      setGroup("all");
      setStatus("all");
      setSortBy("newest");
      setCurrentPage(1);
    } else if (statId === "inactive-customers") {
      setSearch("");
      setGroup("all");
      setStatus("Inactive");
      setLocation("all");
      setCurrentPage(1);
    }
    document.getElementById("customers-table")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="flex flex-col gap-6">
      <CustomerPageHeader onAddCustomerClick={handleOpenAddModal} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {computedStats.map((stat) => (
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

      <CustomersFilterBar
        search={search}
        onSearchChange={setSearch}
        group={group}
        onGroupChange={setGroup}
        status={status}
        onStatusChange={setStatus}
        location={location}
        onLocationChange={setLocation}
        sortBy={sortBy}
        onSortByChange={setSortBy}
        customers={filteredCustomers}
        onExported={(format) => showMessage({ type: "success", text: `Exported ${filteredCustomers.length} customers as ${format}.` })}
        onColumnsClick={handleColumnsClick}
        isFiltered={isFiltered}
        onReset={handleResetFilters}
        activeFilterCount={activeFilterCount}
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
        <div id="customers-table" className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6 xl:col-span-2">
          <CustomersTable
            customers={visibleCustomers}
            startIndex={startIndex}
            selectedId={selectedId}
            onSelect={handleSelect}
            onToggleStatus={handleToggleStatus}
            onDelete={handleDelete}
            onEdit={handleEditCustomer}
            onView={handleViewCustomer}
          />

          <div className="mt-4">
            <Pagination
              currentPage={validCurrentPage}
              onPageChange={setCurrentPage}
              pageSize={pageSize}
              onPageSizeChange={(newSize) => {
                setPageSize(newSize);
                setCurrentPage(1);
              }}
              visibleCount={visibleCustomers.length}
              totalCount={totalCount}
              totalPages={totalPages}
              itemLabel="customers"
              startIndex={visibleCustomers.length > 0 ? startIndex + 1 : 0}
            />
          </div>
        </div>

        <CustomerDetailsPanel
          detail={selectedDetail}
          onEditClick={() => selectedCustomer && handleEditCustomer(selectedCustomer)}
        />
      </div>

      <AddCustomerModal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingCustomer(null);
        }}
        onSave={handleSaveCustomerFromModal}
        editingCustomer={editingCustomer}
      />

      <ViewCustomerModal
        isOpen={Boolean(viewingCustomer)}
        customer={viewingCustomer}
        onClose={() => setViewingCustomer(null)}
        onEdit={(customer) => {
          setViewingCustomer(null);
          handleEditCustomer(customer);
        }}
      />
    </div>
  );
}
