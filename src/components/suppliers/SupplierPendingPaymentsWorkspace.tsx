"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Building2,
  Calendar,
  CheckCircle2,
  DollarSign,
  Eye,
  FileText,
  Package,
  Plus,
  Printer,
  RotateCcw,
  Scale,
  Search,
  Trash2,
  Truck,
  Wallet,
  X,
} from "lucide-react";
import Breadcrumb from "@/components/common/Breadcrumb";
import ExportMenu from "@/components/common/ExportMenu";
import StatCard from "@/components/common/StatCard";
import {
  initialSupplierBills,
  loadStoredSupplierBills,
  saveStoredSupplierBills,
  type SupplierBill,
  type SupplierBillItem,
} from "@/data/supplierBills";
import SupplierPaymentModal from "@/components/suppliers/SupplierPaymentModal";
import SupplierBillDetailsModal from "@/components/suppliers/SupplierBillDetailsModal";
import AddSupplierBillModal from "@/components/suppliers/AddSupplierBillModal";
import RecordSupplierAdvanceModal from "@/components/suppliers/RecordSupplierAdvanceModal";
import AdjustSupplierBalanceModal from "@/components/suppliers/AdjustSupplierBalanceModal";
import { loadStoredSuppliers, updateStoredSupplier, type Supplier } from "@/data/suppliers";
import { recordFinancialTransaction } from "@/data/accounts";
import { formatCurrency } from "@/lib/currency";

export default function SupplierPendingPaymentsWorkspace() {
  const [bills, setBills] = useState<SupplierBill[]>(initialSupplierBills);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "Due" | "Partially Paid" | "Paid">("all");
  const [agingFilter, setAgingFilter] = useState("all");

  // Modals state
  const [paymentBill, setPaymentBill] = useState<SupplierBill | null>(null);
  const [detailsBill, setDetailsBill] = useState<SupplierBill | null>(null);
  const [isAddBillOpen, setIsAddBillOpen] = useState(false);
  const [isAdvanceOpen, setIsAdvanceOpen] = useState(false);
  const [isAdjustOpen, setIsAdjustOpen] = useState(false);
  const [advanceSupplier, setAdvanceSupplier] = useState<Supplier | null>(null);
  const [adjustSupplier, setAdjustSupplier] = useState<Supplier | null>(null);

  // Notification feedback
  const [notification, setNotification] = useState<string | null>(null);

  // Hydrate from localStorage on client mount
  useEffect(() => {
    const stored = loadStoredSupplierBills();
    if (stored && stored.length > 0) {
      setBills(stored);
    }
  }, []);

  // Financial aggregates
  const totalDue = bills.reduce((acc, b) => acc + b.balanceDue, 0);
  const overdue30 = bills
    .filter((b) => b.agingDays > 30)
    .reduce((acc, b) => acc + b.balanceDue, 0);
  const totalBilled = bills.reduce((acc, b) => acc + b.totalAmount, 0);
  const totalPaid = bills.reduce((acc, b) => acc + b.paidAmount, 0);

  // Status counts for dynamic filter tabs
  const countAll = bills.length;
  const countDue = bills.filter((b) => b.status === "Due").length;
  const countPartial = bills.filter((b) => b.status === "Partially Paid").length;
  const countPaid = bills.filter((b) => b.status === "Paid").length;

  // Dynamic Multi-Dimensional Search & Filtering
  const filteredBills = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();

    return bills.filter((b) => {
      // 1. Text search across bill #, PO #, supplier name, code, amounts, dates, notes, and items
      const matchesSearch =
        !q ||
        b.billNo.toLowerCase().includes(q) ||
        b.poNo.toLowerCase().includes(q) ||
        b.supplierName.toLowerCase().includes(q) ||
        b.supplierCode.toLowerCase().includes(q) ||
        b.status.toLowerCase().includes(q) ||
        b.billDate.toLowerCase().includes(q) ||
        b.dueDate.toLowerCase().includes(q) ||
        b.totalAmount.toString().includes(q) ||
        b.balanceDue.toString().includes(q) ||
        b.paidAmount.toString().includes(q) ||
        (b.notes && b.notes.toLowerCase().includes(q)) ||
        (b.items &&
          b.items.some(
            (it) =>
              it.name.toLowerCase().includes(q) ||
              it.code.toLowerCase().includes(q)
          ));

      // 2. Status filter
      const matchesStatus = statusFilter === "all" || b.status === statusFilter;

      // 3. Aging filter
      let matchesAging = true;
      if (agingFilter === "1-15") matchesAging = b.agingDays <= 15;
      else if (agingFilter === "16-30") matchesAging = b.agingDays > 15 && b.agingDays <= 30;
      else if (agingFilter === "30+") matchesAging = b.agingDays > 30;

      return matchesSearch && matchesStatus && matchesAging;
    });
  }, [bills, searchTerm, statusFilter, agingFilter]);

  // Handle creating a new bill
  function handleAddBill(newBill: SupplierBill) {
    const updated = [newBill, ...bills];
    setBills(updated);
    saveStoredSupplierBills(updated);
    setNotification(
      `Supplier Bill ${newBill.billNo} created successfully with ${newBill.items?.length || 0} product(s).`
    );
    setTimeout(() => setNotification(null), 6000);
  }

  // Handle recording payment
  function handlePaymentSuccess(
    billId: string,
    paidAmount: number,
    method: string,
    reference?: string
  ) {
    const targetBill = bills.find((b) => b.id === billId);
    if (!targetBill) return;

    if (method === "Supplier Advance Balance") {
      const suppliers = loadStoredSuppliers();
      const s = suppliers.find(
        (it) =>
          it.id === targetBill.supplierId ||
          (it.code && it.code.toLowerCase() === targetBill.supplierCode.toLowerCase()) ||
          it.name.toLowerCase() === targetBill.supplierName.toLowerCase()
      );
      if (s) {
        const newAdv = Math.max(0, (s.advanceBalance || 0) - paidAmount);
        updateStoredSupplier({
          ...s,
          advanceBalance: newAdv,
        });
      }
    } else {
      const todayISO = new Date().toISOString().split("T")[0];
      recordFinancialTransaction({
        type: "Outflow",
        category: "Supplier Payment",
        accountName: method,
        description: `Supplier payment for bill ${targetBill.billNo} to ${targetBill.supplierName}`,
        amount: paidAmount,
        referenceNo: reference || targetBill.billNo,
        dateISO: todayISO,
      });
    }

    const updated = bills.map((b) => {
      if (b.id !== billId) return b;
      const newPaid = b.paidAmount + paidAmount;
      const newDue = Math.max(0, b.totalAmount - newPaid);
      return {
        ...b,
        paidAmount: newPaid,
        balanceDue: newDue,
        status: newDue === 0 ? ("Paid" as const) : ("Partially Paid" as const),
      };
    });

    setBills(updated);
    saveStoredSupplierBills(updated);
    setNotification(
      method === "Supplier Advance Balance"
        ? `Adjusted ${formatCurrency(paidAmount)} from existing Supplier Advance for bill ${targetBill.billNo}.`
        : `Successfully recorded payment of ${formatCurrency(paidAmount)} via ${method} for bill ${targetBill.billNo}.`
    );
    setTimeout(() => setNotification(null), 5000);
  }

  // Handle adding product line item to an existing bill
  function handleAddProductToBill(billId: string, newItem: SupplierBillItem) {
    const updated = bills.map((b) => {
      if (b.id !== billId) return b;
      const existingItems = b.items || [];
      const existingIdx = existingItems.findIndex((it) => it.productId === newItem.productId);

      let newItems: SupplierBillItem[];
      if (existingIdx >= 0) {
        newItems = existingItems.map((it, idx) => {
          if (idx !== existingIdx) return it;
          const newQty = it.quantity + newItem.quantity;
          return {
            ...it,
            quantity: newQty,
            unitCost: newItem.unitCost,
            totalCost: newQty * newItem.unitCost,
          };
        });
      } else {
        newItems = [...existingItems, newItem];
      }

      const newTotal = newItems.reduce((sum, it) => sum + it.totalCost, 0);
      const newDue = Math.max(0, newTotal - b.paidAmount);
      const updatedBill: SupplierBill = {
        ...b,
        items: newItems,
        totalAmount: newTotal,
        balanceDue: newDue,
        status:
          newDue === 0 ? "Paid" : b.paidAmount > 0 ? "Partially Paid" : "Due",
      };

      if (detailsBill?.id === billId) {
        setDetailsBill(updatedBill);
      }

      return updatedBill;
    });

    setBills(updated);
    saveStoredSupplierBills(updated);
    setNotification(`Added "${newItem.name}" (${newItem.quantity} pcs) to bill.`);
    setTimeout(() => setNotification(null), 5000);
  }

  // Handle removing product from an existing bill
  function handleRemoveProductFromBill(billId: string, itemIndex: number) {
    const updated = bills.map((b) => {
      if (b.id !== billId) return b;
      const newItems = (b.items || []).filter((_, idx) => idx !== itemIndex);
      const newTotal = newItems.reduce((sum, it) => sum + it.totalCost, 0);
      const newDue = Math.max(0, newTotal - b.paidAmount);
      const updatedBill: SupplierBill = {
        ...b,
        items: newItems,
        totalAmount: newTotal,
        balanceDue: newDue,
        status:
          newDue === 0 ? "Paid" : b.paidAmount > 0 ? "Partially Paid" : "Due",
      };

      if (detailsBill?.id === billId) {
        setDetailsBill(updatedBill);
      }

      return updatedBill;
    });

    setBills(updated);
    saveStoredSupplierBills(updated);
    setNotification("Product item removed from bill.");
    setTimeout(() => setNotification(null), 4000);
  }

  // Handle deleting a bill
  function handleDeleteBill(bill: SupplierBill) {
    const confirmed = window.confirm(`Remove supplier bill "${bill.billNo}"?`);
    if (!confirmed) return;
    const updated = bills.filter((b) => b.id !== bill.id);
    setBills(updated);
    saveStoredSupplierBills(updated);
    if (detailsBill?.id === bill.id) setDetailsBill(null);
    if (paymentBill?.id === bill.id) setPaymentBill(null);
    setNotification(`Supplier bill "${bill.billNo}" was removed.`);
    setTimeout(() => setNotification(null), 4000);
  }

  function handleResetFilters() {
    setSearchTerm("");
    setStatusFilter("all");
    setAgingFilter("all");
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Building2 className="h-5 w-5" strokeWidth={2.25} />
            </span>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Supplier Bills & Payables</h1>
              <p className="mt-0.5 text-sm text-slate-500">
                Track vendor procurement bills, line item products, aging schedule, and record settlements.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setAdvanceSupplier(null);
              setIsAdvanceOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 shadow-xs transition hover:bg-indigo-100 cursor-pointer"
          >
            <Wallet className="h-4 w-4 text-indigo-600" />
            <span>Pay Advance (মহাজন অগ্রিম)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setAdjustSupplier(null);
              setIsAdjustOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 shadow-xs transition hover:bg-amber-100 cursor-pointer"
          >
            <Scale className="h-4 w-4 text-amber-700" />
            <span>Adjust Balance (সমন্বয়)</span>
          </button>

          <button
            type="button"
            onClick={() => setIsAddBillOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>New Supplier Bill</span>
          </button>

          <Breadcrumb
            items={[
              { label: "Dashboard", href: "/dashboard" },
              { label: "Purchase", href: "/purchase/orders" },
              { label: "Supplier Bills" },
            ]}
          />
        </div>
      </div>

      {notification && (
        <div className="flex items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 shadow-xs animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
            <span>{notification}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotification(null)}
            className="text-emerald-700 hover:text-emerald-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* KPI Stats Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={DollarSign}
          iconClassName="bg-rose-500 text-white"
          label="Total Supplier Due"
          value={formatCurrency(totalDue)}
          caption={`${bills.filter((b) => b.balanceDue > 0).length} bills awaiting settlement`}
          onClick={() => {
            setStatusFilter("Due");
            setSearchTerm("");
            document.getElementById("supplier-bills-table")?.scrollIntoView({ behavior: "smooth" });
          }}
          title="Click to filter by Due supplier bills"
        />
        <StatCard
          icon={AlertCircle}
          iconClassName="bg-amber-500 text-white"
          label="Overdue (30+ Days)"
          value={formatCurrency(overdue30)}
          caption="High priority payable balance"
          onClick={() => {
            setStatusFilter("Due");
            setAgingFilter("30+");
            document.getElementById("supplier-bills-table")?.scrollIntoView({ behavior: "smooth" });
          }}
          title="Click to filter by high-priority bills overdue 30+ days"
        />
        <StatCard
          icon={Truck}
          iconClassName="bg-blue-500 text-white"
          label="Total Procurement Bills"
          value={formatCurrency(totalBilled)}
          caption={`${bills.length} invoices registered`}
          onClick={() => {
            setStatusFilter("all");
            setAgingFilter("all");
            setSearchTerm("");
            document.getElementById("supplier-bills-table")?.scrollIntoView({ behavior: "smooth" });
          }}
          title="Click to view all supplier procurement bills"
        />
        <StatCard
          icon={CheckCircle2}
          iconClassName="bg-emerald-500 text-white"
          label="Total Paid Settled"
          value={formatCurrency(totalPaid)}
          caption={`${Math.round(((totalBilled - totalDue) / (totalBilled || 1)) * 100)}% settlement rate`}
          onClick={() => {
            setStatusFilter("Paid");
            document.getElementById("supplier-bills-table")?.scrollIntoView({ behavior: "smooth" });
          }}
          title="Click to filter by fully settled supplier bills"
        />
      </div>

      {/* Main Table Card */}
      <div id="supplier-bills-table" className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        {/* Dynamic Search & Filter Controls */}
        <div className="mb-5 flex flex-col gap-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Search Input with Clear Button */}
            <div className="relative min-w-[280px] flex-1 lg:max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search bill #, PO #, supplier, product, amount..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-10 pr-9 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
                  title="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Quick Status Tabs & Aging Dropdown */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs">
                <button
                  type="button"
                  onClick={() => setStatusFilter("all")}
                  className={`rounded-lg px-2.5 py-1 font-medium transition ${
                    statusFilter === "all"
                      ? "bg-white text-blue-600 shadow-xs font-semibold"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  All ({countAll})
                </button>
                <button
                  type="button"
                  onClick={() => setStatusFilter("Due")}
                  className={`rounded-lg px-2.5 py-1 font-medium transition ${
                    statusFilter === "Due"
                      ? "bg-white text-rose-600 shadow-xs font-semibold"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Due ({countDue})
                </button>
                <button
                  type="button"
                  onClick={() => setStatusFilter("Partially Paid")}
                  className={`rounded-lg px-2.5 py-1 font-medium transition ${
                    statusFilter === "Partially Paid"
                      ? "bg-white text-blue-600 shadow-xs font-semibold"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Partially Paid ({countPartial})
                </button>
                <button
                  type="button"
                  onClick={() => setStatusFilter("Paid")}
                  className={`rounded-lg px-2.5 py-1 font-medium transition ${
                    statusFilter === "Paid"
                      ? "bg-white text-emerald-600 shadow-xs font-semibold"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Paid ({countPaid})
                </button>
              </div>

              <select
                value={agingFilter}
                onChange={(e) => setAgingFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
              >
                <option value="all">All Aging Buckets</option>
                <option value="1-15">1 - 15 Days</option>
                <option value="16-30">16 - 30 Days</option>
                <option value="30+">30+ Days (Overdue)</option>
              </select>

              <ExportMenu
                filename="supplier-bills.csv"
                title="Supplier Bills & Payables"
                getCsvRows={() => [
                  [
                    "Bill No",
                    "PO Ref",
                    "Supplier",
                    "Items Count",
                    "Bill Date",
                    "Due Date",
                    "Total (BDT)",
                    "Paid (BDT)",
                    "Due (BDT)",
                    "Status",
                    "Aging",
                  ],
                  ...filteredBills.map((b) => [
                    b.billNo,
                    b.poNo,
                    b.supplierName,
                    (b.items || []).length,
                    b.billDate,
                    b.dueDate,
                    b.totalAmount,
                    b.paidAmount,
                    b.balanceDue,
                    b.status,
                    `${b.agingDays} days`,
                  ]),
                ]}
              />
            </div>
          </div>

          {/* Active Filter Bar & Count Status */}
          <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <span>
                Showing <strong className="text-slate-900 font-semibold">{filteredBills.length}</strong> of{" "}
                {bills.length} bills
              </span>
              {(searchTerm || statusFilter !== "all" || agingFilter !== "all") && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center gap-1 font-semibold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset Filters
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setIsAddBillOpen(true)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Bill with Products</span>
            </button>
          </div>
        </div>

        {/* Bills Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-left text-xs font-semibold text-slate-400">
                <th className="py-3 px-3">Bill #</th>
                <th className="py-3 px-3">Supplier</th>
                <th className="py-3 px-3">Products / Line Items</th>
                <th className="py-3 px-3">Due Date</th>
                <th className="py-3 px-3 text-center">Aging</th>
                <th className="py-3 px-3 text-right">Total Bill</th>
                <th className="py-3 px-3 text-right">Paid</th>
                <th className="py-3 px-3 text-right">Balance Due</th>
                <th className="py-3 px-3 text-center">Status</th>
                <th className="py-3 px-3 text-center font-medium w-44">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredBills.length > 0 ? (
                filteredBills.map((b) => {
                  const items = b.items || [];
                  const totalPcs = items.reduce((sum, it) => sum + it.quantity, 0);

                  return (
                    <tr key={b.id} className="transition hover:bg-slate-50/80">
                      {/* Bill # */}
                      <td className="whitespace-nowrap py-3 px-3 font-bold text-slate-900">
                        <div>{b.billNo}</div>
                        <span className="text-xs font-normal text-blue-600 font-mono">{b.poNo}</span>
                      </td>

                      {/* Supplier */}
                      <td className="whitespace-nowrap py-3 px-3">
                        <div className="font-semibold text-slate-900">{b.supplierName}</div>
                        <span className="text-xs text-slate-400">{b.supplierCode}</span>
                      </td>

                      {/* Products Column */}
                      <td className="py-3 px-3">
                        {items.length > 0 ? (
                          <button
                            type="button"
                            onClick={() => setDetailsBill(b)}
                            className="group flex flex-col text-left cursor-pointer"
                            title="Click to view all products in this bill"
                          >
                            <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700 group-hover:bg-blue-100 group-hover:text-blue-700 transition">
                              <Package className="h-3 w-3 text-slate-500 group-hover:text-blue-600" />
                              {items.length} {items.length === 1 ? "part" : "parts"} ({totalPcs} pcs)
                            </span>
                            <span className="mt-0.5 text-[11px] text-slate-500 max-w-[170px] truncate group-hover:text-slate-800">
                              {items[0].name}
                              {items.length > 1 ? ` +${items.length - 1} more` : ""}
                            </span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setDetailsBill(b)}
                            className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-blue-600"
                          >
                            <Plus className="h-3 w-3" />
                            <span>Add Products</span>
                          </button>
                        )}
                      </td>

                      {/* Due Date */}
                      <td className="whitespace-nowrap py-3 px-3 text-xs text-slate-600">
                        <span className="flex items-center gap-1 font-medium text-slate-800">
                          <Calendar className="h-3.5 w-3.5 text-slate-400" />
                          {b.dueDate}
                        </span>
                        <span className="text-[11px] text-slate-400 block mt-0.5">
                          Issued: {b.billDate}
                        </span>
                      </td>

                      {/* Aging */}
                      <td className="whitespace-nowrap py-3 px-3 text-center">
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${
                            b.agingDays > 30
                              ? "bg-rose-100 text-rose-700"
                              : b.agingDays > 15
                              ? "bg-amber-100 text-amber-700"
                              : "bg-blue-50 text-blue-700"
                          }`}
                        >
                          {b.agingDays} days
                        </span>
                      </td>

                      {/* Total */}
                      <td className="whitespace-nowrap py-3 px-3 text-right font-medium text-slate-800">
                        {formatCurrency(b.totalAmount)}
                      </td>

                      {/* Paid */}
                      <td className="whitespace-nowrap py-3 px-3 text-right font-medium text-emerald-600">
                        {formatCurrency(b.paidAmount)}
                      </td>

                      {/* Due */}
                      <td className="whitespace-nowrap py-3 px-3 text-right font-bold text-rose-600">
                        {formatCurrency(b.balanceDue)}
                      </td>

                      {/* Status */}
                      <td className="whitespace-nowrap py-3 px-3 text-center">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            b.status === "Paid"
                              ? "bg-emerald-100 text-emerald-700"
                              : b.status === "Partially Paid"
                              ? "bg-blue-100 text-blue-700"
                              : "bg-rose-100 text-rose-700"
                          }`}
                        >
                          {b.status}
                        </span>
                      </td>

                      {/* FIXED ACTION COLUMN */}
                      <td
                        className="whitespace-nowrap py-3 px-3 text-center"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center justify-center gap-1.5">
                          {/* 1. View Bill Details & Line Items */}
                          <button
                            type="button"
                            onClick={() => setDetailsBill(b)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 shadow-2xs transition hover:bg-blue-600 hover:text-white hover:scale-105 active:scale-95 cursor-pointer"
                            title={`View Bill ${b.billNo} details & products`}
                            aria-label={`View ${b.billNo}`}
                          >
                            <Eye className="h-4 w-4" strokeWidth={2} />
                          </button>

                          {/* 2. Pay Bill Button */}
                          {b.balanceDue > 0 ? (
                            <button
                              type="button"
                              onClick={() => setPaymentBill(b)}
                              className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 shadow-2xs transition hover:bg-emerald-600 hover:text-white hover:scale-105 active:scale-95 cursor-pointer"
                              title={`Record payment (Due: ${formatCurrency(b.balanceDue)})`}
                              aria-label={`Pay ${b.billNo}`}
                            >
                              <DollarSign className="h-4 w-4" strokeWidth={2.25} />
                            </button>
                          ) : (
                            <span
                              title="Bill is fully settled"
                              aria-label="Settled"
                              className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 shadow-2xs opacity-80"
                            >
                              <CheckCircle2 className="h-4 w-4" strokeWidth={2} />
                            </span>
                          )}

                          {/* 3. Print Voucher */}
                          <button
                            type="button"
                            onClick={() => {
                              setDetailsBill(b);
                              setTimeout(() => window.print(), 300);
                            }}
                            className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 shadow-2xs transition hover:bg-indigo-600 hover:text-white hover:scale-105 active:scale-95 cursor-pointer"
                            title={`Print voucher for ${b.billNo}`}
                            aria-label={`Print ${b.billNo}`}
                          >
                            <Printer className="h-4 w-4" strokeWidth={2} />
                          </button>

                          {/* 4. Delete Bill */}
                          <button
                            type="button"
                            onClick={() => handleDeleteBill(b)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600 shadow-2xs transition hover:bg-rose-600 hover:text-white hover:scale-105 active:scale-95 cursor-pointer"
                            title={`Delete bill ${b.billNo}`}
                            aria-label={`Delete ${b.billNo}`}
                          >
                            <Trash2 className="h-4 w-4" strokeWidth={2} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={10} className="py-12 text-center">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                        <Search className="h-6 w-6" />
                      </div>
                      <p className="text-sm font-semibold text-slate-800">
                        No supplier bills found
                      </p>
                      <p className="text-xs text-slate-500 max-w-sm">
                        No records match your search &ldquo;{searchTerm}&rdquo; or the active filters.
                      </p>
                      <button
                        type="button"
                        onClick={handleResetFilters}
                        className="mt-2 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Clear Search & Filters
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payment Settlement Modal */}
      <SupplierPaymentModal
        bill={paymentBill}
        onClose={() => setPaymentBill(null)}
        onPaymentSuccess={handlePaymentSuccess}
      />

      {/* Bill Details & Product Management Modal */}
      <SupplierBillDetailsModal
        bill={detailsBill}
        onClose={() => setDetailsBill(null)}
        onPayBill={(b) => {
          setDetailsBill(null);
          setPaymentBill(b);
        }}
        onAddProductToBill={handleAddProductToBill}
        onRemoveProductFromBill={handleRemoveProductFromBill}
      />

      {/* Add New Supplier Bill Modal */}
      <AddSupplierBillModal
        isOpen={isAddBillOpen}
        onClose={() => setIsAddBillOpen(false)}
        onAddBill={handleAddBill}
      />

      {/* Record Supplier Advance Modal */}
      <RecordSupplierAdvanceModal
        isOpen={isAdvanceOpen}
        supplier={advanceSupplier}
        onClose={() => {
          setIsAdvanceOpen(false);
          setAdvanceSupplier(null);
        }}
        onSuccess={(updatedSup, advAmt) => {
          setNotification(
            `Successfully paid advance of ${formatCurrency(advAmt)} to supplier ${updatedSup.name}. New advance balance: ${formatCurrency(updatedSup.advanceBalance || 0)}.`
          );
          setTimeout(() => setNotification(null), 5000);
        }}
      />

      {/* Adjust Supplier Balance Modal */}
      <AdjustSupplierBalanceModal
        isOpen={isAdjustOpen}
        supplier={adjustSupplier}
        onClose={() => {
          setIsAdjustOpen(false);
          setAdjustSupplier(null);
        }}
        onSuccess={(updatedSup) => {
          setNotification(
            `Successfully adjusted supplier balance for ${updatedSup.name}. New opening balance: ${formatCurrency(updatedSup.openingBalance || 0)}.`
          );
          setTimeout(() => setNotification(null), 5000);
        }}
      />
    </div>
  );
}
