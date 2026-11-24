"use client";

import { ArrowLeft, PackagePlus, Pencil } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Breadcrumb from "@/components/common/Breadcrumb";

interface ProductDetailsPageHeaderProps {
  onEditClick: () => void;
}

export default function ProductDetailsPageHeader({ onEditClick }: ProductDetailsPageHeaderProps) {
  const router = useRouter();

  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={() => router.push("/products")}
          aria-label="Back to products"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={2} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Product Details</h1>
          <p className="mt-1 text-sm text-slate-500">
            View product information, stock details, transaction history and manage inventory.
          </p>
        </div>
      </div>

      <div className="flex flex-col items-start gap-3 lg:items-end">
        <Breadcrumb
          items={[
            { label: "Dashboard", href: "/dashboard" },
            { label: "Products", href: "/products" },
            { label: "Product Details" },
          ]}
        />
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onEditClick}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            <Pencil className="h-4 w-4" strokeWidth={2} />
            Edit Product
          </button>
          <Link
            href="/inventory/stock-in"
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-200 transition hover:bg-blue-700"
          >
            <PackagePlus className="h-4 w-4" strokeWidth={2} />
            Add Stock
          </Link>
        </div>
      </div>
    </div>
  );
}
