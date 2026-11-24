import { Briefcase, Calendar, Mail, MapPin, Phone, Tag } from "lucide-react";
import CustomerStatusBadge from "@/components/customers/CustomerStatusBadge";
import type { Customer } from "@/data/customers";
import { formatCurrency } from "@/lib/currency";

interface CustomerProfileCardProps {
  customer: Customer;
  billingLine1: string;
  customerSince: string;
}

export default function CustomerProfileCard({ customer, billingLine1, customerSince }: CustomerProfileCardProps) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-4">
          <span
            className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-full text-xl font-bold ${customer.avatarClassName}`}
          >
            {customer.avatarInitial}
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-bold text-slate-900">{customer.name}</h2>
              <CustomerStatusBadge status={customer.status} />
            </div>
            <p className="mt-0.5 text-sm text-slate-500">{customer.customerId}</p>
            <p className="text-sm text-slate-500">{customer.type}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-x-8 gap-y-3 text-sm sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-center">
          <div className="flex items-center gap-2.5 text-slate-600">
            <Phone className="h-4 w-4 shrink-0 text-slate-400" strokeWidth={2} />
            {customer.phone}
          </div>
          <div className="flex items-center gap-2.5 text-slate-600">
            <Mail className="h-4 w-4 shrink-0 text-slate-400" strokeWidth={2} />
            {customer.email}
          </div>
          <div className="flex items-center gap-2.5 text-slate-600">
            <MapPin className="h-4 w-4 shrink-0 text-slate-400" strokeWidth={2} />
            {billingLine1}
          </div>
          <div className="flex items-center gap-2.5 text-slate-600">
            <Tag className="h-4 w-4 shrink-0 text-slate-400" strokeWidth={2} />
            {customer.group}
          </div>
          <div className="flex items-center gap-2.5 text-slate-600">
            <Calendar className="h-4 w-4 shrink-0 text-slate-400" strokeWidth={2} />
            <span>
              Customer Since
              <br />
              {customerSince}
            </span>
          </div>
          <div className="flex items-center gap-2.5 text-slate-600">
            <Briefcase className="h-4 w-4 shrink-0 text-slate-400" strokeWidth={2} />
            <span>
              Total Purchase
              <br />
              <span className="font-bold text-slate-900">{formatCurrency(customer.totalPurchase)}</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
