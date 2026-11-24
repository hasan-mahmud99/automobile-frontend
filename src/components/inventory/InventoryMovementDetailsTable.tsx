"use client";

import { useState } from "react";
import { Box, Check, ClipboardList, Copy, Eye, Pencil, Printer, Trash2 } from "lucide-react";
import InventoryMovementTypeBadge from "@/components/inventory/InventoryMovementTypeBadge";
import type { InventoryMovementRecord } from "@/data/inventoryReports";
import { formatNumber } from "@/lib/currency";

interface InventoryMovementDetailsTableProps {
  records: InventoryMovementRecord[];
  onView: (record: InventoryMovementRecord) => void;
  onPrint?: (record: InventoryMovementRecord) => void;
  onDuplicate?: (record: InventoryMovementRecord) => void;
  onEdit?: (record: InventoryMovementRecord) => void;
  onDelete?: (record: InventoryMovementRecord) => void;
  onResetFilters?: () => void;
  isFiltered?: boolean;
  startIndex?: number;
}

export default function InventoryMovementDetailsTable({
  records,
  onView,
  onPrint,
  onDuplicate,
  onEdit,
  onDelete,
  onResetFilters,
  isFiltered = false,
  startIndex = 0,
}: InventoryMovementDetailsTableProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  function handleCopy(refNo: string, id: string, record: InventoryMovementRecord) {
    try {
      navigator.clipboard.writeText(refNo);
      setCopiedId(id);
      setTimeout(() => {
        setCopiedId(null);
      }, 2000);
    } catch {
      // ignore clipboard error
    }

    if (onDuplicate) {
      onDuplicate(record);
    }
  }

  if (records.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
          <ClipboardList className="h-6 w-6" strokeWidth={1.75} />
        </div>
        <div>
          <p className="text-sm font-bold text-slate-800">No movement records found</p>
          <p className="max-w-xs text-xs text-slate-400 mt-1">
            Try adjusting your search keyword, category, or warehouse filters.
          </p>
        </div>
        {isFiltered && onResetFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-1 rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-blue-600 shadow-xs hover:bg-slate-50 transition cursor-pointer"
          >
            Clear all filters
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[1080px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-slate-100 text-left text-xs font-semibold text-slate-400">
            <th className="py-3 pr-3 font-semibold">#</th>
            <th className="py-3 pr-3 font-semibold">Date</th>
            <th className="py-3 pr-3 font-semibold">Reference No.</th>
            <th className="py-3 pr-3 font-semibold">Type</th>
            <th className="py-3 pr-3 font-semibold">Product</th>
            <th className="py-3 pr-3 font-semibold">SKU</th>
            <th className="py-3 pr-3 font-semibold">Warehouse</th>
            <th className="py-3 pr-3 font-semibold">Quantity</th>
            <th className="py-3 pr-3 font-semibold">Remarks</th>
            <th className="py-3 pl-1 text-right font-semibold">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {records.map((record, index) => {
            const { product } = record;
            const Icon =
              product && (typeof product.icon === "function" || typeof product.icon === "object")
                ? product.icon
                : Box;
            const isNegative = record.quantity < 0;
            const isCopied = copiedId === record.id;

            return (
              <tr
                key={record.id}
                className="transition hover:bg-slate-50/60 group"
              >
                <td className="whitespace-nowrap py-3 pr-3 text-xs font-medium text-slate-400">
                  {startIndex + index + 1}
                </td>
                <td className="whitespace-nowrap py-3 pr-3 text-xs font-medium text-slate-600">
                  {record.date}
                </td>
                <td className="whitespace-nowrap py-3 pr-3">
                  <span className="font-mono text-xs font-bold text-slate-900">
                    {record.referenceNo}
                  </span>
                </td>
                <td className="whitespace-nowrap py-3 pr-3">
                  <InventoryMovementTypeBadge type={record.type} />
                </td>
                <td className="py-3 pr-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                        product?.iconClassName || "bg-slate-100 text-slate-600"
                      }`}
                    >
                      <Icon className="h-4 w-4" strokeWidth={1.75} />
                    </span>
                    <span className="whitespace-nowrap text-sm font-semibold text-slate-900">
                      {product?.name || "Product"}
                    </span>
                  </div>
                </td>
                <td className="whitespace-nowrap py-3 pr-3">
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-medium text-slate-600">
                    {product?.code || "N/A"}
                  </span>
                </td>
                <td className="whitespace-nowrap py-3 pr-3 text-xs text-slate-600">
                  {record.warehouse}
                </td>
                <td
                  className={`whitespace-nowrap py-3 pr-3 text-xs font-bold ${
                    isNegative ? "text-rose-600" : "text-emerald-600"
                  }`}
                >
                  {isNegative ? "" : "+"}
                  {formatNumber(record.quantity)}
                </td>
                <td className="max-w-[220px] truncate py-3 pr-3 text-xs text-slate-600" title={record.remarks}>
                  {record.remarks}
                </td>
                <td className="whitespace-nowrap py-3 pl-1 text-right">
                  <div className="flex items-center justify-end gap-1.5">
                    {/* View Details Button */}
                    <button
                      type="button"
                      onClick={() => onView(record)}
                      title={`View details for ${record.referenceNo}`}
                      aria-label={`View ${record.referenceNo}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition hover:bg-blue-100 hover:text-blue-700 cursor-pointer shadow-2xs"
                    >
                      <Eye className="h-4 w-4" strokeWidth={2} />
                    </button>

                    {/* Print Slip Button */}
                    <button
                      type="button"
                      onClick={() => (onPrint ? onPrint(record) : onView(record))}
                      title={`Print movement slip for ${record.referenceNo}`}
                      aria-label={`Print ${record.referenceNo}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600 transition hover:bg-slate-200 hover:text-slate-800 cursor-pointer shadow-2xs"
                    >
                      <Printer className="h-3.5 w-3.5" strokeWidth={2} />
                    </button>

                    {/* Copy Reference / Duplicate */}
                    <button
                      type="button"
                      onClick={() => handleCopy(record.referenceNo, record.id, record)}
                      title={isCopied ? "Copied & Ready to Duplicate!" : `Copy ref & duplicate ${record.referenceNo}`}
                      aria-label={`Copy ${record.referenceNo}`}
                      className={`flex h-8 w-8 items-center justify-center rounded-lg transition cursor-pointer shadow-2xs ${
                        isCopied
                          ? "bg-emerald-50 text-emerald-600"
                          : "bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-800"
                      }`}
                    >
                      {isCopied ? (
                        <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                      ) : (
                        <Copy className="h-3.5 w-3.5" strokeWidth={2} />
                      )}
                    </button>

                    {/* Edit Record */}
                    {onEdit && (
                      <button
                        type="button"
                        onClick={() => onEdit(record)}
                        title={`Edit ${record.referenceNo}`}
                        aria-label={`Edit ${record.referenceNo}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600 transition hover:bg-amber-100 hover:text-amber-800 cursor-pointer shadow-2xs"
                      >
                        <Pencil className="h-3.5 w-3.5" strokeWidth={2} />
                      </button>
                    )}

                    {/* Delete Record */}
                    {onDelete && (
                      <button
                        type="button"
                        onClick={() => onDelete(record)}
                        title={`Delete ${record.referenceNo}`}
                        aria-label={`Delete ${record.referenceNo}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-500 transition hover:bg-rose-100 hover:text-rose-700 cursor-pointer shadow-2xs"
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={2} />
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
