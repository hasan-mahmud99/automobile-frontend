"use client";

import { Eye, Pencil, Power, PowerOff, Trash2 } from "lucide-react";
import SupplierCategoryBadge from "@/components/suppliers/SupplierCategoryBadge";
import SupplierStatusBadge from "@/components/suppliers/SupplierStatusBadge";
import type { Supplier } from "@/data/suppliers";
import { formatCurrency } from "@/lib/currency";

interface SuppliersTableProps {
  suppliers: Supplier[];
  selectedId: string | null;
  startIndex?: number;
  onSelect: (supplier: Supplier) => void;
  onToggleStatus: (supplier: Supplier) => void;
  onDelete: (supplier: Supplier) => void;
  onEdit?: (supplier: Supplier) => void;
  onView?: (supplier: Supplier) => void;
}

export default function SuppliersTable({
  suppliers,
  selectedId,
  startIndex = 0,
  onSelect,
  onToggleStatus,
  onDelete,
  onEdit,
  onView,
}: SuppliersTableProps) {
  if (suppliers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
        <p className="text-sm font-semibold text-slate-700">No suppliers found</p>
        <p className="max-w-xs text-sm text-slate-400">
          Try adjusting your filters or search term to find what you&apos;re looking for.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[880px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-slate-100 text-left text-xs text-slate-400">
            <th className="py-3 px-3 font-medium w-12 text-center">#</th>
            <th className="py-3 px-3 font-medium">Supplier Code</th>
            <th className="py-3 px-3 font-medium">Supplier Name</th>
            <th className="py-3 px-3 font-medium">Category</th>
            <th className="py-3 px-3 font-medium">Phone</th>
            <th className="py-3 px-3 font-medium">Total Purchase (৳)</th>
            <th className="py-3 px-3 font-medium text-center">Status</th>
            <th className="py-3 px-3 text-center font-medium w-44">Action</th>
          </tr>
        </thead>
        <tbody>
          {suppliers.map((supplier, index) => (
            <tr
              key={supplier.id}
              className={`border-b border-slate-50 last:border-b-0 transition-colors ${
                selectedId === supplier.id ? "bg-blue-50/60" : "hover:bg-slate-50/50"
              }`}
            >
              <td className="whitespace-nowrap py-3 px-3 text-center text-slate-400 font-medium">
                {startIndex + index + 1}
              </td>
              <td className="whitespace-nowrap py-3 px-3 font-mono text-xs font-semibold text-slate-600">
                <button
                  type="button"
                  onClick={() => {
                    onSelect(supplier);
                    onView?.(supplier);
                  }}
                  className="font-semibold text-slate-700 hover:text-blue-600 hover:underline cursor-pointer transition"
                  title={`View ${supplier.code} details`}
                >
                  {supplier.code}
                </button>
              </td>
              <td className="whitespace-nowrap py-3 px-3">
                <button
                  type="button"
                  onClick={() => {
                    onSelect(supplier);
                    onView?.(supplier);
                  }}
                  className="flex items-center gap-3 text-left cursor-pointer"
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[10px] font-bold ${supplier.logoClassName}`}
                  >
                    {supplier.logoLabel}
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900 hover:text-blue-600 transition">
                      {supplier.name}
                    </p>
                    <p className="text-xs text-slate-400">{supplier.contactPerson}</p>
                  </div>
                </button>
              </td>
              <td className="whitespace-nowrap py-3 px-3">
                <SupplierCategoryBadge category={supplier.category} />
              </td>
              <td className="whitespace-nowrap py-3 px-3 text-slate-600 font-mono text-xs">
                {supplier.phone}
              </td>
              <td className="whitespace-nowrap py-3 px-3 font-semibold text-slate-900">
                {formatCurrency(supplier.totalPurchase)}
              </td>
              <td className="whitespace-nowrap py-3 px-3 text-center">
                <SupplierStatusBadge status={supplier.status} />
              </td>
              <td
                className="whitespace-nowrap py-3 px-3 text-center"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-center gap-1.5">
                  {/* View Details */}
                  <button
                    type="button"
                    onClick={() => {
                      onSelect(supplier);
                      onView?.(supplier);
                    }}
                    title={`View ${supplier.name} details`}
                    aria-label={`View ${supplier.name}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition hover:bg-blue-600 hover:text-white hover:scale-105 active:scale-95 cursor-pointer shadow-2xs"
                  >
                    <Eye className="h-4 w-4" strokeWidth={2} />
                  </button>

                  {/* Edit */}
                  <button
                    type="button"
                    onClick={() => onEdit?.(supplier)}
                    title={`Edit ${supplier.name}`}
                    aria-label={`Edit ${supplier.name}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600 transition hover:bg-amber-500 hover:text-white hover:scale-105 active:scale-95 cursor-pointer shadow-2xs"
                  >
                    <Pencil className="h-4 w-4" strokeWidth={2} />
                  </button>

                  {/* Toggle Active / Inactive Status */}
                  <button
                    type="button"
                    onClick={() => onToggleStatus(supplier)}
                    title={supplier.status === "Active" ? "Deactivate supplier" : "Activate supplier"}
                    aria-label={`Toggle status for ${supplier.name}`}
                    className={`flex h-8 w-8 items-center justify-center rounded-lg transition hover:scale-105 active:scale-95 cursor-pointer shadow-2xs ${
                      supplier.status === "Active"
                        ? "bg-slate-100 text-slate-600 hover:bg-slate-700 hover:text-white"
                        : "bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white"
                    }`}
                  >
                    {supplier.status === "Active" ? (
                      <PowerOff className="h-4 w-4" strokeWidth={2} />
                    ) : (
                      <Power className="h-4 w-4" strokeWidth={2} />
                    )}
                  </button>

                  {/* Delete */}
                  <button
                    type="button"
                    onClick={() => onDelete(supplier)}
                    title={`Delete ${supplier.name}`}
                    aria-label={`Delete ${supplier.name}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600 transition hover:bg-rose-600 hover:text-white hover:scale-105 active:scale-95 cursor-pointer shadow-2xs"
                  >
                    <Trash2 className="h-4 w-4" strokeWidth={2} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
