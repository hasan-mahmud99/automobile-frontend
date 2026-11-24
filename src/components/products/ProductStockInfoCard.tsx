import { AlertTriangle, Boxes, Layers, ShoppingCart } from "lucide-react";
import type { ProductDetail } from "@/data/productDetails";

interface ProductStockInfoCardProps {
  detail: ProductDetail;
  onViewHistoryClick: () => void;
}

export default function ProductStockInfoCard({ detail, onViewHistoryClick }: ProductStockInfoCardProps) {
  const { product, reservedStock, availableStock } = detail;

  const stats = [
    { label: "Current Stock", value: product.stock, icon: Layers, iconClassName: "bg-blue-100 text-blue-600" },
    { label: "Reserved Stock", value: reservedStock, icon: ShoppingCart, iconClassName: "bg-emerald-100 text-emerald-600" },
    { label: "Available Stock", value: availableStock, icon: Boxes, iconClassName: "bg-amber-100 text-amber-600" },
    { label: "Min. Stock Level", value: product.reorderLevel, icon: AlertTriangle, iconClassName: "bg-rose-100 text-rose-600" },
  ];

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
          <Layers className="h-5 w-5 text-slate-700" strokeWidth={2} />
          Stock Information
        </h2>
        <button
          type="button"
          onClick={onViewHistoryClick}
          className="rounded-xl border border-slate-200 px-3 py-1.5 text-sm font-semibold text-blue-600 transition hover:bg-blue-50"
        >
          View History
        </button>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="flex items-start gap-2.5">
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${stat.iconClassName}`}>
                <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
              </span>
              <div>
                <p className="text-xs text-slate-500">{stat.label}</p>
                <p className="text-base font-bold text-slate-900">{stat.value}</p>
                <p className="text-xs text-slate-400">{product.unit}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
