"use client";

import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FileCheck,
  FileSpreadsheet,
  FileUp,
  PackageCheck,
  Printer,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import ExportMenu from "@/components/common/ExportMenu";
import Pagination from "@/components/common/Pagination";
import StatCard from "@/components/common/StatCard";
import CancelGrnModal from "@/components/purchase/CancelGrnModal";
import GoodsReceivedFilterBar from "@/components/purchase/GoodsReceivedFilterBar";
import GoodsReceivedPageHeader from "@/components/purchase/GoodsReceivedPageHeader";
import GoodsReceivedTable from "@/components/purchase/GoodsReceivedTable";
import GrnDetailsModal from "@/components/purchase/GrnDetailsModal";
import ImportGoodsReceivedModal from "@/components/purchase/ImportGoodsReceivedModal";
import ReceiveGoodsModal from "@/components/purchase/ReceiveGoodsModal";
import {
  initialGoodsReceivedRecords,
  loadStoredGrnRecords,
  saveStoredGrnRecords,
  type GoodsReceivedRecord,
  type GrnStatus,
} from "@/data/goodsReceived";
import { initialPurchaseOrders, loadStoredPurchaseOrders, type PurchaseOrderRecord } from "@/data/purchaseOrders";
import { formatCurrency, formatNumber } from "@/lib/currency";
import { printGrnSlip } from "@/lib/printGrn";

interface ActionMessage {
  type: "success" | "error";
  text: string;
}

const PAGE_SIZE = 10;

export default function GoodsReceivedWorkspace() {
  const [records, setRecords] = useState<GoodsReceivedRecord[]>(initialGoodsReceivedRecords);
  const [orders, setOrders] = useState<PurchaseOrderRecord[]>(initialPurchaseOrders);

  useEffect(() => {
    const loadedGrns = loadStoredGrnRecords();
    if (loadedGrns && loadedGrns.length > 0) {
      setRecords(loadedGrns);
    }
    const loadedOrders = loadStoredPurchaseOrders();
    if (loadedOrders && loadedOrders.length > 0) {
      setOrders(loadedOrders);
    }

    function handleSync() {
      setRecords(loadStoredGrnRecords());
      setOrders(loadStoredPurchaseOrders());
    }
    window.addEventListener("erp_grn_records_updated", handleSync);
    return () => window.removeEventListener("erp_grn_records_updated", handleSync);
  }, []);
  const [isReceiveModalOpen, setIsReceiveModalOpen] = useState(false);
  const [receivePoId, setReceivePoId] = useState<string | null>(null);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [supplierId, setSupplierId] = useState("all");
  const [status, setStatus] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [viewingRecord, setViewingRecord] = useState<GoodsReceivedRecord | null>(null);
  const [cancellingRecord, setCancellingRecord] = useState<GoodsReceivedRecord | null>(null);
  const [actionMessage, setActionMessage] = useState<ActionMessage | null>(null);

  const isFiltered = supplierId !== "all" || status !== "all" || search.trim().length > 0;

  function showMessage(message: ActionMessage) {
    setActionMessage(message);
    window.setTimeout(() => setActionMessage(null), 3500);
  }

  // Filtered records in real-time
  const filteredRecords = useMemo(() => {
    const query = search.trim().toLowerCase();

    return records.filter((record) => {
      const matchesSupplier =
        supplierId.toLowerCase() === "all" || record.supplierId.toLowerCase() === supplierId.toLowerCase();
      const matchesStatus =
        status.toLowerCase() === "all" || record.status.toLowerCase() === status.toLowerCase();
      const matchesQuery =
        query.length === 0 ||
        record.grnNo.toLowerCase().includes(query) ||
        record.poNo.toLowerCase().includes(query) ||
        record.supplierName.toLowerCase().includes(query) ||
        record.warehouse.toLowerCase().includes(query) ||
        record.items.some((item) => item.name.toLowerCase().includes(query));

      return matchesSupplier && matchesStatus && matchesQuery;
    });
  }, [records, supplierId, status, search]);

  // Pagination calculation
  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / PAGE_SIZE));
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const visibleRecords = useMemo(() => {
    return filteredRecords.slice(startIndex, startIndex + PAGE_SIZE);
  }, [filteredRecords, startIndex]);

  // Statistics
  const totalCount = records.length;
  const receivedCount = records.filter((r) => r.status === "Received").length;
  const partialCount = records.filter((r) => r.status === "Partial").length;
  const pendingCount = records.filter((r) => r.status === "Pending").length;
  const totalReceivedValue = records
    .filter((r) => r.status !== "Cancelled")
    .reduce((sum, r) => sum + r.totalValue, 0);

  function handleReset() {
    setSearch("");
    setSupplierId("all");
    setStatus("all");
    setCurrentPage(1);
  }

  function handleSearchChange(val: string) {
    setSearch(val);
    setCurrentPage(1);
  }

  function handleSupplierChange(val: string) {
    setSupplierId(val);
    setCurrentPage(1);
  }

  function handleStatusChange(val: string) {
    setStatus(val);
    setCurrentPage(1);
  }

  function handleView(record: GoodsReceivedRecord) {
    setSelectedId(record.id);
    setViewingRecord(record);
  }

  function handlePrint(record: GoodsReceivedRecord) {
    setSelectedId(record.id);
    printGrnSlip(record);
    showMessage({ type: "success", text: `Printed voucher for ${record.grnNo}.` });
  }

  function handleDownload(record: GoodsReceivedRecord) {
    setSelectedId(record.id);
    printGrnSlip(record);
    showMessage({ type: "success", text: `Opened PDF print document for ${record.grnNo}.` });
  }

  function handleCancelClick(record: GoodsReceivedRecord) {
    setCancellingRecord(record);
  }

  function handleConfirmCancel(id: string) {
    const target = records.find((r) => r.id === id);
    const grnNo = target?.grnNo || "GRN";

    setRecords((current) => {
      const updated = current.map((item) =>
        item.id === id ? { ...item, status: "Cancelled" as GrnStatus } : item,
      );
      saveStoredGrnRecords(updated);
      return updated;
    });

    showMessage({ type: "success", text: `${grnNo} was marked as Cancelled.` });
  }

  function handleReceiveGoodsClick(poId?: string | null) {
    setOrders(loadStoredPurchaseOrders());
    setReceivePoId(poId || null);
    setIsReceiveModalOpen(true);
  }

  function handleReceiveRemaining(poNo: string) {
    const freshOrders = loadStoredPurchaseOrders();
    setOrders(freshOrders);
    const target = freshOrders.find((o) => o.poNo.toLowerCase() === poNo.toLowerCase());
    setReceivePoId(target?.id || null);
    setIsReceiveModalOpen(true);
  }

  function handleImportRecords(
    importedRecords: GoodsReceivedRecord[],
    stats: { total: number; added: number; updated: number }
  ) {
    setRecords((current) => {
      const map = new Map<string, GoodsReceivedRecord>();
      for (const r of current) map.set(r.id, r);
      for (const r of importedRecords) map.set(r.id, r);
      const merged = Array.from(map.values());
      saveStoredGrnRecords(merged);
      return merged;
    });
    showMessage({
      type: "success",
      text: `🎉 Imported ${stats.total} GRN vouchers — ${stats.added} new, ${stats.updated} updated in-place.`,
    });
  }

  function handlePrintList() {
    const title = "Goods Received List";
    const dataRows = filteredRecords.map((r, i) => [
      i + 1,
      r.grnNo,
      r.poNo,
      r.date,
      r.supplierName,
      `${r.itemsCount} items`,
      `৳${r.totalValue.toLocaleString("en-US")}`,
      r.status,
    ]);

    const thHtml = [
      "#",
      "GRN No.",
      "PO No.",
      "Date",
      "Supplier",
      "Items",
      "Total Value",
      "Status",
    ]
      .map(
        (header) =>
          `<th style="background:#f1f5f9;color:#475569;font-size:11px;font-weight:700;padding:8px 10px;border-bottom:2px solid #cbd5e1;text-align:left;">${header}</th>`,
      )
      .join("");

    const trHtml = dataRows
      .map(
        (row, idx) =>
          `<tr style="border-bottom:1px solid #e2e8f0;background:${idx % 2 === 0 ? "#ffffff" : "#f8fafc"};">` +
          row
            .map(
              (cell) =>
                `<td style="padding:8px 10px;font-size:11px;color:#1e293b;">${cell}</td>`,
            )
            .join("") +
          `</tr>`,
      )
      .join("");

    const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${title}</title>
  <style>
    @page { size: landscape; margin: 12mm; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; margin: 0; padding: 20px; color: #0f172a; }
    .header-bar { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid #2563eb; padding-bottom: 12px; margin-bottom: 16px; }
    .title { font-size: 20px; font-weight: 800; color: #0f172a; }
    .subtitle { font-size: 12px; color: #64748b; margin-top: 3px; }
    .meta { font-size: 11px; color: #475569; text-align: right; }
    table { width: 100%; border-collapse: collapse; margin-top: 10px; }
    .footer { margin-top: 20px; font-size: 10px; color: #94a3b8; text-align: center; border-top: 1px solid #e2e8f0; padding-top: 10px; }
  </style>
</head>
<body>
  <div class="header-bar">
    <div>
      <div class="title">PartsPro Automotive ERP</div>
      <div class="subtitle">Goods Received (GRN) Registry Report</div>
    </div>
    <div class="meta">
      <div><strong>Report Date:</strong> ${new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}</div>
      <div><strong>Total Records:</strong> ${filteredRecords.length}</div>
    </div>
  </div>
  <table>
    <thead><tr>${thHtml}</tr></thead>
    <tbody>${trHtml}</tbody>
  </table>
  <div class="footer">
    PartsPro ERP &bull; Goods Received Report &bull; Confidential
  </div>
</body>
</html>`;

    let iframe = document.getElementById("__print_grn_list_iframe__") as HTMLIFrameElement;
    if (!iframe) {
      iframe = document.createElement("iframe");
      iframe.id = "__print_grn_list_iframe__";
      iframe.style.position = "fixed";
      iframe.style.top = "-9999px";
      iframe.style.left = "-9999px";
      iframe.style.width = "0";
      iframe.style.height = "0";
      iframe.style.border = "none";
      document.body.appendChild(iframe);
    }

    const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
    if (iframeDoc && iframe.contentWindow) {
      iframeDoc.open();
      iframeDoc.write(html);
      iframeDoc.close();

      setTimeout(() => {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      }, 400);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <GoodsReceivedPageHeader onReceiveGoodsClick={handleReceiveGoodsClick} />

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard
          label="Total GRNs"
          value={formatNumber(totalCount)}
          icon={FileSpreadsheet}
          iconClassName="bg-blue-500 text-white"
          trend={{ direction: "up", value: `${totalCount} records`, sentiment: "good" }}
          onClick={() => {
            setStatus("all");
            setSupplierId("all");
            setSearch("");
            document.getElementById("goods-received-table")?.scrollIntoView({ behavior: "smooth" });
          }}
          title="Click to view all GRN records"
        />
        <StatCard
          label="Fully Received"
          value={formatNumber(receivedCount)}
          icon={PackageCheck}
          iconClassName="bg-emerald-500 text-white"
          trend={{ direction: "up", value: "Verified in stock", sentiment: "good" }}
          onClick={() => {
            setStatus("Received");
            setSupplierId("all");
            setSearch("");
            document.getElementById("goods-received-table")?.scrollIntoView({ behavior: "smooth" });
          }}
          title="Click to filter by fully Received goods"
        />
        <StatCard
          label="Partially Received"
          value={formatNumber(partialCount)}
          icon={Clock}
          iconClassName="bg-amber-500 text-white"
          trend={{ direction: "down", value: "Awaiting balance", sentiment: "bad" }}
          onClick={() => {
            setStatus("Partial");
            setSupplierId("all");
            setSearch("");
            document.getElementById("goods-received-table")?.scrollIntoView({ behavior: "smooth" });
          }}
          title="Click to filter by Partially Received shipments"
        />
        <StatCard
          label="Pending GRNs"
          value={formatNumber(pendingCount)}
          icon={Truck}
          iconClassName="bg-indigo-500 text-white"
          trend={{ direction: "up", value: "In transit", sentiment: "good" }}
          onClick={() => {
            setStatus("Pending");
            setSupplierId("all");
            setSearch("");
            document.getElementById("goods-received-table")?.scrollIntoView({ behavior: "smooth" });
          }}
          title="Click to filter by Pending GRNs"
        />
        <StatCard
          label="Total Received Value"
          value={formatCurrency(totalReceivedValue)}
          icon={ShoppingBag}
          iconClassName="bg-purple-500 text-white"
          trend={{ direction: "up", value: "Inventory value", sentiment: "good" }}
          onClick={() => {
            setStatus("all");
            setSupplierId("all");
            setSearch("");
            document.getElementById("goods-received-table")?.scrollIntoView({ behavior: "smooth" });
          }}
          title="Click to view all received inventory value"
        />
      </div>

      {/* Filter Bar */}
      <GoodsReceivedFilterBar
        search={search}
        onSearchChange={handleSearchChange}
        fromDate={fromDate}
        onFromDateChange={setFromDate}
        toDate={toDate}
        onToDateChange={setToDate}
        supplierId={supplierId}
        onSupplierChange={handleSupplierChange}
        status={status}
        onStatusChange={handleStatusChange}
        onReset={handleReset}
        isFiltered={isFiltered}
      />

      {/* Toast Notification */}
      {actionMessage && (
        <div
          role={actionMessage.type === "error" ? "alert" : "status"}
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-2xl px-5 py-3 text-sm font-semibold text-white shadow-2xl backdrop-blur animate-in fade-in slide-in-from-bottom-5 ${
            actionMessage.type === "success" ? "bg-slate-900/95" : "bg-rose-900/95"
          }`}
        >
          {actionMessage.type === "success" ? (
            <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" strokeWidth={2.5} />
          ) : (
            <AlertCircle className="h-5 w-5 text-rose-400 shrink-0" strokeWidth={2.5} />
          )}
          <span>{actionMessage.text}</span>
        </div>
      )}

      {/* Main Table Card */}
      <div id="goods-received-table" className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <Truck className="h-5 w-5 text-blue-600" strokeWidth={2} />
              Goods Received List
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Review verified goods receipt notes, quantities delivered, and inventory additions
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <ExportMenu
              filename="goods-received-registry.csv"
              title="Goods Received Note Registry Report"
              getCsvRows={() => [
                ["#", "GRN No.", "PO No.", "Date", "Supplier", "Items Count", "Total Value (৳)", "Status", "Warehouse"],
                ...filteredRecords.map((record, index) => [
                  index + 1,
                  record.grnNo,
                  record.poNo,
                  record.date,
                  record.supplierName,
                  record.itemsCount,
                  record.totalValue,
                  record.status,
                  record.warehouse,
                ]),
              ]}
              onExported={(format) =>
                showMessage({
                  type: "success",
                  text: `Exported ${filteredRecords.length} GRN records as ${format}.`,
                })
              }
            />

            <button
              type="button"
              onClick={() => setIsImportModalOpen(true)}
              className="flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 shadow-sm transition hover:bg-blue-100 active:scale-95 cursor-pointer"
            >
              <FileUp className="h-4 w-4" strokeWidth={2} />
              Import Excel
            </button>

            <button
              type="button"
              onClick={handlePrintList}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 active:scale-95 cursor-pointer"
            >
              <Printer className="h-4 w-4 text-slate-500" strokeWidth={2} />
              Print
            </button>
          </div>
        </div>

        {/* Goods Received Table */}
        <div className="mt-4">
          <GoodsReceivedTable
            records={visibleRecords}
            selectedId={selectedId}
            startIndex={startIndex + 1}
            onView={handleView}
            onPrint={handlePrint}
            onDownload={handleDownload}
            onCancel={handleCancelClick}
          />
        </div>

        {/* Interactive Pagination */}
        <div className="mt-4">
          <Pagination
            currentPage={currentPage}
            onPageChange={(page) => setCurrentPage(page)}
            visibleCount={visibleRecords.length}
            totalCount={filteredRecords.length}
            totalPages={totalPages}
            itemLabel="records"
            startIndex={startIndex + 1}
          />
        </div>
      </div>

      {/* GRN Details Modal */}
      <GrnDetailsModal
        isOpen={viewingRecord !== null}
        record={viewingRecord}
        onClose={() => setViewingRecord(null)}
        onCancel={handleCancelClick}
        onReceiveRemaining={handleReceiveRemaining}
      />

      {/* Cancel GRN Confirmation Modal */}
      <CancelGrnModal
        isOpen={cancellingRecord !== null}
        record={cancellingRecord}
        onClose={() => setCancellingRecord(null)}
        onConfirmCancel={handleConfirmCancel}
      />

      {/* Import GRN from Excel Modal */}
      <ImportGoodsReceivedModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        existingRecords={records}
        onImportRecords={handleImportRecords}
      />

      {/* Receive Goods (GRN) Creation Modal */}
      <ReceiveGoodsModal
        isOpen={isReceiveModalOpen}
        onClose={() => {
          setIsReceiveModalOpen(false);
          setReceivePoId(null);
        }}
        orders={orders}
        initialSelectedPoId={receivePoId}
        onReceiveSuccess={(poNo, newStatus, updatedOrders) => {
          setRecords(loadStoredGrnRecords());
          setOrders(loadStoredPurchaseOrders());
          showMessage({
            type: "success",
            text: `🎉 Successfully received goods for ${poNo}! (Status: ${newStatus})`,
          });
        }}
      />
    </div>
  );
}
