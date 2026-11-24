"use client";

import { useEffect } from "react";
import Link from "next/link";
import {
  Calendar,
  CreditCard,
  DollarSign,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  Receipt,
  User,
  X,
} from "lucide-react";
import AgingStatusBadge from "@/components/customers/AgingStatusBadge";
import type { ReceivableRecord } from "@/data/receivables";
import { formatCurrency } from "@/lib/currency";

interface ViewReceivableModalProps {
  isOpen: boolean;
  record: ReceivableRecord | null;
  onClose: () => void;
  onRecordPayment: (record: ReceivableRecord) => void;
}

export default function ViewReceivableModal({
  isOpen,
  record,
  onClose,
  onRecordPayment,
}: ViewReceivableModalProps) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && isOpen) {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !record) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl border border-slate-100"
        role="dialog"
        aria-modal="true"
        aria-labelledby="view-receivable-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-base font-bold text-blue-600">
              {record.customerName.charAt(0).toUpperCase()}
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h3 id="view-receivable-title" className="text-base font-bold text-slate-900">
                  {record.customerName}
                </h3>
                <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700">
                  {record.customerCode}
                </span>
              </div>
              <div className="mt-1 flex items-center gap-2">
                <AgingStatusBadge status={record.status} />
                {record.agingDays !== null && (
                  <span className="text-xs text-slate-500">
                    Aging: <strong className="text-slate-800">{record.agingDays} days</strong>
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="overflow-y-auto p-5 sm:p-6 space-y-4 flex-1">
          {/* Financial Breakdown Cards */}
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3">
              <span className="text-xs font-semibold text-slate-400">Total Sales</span>
              <p className="mt-1 text-sm font-bold text-slate-900">
                {formatCurrency(record.totalSales)}
              </p>
            </div>

            <div className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-3">
              <span className="text-xs font-semibold text-emerald-600">Paid Amount</span>
              <p className="mt-1 text-sm font-bold text-emerald-900">
                {formatCurrency(record.paidAmount)}
              </p>
            </div>

            <div className="rounded-xl border border-rose-100 bg-rose-50/40 p-3">
              <span className="text-xs font-semibold text-rose-600">Due Amount</span>
              <p className="mt-1 text-sm font-bold text-rose-700 font-mono">
                {formatCurrency(record.dueAmount)}
              </p>
            </div>
          </div>

          {/* Customer Details */}
          <div className="rounded-xl border border-slate-100 p-4 space-y-3 bg-white">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Customer & Contact Details
            </h4>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 text-xs">
              <div className="flex items-center gap-2 text-slate-600">
                <User className="h-3.5 w-3.5 text-blue-500" />
                <span>Contact Person: <strong className="text-slate-900">{record.contactPerson}</strong></span>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <Phone className="h-3.5 w-3.5 text-blue-500" />
                <span>Phone: <strong className="text-slate-900">{record.phone}</strong></span>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <Calendar className="h-3.5 w-3.5 text-blue-500" />
                <span>Last Payment: <strong className="text-slate-900">{record.lastPaymentDate}</strong></span>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <Receipt className="h-3.5 w-3.5 text-blue-500" />
                <span>Total Invoices: <strong className="text-slate-900">{record.totalInvoices}</strong></span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-5 py-3.5 sm:px-6">
          <Link
            href={`/customers/${encodeURIComponent(record.customerCode)}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Full Profile
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onRecordPayment(record);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700 transition cursor-pointer"
            >
              <CreditCard className="h-3.5 w-3.5" />
              Record Payment
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
