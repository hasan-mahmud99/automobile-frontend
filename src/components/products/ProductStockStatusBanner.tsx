import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
import { getInventoryStatus, type InventoryStatus } from "@/data/inventory";
import type { Product } from "@/data/products";

const bannerByStatus: Record<
  InventoryStatus,
  { containerClassName: string; iconClassName: string; icon: typeof CheckCircle2; caption: string }
> = {
  "In Stock": {
    containerClassName: "border-emerald-100 bg-emerald-50",
    iconClassName: "bg-emerald-500 text-white",
    icon: CheckCircle2,
    caption: "Stock level is above minimum required level.",
  },
  "Low Stock": {
    containerClassName: "border-amber-100 bg-amber-50",
    iconClassName: "bg-amber-500 text-white",
    icon: AlertTriangle,
    caption: "Stock level is at or below the minimum required level.",
  },
  "Out of Stock": {
    containerClassName: "border-rose-100 bg-rose-50",
    iconClassName: "bg-rose-500 text-white",
    icon: XCircle,
    caption: "Product is out of stock. Reorder as soon as possible.",
  },
};

export default function ProductStockStatusBanner({ product }: { product: Product }) {
  const status = getInventoryStatus(product.stock, product.reorderLevel);
  const { containerClassName, iconClassName, icon: Icon, caption } = bannerByStatus[status];

  return (
    <div className={`flex items-start gap-3 rounded-2xl border p-5 ${containerClassName}`}>
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconClassName}`}>
        <Icon className="h-5 w-5" strokeWidth={2} />
      </span>
      <div>
        <p className="text-sm font-semibold text-slate-700">Stock Status</p>
        <p className="text-lg font-bold text-slate-900">{status}</p>
        <p className="mt-0.5 text-sm text-slate-600">{caption}</p>
      </div>
    </div>
  );
}
