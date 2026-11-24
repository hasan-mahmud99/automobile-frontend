"use client";

import { Box, Eye, Pencil, Trash2 } from "lucide-react";
import StockBadge from "@/components/products/StockBadge";
import type { StockTransferLineItem } from "@/data/stockTransfer";

interface StockTransferLineRowProps {
  index: number;
  line: StockTransferLineItem;
  onQuantityChange: (id: string, quantity: number) => void;
  onUnitCostChange: (id: string, unitCost: number) => void;
  onRemove: (id: string) => void;
  onView?: (line: StockTransferLineItem) => void;
  onEdit?: (line: StockTransferLineItem) => void;
}

export default function StockTransferLineRow({
  index,
  line,
  onQuantityChange,
  onUnitCostChange,
  onRemove,
  onView,
  onEdit,
}: StockTransferLineRowProps) {
  const Icon = typeof line.icon === "function" || typeof line.icon === "object" ? line.icon : Box;
  const total = line.quantity * line.unitCost;

  return (
    <tr className="border-t border-slate-50 transition hover:bg-slate-50/50 group">
      <td className="whitespace-nowrap py-3 pr-2 text-xs font-medium text-slate-400">{index}</td>
      <td className="py-3 pr-3">
        <div className="flex items-center gap-3">
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
              line.iconClassName || "bg-blue-50 text-blue-600"
            }`}
          >
            <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
          </span>
          <div>
            <span className="whitespace-nowrap text-sm font-semibold text-slate-900 block">{line.name}</span>
            {line.category && (
              <span className="text-[11px] text-slate-400 block font-normal">{line.category}</span>
            )}
          </div>
        </div>
      </td>
      <td className="whitespace-nowrap py-3 pr-3 text-sm text-slate-500 font-mono font-medium">{line.code}</td>
      <td className="whitespace-nowrap py-3 pr-3">
        <StockBadge stock={line.availableStock} />
      </td>
      <td className="whitespace-nowrap py-3 pr-3">
        <input
          type="number"
          min={1}
          max={line.availableStock}
          value={line.quantity}
          onChange={(event) => onQuantityChange(line.id, Math.max(1, Number(event.target.value)))}
          aria-label={`Transfer quantity of ${line.name}`}
          className="w-20 rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm font-bold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
        />
      </td>
      <td className="whitespace-nowrap py-3 pr-3">
        <input
          type="number"
          min={0}
          value={line.unitCost}
          onChange={(event) => onUnitCostChange(line.id, Number(event.target.value))}
          aria-label={`Unit cost of ${line.name}`}
          className="w-24 rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm font-semibold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
        />
      </td>
      <td className="whitespace-nowrap py-3 pr-3 text-sm font-bold text-slate-900">
        {total.toLocaleString("en-US")}
      </td>
      <td className="whitespace-nowrap py-3 pr-2 text-right">
        <div className="flex items-center justify-end gap-1.5">
          {/* View Details */}
          {onView && (
            <button
              type="button"
              onClick={() => onView(line)}
              title={`View ${line.name} details`}
              aria-label={`View ${line.name}`}
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition hover:bg-blue-100 hover:text-blue-700 cursor-pointer"
            >
              <Eye className="h-4 w-4" strokeWidth={2} />
            </button>
          )}

          {/* Edit Line */}
          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(line)}
              title={`Edit ${line.name}`}
              aria-label={`Edit ${line.name}`}
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600 transition hover:bg-slate-200 hover:text-slate-900 cursor-pointer"
            >
              <Pencil className="h-4 w-4" strokeWidth={2} />
            </button>
          )}

          {/* Remove Line */}
          <button
            type="button"
            onClick={() => onRemove(line.id)}
            title={`Remove ${line.name}`}
            aria-label={`Remove ${line.name}`}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-500 transition hover:bg-rose-100 hover:text-rose-700 cursor-pointer"
          >
            <Trash2 className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>
      </td>
    </tr>
  );
}
