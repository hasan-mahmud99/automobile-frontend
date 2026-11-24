"use client";

import { useState } from "react";
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Box,
  Boxes,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  FileEdit,
  FileText,
  MapPin,
  Printer,
  ShieldCheck,
  Tag,
  User,
  X,
} from "lucide-react";
import InventoryMovementTypeBadge from "@/components/inventory/InventoryMovementTypeBadge";
import type { InventoryMovementRecord } from "@/data/inventoryReports";
import { formatCurrency, formatNumber } from "@/lib/currency";

interface MovementDetailsModalProps {
  record: InventoryMovementRecord | null;
  isOpen: boolean;
  onClose: () => void;
  onPrintSlip?: (record: InventoryMovementRecord) => void;
  onEdit?: (record: InventoryMovementRecord) => void;
  onDuplicate?: (record: InventoryMovementRecord) => void;
}

export default function MovementDetailsModal({
  record,
  isOpen,
  onClose,
  onPrintSlip,
  onEdit,
  onDuplicate,
}: MovementDetailsModalProps) {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !record) return null;

  const { product, type, quantity } = record;
  const Icon =
    product && (typeof product.icon === "function" || typeof product.icon === "object")
      ? product.icon
      : Box;

  const isNegative = quantity < 0;
  const unitPrice = record.unitPrice || product.purchasePrice || 450;
  const totalVal = record.totalValue || Math.abs(quantity) * unitPrice;

  function handleCopyReference() {
    if (!record) return;
    try {
      navigator.clipboard.writeText(record.referenceNo);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  }

  function handlePrint() {
    if (onPrintSlip && record) {
      onPrintSlip(record);
    } else {
      window.print();
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      <button
        type="button"
        aria-label="Close dialog"
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs cursor-pointer"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Movement Details ${record.referenceNo}`}
        className="relative flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl animate-in fade-in"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <span
              className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                type === "Stock In"
                  ? "bg-emerald-50 text-emerald-600"
                  : type === "Stock Out"
                  ? "bg-rose-50 text-rose-600"
                  : type === "Transfer"
                  ? "bg-blue-50 text-blue-600"
                  : "bg-purple-50 text-purple-600"
              }`}
            >
              {type === "Stock In" ? (
                <ArrowDownLeft className="h-5 w-5" strokeWidth={2.25} />
              ) : type === "Stock Out" ? (
                <ArrowUpRight className="h-5 w-5" strokeWidth={2.25} />
              ) : (
                <Boxes className="h-5 w-5" strokeWidth={2.25} />
              )}
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900">Movement Details</h2>
                <InventoryMovementTypeBadge type={type} />
              </div>
              <p className="text-xs text-slate-500">
                Official stock ledger & audit record
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
          >
            <X className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Reference & Date strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/80 p-3.5">
            <div>
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                Reference Number
              </span>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="font-mono text-sm font-bold text-slate-900">
                  {record.referenceNo}
                </span>
                <button
                  type="button"
                  onClick={handleCopyReference}
                  className="flex items-center gap-1 rounded-md bg-white border border-slate-200 px-2 py-0.5 text-xs font-medium text-slate-600 hover:bg-slate-50 transition cursor-pointer"
                  title="Copy reference number"
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-600" />
                      <span className="text-emerald-600 font-semibold">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3 text-slate-400" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="text-right sm:text-right">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                Transaction Date
              </span>
              <div className="flex items-center gap-1.5 mt-0.5 justify-end text-xs font-semibold text-slate-700">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                <span>{record.date}</span>
              </div>
            </div>
          </div>

          {/* Product Identity Card */}
          <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-xs">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-2">
              Item Details
            </span>
            <div className="flex items-center gap-3.5">
              <span
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                  product.iconClassName || "bg-slate-100 text-slate-600"
                }`}
              >
                <Icon className="h-6 w-6" strokeWidth={1.75} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="truncate text-sm font-bold text-slate-900">
                    {product.name}
                  </h3>
                  <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-bold text-slate-700">
                    {product.code}
                  </span>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <Tag className="h-3 w-3 text-slate-400" />
                    {product.category}
                  </span>
                  <span>•</span>
                  <span className="font-medium text-slate-700">{product.brand}</span>
                  <span>•</span>
                  <span>
                    Current Stock:{" "}
                    <strong className="text-slate-900 font-bold">
                      {formatNumber(product.stock)} {product.unit || "pcs"}
                    </strong>
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Key Metrics Grid */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3">
              <span className="text-[11px] font-medium text-slate-400 uppercase block">
                Type
              </span>
              <span className="mt-1 block text-sm font-bold text-slate-800">
                {type}
              </span>
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3">
              <span className="text-[11px] font-medium text-slate-400 uppercase block">
                Quantity
              </span>
              <span
                className={`mt-1 block text-base font-extrabold ${
                  isNegative ? "text-rose-600" : "text-emerald-600"
                }`}
              >
                {isNegative ? "" : "+"}
                {formatNumber(quantity)} {product.unit || "pcs"}
              </span>
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3">
              <span className="text-[11px] font-medium text-slate-400 uppercase block">
                Unit Price
              </span>
              <span className="mt-1 block text-sm font-bold text-slate-800">
                {formatCurrency(unitPrice)}
              </span>
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3">
              <span className="text-[11px] font-medium text-slate-400 uppercase block">
                Total Value
              </span>
              <span className="mt-1 block text-sm font-bold text-blue-600">
                {formatCurrency(totalVal)}
              </span>
            </div>
          </div>

          {/* Warehouse & Destination */}
          <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-xs">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <MapPin className="h-4 w-4" />
              </div>
              <div className="flex-1">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                  Location / Route
                </span>
                <p className="mt-0.5 text-sm font-semibold text-slate-800">
                  {record.warehouse}
                </p>
                {record.sourceWarehouse && record.destinationWarehouse && (
                  <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-medium text-slate-700">
                      {record.sourceWarehouse}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                    <span className="font-medium text-slate-700">
                      {record.destinationWarehouse}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Remarks & Authorization */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-100 bg-white p-3.5 shadow-xs">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                Remarks & Notes
              </span>
              <p className="mt-1 text-xs text-slate-700 leading-relaxed font-medium">
                {record.remarks || "No additional remarks recorded."}
              </p>
            </div>

            <div className="rounded-xl border border-slate-100 bg-white p-3.5 shadow-xs">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                Recorded & Authorized By
              </span>
              <div className="mt-1 flex items-center gap-2">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-slate-600">
                  <User className="h-3.5 w-3.5" />
                </div>
                <span className="text-xs font-bold text-slate-800">
                  {record.performedBy || "Authorized Staff"}
                </span>
                <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                  <ShieldCheck className="h-3 w-3" />
                  Verified
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/50 px-6 py-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50 cursor-pointer transition"
            >
              <Printer className="h-3.5 w-3.5 text-slate-500" />
              <span>Print Slip</span>
            </button>
            {onEdit && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEdit(record);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50 cursor-pointer transition"
              >
                <FileEdit className="h-3.5 w-3.5 text-slate-500" />
                <span>Edit</span>
              </button>
            )}
            {onDuplicate && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onDuplicate(record);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50 cursor-pointer transition"
              >
                <Copy className="h-3.5 w-3.5 text-slate-500" />
                <span>Duplicate</span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-slate-900 px-5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-slate-800 cursor-pointer transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
