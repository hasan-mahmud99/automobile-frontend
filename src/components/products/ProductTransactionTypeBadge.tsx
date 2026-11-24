import type { ProductTransactionType } from "@/data/productDetails";

const toneByType: Record<ProductTransactionType, string> = {
  "Stock In": "bg-emerald-100 text-emerald-700",
  "Stock Out": "bg-rose-100 text-rose-600",
  Adjustment: "bg-blue-100 text-blue-700",
};

export default function ProductTransactionTypeBadge({ type }: { type: ProductTransactionType }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${toneByType[type]}`}>{type}</span>
  );
}
