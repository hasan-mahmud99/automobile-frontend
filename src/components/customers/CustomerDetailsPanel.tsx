"use client";

import {
  AlertCircle,
  Calendar,
  CreditCard,
  ExternalLink,
  FileText,
  IdCard,
  Mail,
  MapPin,
  Pencil,
  Phone,
  ShoppingBag,
  Tag,
  User,
  UserCircle,
  Wallet,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import Link from "next/link";
import StatusBadge from "@/components/common/StatusBadge";
import CustomerGroupBadge from "@/components/customers/CustomerGroupBadge";
import CustomerStatusBadge from "@/components/customers/CustomerStatusBadge";
import type { CustomerDetail } from "@/data/customers";
import { formatCurrency } from "@/lib/currency";

type DetailTab = "details" | "financial" | "purchase-history";

const tabs: { id: DetailTab; label: string }[] = [
  { id: "details", label: "Details" },
  { id: "financial", label: "Financial" },
  { id: "purchase-history", label: "Purchase History" },
];

interface CustomerDetailsPanelProps {
  detail: CustomerDetail | null;
  onEditClick: () => void;
}

export default function CustomerDetailsPanel({ detail, onEditClick }: CustomerDetailsPanelProps) {
  const [activeTab, setActiveTab] = useState<DetailTab>("details");

  if (!detail) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 rounded-2xl border border-slate-100 bg-white p-6 text-center shadow-sm">
        <UserCircle className="h-8 w-8 text-slate-300" strokeWidth={1.5} />
        <p className="text-sm font-semibold text-slate-700">No customer selected</p>
        <p className="max-w-xs text-sm text-slate-400">Select a customer from the list to view their details.</p>
      </div>
    );
  }

  const { customer } = detail;

  return (
    <div className="flex flex-col gap-5 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
          <IdCard className="h-5 w-5 text-slate-700" strokeWidth={2} />
          Customer Details
        </h2>
        <div className="flex items-center gap-2">
          <Link
            href={`/customers/${encodeURIComponent(customer.customerId)}`}
            title="Open dedicated customer profile page"
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-blue-600"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Full Page</span>
          </Link>
          <button
            type="button"
            onClick={onEditClick}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-blue-600 cursor-pointer"
          >
            <Pencil className="h-3.5 w-3.5" strokeWidth={2} />
            Edit
          </button>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-base font-bold ${customer.avatarClassName}`}
        >
          {customer.avatarInitial}
        </span>
        <div>
          <p className="font-bold text-slate-900">{customer.name}</p>
          <p className="text-sm text-slate-500">{customer.customerId}</p>
        </div>
        <CustomerStatusBadge status={customer.status} />
      </div>

      <div className="flex gap-1.5 overflow-x-auto rounded-xl bg-slate-50 p-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            aria-current={activeTab === tab.id ? "page" : undefined}
            className={`shrink-0 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
              activeTab === tab.id ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "details" && (
        <div className="divide-y divide-slate-50 text-sm">
          <DetailRow icon={User} label="Contact Person" value={customer.contactPerson} />
          <DetailRow icon={Phone} label="Phone" value={customer.phone} />
          <DetailRow icon={Mail} label="Email" value={customer.email} />
          <DetailRow icon={Tag} label="Customer Group" value={<CustomerGroupBadge group={customer.group} />} />
          <DetailRow icon={MapPin} label="Address" value={customer.billingAddress ?? "N/A"} />
          <DetailRow
            icon={Wallet}
            label="Credit Limit"
            value={customer.creditLimit !== undefined ? formatCurrency(customer.creditLimit) : "N/A"}
          />
          <DetailRow icon={Calendar} label="Payment Terms" value={customer.paymentTerms ?? "N/A"} />
        </div>
      )}

      {activeTab === "financial" && (
        <div className="divide-y divide-slate-50 text-sm">
          <DetailRow
            icon={AlertCircle}
            label="Previous Due"
            value={<span className="text-rose-600">{formatCurrency(detail.dueAmount)}</span>}
          />
          <DetailRow icon={ShoppingBag} label="Total Purchase" value={formatCurrency(customer.totalPurchase)} />
          <DetailRow icon={CreditCard} label="Paid Amount" value={formatCurrency(detail.paidAmount)} />
          <DetailRow icon={FileText} label="Total Invoice" value={String(detail.totalOrders)} />
          <DetailRow icon={Calendar} label="Member Since" value={detail.customerSince} />
        </div>
      )}

      {activeTab === "purchase-history" && (
        <div className="overflow-x-auto">
          {detail.recentPurchases.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-400">No purchase history yet.</p>
          ) : (
            <table className="w-full min-w-[320px] border-collapse text-sm">
              <thead>
                <tr className="text-left text-xs text-slate-400">
                  <th className="pb-2 pr-2 font-medium">Invoice</th>
                  <th className="pb-2 pr-2 font-medium">Date</th>
                  <th className="pb-2 pr-2 font-medium">Total</th>
                  <th className="pb-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {detail.recentPurchases.map((purchase) => (
                  <tr key={purchase.invoiceNo} className="border-t border-slate-50">
                    <td className="whitespace-nowrap py-2.5 pr-2 font-semibold text-slate-900">
                      {purchase.invoiceNo}
                    </td>
                    <td className="whitespace-nowrap py-2.5 pr-2 text-slate-500">{purchase.date}</td>
                    <td className="whitespace-nowrap py-2.5 pr-2 text-slate-600">
                      {formatCurrency(purchase.totalAmount)}
                    </td>
                    <td className="whitespace-nowrap py-2.5">
                      <StatusBadge status={purchase.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}

function DetailRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof User;
  label: string;
  value: ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5">
      <span className="flex items-center gap-2 text-slate-500">
        <Icon className="h-4 w-4 shrink-0 text-slate-400" strokeWidth={2} />
        {label}
      </span>
      <span className="text-right font-semibold text-slate-900">{value}</span>
    </div>
  );
}
