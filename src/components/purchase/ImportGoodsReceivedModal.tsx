"use client";

import {
  AlertCircle,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  FileSpreadsheet,
  FileText,
  Loader2,
  PackageCheck,
  RefreshCw,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { useState, type ChangeEvent, type DragEvent } from "react";
import type { GoodsReceivedRecord } from "@/data/goodsReceived";
import { formatCurrency } from "@/lib/currency";
import {
  downloadSampleGoodsReceivedExcel,
  parseGoodsReceivedFile,
  type GrnImportResult,
} from "@/lib/goodsReceivedExcel";

interface ImportGoodsReceivedModalProps {
  isOpen: boolean;
  onClose: () => void;
  existingRecords: GoodsReceivedRecord[];
  onImportRecords: (
    importedRecords: GoodsReceivedRecord[],
    stats: { total: number; added: number; updated: number }
  ) => void;
}

export default function ImportGoodsReceivedModal({
  isOpen,
  onClose,
  existingRecords,
  onImportRecords,
}: ImportGoodsReceivedModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [parsedData, setParsedData] = useState<GrnImportResult | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [expandedGrn, setExpandedGrn] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fileInputKey, setFileInputKey] = useState(0);

  if (!isOpen) return null;

  function handleClose() {
    setFile(null);
    setParseError(null);
    setParsedData(null);
    setIsParsing(false);
    setIsSubmitting(false);
    setExpandedGrn(null);
    setFileInputKey((k) => k + 1);
    onClose();
  }

  async function processFile(uploadedFile: File) {
    const validExtensions = [".xlsx", ".xls", ".csv"];
    const extension = uploadedFile.name.substring(uploadedFile.name.lastIndexOf(".")).toLowerCase();

    if (!validExtensions.includes(extension)) {
      setParseError("Invalid file type. Please upload a valid .xlsx, .xls, or .csv spreadsheet.");
      setFileInputKey((k) => k + 1);
      return;
    }

    setFile(uploadedFile);
    setIsParsing(true);
    setParseError(null);
    setParsedData(null);

    try {
      const result = await parseGoodsReceivedFile(uploadedFile, existingRecords);
      setParsedData(result);
    } catch (err: any) {
      console.error("Error parsing goods received file:", err);
      setParseError(err?.message || "Failed to parse spreadsheet. Please check the file format and try again.");
      setParsedData(null);
    } finally {
      setIsParsing(false);
      // Reset input key so the same file can be re-selected
      setFileInputKey((k) => k + 1);
    }
  }

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0];
    if (selected) {
      processFile(selected);
    }
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragOver(false);
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) {
      processFile(dropped);
    }
  }

  function handleConfirmImport() {
    if (!parsedData || parsedData.recordsToImport.length === 0) return;

    setIsSubmitting(true);
    try {
      onImportRecords(parsedData.recordsToImport, {
        total: parsedData.recordsToImport.length,
        added: parsedData.newGrnCount,
        updated: parsedData.updateGrnCount,
      });
      handleClose();
    } catch (err: any) {
      setParseError(err.message || "Failed to save imported goods received records.");
      setIsSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl animate-in zoom-in-95 duration-200"
        role="dialog"
        aria-modal="true"
        aria-labelledby="import-grn-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
              <FileSpreadsheet className="h-5 w-5" strokeWidth={2} />
            </span>
            <div>
              <h2 id="import-grn-title" className="text-base font-bold text-slate-900 sm:text-lg">
                Import Goods Received from Excel
              </h2>
              <p className="text-xs text-slate-500">
                Upload .xlsx, .xls, or .csv spreadsheet to automatically update the Goods Received table
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={downloadSampleGoodsReceivedExcel}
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

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {/* File Upload Zone */}
          {!parsedData && (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragOver(true);
              }}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={handleDrop}
              className={`relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition ${
                isDragOver
                  ? "border-blue-500 bg-blue-50/60"
                  : "border-slate-200 bg-slate-50/40 hover:border-blue-400 hover:bg-slate-50/80"
              }`}
            >
              {/* Parsing overlay */}
              {isParsing && (
                <div className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-white/80 backdrop-blur-sm z-10">
                  <Loader2 className="h-8 w-8 animate-spin text-blue-600 mb-2" />
                  <p className="text-xs font-semibold text-blue-700">Reading and verifying spreadsheet...</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">{file?.name}</p>
                </div>
              )}

              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 shadow-xs ring-4 ring-blue-50/50 mb-3">
                <Upload className="h-7 w-7" strokeWidth={1.75} />
              </span>
              <p className="text-sm font-bold text-slate-800">
                Drag and drop your Goods Received Excel spreadsheet here
              </p>
              <p className="text-xs text-slate-400 mt-1 max-w-md">
                Supports <strong>.xlsx</strong>, <strong>.xls</strong>, and <strong>.csv</strong> files. If a GRN or product exists in the table, the quantity will be <strong>increased automatically in-place</strong>!
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700 active:scale-95">
                  <Upload className="h-4 w-4" />
                  <span>Choose Excel File</span>
                  <input
                    key={fileInputKey}
                    type="file"
                    accept=".xlsx,.xls,.csv"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>

                <button
                  type="button"
                  onClick={downloadSampleGoodsReceivedExcel}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 transition cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Download Sample (.xlsx)</span>
                </button>
              </div>
            </div>
          )}

          {/* Parse Error Alert */}
          {parseError && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800">
              <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-bold">Import Error</p>
                <p className="mt-0.5">{parseError}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setParseError(null);
                  setFile(null);
                }}
                className="text-xs font-semibold text-rose-600 hover:text-rose-800 underline cursor-pointer shrink-0"
              >
                Try Again
              </button>
            </div>
          )}

          {/* Parsed Live Preview Section */}
          {parsedData && (
            <div className="space-y-4">
              {/* Summary Banner */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-100 bg-gradient-to-r from-blue-50 via-indigo-50/40 to-blue-50 p-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-xs">
                    <FileText className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{parsedData.fileName}</h3>
                    <p className="text-xs text-slate-500">
                      Found <strong>{parsedData.validRowsCount}</strong> verified item rows &bull; Grouped into{" "}
                      <strong>{parsedData.parsedGrns.length}</strong> Goods Received vouchers
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {parsedData.updateGrnCount > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800">
                      <RefreshCw className="h-3 w-3" />
                      {parsedData.updateGrnCount} In-Place Quantity Increases
                    </span>
                  )}
                  {parsedData.newGrnCount > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-800">
                      <Sparkles className="h-3 w-3" />
                      {parsedData.newGrnCount} New GRNs
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setParsedData(null);
                      setFile(null);
                    }}
                    className="text-xs font-semibold text-slate-500 hover:text-slate-800 underline ml-2 cursor-pointer"
                  >
                    Change File
                  </button>
                </div>
              </div>

              {/* GRN Preview List */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Goods Received Vouchers to be Imported / Updated ({parsedData.parsedGrns.length})
                </h4>

                <div className="space-y-2.5 max-h-[46vh] overflow-y-auto pr-1">
                  {parsedData.parsedGrns.map((grn) => {
                    const isExpanded = expandedGrn === grn.grnNo;

                    return (
                      <div
                        key={grn.grnNo}
                        className={`rounded-xl border transition ${
                          grn.isExisting
                            ? "border-emerald-200 bg-emerald-50/20"
                            : "border-slate-200 bg-white"
                        }`}
                      >
                        {/* GRN Summary Bar */}
                        <div
                          onClick={() => setExpandedGrn(isExpanded ? null : grn.grnNo)}
                          className="flex cursor-pointer flex-wrap items-center justify-between gap-3 p-3.5 hover:bg-slate-50/60 transition rounded-xl"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="font-mono text-sm font-bold text-blue-600">
                              {grn.grnNo}
                            </span>
                            <span className="font-mono text-xs text-slate-500">PO: {grn.poNo}</span>
                            <div className="flex items-center gap-1 text-xs text-slate-600">
                              <Building2 className="h-3.5 w-3.5 text-slate-400" />
                              <span className="font-medium truncate max-w-[170px]">{grn.supplierName}</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <span className="text-xs text-slate-500 font-medium">
                              {grn.itemsCount} items &bull;{" "}
                              <strong className="text-slate-900">{grn.totalQuantity} units</strong> &bull;{" "}
                              <strong className="text-blue-700">{formatCurrency(grn.totalValue)}</strong>
                            </span>

                            {grn.isExisting ? (
                              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                                <CheckCircle2 className="h-3 w-3" />
                                Increase Existing Qty
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-md bg-blue-100 px-2 py-0.5 text-[11px] font-bold text-blue-800">
                                <Sparkles className="h-3 w-3" />
                                New Record
                              </span>
                            )}

                            {isExpanded ? (
                              <ChevronUp className="h-4 w-4 text-slate-400" />
                            ) : (
                              <ChevronDown className="h-4 w-4 text-slate-400" />
                            )}
                          </div>
                        </div>

                        {/* Expanded Items Breakdown */}
                        {isExpanded && (
                          <div className="border-t border-slate-100 bg-slate-50/50 p-3.5">
                            <table className="w-full text-xs">
                              <thead>
                                <tr className="text-left font-semibold text-slate-400 border-b border-slate-200/60 pb-1.5">
                                  <th className="pb-2">Product Item</th>
                                  <th className="pb-2">SKU / Code</th>
                                  <th className="pb-2 text-right">Received Qty</th>
                                  <th className="pb-2 text-right">Unit Rate</th>
                                  <th className="pb-2 text-right">Total (৳)</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                {grn.items.map((it, idx) => (
                                  <tr key={idx} className="hover:bg-white/60">
                                    <td className="py-2 font-medium text-slate-900">{it.name}</td>
                                    <td className="py-2 font-mono text-slate-500">{it.productId}</td>
                                    <td className="py-2 text-right font-bold text-slate-900">
                                      {it.quantity}
                                    </td>
                                    <td className="py-2 text-right text-slate-600">
                                      {formatCurrency(it.unitCost)}
                                    </td>
                                    <td className="py-2 text-right font-bold text-blue-700">
                                      {formatCurrency(it.quantity * it.unitCost)}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/80 px-5 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={handleClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 transition cursor-pointer"
          >
            Cancel
          </button>

          {parsedData && (
            <button
              type="button"
              onClick={handleConfirmImport}
              disabled={isSubmitting || parsedData.recordsToImport.length === 0}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm shadow-blue-500/20 transition hover:bg-blue-700 active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Updating Table...</span>
                </>
              ) : (
                <>
                  <PackageCheck className="h-4 w-4" />
                  <span>
                    Import & Update GRN Table ({parsedData.recordsToImport.length} Vouchers)
                  </span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
