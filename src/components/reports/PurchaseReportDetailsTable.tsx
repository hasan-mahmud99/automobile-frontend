"use client";

import { Eye, Printer, Trash2 } from "lucide-react";
import CategoryBadge from "@/components/products/CategoryBadge";
import PurchaseReportStatusBadge from "@/components/reports/PurchaseReportStatusBadge";
import type { PurchaseReportRow } from "@/data/purchaseReports";
import { formatCurrency, formatNumber } from "@/lib/currency";

interface PurchaseReportDetailsTableProps {
  rows: PurchaseReportRow[];
  selectedIds: Set<string>;
  onToggleSelect: (id: string) => void;
  onToggleSelectAll: () => void;
  onView: (row: PurchaseReportRow) => void;
  onPrint?: (row: PurchaseReportRow) => void;
  onDelete: (row: PurchaseReportRow) => void;
}

export default function PurchaseReportDetailsTable({
  rows,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
  onView,
  onPrint,
  onDelete,
}: PurchaseReportDetailsTableProps) {
  const allSelected = rows.length > 0 && rows.every((row) => selectedIds.has(row.id));

  if (rows.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
        <p className="text-sm font-semibold text-slate-700">No purchase records found</p>
        <p className="max-w-xs text-sm text-slate-400">
          Try adjusting your search keywords, supplier, or category filter.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[1080px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-slate-100 text-left text-xs text-slate-400">
            <th className="w-10 py-3 pl-1">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={onToggleSelectAll}
                aria-label="Select all purchase report rows"
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-2 focus:ring-blue-200 cursor-pointer"
              />
            </th>
            <th className="py-3 pr-3 font-medium">#</th>
            <th className="py-3 pr-3 font-medium">Date</th>
            <th className="py-3 pr-3 font-medium">Bill No.</th>
            <th className="py-3 pr-3 font-medium">Supplier Name</th>
            <th className="py-3 pr-3 font-medium">Product Name</th>
            <th className="py-3 pr-3 font-medium">Category</th>
            <th className="py-3 pr-3 font-medium text-center">Qty</th>
            <th className="py-3 pr-3 font-medium text-right">Unit Price (৳)</th>
            <th className="py-3 pr-3 font-medium text-right">Total (৳)</th>
            <th className="py-3 pr-3 font-medium text-center">Status</th>
            <th className="py-3 px-3 text-center font-medium w-36">Action</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => {
            const isSelected = selectedIds.has(row.id);

            return (
              <tr
                key={row.id}
                className={`border-b border-slate-50 transition last:border-b-0 hover:bg-slate-50/80 ${
                  isSelected ? "bg-blue-50/30" : ""
                }`}
              >
                <td className="py-3 pl-1">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => onToggleSelect(row.id)}
                    aria-label={`Select ${row.billNo}`}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-2 focus:ring-blue-200 cursor-pointer"
                  />
                </td>
                <td className="whitespace-nowrap py-3 pr-3 text-slate-400 text-xs">{index + 1}</td>
                <td className="whitespace-nowrap py-3 pr-3 text-slate-600 text-xs">{row.date}</td>
                <td className="whitespace-nowrap py-3 pr-3 font-bold text-slate-900">{row.billNo}</td>
                <td className="whitespace-nowrap py-3 pr-3 text-slate-700 font-medium">{row.supplierName}</td>
                <td className="whitespace-nowrap py-3 pr-3 font-semibold text-slate-900">{row.productName}</td>
                <td className="whitespace-nowrap py-3 pr-3">
                  <CategoryBadge category={row.category} />
                </td>
                <td className="whitespace-nowrap py-3 pr-3 text-slate-700 font-mono text-center">
                  {formatNumber(row.quantity)}
                </td>
                <td className="whitespace-nowrap py-3 pr-3 text-slate-700 text-right">
                  {formatNumber(row.unitPrice)}
                </td>
                <td className="whitespace-nowrap py-3 pr-3 font-bold text-slate-900 text-right">
                  {formatCurrency(row.total)}
                </td>
                <td className="whitespace-nowrap py-3 pr-3 text-center">
                  <PurchaseReportStatusBadge status={row.status} />
                </td>
                <td className="whitespace-nowrap py-3 px-3 text-center">
                  <div className="flex items-center justify-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onView(row)}
                      title="View Bill"
                      aria-label={`View Bill ${row.billNo}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition hover:bg-blue-100 hover:border-blue-200 border border-transparent shadow-2xs hover:scale-105 active:scale-95 cursor-pointer"
                    >
                      <Eye className="h-4 w-4" strokeWidth={2.2} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onPrint?.(row)}
                      title="Print Bill"
                      aria-label={`Print Bill ${row.billNo}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 transition hover:bg-indigo-100 hover:border-indigo-200 border border-transparent shadow-2xs hover:scale-105 active:scale-95 cursor-pointer"
                    >
                      <Printer className="h-4 w-4" strokeWidth={2.2} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(row)}
                      title="Delete Record"
                      aria-label={`Delete Record ${row.billNo}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600 transition hover:bg-rose-100 hover:border-rose-200 border border-transparent shadow-2xs hover:scale-105 active:scale-95 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={2.2} />
                    </button>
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
