import type { SupplierCategory } from "@/data/suppliers";

const toneByCategory: Record<SupplierCategory, string> = {
  "Brake & Clutch": "bg-blue-100 text-blue-700",
  "Engine Parts": "bg-amber-100 text-amber-700",
  "Electrical Parts": "bg-rose-100 text-rose-600",
  "Ignition Parts": "bg-violet-100 text-violet-700",
  Lubricants: "bg-indigo-100 text-indigo-700",
  Batteries: "bg-emerald-100 text-emerald-700",
  Filters: "bg-teal-100 text-teal-700",
  "Body Parts": "bg-orange-100 text-orange-700",
  Transmission: "bg-slate-200 text-slate-600",
};

export default function SupplierCategoryBadge({ category }: { category: SupplierCategory }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${toneByCategory[category]}`}>
      {category}
    </span>
  );
}
