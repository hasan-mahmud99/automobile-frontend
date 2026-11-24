"use client";

import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import Breadcrumb from "@/components/common/Breadcrumb";

interface CustomerDetailsPageHeaderProps {
  onEditClick: () => void;
  onDeleteClick: () => void;
}

export default function CustomerDetailsPageHeader({ onEditClick, onDeleteClick }: CustomerDetailsPageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Customer Details</h1>
        <p className="mt-1 text-sm text-slate-500">
          View customer information, purchase history, and manage account details.
        </p>
      </div>

      <div className="flex flex-col items-start gap-3 lg:items-end">
        <Breadcrumb
          items={[
            { label: "Dashboard", href: "/dashboard" },
            { label: "Customers", href: "/customers" },
            { label: "Customer Details" },
          ]}
        />
        <div className="flex items-center gap-3">
          <Link
            href="/customers"
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={2} />
            Back
          </Link>
          <button
            type="button"
            onClick={onEditClick}
            className="flex items-center gap-2 rounded-xl border border-blue-200 bg-white px-4 py-2.5 text-sm font-semibold text-blue-600 transition hover:bg-blue-50"
          >
            <Pencil className="h-4 w-4" strokeWidth={2} />
            Edit
          </button>
          <button
            type="button"
            onClick={onDeleteClick}
            className="flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-red-200 transition hover:bg-red-700"
          >
            <Trash2 className="h-4 w-4" strokeWidth={2} />
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
