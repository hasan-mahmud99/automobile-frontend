import { Pencil, Tag } from "lucide-react";
import {
  getEffectiveDealerPrice,
  getEffectiveMinWholesaleQty,
  getEffectiveWholesalePrice,
} from "@/data/products";
import type { ProductDetail } from "@/data/productDetails";
import { formatNumber } from "@/lib/currency";

interface ProductPricingCardProps {
  detail: ProductDetail;
  onEditClick: () => void;
}

export default function ProductPricingCard({ detail, onEditClick }: ProductPricingCardProps) {
  const { product, profitMargin, mrp } = detail;

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
          <Tag className="h-5 w-5 text-slate-700" strokeWidth={2} />
          Pricing Information
        </h2>
        <button
          type="button"
          onClick={onEditClick}
          className="flex items-center gap-1.5 rounded-xl border border-blue-200 px-3 py-1.5 text-sm font-semibold text-blue-600 transition hover:bg-blue-50"
        >
          <Pencil className="h-3.5 w-3.5" strokeWidth={2} />
          Edit
        </button>
      </div>

      <div className="mt-4 divide-y divide-slate-50">
        <div className="flex items-center justify-between py-2.5">
          <span className="text-sm text-slate-500">Purchase Price (৳)</span>
          <span className="text-sm font-semibold text-slate-900">{formatNumber(product.purchasePrice)}</span>
        </div>
        <div className="flex items-center justify-between py-2.5">
          <span className="text-sm text-slate-500">Retail Selling Price (৳)</span>
          <span className="text-sm font-semibold text-emerald-700">{formatNumber(product.sellingPrice)}</span>
        </div>
        <div className="flex items-center justify-between py-2.5">
          <span className="text-sm text-slate-500">Wholesale Price (৳)</span>
          <span className="text-sm font-semibold text-blue-700">
            {formatNumber(getEffectiveWholesalePrice(product))}
          </span>
        </div>
        <div className="flex items-center justify-between py-2.5">
          <span className="text-sm text-slate-500">Dealer Price (৳)</span>
          <span className="text-sm font-semibold text-violet-700">
            {formatNumber(getEffectiveDealerPrice(product))}
          </span>
        </div>
        <div className="flex items-center justify-between py-2.5">
          <span className="text-sm text-slate-500">Min Wholesale Qty</span>
          <span className="text-sm font-semibold text-slate-900">
            {getEffectiveMinWholesaleQty(product)} {product.unit}
          </span>
        </div>
        <div className="flex items-center justify-between py-2.5">
          <span className="text-sm text-slate-500">Profit Margin</span>
          <span className="text-sm font-semibold text-emerald-600">{profitMargin.toFixed(2)}%</span>
        </div>
      </div>
    </div>
  );
}
