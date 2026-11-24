"use client";

import { Eye, Info, Minus, Plus, Trash2 } from "lucide-react";
import CategoryBadge from "@/components/products/CategoryBadge";
import type { PurchaseLineItem } from "@/data/purchase";
import { formatCurrency } from "@/lib/currency";

interface PurchaseLineRowProps {
  index: number;
  line: PurchaseLineItem;
  onQuantityChange: (id: string, quantity: number) => void;
  onUnitPriceChange: (id: string, unitPrice: number) => void;
  onIncrease: (id: string) => void;
  onView: (line: PurchaseLineItem) => void;
  onEdit: (line: PurchaseLineItem) => void;
  onRemove: (id: string) => void;
  isHighlighted?: boolean;
}

export default function PurchaseLineRow({
  index,
  line,
  onQuantityChange,
  onUnitPriceChange,
  onIncrease,
  onView,
  onRemove,
  isHighlighted,
}: PurchaseLineRowProps) {
  const Icon = line.icon;
  const total = line.quantity * line.unitPrice;

  const stockBadgeClass =
    line.currentStock > 15
      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
      : line.currentStock > 5
      ? "bg-amber-50 text-amber-700 border-amber-200"
      : "bg-red-50 text-red-700 border-red-200";

  return (
    <tr
      className={`group border-b border-slate-100 transition-colors ${
        isHighlighted
          ? "bg-blue-50/70 ring-1 ring-inset ring-blue-300"
          : "hover:bg-slate-50/70"
      }`}
    >
      {/* 1. Index */}
      <td className="whitespace-nowrap py-3.5 pl-4 pr-2 text-xs font-medium text-slate-400 font-mono">
        {index}
      </td>

      {/* 2. Product Name & Icon */}
      <td className="py-3.5 pr-4">
        <div className="flex items-center gap-3">
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition group-hover:scale-105 ${line.iconClassName}`}
          >
            <Icon className="h-4.5 w-4.5" strokeWidth={1.75} />
          </span>
          <div className="min-w-0">
            <span className="block text-sm font-semibold text-slate-900 group-hover:text-blue-600 transition">
              {line.name}
            </span>
            <span className="text-[11px] font-mono text-slate-400">
              {line.code}
            </span>
          </div>
        </div>
      </td>

      {/* 3. SKU */}
      <td className="whitespace-nowrap py-3.5 pr-3 text-xs font-mono font-medium text-slate-600">
        {line.code}
      </td>

      {/* 4. Category */}
      <td className="whitespace-nowrap py-3.5 pr-3">
        <CategoryBadge category={line.category} />
      </td>

      {/* 5. Current Stock Indicator */}
      <td className="whitespace-nowrap py-3.5 pr-3">
        <span
          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold ${stockBadgeClass}`}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-current" />
          {line.currentStock} units
        </span>
      </td>

      {/* 6. Purchase Quantity with Stepper */}
      <td className="whitespace-nowrap py-3.5 pr-3">
        <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white p-0.5 shadow-2xs transition hover:border-slate-300 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
          <button
            type="button"
            onClick={() => onQuantityChange(line.id, Math.max(1, line.quantity - 1))}
            disabled={line.quantity <= 1}
            title="Decrease quantity by 1"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition disabled:opacity-30 cursor-pointer"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <input
            type="number"
            min={1}
            value={line.quantity}
            onChange={(event) =>
              onQuantityChange(line.id, Math.max(1, Number(event.target.value) || 1))
            }
            aria-label={`Purchase quantity of ${line.name}`}
            className="w-12 text-center text-xs font-bold text-slate-900 focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          />
          <button
            type="button"
            onClick={() => onIncrease(line.id)}
            title="Increase quantity by 1"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </td>

      {/* 7. Unit Cost with Currency Prefix */}
      <td className="whitespace-nowrap py-3.5 pr-3">
        <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white px-2.5 py-1 shadow-2xs transition hover:border-slate-300 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
          <span className="text-xs font-bold text-slate-400 mr-1.5">৳</span>
          <input
            type="number"
            min={0}
            value={line.unitPrice}
            onChange={(event) =>
              onUnitPriceChange(line.id, Math.max(0, Number(event.target.value) || 0))
            }
            aria-label={`Unit cost of ${line.name}`}
            className="w-18 text-right text-xs font-semibold text-slate-900 focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          />
        </div>
      </td>

      {/* 8. Total Amount */}
      <td className="whitespace-nowrap py-3.5 pr-4 text-sm font-bold text-slate-900">
        {formatCurrency(total)}
      </td>

      {/* 9. Clean Action Column */}
      <td className="py-3.5 pr-4 text-right">
        <div className="inline-flex items-center justify-end gap-1">
          {/* Details / Preview */}
          <button
            type="button"
            onClick={() => onView(line)}
            title={`View specs for ${line.name}`}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-blue-600 transition cursor-pointer"
          >
            <Eye className="h-4 w-4" strokeWidth={1.75} />
          </button>

          {/* Remove / Delete */}
          <button
            type="button"
            onClick={() => onRemove(line.id)}
            title={`Remove ${line.name} from purchase order`}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 transition cursor-pointer"
          >
            <Trash2 className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
      </td>
    </tr>
  );
}
