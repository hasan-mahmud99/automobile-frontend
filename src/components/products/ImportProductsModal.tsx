"use client";

import { useState, useRef, type ChangeEvent, type DragEvent } from "react";
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Loader2,
  RefreshCw,
  Upload,
  X,
} from "lucide-react";
import type { Product } from "@/data/products";
import {
  downloadSampleProductCsv,
  downloadSampleProductExcel,
  parseProductFile,
  type ParsedProductImport,
} from "@/lib/productExcel";
import { formatCurrency } from "@/lib/currency";

interface ImportProductsModalProps {
  isOpen: boolean;
  onClose: () => void;
  existingProducts: Product[];
  onImportProducts: (
    importedProducts: Product[],
    mode: "merge" | "new_only" | "replace",
    stats: { total: number; added: number; updated: number }
  ) => void;
}

export type ImportMode = "merge" | "new_only" | "replace";

export default function ImportProductsModal({
  isOpen,
  onClose,
  existingProducts,
  onImportProducts,
}: ImportProductsModalProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [parsedData, setParsedData] = useState<ParsedProductImport | null>(null);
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
      const result = await parseProductFile(file, existingProducts);
      setParsedData(result);
    } catch (err: any) {
      console.error("Excel parse error:", err);
      setParseError(err.message || "Failed to read or parse the spreadsheet file.");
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

  function handleExecuteImport() {
    if (!parsedData || parsedData.validRows.length === 0) return;

    setIsSubmitting(true);

    try {
      // Always Merge & Update
      const finalToImport = parsedData.productsToImport;

      const addedCount = finalToImport.filter(
        (p) => !existingProducts.some((ep) => ep.id === p.id || ep.code.toLowerCase() === p.code.toLowerCase())
      ).length;

      const updatedCount = finalToImport.filter(
        (p) => existingProducts.some((ep) => ep.id === p.id || ep.code.toLowerCase() === p.code.toLowerCase())
      ).length;

      onImportProducts(finalToImport, "merge", {
        total: finalToImport.length,
        added: addedCount,
        updated: updatedCount,
      });

      handleClose();
    } catch (err: any) {
      setParseError(err.message || "Failed to apply products import.");
      setIsSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={handleClose}
    >
      <div
        className="relative flex flex-col w-full max-w-4xl max-h-[92vh] overflow-hidden rounded-3xl bg-white shadow-2xl border border-slate-200/80 animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-5 bg-linear-to-r from-slate-50 via-white to-blue-50/30">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-md shadow-emerald-200">
              <FileSpreadsheet className="h-6 w-6" strokeWidth={2.2} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-slate-900">Import Products from Excel</h2>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                  Auto Merge & Update
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                Upload your Excel (.xlsx, .xls) or CSV spreadsheet. Existing items update automatically and new items are added.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={downloadSampleProductExcel}
              className="flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 transition shadow-2xs cursor-pointer"
              title="Download Sample Excel Template"
            >
              <Download className="h-3.5 w-3.5 text-emerald-700" />
              <span>Sample Excel (.xlsx)</span>
            </button>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close dialog"
              className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Hidden File Input */}
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={handleFileInputChange}
            className="hidden"
          />

          {/* Upload Dropzone or Selected File */}
          {!selectedFile ? (
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`group flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition cursor-pointer ${
                isDragOver
                  ? "border-emerald-500 bg-emerald-50/40"
                  : "border-slate-200 hover:border-emerald-400 hover:bg-slate-50/60"
              }`}
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 group-hover:scale-105 transition">
                <Upload className="h-7 w-7" strokeWidth={2} />
              </div>
              <h4 className="mt-4 text-sm font-bold text-slate-800">
                Click to browse or drag and drop your Excel file here
              </h4>
              <p className="mt-1 text-xs text-slate-500">
                Supports Microsoft Excel (.xlsx, .xls) and Comma-Separated Values (.csv)
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-semibold text-slate-600 shadow-2xs">
                  <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-600" />
                  Auto-detects columns
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    downloadSampleProductExcel();
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50/80 px-3 py-1 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100 transition cursor-pointer"
                >
                  <Download className="h-3 w-3" />
                  Download Sample Template (.xlsx)
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-4.5 shadow-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                    <FileSpreadsheet className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">{selectedFile.name}</span>
                      <span className="text-[11px] text-slate-400">
                        ({(selectedFile.size / 1024).toFixed(1)} KB)
                      </span>
                    </div>
                    <span className="text-xs text-emerald-600 font-medium flex items-center gap-1 mt-0.5">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Ready for processing
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
                  >
                    <RefreshCw className="h-3 w-3" />
                    Change File
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition cursor-pointer"
                    title="Remove file"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Parsing State */}
          {isParsing && (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
              <p className="mt-3 text-sm font-bold text-slate-800">Analyzing Excel spreadsheet...</p>
              <p className="text-xs text-slate-500 mt-1">
                Reading columns, checking existing SKUs, and preparing catalog updates.
              </p>
            </div>
          )}

          {/* Parse Error */}
          {parseError && (
            <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50/70 p-4 text-xs text-rose-800">
              <AlertCircle className="h-5 w-5 shrink-0 text-rose-600 mt-0.5" />
              <div className="flex-1">
                <span className="font-bold text-rose-900">Upload / Parsing Error:</span>
                <p className="mt-1">{parseError}</p>
              </div>
            </div>
          )}

          {/* Data Summary & Live Preview */}
          {parsedData && (
            <div className="space-y-5 animate-in fade-in duration-150">
              {/* Quick Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    Total Rows
                  </div>
                  <div className="text-lg font-bold text-slate-900 mt-1">
                    {parsedData.totalRows}
                  </div>
                </div>

                <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5">
                  <div className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">
                    Valid Products
                  </div>
                  <div className="text-lg font-bold text-emerald-800 mt-1">
                    {parsedData.validRows.length}
                  </div>
                </div>

                <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-3.5">
                  <div className="text-[10px] font-bold text-blue-700 uppercase tracking-wider">
                    Will Update Existing
                  </div>
                  <div className="text-lg font-bold text-blue-800 mt-1">
                    {parsedData.updateCount}
                  </div>
                </div>

                <div className="rounded-xl border border-purple-200 bg-purple-50/50 p-3.5">
                  <div className="text-[10px] font-bold text-purple-700 uppercase tracking-wider">
                    New Products
                  </div>
                  <div className="text-lg font-bold text-purple-800 mt-1">
                    {parsedData.newCount}
                  </div>
                </div>
              </div>

              {/* Live Preview Table */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Data Preview (First {Math.min(8, parsedData.validRows.length)} rows)
                  </span>
                  <span className="text-[11px] text-slate-400">
                    Showing {Math.min(8, parsedData.validRows.length)} of {parsedData.validRows.length} valid rows
                  </span>
                </div>

                <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-2xs">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold text-slate-600 uppercase">
                        <th className="py-2.5 px-3">Action</th>
                        <th className="py-2.5 px-3">SKU</th>
                        <th className="py-2.5 px-3">Product Name</th>
                        <th className="py-2.5 px-3">Category</th>
                        <th className="py-2.5 px-3">Brand</th>
                        <th className="py-2.5 px-3 text-center">Stock</th>
                        <th className="py-2.5 px-3 text-right">Cost Price</th>
                        <th className="py-2.5 px-3 text-right">Sell Price</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {parsedData.validRows.slice(0, 8).map((row) => (
                        <tr key={row.rowNumber} className="hover:bg-slate-50/60 transition">
                          <td className="py-2 px-3">
                            {row.isExisting ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-700">
                                Update
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                                + New
                              </span>
                            )}
                          </td>
                          <td className="py-2 px-3 font-mono font-medium text-slate-900">
                            {row.code}
                          </td>
                          <td className="py-2 px-3 font-medium text-slate-800 max-w-[200px] truncate">
                            {row.name}
                          </td>
                          <td className="py-2 px-3 text-slate-600">{row.category}</td>
                          <td className="py-2 px-3 text-slate-600">{row.brand}</td>
                          <td className="py-2 px-3 text-center text-xs">
                            {row.isExisting && row.importedQty !== undefined ? (
                              <div
                                className="inline-flex items-center gap-1 font-semibold"
                                title={`Previous: ${row.existingProduct?.stock ?? 0} + Imported: ${row.importedQty} = Total: ${row.stock}`}
                              >
                                <span className="text-slate-400 font-normal">
                                  {row.existingProduct?.stock ?? 0} +
                                </span>
                                <span className="text-emerald-600 font-bold">
                                  {row.importedQty} =
                                </span>
                                <span className="font-extrabold text-blue-700">
                                  {row.stock}
                                </span>
                                <span className="text-[10px] text-slate-500 font-normal">
                                  {row.unit}
                                </span>
                              </div>
                            ) : (
                              <span className="font-bold text-slate-900">
                                {row.stock} {row.unit}
                              </span>
                            )}
                          </td>
                          <td className="py-2 px-3 text-right text-slate-600">
                            {formatCurrency(row.purchasePrice)}
                          </td>
                          <td className="py-2 px-3 text-right font-bold text-slate-900">
                            {formatCurrency(row.sellingPrice)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {parsedData.invalidRows.length > 0 && (
                  <div className="mt-3 flex items-center gap-2 text-xs text-rose-600 bg-rose-50/60 p-2.5 rounded-xl border border-rose-200">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    <span>
                      {parsedData.invalidRows.length} rows were skipped due to missing product names.
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between border-t border-slate-100 px-6 py-4 bg-slate-50/60">
          <button
            type="button"
            onClick={handleClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition cursor-pointer"
          >
            Cancel
          </button>

          <div className="flex items-center gap-2">
            {parsedData && (
              <button
                type="button"
                onClick={handleExecuteImport}
                disabled={isSubmitting || parsedData.validRows.length === 0}
                className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm shadow-emerald-200 hover:bg-emerald-700 transition disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Importing Data...
                  </>
                ) : (
                  <>
                    <Check className="h-4 w-4" strokeWidth={2.5} />
                    Confirm & Import {parsedData.validRows.length} Products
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
