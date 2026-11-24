"use client";

import { useEffect } from "react";
import {
  Calendar,
  CheckCircle2,
  Package,
  Printer,
  Receipt,
  Tag,
  Truck,
  X,
} from "lucide-react";
import CategoryBadge from "@/components/products/CategoryBadge";
import PurchaseReportStatusBadge from "@/components/reports/PurchaseReportStatusBadge";
import type { PurchaseReportRow } from "@/data/purchaseReports";
import { formatCurrency, formatNumber } from "@/lib/currency";

interface ViewPurchaseBillModalProps {
  isOpen: boolean;
  row: PurchaseReportRow | null;
  onClose: () => void;
  onPrint?: () => void;
}

export default function ViewPurchaseBillModal({
  isOpen,
  row,
  onClose,
  onPrint,
}: ViewPurchaseBillModalProps) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && isOpen) {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !row) return null;

  function handlePrint() {
    if (onPrint) {
      onPrint();
    } else {
      window.print();
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl border border-slate-100"
        role="dialog"
        aria-modal="true"
        aria-labelledby="purchase-modal-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Receipt className="h-5 w-5" strokeWidth={2.25} />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h3 id="purchase-modal-title" className="text-base font-bold text-slate-900">
                  Purchase Bill Voucher
                </h3>
                <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700">
                  {row.billNo}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                {row.date} • {row.supplierName}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Amount Hero Card */}
          <div className="rounded-2xl p-5 border border-blue-100 bg-blue-50/60 text-center text-blue-800">
            <span className="text-xs font-semibold uppercase tracking-wider block opacity-75">
              Total Purchase Payable
            </span>
            <div className="mt-1 text-3xl font-extrabold font-mono tracking-tight text-blue-700">
              {formatCurrency(row.total)}
            </div>
            <div className="mt-2 inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1 text-xs font-medium shadow-2xs text-slate-700">
              <PurchaseReportStatusBadge status={row.status} />
              <span className="text-slate-400">•</span>
              <span>{row.quantity} item(s) received into inventory</span>
            </div>
          </div>

          {/* Metadata Grid */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3">
              <span className="flex items-center gap-1 text-slate-400 font-medium">
                <Truck className="h-3.5 w-3.5" />
                Supplier
              </span>
              <span className="font-semibold text-slate-900 mt-1 block truncate">
                {row.supplierName}
              </span>
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3">
              <span className="flex items-center gap-1 text-slate-400 font-medium">
                <Tag className="h-3.5 w-3.5" />
                Category
              </span>
              <span className="font-semibold text-slate-900 mt-1 block truncate">
                {row.category}
              </span>
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3">
              <span className="flex items-center gap-1 text-slate-400 font-medium">
                <Calendar className="h-3.5 w-3.5" />
                Bill Date
              </span>
              <span className="font-semibold text-slate-900 mt-1 block">
                {row.date}
              </span>
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3">
              <span className="flex items-center gap-1 text-slate-400 font-medium">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Status
              </span>
              <span className="font-semibold text-slate-900 mt-1 block">
                {row.status}
              </span>
            </div>
          </div>

          {/* Itemized Line Breakdown */}
          <div className="rounded-xl border border-slate-100 bg-white p-3.5 shadow-2xs">
            <span className="text-xs font-semibold text-slate-700 block mb-2">
              Itemized Stock Goods Received
            </span>
            <div className="flex items-center justify-between border-b border-slate-100 pb-2 text-xs text-slate-400">
              <span>Item & Specification</span>
              <span className="text-right">Subtotal</span>
            </div>
            <div className="flex items-start justify-between py-2 text-xs">
              <div>
                <p className="font-semibold text-slate-900">{row.productName}</p>
                <p className="text-slate-400 mt-0.5">
                  Qty: {row.quantity} × {formatCurrency(row.unitPrice)}
                </p>
              </div>
              <p className="font-bold font-mono text-slate-900 text-sm">
                {formatCurrency(row.total)}
              </p>
            </div>
          </div>

          {/* Signatures placeholder for printed vouchers */}
          <div className="pt-6 border-t border-dashed border-slate-200 grid grid-cols-2 gap-8 text-center text-[10px] text-slate-400">
            <div className="border-t border-slate-300 pt-2">
              <span className="font-medium text-slate-600 block">Warehouse Store Keeper</span>
              <span>Stock Verified & Inward Logged</span>
            </div>
            <div className="border-t border-slate-300 pt-2">
              <span className="font-medium text-slate-600 block">Supplier Representative</span>
              <span>Authorized Goods Delivery</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/60 px-6 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 cursor-pointer"
          >
            Close
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700 cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print Bill</span>
          </button>
        </div>
      </div>
    </div>
  );
}
