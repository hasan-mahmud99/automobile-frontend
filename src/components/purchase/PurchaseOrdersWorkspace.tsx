"use client";

import {
  CheckCircle2,
  Clock,
  Download,
  FileCheck,
  FileSpreadsheet,
  FileText,
  Package,
  Plus,
  ShoppingBag,
  Truck,
  Upload,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import StatCard from "@/components/common/StatCard";
import CreatePurchaseOrderModal from "@/components/purchase/CreatePurchaseOrderModal";
import DeleteOrderModal from "@/components/purchase/DeleteOrderModal";
import EditPurchaseOrderModal from "@/components/purchase/EditPurchaseOrderModal";
import ImportPurchaseOrdersModal from "@/components/purchase/ImportPurchaseOrdersModal";
import PurchaseOrderDetailsModal from "@/components/purchase/PurchaseOrderDetailsModal";
import PurchaseOrdersFilterBar from "@/components/purchase/PurchaseOrdersFilterBar";
import PurchaseOrdersTable from "@/components/purchase/PurchaseOrdersTable";
import ReceiveGoodsModal from "@/components/purchase/ReceiveGoodsModal";
import {
  computePoTotal,
  initialPurchaseOrders,
  loadStoredPurchaseOrders,
  saveStoredPurchaseOrders,
  type PurchaseOrderRecord,
} from "@/data/purchaseOrders";
import { downloadSamplePurchaseOrdersExcel, printPurchaseOrdersTablePdf } from "@/lib/purchaseExcel";
import { formatCurrency, formatNumber } from "@/lib/currency";

export default function PurchaseOrdersWorkspace() {
  const [orders, setOrders] = useState<PurchaseOrderRecord[]>(initialPurchaseOrders);

  useEffect(() => {
    const loaded = loadStoredPurchaseOrders();
    if (loaded && loaded.length > 0) {
      setOrders(loaded);
    }

    function handleSync() {
      setOrders(loadStoredPurchaseOrders());
    }
    window.addEventListener("erp_purchase_orders_updated", handleSync);
    return () => window.removeEventListener("erp_purchase_orders_updated", handleSync);
  }, []);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [supplierId, setSupplierId] = useState("all");
  const [selectedPo, setSelectedPo] = useState<PurchaseOrderRecord | null>(null);
  const [editingPo, setEditingPo] = useState<PurchaseOrderRecord | null>(null);
  const [deletingPo, setDeletingPo] = useState<PurchaseOrderRecord | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isReceiveModalOpen, setIsReceiveModalOpen] = useState(false);
  const [receivePoId, setReceivePoId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const isFiltered = status !== "all" || supplierId !== "all" || search.trim().length > 0;

  function showToast(msg: string) {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  }

  // Filtered orders based on search, status, and supplier
  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();

    return orders.filter((po) => {
      const matchStatus =
        status.toLowerCase() === "all" || po.status.toLowerCase() === status.toLowerCase();
      const matchSupplier =
        supplierId.toLowerCase() === "all" || po.supplierId.toLowerCase() === supplierId.toLowerCase();
      const matchSearch =
        !q ||
        po.poNo.toLowerCase().includes(q) ||
        po.supplierName.toLowerCase().includes(q) ||
        po.status.toLowerCase().includes(q) ||
        po.poDate.toLowerCase().includes(q) ||
        po.expectedDelivery.toLowerCase().includes(q) ||
        (po.warehouse && po.warehouse.toLowerCase().includes(q)) ||
        po.lines.some(
          (l) => l.name.toLowerCase().includes(q) || l.code.toLowerCase().includes(q),
        );

      return matchStatus && matchSupplier && matchSearch;
    });
  }, [orders, search, status, supplierId]);

  // Statistics
  const totalCount = orders.length;
  const approvedCount = orders.filter((o) => o.status === "Approved").length;
  const pendingCount = orders.filter((o) => o.status === "Pending").length;
  const partiallyReceivedCount = orders.filter((o) => o.status === "Partially Received").length;
  const totalValue = orders.reduce((sum, o) => sum + computePoTotal(o.lines), 0);

  function handleConfirmDelete(id: string) {
    const target = orders.find((o) => o.id === id);
    const poNo = target?.poNo || "order";

    setOrders((current) => {
      const updated = current.filter((o) => o.id !== id);
      saveStoredPurchaseOrders(updated);
      return updated;
    });
    showToast(`Purchase order ${poNo} deleted.`);
  }

  function handleSaveEdit(updatedPo: PurchaseOrderRecord) {
    setOrders((current) => {
      const updated = current.map((o) => (o.id === updatedPo.id ? updatedPo : o));
      saveStoredPurchaseOrders(updated);
      return updated;
    });
    showToast(`🎉 Purchase order ${updatedPo.poNo} updated successfully!`);
  }

  function handleCreateOrder(newOrder: PurchaseOrderRecord) {
    setOrders((current) => {
      const updated = [newOrder, ...current];
      saveStoredPurchaseOrders(updated);
      return updated;
    });
    showToast(`🎉 Purchase order ${newOrder.poNo} created successfully!`);
  }

  function handleImportOrders(
    importedOrders: PurchaseOrderRecord[],
    stats: { total: number; added: number; updated: number }
  ) {
    const updatedList = [...orders];
    let updatedCount = 0;
    let addedCount = 0;

    for (const newPo of importedOrders) {
      const key = newPo.poNo.trim().toLowerCase();
      const existingIdx = updatedList.findIndex((o) => o.poNo.trim().toLowerCase() === key);
      if (existingIdx !== -1) {
        const existingPo = updatedList[existingIdx];
        const mergedLines = existingPo.lines.map((l) => ({ ...l }));

        for (const newLine of newPo.lines) {
          const lCode = (newLine.code || "").trim().toLowerCase();
          const lName = (newLine.name || "").trim().toLowerCase();
          const lPid = (newLine.productId || "").trim().toLowerCase();

          const lineIdx = mergedLines.findIndex((l) => {
            const exCode = (l.code || "").trim().toLowerCase();
            const exName = (l.name || "").trim().toLowerCase();
            const exPid = (l.productId || "").trim().toLowerCase();
            return (
              (lCode && exCode && lCode === exCode) ||
              (lName && exName && lName === exName) ||
              (lPid && exPid && lPid === exPid)
            );
          });

          if (lineIdx !== -1) {
            // ONLY UPDATE THIS PRODUCT VALUE
            mergedLines[lineIdx] = {
              ...mergedLines[lineIdx],
              ...newLine,
            };
          } else {
            mergedLines.push(newLine);
          }
        }

        updatedList[existingIdx] = {
          ...existingPo,
          ...newPo,
          id: existingPo.id,
          lines: mergedLines,
        };
        updatedCount++;
      } else {
        updatedList.unshift(newPo);
        addedCount++;
      }
    }

    setOrders(updatedList);
    saveStoredPurchaseOrders(updatedList);
    showToast(
      `🎉 Excel import complete! ${updatedCount} orders updated in-place, ${addedCount} new orders added.`
    );
  }

  function handleResetFilters() {
    setSearch("");
    setStatus("all");
    setSupplierId("all");
  }

  function handleExported(format: "CSV" | "PDF") {
    if (format === "PDF") {
      printPurchaseOrdersTablePdf(filteredOrders);
    }
    showToast(`Exported ${filteredOrders.length} purchase orders as ${format}.`);
  }

  return (
    <div className="relative flex flex-col gap-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-2xl bg-slate-900/95 px-5 py-3 text-sm font-semibold text-white shadow-2xl backdrop-blur animate-in fade-in slide-in-from-bottom-5">
          <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" strokeWidth={2.5} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Purchase Orders
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Track purchase orders, review approval status, and manage incoming shipments
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => printPurchaseOrdersTablePdf(filteredOrders)}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-700 shadow-2xs transition hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 cursor-pointer"
            title="Export or print Purchase Orders Table as PDF"
          >
            <FileText className="h-4 w-4 text-rose-500" />
            <span>Export PDF</span>
          </button>

          <button
            type="button"
            onClick={() => setIsImportModalOpen(true)}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50 cursor-pointer"
            title="Upload Excel file to automatically update the purchase table"
          >
            <Upload className="h-4 w-4 text-blue-600" />
            <span>Import</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setReceivePoId(null);
              setIsReceiveModalOpen(true);
            }}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50 active:scale-95 cursor-pointer"
          >
            <Truck className="h-4 w-4 text-emerald-600" />
            <span>Goods Received</span>
          </button>

          <button
            type="button"
            onClick={() => setIsCreateModalOpen(true)}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-200 transition hover:bg-blue-700 active:scale-95 cursor-pointer"
          >
            <Plus className="h-4 w-4" strokeWidth={2.5} />
            <span>Create Purchase Order</span>
          </button>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard
          label="Total Orders"
          value={formatNumber(totalCount)}
          icon={FileSpreadsheet}
          iconClassName="bg-blue-500 text-white"
          trend={{ direction: "up", value: `${totalCount} total`, sentiment: "good" }}
          onClick={() => {
            setStatus("all");
            setSupplierId("all");
            setSearch("");
            document.getElementById("purchase-orders-table")?.scrollIntoView({ behavior: "smooth" });
          }}
          title="Click to view all purchase orders"
        />
        <StatCard
          label="Approved POs"
          value={formatNumber(approvedCount)}
          icon={FileCheck}
          iconClassName="bg-emerald-500 text-white"
          trend={{ direction: "up", value: "Ready to receive", sentiment: "good" }}
          onClick={() => {
            setStatus("Approved");
            setSupplierId("all");
            setSearch("");
            document.getElementById("purchase-orders-table")?.scrollIntoView({ behavior: "smooth" });
          }}
          title="Click to filter by Approved purchase orders"
        />
        <StatCard
          label="Pending Approval"
          value={formatNumber(pendingCount)}
          icon={Clock}
          iconClassName="bg-amber-500 text-white"
          trend={{ direction: "down", value: "Needs review", sentiment: "bad" }}
          onClick={() => {
            setStatus("Pending");
            setSupplierId("all");
            setSearch("");
            document.getElementById("purchase-orders-table")?.scrollIntoView({ behavior: "smooth" });
          }}
          title="Click to filter by Pending Approval orders"
        />
        <StatCard
          label="Partially Received"
          value={formatNumber(partiallyReceivedCount)}
          icon={Truck}
          iconClassName="bg-indigo-500 text-white"
          trend={{ direction: "up", value: "In progress", sentiment: "good" }}
          onClick={() => {
            setStatus("Partially Received");
            setSupplierId("all");
            setSearch("");
            document.getElementById("purchase-orders-table")?.scrollIntoView({ behavior: "smooth" });
          }}
          title="Click to filter by Partially Received orders"
        />
        <StatCard
          label="Total Order Value"
          value={formatCurrency(totalValue)}
          icon={ShoppingBag}
          iconClassName="bg-purple-500 text-white"
          trend={{ direction: "up", value: "Commitments", sentiment: "good" }}
          onClick={() => {
            setStatus("all");
            setSupplierId("all");
            setSearch("");
            document.getElementById("purchase-orders-table")?.scrollIntoView({ behavior: "smooth" });
          }}
          title="Click to view total purchase commitments"
        />
      </div>

      {/* Filter Bar */}
      <PurchaseOrdersFilterBar
        search={search}
        onSearchChange={setSearch}
        status={status}
        onStatusChange={setStatus}
        supplierId={supplierId}
        onSupplierChange={setSupplierId}
        orders={filteredOrders}
        onReset={handleResetFilters}
        isFiltered={isFiltered}
        onExported={handleExported}
      />

      {/* Purchase Orders Table */}
      <div id="purchase-orders-table">
        <PurchaseOrdersTable
          orders={filteredOrders}
          onView={(po) => setSelectedPo(po)}
          onEdit={(po) => setEditingPo(po)}
          onDelete={(po) => setDeletingPo(po)}
          onCreateClick={() => setIsCreateModalOpen(true)}
          onReceive={(po) => {
            setReceivePoId(po.id);
            setIsReceiveModalOpen(true);
          }}
        />
      </div>

      {/* Import Purchase Orders Modal */}
      <ImportPurchaseOrdersModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        existingOrders={orders}
        onImportOrders={handleImportOrders}
      />

      {/* Create Purchase Order Modal */}
      <CreatePurchaseOrderModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreateOrder={handleCreateOrder}
      />

      {/* Receive Goods (GRN) Modal */}
      <ReceiveGoodsModal
        isOpen={isReceiveModalOpen}
        onClose={() => {
          setIsReceiveModalOpen(false);
          setReceivePoId(null);
        }}
        orders={orders}
        initialSelectedPoId={receivePoId}
        onReceiveSuccess={(poNo, newStatus, updatedOrders) => {
          setOrders(updatedOrders);
          showToast(`🚚 Goods received for ${poNo}! Status updated to ${newStatus}.`);
        }}
      />

      {/* Purchase Order Details Modal */}
      <PurchaseOrderDetailsModal
        po={selectedPo}
        onClose={() => setSelectedPo(null)}
        onEditOrder={(po) => {
          setSelectedPo(null);
          setEditingPo(po);
        }}
        onReceiveStock={(po) => {
          setSelectedPo(null);
          setReceivePoId(po.id);
          setIsReceiveModalOpen(true);
        }}
      />

      {/* Edit Purchase Order Modal */}
      <EditPurchaseOrderModal
        isOpen={editingPo !== null}
        po={editingPo}
        onClose={() => setEditingPo(null)}
        onSave={handleSaveEdit}
      />

      {/* Delete Confirmation Modal */}
      <DeleteOrderModal
        isOpen={deletingPo !== null}
        po={deletingPo}
        onClose={() => setDeletingPo(null)}
        onConfirmDelete={handleConfirmDelete}
      />
    </div>
  );
}
