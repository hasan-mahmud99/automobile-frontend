import type { ProductStatus } from "@/data/products";

const toneByStatus: Record<ProductStatus, string> = {
  Active: "bg-emerald-100 text-emerald-700",
  Draft: "bg-amber-100 text-amber-700",
  Inactive: "bg-slate-100 text-slate-500",
};

export default function ProductStatusBadge({ status }: { status: ProductStatus }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${toneByStatus[status]}`}
    >
      {status}
    </span>
  );
}
