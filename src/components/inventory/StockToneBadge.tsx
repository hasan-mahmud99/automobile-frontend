import type { StockTone } from "@/data/products";

const toneByStockTone: Record<StockTone, string> = {
  healthy: "bg-emerald-100 text-emerald-700",
  low: "bg-amber-100 text-amber-700",
  critical: "bg-rose-100 text-rose-600",
};

const labelByStockTone: Record<StockTone, string> = {
  healthy: "Healthy",
  low: "Warning",
  critical: "Critical",
};

export default function StockToneBadge({ tone }: { tone: StockTone }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${toneByStockTone[tone]}`}>
      {labelByStockTone[tone]}
    </span>
  );
}
