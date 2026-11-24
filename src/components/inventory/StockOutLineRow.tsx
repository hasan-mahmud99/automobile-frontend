import { AlertTriangle, Trash2 } from "lucide-react";
import StockBadge from "@/components/products/StockBadge";
import type { StockOutLineItem } from "@/data/stockOut";
import { formatCurrency } from "@/lib/currency";

interface StockOutLineRowProps {
  index: number;
  line: StockOutLineItem;
  onQuantityChange: (id: string, quantity: number) => void;
  onUnitPriceChange: (id: string, unitPrice: number) => void;
  onRemove: (id: string) => void;
}

export default function StockOutLineRow({
  index,
  line,
  onQuantityChange,
  onUnitPriceChange,
  onRemove,
}: StockOutLineRowProps) {
  const Icon = line.icon;
  const total = line.quantity * line.unitPrice;
  const isOverStock = line.quantity > line.currentStock;

  return (
    <tr className={`border-t border-slate-50 transition hover:bg-slate-50/50 ${isOverStock ? "bg-rose-50/30" : ""}`}>
      <td className="whitespace-nowrap py-3 pr-2 text-slate-400">{index}</td>
      <td className="py-3 pr-3">
        <div className="flex items-center gap-3">
          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${line.iconClassName}`}>
            <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
          </span>
          <div>
            <span className="whitespace-nowrap text-sm font-semibold text-slate-900">{line.name}</span>
            {isOverStock && (
              <span className="flex items-center gap-1 text-[11px] font-medium text-rose-600 mt-0.5">
                <AlertTriangle className="h-3 w-3" /> Exceeds stock ({line.currentStock} avail)
              </span>
            )}
          </div>
        </div>
      </td>
      <td className="whitespace-nowrap py-3 pr-3 text-sm text-slate-500 font-mono text-xs">{line.code}</td>
      <td className="whitespace-nowrap py-3 pr-3">
        <StockBadge stock={line.currentStock} />
      </td>
      <td className="whitespace-nowrap py-3 pr-3">
        <input
          type="number"
          min={1}
          value={line.quantity}
          onChange={(event) => onQuantityChange(line.id, Math.max(1, Number(event.target.value)))}
          aria-label={`Quantity of ${line.name}`}
          className={`w-20 rounded-lg border px-2 py-1.5 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 ${
            isOverStock
              ? "border-rose-400 bg-rose-50 text-rose-800 focus:ring-rose-200"
              : "border-slate-200 focus:border-blue-500 focus:ring-blue-100"
          }`}
        />
      </td>
      <td className="whitespace-nowrap py-3 pr-3">
        <input
          type="number"
          min={0}
          value={line.unitPrice}
          onChange={(event) => onUnitPriceChange(line.id, Math.max(0, Number(event.target.value)))}
          aria-label={`Unit price of ${line.name}`}
          className="w-24 rounded-lg border border-slate-200 px-2 py-1.5 text-sm font-semibold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
        />
      </td>
      <td className="whitespace-nowrap py-3 pr-3 text-sm font-bold text-slate-900 font-mono">
        {formatCurrency(total)}
      </td>
      <td className="py-3 text-right">
        <button
          type="button"
          onClick={() => onRemove(line.id)}
          aria-label={`Remove ${line.name}`}
          className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-red-500 transition hover:bg-red-100 cursor-pointer"
        >
          <Trash2 className="h-4 w-4" strokeWidth={2} />
        </button>
      </td>
    </tr>
  );
}
