import { Pencil } from "lucide-react";
import type { ReactNode } from "react";
import CustomerGroupBadge from "@/components/customers/CustomerGroupBadge";
import CustomerStatusBadge from "@/components/customers/CustomerStatusBadge";
import type { Customer } from "@/data/customers";

interface CustomerInfoCardProps {
  customer: Customer;
  billingLine1: string;
  customerSince: string;
  onEditClick: () => void;
}

function InfoRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5">
      <span className="text-sm text-slate-500">{label}</span>
      <span className="text-sm font-medium text-slate-800">{children}</span>
    </div>
  );
}

export default function CustomerInfoCard({ customer, billingLine1, customerSince, onEditClick }: CustomerInfoCardProps) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-bold text-slate-900">Customer Information</h2>
        <button
          type="button"
          onClick={onEditClick}
          className="flex items-center gap-1.5 rounded-xl border border-blue-200 px-3 py-1.5 text-sm font-semibold text-blue-600 transition hover:bg-blue-50"
        >
          <Pencil className="h-3.5 w-3.5" strokeWidth={2} />
          Edit
        </button>
      </div>

      <div className="mt-3 divide-y divide-slate-50">
        <InfoRow label="Customer ID">{customer.customerId}</InfoRow>
        <InfoRow label="Customer Name">{customer.name}</InfoRow>
        <InfoRow label="Customer Type">
          <span className="inline-flex rounded-full bg-blue-100 px-2.5 py-1 text-xs font-semibold text-blue-700">
            {customer.type}
          </span>
        </InfoRow>
        <InfoRow label="Customer Group">
          <CustomerGroupBadge group={customer.group} />
        </InfoRow>
        <InfoRow label="Phone">{customer.phone}</InfoRow>
        <InfoRow label="Email">{customer.email}</InfoRow>
        <InfoRow label="Address">{billingLine1}</InfoRow>
        <InfoRow label="Join Date">{customerSince}</InfoRow>
        <InfoRow label="Status">
          <CustomerStatusBadge status={customer.status} />
        </InfoRow>
      </div>
    </div>
  );
}
