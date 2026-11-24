import type { ProductCategory } from "@/data/products";

const toneByCategory: Record<ProductCategory, string> = {
  "Bike Parts": "bg-blue-100 text-blue-700",
  "Automobile Parts": "bg-emerald-100 text-emerald-700",
  "Engine Parts": "bg-amber-100 text-amber-700",
  "Electrical Parts": "bg-rose-100 text-rose-600",
  "Body Parts": "bg-violet-100 text-violet-700",
  Lubricants: "bg-indigo-100 text-indigo-700",
  Accessories: "bg-slate-200 text-slate-600",
  "Brake Parts": "bg-cyan-100 text-cyan-700",
};

export default function CategoryBadge({ category }: { category: ProductCategory }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${toneByCategory[category]}`}
    >
      {category}
    </span>
  );
}
