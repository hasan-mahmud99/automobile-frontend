"use client";

import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Building2,
  Calendar,
  CreditCard,
  Eye,
  FileDown,
  PackageOpen,
  Printer,
  RotateCcw,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import PaymentMethodBadge from "@/components/sales/PaymentMethodBadge";
import StatusBadge from "@/components/common/StatusBadge";
import type { SalesInvoice } from "@/data/sales";
import { formatCurrency } from "@/lib/currency";
import { getCurrentUser, hasPermission, type UserAccount } from "@/lib/auth";

export type SalesSortField =
  | "serial"
  | "invoiceNo"
  | "dateISO"
  | "customer"
  | "items"
  | "totalAmount"
  | "paid"
  | "due"
  | "status";

export type SortDirection = "asc" | "desc";

interface SalesInvoicesTableProps {
  invoices: SalesInvoice[];
  visibleColumns: Set<string>;
  startIndex?: number;
  sortField?: SalesSortField;
  sortDirection?: SortDirection;
  onSort?: (field: SalesSortField) => void;
  onView: (invoice: SalesInvoice) => void;
  onPayDue?: (invoice: SalesInvoice) => void;
  onPrint: (invoice: SalesInvoice) => void;
  onDownloadPdf: (invoice: SalesInvoice) => void;
  onDelete: (invoice: SalesInvoice) => void;
  onResetFilters?: () => void;
}

export default function SalesInvoicesTable({
  invoices,
  visibleColumns,
  startIndex = 1,
  sortField = "serial",
  sortDirection = "asc",
  onSort,
  onView,
  onPayDue,
  onPrint,
  onDownloadPdf,
  onDelete,
  onResetFilters,
}: SalesInvoicesTableProps) {
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);

  useEffect(() => {
    setCurrentUser(getCurrentUser());
    function handleUserChanged(e: Event) {
      const customEvent = e as CustomEvent<UserAccount>;
      setCurrentUser(customEvent.detail || getCurrentUser());
    }
    window.addEventListener("auth:userChanged", handleUserChanged);
    return () => {
      window.removeEventListener("auth:userChanged", handleUserChanged);
    };
  }, []);

  const canDeleteSales = hasPermission(currentUser, "sales.delete");

  if (invoices.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
          <PackageOpen className="h-7 w-7" strokeWidth={1.5} />
        </span>
        <div>
          <p className="text-base font-bold text-slate-800">No sales invoices found</p>
          <p className="mt-1 max-w-sm text-xs text-slate-400">
            No invoices match your current search query or filter criteria. Try adjusting your search term, customer, date range, or reset filters.
          </p>
        </div>
        {onResetFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-2 rounded-xl bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-600 transition hover:bg-blue-100 cursor-pointer"
          >
            Clear Search &amp; Filters
          </button>
        )}
      </div>
    );
  }

  function renderSortIcon(field: SalesSortField) {
    if (sortField !== field) {
      return <ArrowUpDown className="h-3 w-3 text-slate-300 opacity-0 group-hover:opacity-100 transition" />;
    }
    return sortDirection === "asc" ? (
      <ArrowUp className="h-3 w-3 text-blue-600" />
    ) : (
      <ArrowDown className="h-3 w-3 text-blue-600" />
    );
  }

  function getHeaderButton(field: SalesSortField, label: string, align: "left" | "right" | "center" = "left") {
    if (!onSort) {
      return <span>{label}</span>;
    }
    return (
      <button
        type="button"
        onClick={() => onSort(field)}
        className={`group inline-flex items-center gap-1 font-semibold text-slate-600 hover:text-blue-600 transition cursor-pointer ${
          align === "right" ? "justify-end" : align === "center" ? "justify-center" : "justify-start"
        }`}
      >
        <span>{label}</span>
        {renderSortIcon(field)}
      </button>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[980px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-slate-100 text-left text-xs font-semibold text-slate-500">
            <th className="py-3 pl-3 pr-2 w-12 font-mono">{getHeaderButton("serial", "#")}</th>
            <th className="py-3 pr-3 min-w-[130px]">{getHeaderButton("invoiceNo", "Invoice No")}</th>
            <th className="py-3 pr-3 min-w-[130px]">{getHeaderButton("dateISO", "Date & Time")}</th>
            <th className="py-3 pr-3 min-w-[170px]">{getHeaderButton("customer", "Customer")}</th>
            {visibleColumns.has("items") && (
              <th className="py-3 pr-3 text-center min-w-[80px]">{getHeaderButton("items", "Items", "center")}</th>
            )}
            <th className="py-3 pr-3 text-right min-w-[120px]">{getHeaderButton("totalAmount", "Total Amount", "right")}</th>
            {visibleColumns.has("paid") && (
              <th className="py-3 pr-3 text-right min-w-[110px]">{getHeaderButton("paid", "Paid", "right")}</th>
            )}
            {visibleColumns.has("due") && (
              <th className="py-3 pr-3 text-right min-w-[100px]">{getHeaderButton("due", "Due", "right")}</th>
            )}
            {visibleColumns.has("paymentMethod") && (
              <th className="py-3 pr-3 text-center min-w-[130px]">Payment Method</th>
            )}
            <th className="py-3 pr-3 text-center min-w-[100px]">{getHeaderButton("status", "Status", "center")}</th>
            <th className="py-3 pr-4 text-right min-w-[160px] font-semibold whitespace-nowrap">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {invoices.map((invoice, index) => {
            const hasDue = invoice.due > 0;

            return (
              <tr
                key={invoice.id}
                className="transition-colors hover:bg-slate-50/70 group"
              >
                {/* Serial */}
                <td className="whitespace-nowrap py-3.5 pl-3 pr-2 font-mono text-xs text-slate-400">
                  {startIndex + index}
                </td>

                {/* Invoice No */}
                <td className="whitespace-nowrap py-3.5 pr-3">
                  <button
                    type="button"
                    onClick={() => onView(invoice)}
                    title={`View ${invoice.invoiceNo} details`}
                    className="font-mono font-bold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer"
                  >
                    {invoice.invoiceNo}
                  </button>
                </td>

                {/* Date & Time */}
                <td className="whitespace-nowrap py-3.5 pr-3">
                  <div className="text-slate-700 font-medium">{invoice.date}</div>
                  <div className="text-xs text-slate-400">{invoice.time}</div>
                </td>

                {/* Customer */}
                <td className="whitespace-nowrap py-3.5 pr-3">
                  <div className="flex items-center gap-1.5">
                    <Building2 className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <div className="flex flex-col min-w-0">
                      <span className="font-semibold text-slate-900 truncate max-w-[180px]" title={invoice.customer}>
                        {invoice.customer}
                      </span>
                      {invoice.customerPhone && (
                        <span className="text-[11px] text-slate-400 font-mono">
                          {invoice.customerPhone}
                        </span>
                      )}
                    </div>
                  </div>
                </td>

                {/* Items */}
                {visibleColumns.has("items") && (
                  <td className="whitespace-nowrap py-3.5 pr-3 text-center">
                    <span className="font-semibold text-slate-700">{invoice.items}</span>
                  </td>
                )}

                {/* Total Amount */}
                <td className="whitespace-nowrap py-3.5 pr-3 text-right">
                  <div className="font-bold text-slate-900">
                    {formatCurrency(invoice.totalAmount)}
                  </div>
                  {Boolean((invoice as any).returnedAmount && (invoice as any).returnedAmount > 0) && (
                    <div className="flex flex-col items-end gap-0.5 mt-0.5">
                      <span className="text-[11px] font-semibold text-emerald-700">
                        Net: {formatCurrency(invoice.totalAmount - ((invoice as any).returnedAmount || 0))}
                      </span>
                      <span className="inline-block rounded bg-amber-100 px-1 py-0.2 text-[9px] font-bold text-amber-800">
                        Return -{formatCurrency((invoice as any).returnedAmount)}
                      </span>
                    </div>
                  )}
                </td>

                {/* Paid */}
                {visibleColumns.has("paid") && (
                  <td className="whitespace-nowrap py-3.5 pr-3 text-right font-medium text-slate-700">
                    {formatCurrency(invoice.paid)}
                  </td>
                )}

                {/* Due */}
                {visibleColumns.has("due") && (
                  <td
                    className={`whitespace-nowrap py-3.5 pr-3 text-right font-semibold ${
                      hasDue ? "text-rose-600" : "text-slate-400"
                    }`}
                  >
                    {formatCurrency(invoice.due)}
                  </td>
                )}

                {/* Payment Method */}
                {visibleColumns.has("paymentMethod") && (
                  <td className="whitespace-nowrap py-3.5 pr-3 text-center">
                    <PaymentMethodBadge method={invoice.paymentMethod} />
                  </td>
                )}

                {/* Status */}
                <td className="whitespace-nowrap py-3.5 pr-3 text-center">
                  <StatusBadge status={invoice.status} />
                </td>

                {/* Actions Column */}
                <td className="whitespace-nowrap py-3.5 pl-1 pr-4 text-right">
                  <div className="flex items-center justify-end gap-1.5">
                    {/* Pay Due Button */}
                    {hasDue && onPayDue && (
                      <button
                        type="button"
                        onClick={() => onPayDue(invoice)}
                        title={`Pay Due (${formatCurrency(invoice.due)}) for ${invoice.invoiceNo}`}
                        aria-label={`Pay Due for ${invoice.invoiceNo}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 transition hover:bg-emerald-600 hover:text-white hover:scale-105 active:scale-95 cursor-pointer shadow-2xs"
                      >
                        <CreditCard className="h-4 w-4" strokeWidth={2} />
                      </button>
                    )}

                    {/* View Details */}
                    <button
                      type="button"
                      onClick={() => onView(invoice)}
                      title={`View ${invoice.invoiceNo} details`}
                      aria-label={`View ${invoice.invoiceNo}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition hover:bg-blue-100 hover:scale-105 active:scale-95 cursor-pointer"
                    >
                      <Eye className="h-4 w-4" strokeWidth={2} />
                    </button>

                    {/* Print Receipt */}
                    <button
                      type="button"
                      onClick={() => onPrint(invoice)}
                      title={`Print ${invoice.invoiceNo} receipt`}
                      aria-label={`Print ${invoice.invoiceNo}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 transition hover:bg-indigo-100 hover:scale-105 active:scale-95 cursor-pointer"
                    >
                      <Printer className="h-4 w-4" strokeWidth={2} />
                    </button>

                    {/* Download PDF */}
                    <button
                      type="button"
                      onClick={() => onDownloadPdf(invoice)}
                      title={`Download PDF for ${invoice.invoiceNo}`}
                      aria-label={`Download PDF for ${invoice.invoiceNo}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 transition hover:bg-emerald-100 hover:scale-105 active:scale-95 cursor-pointer"
                    >
                      <FileDown className="h-4 w-4" strokeWidth={2} />
                    </button>

                    {/* Sales Return / RMA */}
                    <Link
                      href={`/sales/returns?invoiceNo=${invoice.invoiceNo}`}
                      title={`Sales Return for ${invoice.invoiceNo}`}
                      aria-label={`Sales Return for ${invoice.invoiceNo}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600 transition hover:bg-amber-100 hover:scale-105 active:scale-95 cursor-pointer"
                    >
                      <RotateCcw className="h-4 w-4" strokeWidth={2} />
                    </Link>

                    {/* Delete Invoice (Restricted by permission sales.delete) */}
                    {canDeleteSales && (
                      <button
                        type="button"
                        onClick={() => onDelete(invoice)}
                        title={`Delete ${invoice.invoiceNo}`}
                        aria-label={`Delete ${invoice.invoiceNo}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600 transition hover:bg-rose-100 hover:scale-105 active:scale-95 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={2} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
