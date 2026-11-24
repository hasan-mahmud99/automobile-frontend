"use client";

import { CreditCard, Eye, Scale, Trash2 } from "lucide-react";
import AgingStatusBadge from "@/components/customers/AgingStatusBadge";
import type { ReceivableRecord } from "@/data/receivables";
import { formatCurrency } from "@/lib/currency";

interface ReceivablesTableProps {
  records: ReceivableRecord[];
  selectedId: string | null;
  selectedIds?: Set<string>;
  onToggleSelect?: (id: string) => void;
  onToggleSelectAll?: () => void;
  onSelect: (record: ReceivableRecord) => void;
  onRecordPayment: (record: ReceivableRecord) => void;
  onViewInvoices?: (record: ReceivableRecord) => void;
  onView?: (record: ReceivableRecord) => void;
  onDelete?: (record: ReceivableRecord) => void;
  onAdjustBalance?: (record: ReceivableRecord) => void;
  startIndex?: number;
}

const avatarColorPalette = [
  "bg-blue-100 text-blue-700",
  "bg-purple-100 text-purple-700",
  "bg-emerald-100 text-emerald-700",
  "bg-amber-100 text-amber-700",
  "bg-rose-100 text-rose-700",
  "bg-cyan-100 text-cyan-700",
];

export default function ReceivablesTable({
  records,
  selectedId,
  onSelect,
  onRecordPayment,
  onView,
  onDelete,
  onAdjustBalance,
  startIndex = 0,
}: ReceivablesTableProps) {
  if (records.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
        <p className="text-sm font-semibold text-slate-700">No receivables found</p>
        <p className="max-w-xs text-sm text-slate-400">
          Try adjusting your filters or search term to find what you&apos;re looking for.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[980px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-slate-100 text-left text-xs text-slate-400">
            <th className="py-3 px-3 font-medium w-12 text-center">#</th>
            <th className="py-3 px-3 font-medium">Customer Code</th>
            <th className="py-3 px-3 font-medium">Customer Name</th>
            <th className="py-3 px-3 font-medium">Contact</th>
            <th className="py-3 px-3 font-medium">Total Sales (৳)</th>
            <th className="py-3 px-3 font-medium">Paid (৳)</th>
            <th className="py-3 px-3 font-medium">Due Amount (৳)</th>
            <th className="py-3 px-3 font-medium">Aging</th>
            <th className="py-3 px-3 font-medium">Last Payment Date</th>
            <th className="py-3 px-3 font-medium text-center">Status</th>
            <th className="py-3 px-3 text-center font-medium w-44">Action</th>
          </tr>
        </thead>
        <tbody>
          {records.map((record, index) => {
            const avatarColor = avatarColorPalette[(startIndex + index) % avatarColorPalette.length];
            const isSelected = selectedId === record.id;

            return (
              <tr
                key={record.id}
                className={`border-b border-slate-50 last:border-b-0 transition-colors ${
                  isSelected ? "bg-blue-50/60" : "hover:bg-slate-50/50"
                }`}
              >
                <td className="whitespace-nowrap py-3 px-3 text-center text-slate-400 font-medium">
                  {startIndex + index + 1}
                </td>
                <td className="whitespace-nowrap py-3 px-3 font-medium text-slate-600 font-mono text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      onSelect(record);
                      onView?.(record);
                    }}
                    className="hover:text-blue-600 hover:underline cursor-pointer transition font-semibold"
                    title={`View ${record.customerCode} details`}
                  >
                    {record.customerCode}
                  </button>
                </td>
                <td className="whitespace-nowrap py-3 px-3">
                  <button
                    type="button"
                    onClick={() => {
                      onSelect(record);
                      onView?.(record);
                    }}
                    className="flex items-center gap-3 text-left cursor-pointer"
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold shadow-2xs ${avatarColor}`}
                    >
                      {record.customerName.charAt(0).toUpperCase()}
                    </span>
                    <span className="font-semibold text-slate-900 hover:text-blue-600 transition">
                      {record.customerName}
                    </span>
                  </button>
                </td>
                <td className="whitespace-nowrap py-3 px-3 text-slate-600">
                  <p className="font-medium text-slate-800">{record.contactPerson}</p>
                  <p className="text-xs text-slate-400">{record.phone}</p>
                </td>
                <td className="whitespace-nowrap py-3 px-3 font-medium text-slate-900">
                  {formatCurrency(record.totalSales)}
                </td>
                <td className="whitespace-nowrap py-3 px-3 text-slate-600">
                  {formatCurrency(record.paidAmount)}
                </td>
                <td className="whitespace-nowrap py-3 px-3 font-semibold">
                  {record.dueAmount > 0 ? (
                    <span className="font-bold text-rose-600 font-mono">
                      {formatCurrency(record.dueAmount)}
                    </span>
                  ) : (
                    <span className="font-semibold text-emerald-600 font-mono">৳ 0</span>
                  )}
                  {typeof record.advanceBalance === "number" && record.advanceBalance > 0 && (
                    <div className="mt-0.5">
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        Wallet: +{formatCurrency(record.advanceBalance)}
                      </span>
                    </div>
                  )}
                </td>
                <td className="whitespace-nowrap py-3 px-3 text-slate-600">
                  {record.dueAmount > 0 && record.agingDays !== null ? (
                    <span className="font-medium text-slate-800">{record.agingDays} days</span>
                  ) : (
                    <span className="text-slate-400">—</span>
                  )}
                </td>
                <td className="whitespace-nowrap py-3 px-3 text-slate-500 text-xs font-medium">
                  {record.lastPaymentDate}
                </td>
                <td className="whitespace-nowrap py-3 px-3 text-center">
                  <AgingStatusBadge status={record.status} />
                </td>
                <td
                  className="whitespace-nowrap py-3 px-3 text-center"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-center gap-1.5">
                    {/* View Details */}
                    <button
                      type="button"
                      onClick={() => (onView ? onView(record) : onSelect(record))}
                      aria-label={`View ${record.customerName}`}
                      title={`View ${record.customerName} receivable profile`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition hover:bg-blue-600 hover:text-white hover:scale-105 active:scale-95 cursor-pointer shadow-2xs"
                    >
                      <Eye className="h-4 w-4" strokeWidth={2} />
                    </button>

                    {/* Record Payment */}
                    <button
                      type="button"
                      onClick={() => onRecordPayment(record)}
                      aria-label={`Record payment for ${record.customerName}`}
                      title={`Record payment (Due: ${formatCurrency(record.dueAmount)})`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 transition hover:bg-emerald-600 hover:text-white hover:scale-105 active:scale-95 cursor-pointer shadow-2xs"
                    >
                      <CreditCard className="h-4 w-4" strokeWidth={2} />
                    </button>

                    {/* Adjust Balance / Opening Due */}
                    {onAdjustBalance && (
                      <button
                        type="button"
                        onClick={() => onAdjustBalance(record)}
                        aria-label={`Adjust balance for ${record.customerName}`}
                        title="Adjust Balance / Correct Opening Due"
                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600 transition hover:bg-amber-600 hover:text-white hover:scale-105 active:scale-95 cursor-pointer shadow-2xs"
                      >
                        <Scale className="h-4 w-4" strokeWidth={2} />
                      </button>
                    )}

                    {/* Delete Entry */}
                    {onDelete && (
                      <button
                        type="button"
                        onClick={() => onDelete(record)}
                        aria-label={`Delete receivable for ${record.customerName}`}
                        title="Delete receivable entry"
                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600 transition hover:bg-rose-600 hover:text-white hover:scale-105 active:scale-95 cursor-pointer shadow-2xs"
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
