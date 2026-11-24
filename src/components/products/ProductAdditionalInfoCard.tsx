import { Info, Pencil } from "lucide-react";
import Link from "next/link";
import type { ProductDetail } from "@/data/productDetails";

interface ProductAdditionalInfoCardProps {
  detail: ProductDetail;
  onEditClick: () => void;
}

export default function ProductAdditionalInfoCard({ detail, onEditClick }: ProductAdditionalInfoCardProps) {
  const { weightKg, dimensions, location, supplier, warranty } = detail;

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
          <Info className="h-5 w-5 text-slate-700" strokeWidth={2} />
          Additional Information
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
          <span className="text-sm text-slate-500">Weight</span>
          <span className="text-sm font-medium text-slate-800">{weightKg.toFixed(1)} kg</span>
        </div>
        <div className="flex items-center justify-between py-2.5">
          <span className="text-sm text-slate-500">Dimensions</span>
          <span className="text-sm font-medium text-slate-800">{dimensions}</span>
        </div>
        <div className="flex items-center justify-between py-2.5">
          <span className="text-sm text-slate-500">Location</span>
          <span className="text-sm font-medium text-slate-800">{location}</span>
        </div>
        <div className="flex items-center justify-between py-2.5">
          <span className="text-sm text-slate-500">Supplier</span>
          <Link href="/suppliers" className="text-sm font-medium text-blue-600 hover:text-blue-700">
            {supplier}
          </Link>
        </div>
        <div className="flex items-center justify-between py-2.5">
          <span className="text-sm text-slate-500">Warranty</span>
          <span className="text-sm font-medium text-slate-800">{warranty}</span>
        </div>
      </div>
    </div>
  );
}
