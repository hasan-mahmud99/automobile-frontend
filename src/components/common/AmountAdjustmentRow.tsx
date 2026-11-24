import type { DiscountMode } from "@/data/pos";
import { CURRENCY_SYMBOL, formatCurrency } from "@/lib/currency";

interface AmountAdjustmentRowProps {
  label: string;
  mode: DiscountMode;
  onToggleMode: () => void;
  value: number;
  onValueChange: (value: number) => void;
  computedAmount: number;
}

export default function AmountAdjustmentRow({
  label,
  mode,
  onToggleMode,
  value,
  onValueChange,
  computedAmount,
}: AmountAdjustmentRowProps) {
  return (
    <div className="flex items-center justify-between text-slate-500">
      <span>{label}</span>
      <div className="flex items-center gap-2">
        <div className="flex items-center rounded-lg border border-slate-200">
          <button
            type="button"
            onClick={onToggleMode}
            title={`Toggle ${label.toLowerCase()} between percentage and flat amount`}
            className="flex h-full items-center justify-center rounded-l-lg bg-blue-50 px-2 py-1.5 text-xs font-bold text-blue-600 hover:bg-blue-100"
          >
            {mode === "percent" ? "%" : CURRENCY_SYMBOL}
          </button>
          <input
            type="number"
            min={0}
            max={mode === "percent" ? 100 : undefined}
            value={value}
            onChange={(event) => onValueChange(Number(event.target.value))}
            aria-label={`${label} value`}
            className="w-16 rounded-r-lg py-1 pr-2 text-right text-sm text-slate-900 focus:outline-none"
          />
        </div>
        <span className="w-20 text-right font-medium text-slate-900">
          {formatCurrency(computedAmount)}
        </span>
      </div>
    </div>
  );
}
