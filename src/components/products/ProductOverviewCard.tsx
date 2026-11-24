"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import ProductStatusBadge from "@/components/products/ProductStatusBadge";
import type { ProductDetail } from "@/data/productDetails";

const galleryTones = ["bg-slate-50", "bg-blue-50", "bg-emerald-50", "bg-amber-50"];

interface ProductOverviewCardProps {
  detail: ProductDetail;
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2">
      <span className="text-sm text-slate-500">{label}</span>
      <span className="text-right text-sm font-medium text-slate-800">{value}</span>
    </div>
  );
}

export default function ProductOverviewCard({ detail }: ProductOverviewCardProps) {
  const { product, barcode, hsnCode, description } = detail;
  const Icon = product.icon;
  const [activeImage, setActiveImage] = useState(0);

  function goToPrevious() {
    setActiveImage((current) => (current === 0 ? galleryTones.length - 1 : current - 1));
  }

  function goToNext() {
    setActiveImage((current) => (current === galleryTones.length - 1 ? 0 : current + 1));
  }

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,280px)_1fr]">
        <div>
          <div className={`relative flex aspect-square items-center justify-center rounded-2xl ${galleryTones[activeImage]}`}>
            <span className={`flex h-32 w-32 items-center justify-center rounded-2xl ${product.iconClassName}`}>
              <Icon className="h-16 w-16" strokeWidth={1.5} />
            </span>
            <button
              type="button"
              onClick={goToPrevious}
              aria-label="Previous image"
              className="absolute left-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white text-slate-500 shadow-md transition hover:text-slate-700"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={2} />
            </button>
            <button
              type="button"
              onClick={goToNext}
              aria-label="Next image"
              className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white text-slate-500 shadow-md transition hover:text-slate-700"
            >
              <ChevronRight className="h-4 w-4" strokeWidth={2} />
            </button>
          </div>

          <div className="mt-3 grid grid-cols-4 gap-2">
            {galleryTones.map((tone, index) => (
              <button
                key={tone + index}
                type="button"
                onClick={() => setActiveImage(index)}
                aria-label={`View image ${index + 1}`}
                aria-current={activeImage === index}
                className={`flex aspect-square items-center justify-center rounded-xl border-2 ${tone} ${
                  activeImage === index ? "border-blue-500" : "border-transparent"
                }`}
              >
                <Icon className={`h-6 w-6 ${product.iconClassName.split(" ")[1] ?? "text-slate-500"}`} strokeWidth={1.5} />
              </button>
            ))}
          </div>
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-600">
              {product.code}
            </span>
            <ProductStatusBadge status={product.status} />
          </div>

          <h2 className="mt-2 text-xl font-bold text-slate-900">{product.name}</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{description}</p>

          <div className="mt-4 divide-y divide-slate-50 border-t border-slate-50">
            <InfoRow label="Brand" value={product.brand} />
            <InfoRow label="Category" value={product.category} />
            <InfoRow label="SKU" value={product.code} />
            <InfoRow label="Unit" value={product.unit} />
            <InfoRow label="HSN Code" value={hsnCode} />
            <InfoRow label="Barcode" value={barcode} />
            <InfoRow label="Reorder Level" value={`${product.reorderLevel}`} />
          </div>
        </div>
      </div>
    </div>
  );
}
