"use client";

import { useState, useRef, type ChangeEvent, type DragEvent } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Loader2,
  Package,
  RefreshCw,
  Truck,
  Upload,
  X,
} from "lucide-react";
import type { PurchaseOrderRecord } from "@/data/purchaseOrders";
import {
  downloadSamplePurchaseOrdersExcel,
  parsePurchaseOrdersFile,
  type ParsedPurchaseImport,
  type ParsedPurchaseOrderGroup,
} from "@/lib/purchaseExcel";
import { formatCurrency } from "@/lib/currency";

interface ImportPurchaseOrdersModalProps {
  isOpen: boolean;
  onClose: () => void;
  existingOrders: PurchaseOrderRecord[];
  onImportOrders: (
    importedOrders: PurchaseOrderRecord[],
    stats: { total: number; added: number; updated: number }
  ) => void;
}

export default function ImportPurchaseOrdersModal({
  isOpen,
  onClose,
  existingOrders,
  onImportOrders,
}: ImportPurchaseOrdersModalProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [parsedData, setParsedData] = useState<ParsedPurchaseImport | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  function handleReset() {
    setSelectedFile(null);
    setParsedData(null);
    setParseError(null);
    setIsParsing(false);
    setIsSubmitting(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function handleClose() {
    handleReset();
    onClose();
  }

  async function processFile(file: File) {
    if (!file) return;

    const validExtensions = [".xlsx", ".xls", ".csv"];
    const ext = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();
    if (!validExtensions.includes(ext)) {
      setParseError("Please select a valid Excel (.xlsx, .xls) or CSV (.csv) file.");
      return;
    }

    setSelectedFile(file);
    setIsParsing(true);
    setParseError(null);
    setParsedData(null);

    try {
      const result = await parsePurchaseOrdersFile(file, existingOrders);
      setParsedData(result);
    } catch (err: any) {
      console.error("Purchase Excel parse error:", err);
      setParseError(err.message || "Failed to read or parse the purchase orders spreadsheet.");
    } finally {
      setIsParsing(false);
    }
  }

  function handleFileInputChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  }

  function handleDragOver(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragOver(true);
  }

  function handleDragLeave(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragOver(false);
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  }

  function handleConfirmImport() {
    if (!parsedData || parsedData.ordersToImport.length === 0) return;

    setIsSubmitting(true);
    try {
      onImportOrders(parsedData.ordersToImport, {
        total: parsedData.ordersToImport.length,
        added: parsedData.newOrdersCount,
        updated: parsedData.updateOrdersCount,
      });
      handleClose();
    } catch (err: any) {
      setParseError(err.message || "Failed to save imported purchase orders.");
      setIsSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl animate-in zoom-in-95 duration-200"
        role="dialog"
        aria-modal="true"
        aria-labelledby="import-purchase-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
              <FileSpreadsheet className="h-5 w-5" strokeWidth={2} />
            </span>
            <div>
              <h2 id="import-purchase-title" className="text-base font-bold text-slate-900 sm:text-lg">
                Import Purchase Orders from Excel
              </h2>
              <p className="text-xs text-slate-500">
                Upload .xlsx, .xls, or .csv spreadsheet to automatically update the purchase orders table
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={downloadSamplePurchaseOrdersExcel}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 transition cursor-pointer"
              title="Download sample Excel template with guidelines"
            >
              <Download className="h-3.5 w-3.5 text-emerald-600" />
              <span>Sample Template (.xlsx)</span>
            </button>
            <button
              type="button"
              onClick={handleClose}
              className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-200/60 hover:text-slate-600 transition cursor-pointer"
              aria-label="Close dialog"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {/* File Picker / Drag & Drop Zone */}
          {!parsedData && (
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition cursor-pointer ${
                isDragOver
                  ? "border-blue-500 bg-blue-50/60"
                  : "border-slate-300 bg-slate-50/50 hover:border-blue-400 hover:bg-slate-50"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleFileInputChange}
                className="hidden"
                aria-label="Upload Purchase Orders File"
              />

              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100/70 text-blue-600 mb-3 shadow-inner">
                {isParsing ? (
                  <Loader2 className="h-7 w-7 animate-spin" />
                ) : (
                  <Upload className="h-7 w-7" strokeWidth={2} />
                )}
              </div>

              <p className="text-sm font-bold text-slate-900">
                {isParsing ? "Reading & analyzing spreadsheet..." : "Drag & drop your Excel file here, or browse"}
              </p>
              <p className="mt-1 text-xs text-slate-500 max-w-sm">
                Supports Excel (.xlsx, .xls) and CSV (.csv). Automatic PO grouping and in-place update by PO Number.
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    fileInputRef.current?.click();
                  }}
                  className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 transition"
                >
                  Choose File
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    downloadSamplePurchaseOrdersExcel();
                  }}
                  className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition shadow-2xs"
                >
                  Download Sample Template (.xlsx)
                </button>
              </div>
            </div>
          )}

          {/* Error Message */}
          {parseError && (
            <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800">
              <AlertCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-bold">Error Processing File</p>
                <p className="mt-0.5">{parseError}</p>
                <button
                  type="button"
                  onClick={handleReset}
                  className="mt-2 font-semibold underline hover:text-rose-950"
                >
                  Try another file
                </button>
              </div>
            </div>
          )}

          {/* Parsed Preview Section */}
          {parsedData && (
            <div className="space-y-4">
              {/* Summary Strip */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 font-bold shrink-0">
                    <Check className="h-5 w-5" strokeWidth={3} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900 truncate max-w-md">
                      {parsedData.fileName}
                    </p>
                    <p className="text-xs text-slate-500">
                      {parsedData.validRowsCount} raw item rows grouped into{" "}
                      <strong>{parsedData.parsedOrders.length} purchase orders</strong>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition shadow-2xs cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5 text-slate-500" />
                    <span>Upload Different File</span>
                  </button>
                </div>
              </div>

              {/* Metrics Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-2xs">
                  <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                    Total Orders
                  </p>
                  <p className="text-lg font-bold text-slate-900 mt-1">
                    {parsedData.parsedOrders.length}
                  </p>
                </div>

                <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3 shadow-2xs">
                  <p className="text-[11px] font-semibold text-emerald-700 uppercase tracking-wider">
                    New Orders
                  </p>
                  <p className="text-lg font-bold text-emerald-700 mt-1">
                    {parsedData.newOrdersCount}
                  </p>
                </div>

                <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-3 shadow-2xs">
                  <p className="text-[11px] font-semibold text-blue-700 uppercase tracking-wider">
                    Existing (Merge &amp; Update)
                  </p>
                  <p className="text-lg font-bold text-blue-700 mt-1">
                    {parsedData.updateOrdersCount}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-2xs">
                  <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                    Total Order Value
                  </p>
                  <p className="text-lg font-bold text-slate-900 mt-1">
                    {formatCurrency(
                      parsedData.parsedOrders.reduce((sum, o) => sum + o.totalAmount, 0)
                    )}
                  </p>
                </div>
              </div>

              {/* Table Preview */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                    Orders Preview ({parsedData.parsedOrders.length})
                  </h3>
                  <span className="text-[11px] text-slate-400">
                    Matching PO numbers will update in-place without duplicates
                  </span>
                </div>

                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
                  <div className="max-h-64 overflow-y-auto">
                    <table className="w-full border-collapse text-left text-xs">
                      <thead className="sticky top-0 bg-slate-50/95 backdrop-blur-xs text-slate-600 font-semibold border-b border-slate-200">
                        <tr>
                          <th className="py-2.5 pl-3 pr-2">PO Number</th>
                          <th className="py-2.5 px-2">Supplier</th>
                          <th className="py-2.5 px-2">Dates</th>
                          <th className="py-2.5 px-2">Warehouse</th>
                          <th className="py-2.5 px-2 text-center">Items / Qty</th>
                          <th className="py-2.5 px-2 text-right">Total Amount</th>
                          <th className="py-2.5 px-2 text-center">Status</th>
                          <th className="py-2.5 pr-3 pl-2 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {parsedData.parsedOrders.map((order, idx) => (
                          <tr
                            key={order.poNo + idx}
                            className={`transition hover:bg-slate-50/80 ${
                              order.isExisting ? "bg-blue-50/20" : ""
                            }`}
                          >
                            <td className="py-2 pl-3 pr-2 font-mono font-bold text-slate-900">
                              {order.poNo}
                            </td>
                            <td className="py-2 px-2 font-medium text-slate-800 max-w-[150px] truncate">
                              {order.supplierName}
                            </td>
                            <td className="py-2 px-2 text-slate-600 whitespace-nowrap">
                              <div>{order.poDate}</div>
                              <div className="text-[10px] text-slate-400">
                                Due: {order.expectedDelivery}
                              </div>
                            </td>
                            <td className="py-2 px-2 text-slate-600 max-w-[120px] truncate">
                              {order.warehouse}
                            </td>
                            <td className="py-2 px-2 text-center text-slate-700">
                              <span className="font-semibold">{order.itemCount}</span> items (
                              {order.totalQty})
                            </td>
                            <td className="py-2 px-2 text-right font-bold text-slate-900 whitespace-nowrap">
                              {formatCurrency(order.totalAmount)}
                            </td>
                            <td className="py-2 px-2 text-center">
                              <span
                                className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  order.status === "Approved"
                                    ? "bg-emerald-100 text-emerald-800"
                                    : order.status === "Pending"
                                    ? "bg-amber-100 text-amber-800"
                                    : "bg-blue-100 text-blue-800"
                                }`}
                              >
                                {order.status}
                              </span>
                            </td>
                            <td className="py-2 pr-3 pl-2 text-right">
                              {order.isExisting ? (
                                <span className="inline-flex items-center gap-1 rounded-md bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-700">
                                  Update in-place
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                                  New Order
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/70 px-5 py-3.5 sm:px-6">
          <div className="text-xs text-slate-500">
            {parsedData ? (
              <span>
                Ready to import: <strong>{parsedData.ordersToImport.length} purchase orders</strong>{" "}
                ({parsedData.newOrdersCount} new, {parsedData.updateOrdersCount} update in-place)
              </span>
            ) : (
              <span>Template includes pre-filled bike spare parts purchase orders</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition shadow-2xs cursor-pointer"
            >
              Cancel
            </button>

            {parsedData && (
              <button
                type="button"
                onClick={handleConfirmImport}
                disabled={isSubmitting || parsedData.ordersToImport.length === 0}
                className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 transition disabled:opacity-60 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Importing...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" strokeWidth={2.5} />
                    <span>Import {parsedData.ordersToImport.length} Orders</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
