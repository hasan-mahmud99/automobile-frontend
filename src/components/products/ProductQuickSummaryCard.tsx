import { Box, DollarSign, Info, Ruler, Tag } from "lucide-react";
import type { ProductBrand, ProductCategory, ProductUnit } from "@/data/products";
import { formatCurrency } from "@/lib/currency";

interface ProductQuickSummaryCardProps {
  category: ProductCategory;
  brand: ProductBrand;
  unit: ProductUnit;
  sellingPrice: string;
  openingStock: string;
}

export default function ProductQuickSummaryCard({
  category,
  brand,
  unit,
  sellingPrice,
  openingStock,
}: ProductQuickSummaryCardProps) {
  const salePriceValue = Number.parseFloat(sellingPrice) || 0;
  const stockValue = Number.parseInt(openingStock, 10) || 0;

  const rows = [
    { icon: Tag, label: "Category", value: category },
    { icon: Info, label: "Brand", value: brand },
    { icon: Ruler, label: "Unit", value: unit },
    { icon: DollarSign, label: "Sale Price", value: formatCurrency(salePriceValue) },
    { icon: Box, label: "Opening Stock", value: `${stockValue} units` },
  ];

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center gap-2.5">
        <Info className="h-5 w-5 text-slate-700" strokeWidth={2} />
        <h2 className="text-base font-bold text-slate-900">Quick Summary</h2>
      </div>

      <div className="mt-3 divide-y divide-slate-50">
        {rows.map((row) => {
          const Icon = row.icon;
          return (
            <div key={row.label} className="flex items-center justify-between gap-4 py-2.5">
              <span className="flex items-center gap-2 text-sm text-slate-500">
                <Icon className="h-4 w-4 text-slate-400" strokeWidth={2} />
                {row.label}
              </span>
              <span className="text-sm font-semibold text-slate-800">{row.value}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
