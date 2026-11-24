"use client";

import { useRef } from "react";
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowRight,
  ArrowUpRight,
  Boxes,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  Download,
  MapPin,
  Printer,
  Scale,
  ShieldCheck,
  Tag,
  User,
  X,
} from "lucide-react";
import InventoryMovementTypeBadge from "@/components/inventory/InventoryMovementTypeBadge";
import type { InventoryMovementRecord } from "@/data/inventoryReports";
import { formatCurrency, formatNumber } from "@/lib/currency";

interface MovementVoucherModalProps {
  record: InventoryMovementRecord | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function MovementVoucherModal({
  record,
  isOpen,
  onClose,
}: MovementVoucherModalProps) {
  const printAreaRef = useRef<HTMLDivElement>(null);

  if (!isOpen || !record) return null;

  const { product, type, quantity } = record;
  const isNegative = quantity < 0;
  const unitPrice = record.unitPrice || product.purchasePrice || 450;
  const totalVal = record.totalValue || Math.abs(quantity) * unitPrice;

  function handlePrint() {
    window.print();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close dialog"
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs cursor-pointer"
      />

      {/* Modal Dialog */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Movement Voucher ${record.referenceNo}`}
        className="relative flex max-h-[94vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl animate-in fade-in"
      >
        {/* Top Action Bar */}
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/80 px-6 py-3.5">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
              <Printer className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Stock Movement Slip</h2>
              <p className="text-[11px] text-slate-500 font-mono">Ref: {record.referenceNo}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 cursor-pointer transition"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print Slip</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dialog"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-200/60 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-4 w-4" strokeWidth={2} />
            </button>
          </div>
        </div>

        {/* Printable Voucher Paper */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8">
          <div
            ref={printAreaRef}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
          >
            {/* Voucher Header */}
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 border-b border-slate-200 pb-6">
              <div>
                <div className="flex items-center gap-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white font-extrabold text-sm">
                    PP
                  </span>
                  <div>
                    <h1 className="text-lg font-black text-slate-900 tracking-tight">PartsPro ERP</h1>
                    <p className="text-[11px] font-medium text-slate-500">
                      Bike & Automobile Spare Parts Inventory
                    </p>
                  </div>
                </div>
                <p className="mt-2 text-xs text-slate-500 max-w-xs">
                  Tejgaon Industrial Area, Dhaka-1208, Bangladesh
                  <br />
                  Hotline: +880 1700-000000 • Email: support@partspro.bd
                </p>
              </div>

              <div className="text-left sm:text-right">
                <span className="inline-block rounded-md bg-slate-900 px-2.5 py-1 text-xs font-extrabold uppercase tracking-wider text-white">
                  Movement Voucher
                </span>
                <p className="mt-2 font-mono text-base font-bold text-slate-900">
                  {record.referenceNo}
                </p>
                <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500 sm:justify-end">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  <span>Date: {record.date}</span>
                </div>
              </div>
            </div>

            {/* Transaction Overview Strip */}
            <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-xl bg-slate-50 border border-slate-100 p-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Movement Type
                </span>
                <div className="mt-1">
                  <InventoryMovementTypeBadge type={type} />
                </div>
              </div>

              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Warehouse Location
                </span>
                <span className="mt-1 block text-xs font-bold text-slate-800 truncate" title={record.warehouse}>
                  {record.warehouse}
                </span>
              </div>

              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Quantity Transacted
                </span>
                <span
                  className={`mt-1 block text-sm font-extrabold ${
                    isNegative ? "text-rose-600" : "text-emerald-600"
                  }`}
                >
                  {isNegative ? "" : "+"}
                  {formatNumber(quantity)} {product.unit || "pcs"}
                </span>
              </div>

              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Total Valuation
                </span>
                <span className="mt-1 block text-sm font-extrabold text-blue-600">
                  {formatCurrency(totalVal)}
                </span>
              </div>
            </div>

            {/* Line Item Table */}
            <div className="mt-6 overflow-hidden rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100/80 font-bold text-slate-700 border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3">Item Description</th>
                    <th className="py-2.5 px-3">SKU</th>
                    <th className="py-2.5 px-3">Category</th>
                    <th className="py-2.5 px-3 text-right">Quantity</th>
                    <th className="py-2.5 px-3 text-right">Unit Cost</th>
                    <th className="py-2.5 px-3 text-right">Total Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="py-3 px-3">
                      <span className="font-bold text-slate-900 block">{product.name}</span>
                      <span className="text-[11px] text-slate-500 font-normal">Brand: {product.brand}</span>
                    </td>
                    <td className="py-3 px-3 font-mono font-bold text-slate-700">{product.code}</td>
                    <td className="py-3 px-3 text-slate-600">{product.category}</td>
                    <td className={`py-3 px-3 text-right font-extrabold ${isNegative ? "text-rose-600" : "text-emerald-600"}`}>
                      {isNegative ? "" : "+"}
                      {formatNumber(quantity)} {product.unit || "pcs"}
                    </td>
                    <td className="py-3 px-3 text-right text-slate-700 font-medium">
                      {formatCurrency(unitPrice)}
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-slate-900">
                      {formatCurrency(totalVal)}
                    </td>
                  </tr>
                </tbody>
                <tfoot className="bg-slate-50 font-bold text-slate-900 border-t border-slate-200">
                  <tr>
                    <td colSpan={5} className="py-2.5 px-3 text-right text-xs">
                      Grand Total:
                    </td>
                    <td className="py-2.5 px-3 text-right text-sm text-blue-700 font-extrabold">
                      {formatCurrency(totalVal)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Remarks */}
            <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                Transaction Remarks / Reason
              </span>
              <p className="text-xs font-medium text-slate-700 leading-relaxed">
                {record.remarks || "Standard inventory transaction ledger entry."}
              </p>
            </div>

            {/* Signatures */}
            <div className="mt-12 grid grid-cols-3 gap-6 pt-6 border-t border-dashed border-slate-200 text-center text-xs">
              <div>
                <div className="h-10 border-b border-slate-300" />
                <span className="mt-2 block font-semibold text-slate-700">Prepared By</span>
                <span className="text-[11px] text-slate-400 font-medium">{record.performedBy || "Authorized Staff"}</span>
              </div>
              <div>
                <div className="h-10 border-b border-slate-300" />
                <span className="mt-2 block font-semibold text-slate-700">Warehouse In-Charge</span>
                <span className="text-[11px] text-slate-400 font-medium">Verified & Checked</span>
              </div>
              <div>
                <div className="h-10 border-b border-slate-300" />
                <span className="mt-2 block font-semibold text-slate-700">Authorized Signature</span>
                <span className="text-[11px] text-slate-400 font-medium">Management Approval</span>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/80 px-6 py-3.5">
          <p className="text-xs text-slate-500">
            Press <kbd className="rounded bg-slate-200 px-1 py-0.5 font-mono text-[10px]">Ctrl+P</kbd> to print immediately
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 cursor-pointer transition"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print Slip</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
