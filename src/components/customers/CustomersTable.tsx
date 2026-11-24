"use client";

import { Eye, Pencil, Power, PowerOff, Trash2 } from "lucide-react";
import CustomerGroupBadge from "@/components/customers/CustomerGroupBadge";
import CustomerStatusBadge from "@/components/customers/CustomerStatusBadge";
import type { Customer } from "@/data/customers";
import { formatCurrency } from "@/lib/currency";

interface CustomersTableProps {
  customers: Customer[];
  selectedId: string | null;
  onSelect: (customer: Customer) => void;
  onToggleStatus: (customer: Customer) => void;
  onDelete: (customer: Customer) => void;
  onEdit?: (customer: Customer) => void;
  onView?: (customer: Customer) => void;
  startIndex?: number;
}

export default function CustomersTable({
  customers,
  selectedId,
  onSelect,
  onToggleStatus,
  onDelete,
  onEdit,
  onView,
  startIndex = 0,
}: CustomersTableProps) {
  if (customers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
        <p className="text-sm font-semibold text-slate-700">No customers found</p>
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
            <th className="py-3 px-3 font-medium">Customer Code</th>
            <th className="py-3 px-3 font-medium">Customer Name</th>
            <th className="py-3 px-3 font-medium">Group</th>
            <th className="py-3 px-3 font-medium">Phone</th>
            <th className="py-3 px-3 font-medium">Total Purchase (৳)</th>
            <th className="py-3 px-3 font-medium text-center">Status</th>
            <th className="py-3 px-3 text-center font-medium w-44">Action</th>
          </tr>
        </thead>
        <tbody>
          {customers.map((customer, index) => (
            <tr
              key={customer.id}
              className={`border-b border-slate-50 last:border-b-0 transition-colors ${
                selectedId === customer.id ? "bg-blue-50/60" : "hover:bg-slate-50/50"
              }`}
            >
              <td className="whitespace-nowrap py-3 px-3 text-center text-slate-400 font-medium">
                {startIndex + index + 1}
              </td>
              <td className="whitespace-nowrap py-3 px-3 font-medium text-slate-600 font-mono text-xs">
                <button
                  type="button"
                  onClick={() => {
                    onSelect(customer);
                    onView?.(customer);
                  }}
                  className="font-semibold text-slate-700 hover:text-blue-600 hover:underline cursor-pointer transition"
                  title={`View ${customer.customerId} details`}
                >
                  {customer.customerId}
                </button>
              </td>
              <td className="whitespace-nowrap py-3 px-3">
                <button
                  type="button"
                  onClick={() => {
                    onSelect(customer);
                    onView?.(customer);
                  }}
                  className="flex items-center gap-3 text-left cursor-pointer"
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${customer.avatarClassName}`}
                  >
                    {customer.avatarInitial}
                  </span>
                  <span className="font-semibold text-slate-900 hover:text-blue-600 transition">
                    {customer.name}
                  </span>
                </button>
              </td>
              <td className="whitespace-nowrap py-3 px-3">
                <CustomerGroupBadge group={customer.group} />
              </td>
              <td className="whitespace-nowrap py-3 px-3 text-slate-600">{customer.phone}</td>
              <td className="whitespace-nowrap py-3 px-3 font-semibold text-slate-900">
                {formatCurrency(customer.totalPurchase)}
              </td>
              <td className="whitespace-nowrap py-3 px-3 text-center">
                <CustomerStatusBadge status={customer.status} />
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
                      onSelect(customer);
                      onView?.(customer);
                    }}
                    title={`View ${customer.name} details`}
                    aria-label={`View ${customer.name}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition hover:bg-blue-600 hover:text-white hover:scale-105 active:scale-95 cursor-pointer shadow-2xs"
                  >
                    <Eye className="h-4 w-4" strokeWidth={2} />
                  </button>

                  {/* Edit */}
                  <button
                    type="button"
                    onClick={() => onEdit?.(customer)}
                    title={`Edit ${customer.name}`}
                    aria-label={`Edit ${customer.name}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600 transition hover:bg-amber-100 hover:scale-105 active:scale-95 cursor-pointer shadow-2xs"
                  >
                    <Pencil className="h-4 w-4" strokeWidth={2} />
                  </button>

                  {/* Toggle Active / Inactive Status */}
                  <button
                    type="button"
                    onClick={() => onToggleStatus(customer)}
                    title={customer.status === "Active" ? "Deactivate customer" : "Activate customer"}
                    aria-label={`Toggle status for ${customer.name}`}
                    className={`flex h-8 w-8 items-center justify-center rounded-lg transition hover:scale-105 active:scale-95 cursor-pointer shadow-2xs ${
                      customer.status === "Active"
                        ? "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                    }`}
                  >
                    {customer.status === "Active" ? (
                      <PowerOff className="h-4 w-4" strokeWidth={2} />
                    ) : (
                      <Power className="h-4 w-4" strokeWidth={2} />
                    )}
                  </button>

                  {/* Delete */}
                  <button
                    type="button"
                    onClick={() => onDelete(customer)}
                    title={`Delete ${customer.name}`}
                    aria-label={`Delete ${customer.name}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600 transition hover:bg-rose-100 hover:scale-105 active:scale-95 cursor-pointer shadow-2xs"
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
