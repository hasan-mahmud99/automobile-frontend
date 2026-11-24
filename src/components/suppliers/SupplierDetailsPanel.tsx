"use client";

import {
  Building2,
  Calendar,
  CreditCard,
  IdCard,
  Mail,
  MapPin,
  Pencil,
  Phone,
  ShoppingBag,
  Tag,
  User,
} from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import GrnStatusBadge from "@/components/purchase/GrnStatusBadge";
import SupplierCategoryBadge from "@/components/suppliers/SupplierCategoryBadge";
import SupplierStatusBadge from "@/components/suppliers/SupplierStatusBadge";
import { initialGoodsReceivedRecords } from "@/data/goodsReceived";
import type { Supplier } from "@/data/suppliers";
import { formatCurrency } from "@/lib/currency";

type DetailTab = "details" | "purchase-history" | "payment-history";

const tabs: { id: DetailTab; label: string }[] = [
  { id: "details", label: "Details" },
  { id: "purchase-history", label: "Purchase History" },
  { id: "payment-history", label: "Payment History" },
];

interface SupplierDetailsPanelProps {
  supplier: Supplier | null;
  onEditClick: () => void;
}

const paymentMethods = ["Bank Transfer", "Cash"];

export default function SupplierDetailsPanel({ supplier, onEditClick }: SupplierDetailsPanelProps) {
  const [activeTab, setActiveTab] = useState<DetailTab>("details");

  const purchaseHistory = useMemo(
    () =>
      supplier
        ? initialGoodsReceivedRecords.filter((record) => record.supplierId === supplier.id)
        : [],
    [supplier],
  );

  const paymentHistory = useMemo(
    () =>
      purchaseHistory
        .filter((record) => record.status !== "Cancelled")
        .map((record, index) => ({
          paymentRef: `PMT-${record.grnNo.slice(-4)}`,
          date: record.date,
          amount: record.totalValue,
          method: paymentMethods[index % paymentMethods.length],
          status: record.status === "Received" ? ("Paid" as const) : ("Due" as const),
        })),
    [purchaseHistory],
  );

  if (!supplier) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 rounded-2xl border border-slate-100 bg-white p-6 text-center shadow-sm">
        <Building2 className="h-8 w-8 text-slate-300" strokeWidth={1.5} />
        <p className="text-sm font-semibold text-slate-700">No supplier selected</p>
        <p className="max-w-xs text-sm text-slate-400">Select a supplier from the list to view their details.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
          <IdCard className="h-5 w-5 text-slate-700" strokeWidth={2} />
          Supplier Details
        </h2>
        <button
          type="button"
          onClick={onEditClick}
          className="flex items-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
        >
          <Pencil className="h-4 w-4" strokeWidth={2} />
          Edit
        </button>
      </div>

      <div className="flex items-center gap-3">
        <span
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${supplier.logoClassName}`}
        >
          {supplier.logoLabel}
        </span>
        <div>
          <p className="font-bold text-slate-900">{supplier.name}</p>
          <p className="text-sm text-slate-500">{supplier.code}</p>
        </div>
        <SupplierStatusBadge status={supplier.status} />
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
          <DetailRow icon={User} label="Contact Person" value={supplier.contactPerson} />
          <DetailRow icon={Phone} label="Phone" value={supplier.phone} />
          <DetailRow icon={Mail} label="Email" value={supplier.email} />
          <DetailRow icon={Tag} label="Category" value={<SupplierCategoryBadge category={supplier.category} />} />
          <DetailRow icon={MapPin} label="Address" value={supplier.billingAddress ?? "N/A"} />
          <DetailRow icon={IdCard} label="Tax ID (BIN)" value={supplier.taxVatNumber ?? "N/A"} />
          <DetailRow icon={Calendar} label="Payment Terms" value={supplier.paymentTerms ?? "N/A"} />
          <DetailRow icon={ShoppingBag} label="Total Purchase" value={formatCurrency(supplier.totalPurchase)} />
          <DetailRow icon={Calendar} label="Last Purchase" value={supplier.lastPurchase} />
          <DetailRow icon={Calendar} label="Supplier Since" value={supplier.supplierSince} />
        </div>
      )}

      {activeTab === "purchase-history" && (
        <div className="overflow-x-auto">
          {purchaseHistory.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-400">No purchase history yet.</p>
          ) : (
            <table className="w-full min-w-[320px] border-collapse text-sm">
              <thead>
                <tr className="text-left text-xs text-slate-400">
                  <th className="pb-2 pr-2 font-medium">GRN No.</th>
                  <th className="pb-2 pr-2 font-medium">Date</th>
                  <th className="pb-2 pr-2 font-medium">Total</th>
                  <th className="pb-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {purchaseHistory.map((record) => (
                  <tr key={record.id} className="border-t border-slate-50">
                    <td className="whitespace-nowrap py-2.5 pr-2 font-semibold text-slate-900">{record.grnNo}</td>
                    <td className="whitespace-nowrap py-2.5 pr-2 text-slate-500">{record.date}</td>
                    <td className="whitespace-nowrap py-2.5 pr-2 text-slate-600">
                      {formatCurrency(record.totalValue)}
                    </td>
                    <td className="whitespace-nowrap py-2.5">
                      <GrnStatusBadge status={record.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {activeTab === "payment-history" && (
        <div className="overflow-x-auto">
          {paymentHistory.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-400">No payment history yet.</p>
          ) : (
            <table className="w-full min-w-[320px] border-collapse text-sm">
              <thead>
                <tr className="text-left text-xs text-slate-400">
                  <th className="pb-2 pr-2 font-medium">Payment Ref.</th>
                  <th className="pb-2 pr-2 font-medium">Method</th>
                  <th className="pb-2 pr-2 font-medium">Amount</th>
                  <th className="pb-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {paymentHistory.map((payment) => (
                  <tr key={payment.paymentRef} className="border-t border-slate-50">
                    <td className="whitespace-nowrap py-2.5 pr-2 font-semibold text-slate-900">
                      {payment.paymentRef}
                    </td>
                    <td className="whitespace-nowrap py-2.5 pr-2 text-slate-600">
                      <span className="inline-flex items-center gap-1.5 text-slate-500">
                        <CreditCard className="h-3.5 w-3.5" strokeWidth={2} />
                        {payment.method}
                      </span>
                    </td>
                    <td className="whitespace-nowrap py-2.5 pr-2 text-slate-600">{formatCurrency(payment.amount)}</td>
                    <td className="whitespace-nowrap py-2.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                          payment.status === "Paid"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-rose-100 text-rose-600"
                        }`}
                      >
                        {payment.status}
                      </span>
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
