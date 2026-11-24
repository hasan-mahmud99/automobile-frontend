import { getStockTone } from "@/data/products";

const toneClassName: Record<ReturnType<typeof getStockTone>, string> = {
  healthy: "bg-emerald-100 text-emerald-700",
  low: "bg-amber-100 text-amber-700",
  critical: "bg-rose-100 text-rose-600",
};

export default function StockBadge({ stock }: { stock: number }) {
  const tone = getStockTone(stock);

  return (
    <span className={`inline-flex min-w-[2.5rem] justify-center rounded-full px-2.5 py-1 text-xs font-semibold ${toneClassName[tone]}`}>
      {stock}
    </span>
  );
}
