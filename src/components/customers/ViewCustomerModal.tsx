"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  CreditCard,
  ExternalLink,
  FileText,
  Mail,
  MapPin,
  Pencil,
  Phone,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import CustomerGroupBadge from "@/components/customers/CustomerGroupBadge";
import CustomerStatusBadge from "@/components/customers/CustomerStatusBadge";
import { getCustomerDetail, type Customer, type CustomerDetail } from "@/data/customers";
import { loadStoredSalesReturns } from "@/data/returns";
import { formatCurrency } from "@/lib/currency";

interface ViewCustomerModalProps {
  isOpen: boolean;
  customer: Customer | null;
  onClose: () => void;
  onEdit: (customer: Customer) => void;
}

type TabType = "overview" | "financial" | "invoices";

export default function ViewCustomerModal({
  isOpen,
  customer,
  onClose,
  onEdit,
}: ViewCustomerModalProps) {
  const [activeTab, setActiveTab] = useState<TabType>("overview");
  const [detail, setDetail] = useState<CustomerDetail | null>(null);

  useEffect(() => {
    if (customer) {
      setDetail(getCustomerDetail(customer.customerId) || getCustomerDetail(customer.id));
      setActiveTab("overview");
    } else {
      setDetail(null);
    }
  }, [customer]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && isOpen) {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !customer) return null;

  const dueAmount = detail?.dueAmount ?? 0;
  const paidAmount = detail?.paidAmount ?? customer.totalPurchase;
  const recentPurchases = detail?.recentPurchases ?? [];

  // Calculate customer's sales returns for purchase history audit (Specification Point 11)
  const allStoredReturns = typeof window !== "undefined" ? loadStoredSalesReturns() : [];
  const custNameLower = customer.name.toLowerCase();
  const customerReturns = allStoredReturns.filter(
    (r) => r.customer.toLowerCase() === custNameLower || r.customer.toLowerCase().includes(custNameLower)
  );
  const totalReturned = customerReturns.reduce((acc, r) => acc + r.totalRefundAmount, 0);
  const netPurchase = Math.max(0, customer.totalPurchase - totalReturned);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl border border-slate-100"
        role="dialog"
        aria-modal="true"
        aria-labelledby="customer-modal-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-base font-bold shadow-xs ${customer.avatarClassName}`}
            >
              {customer.avatarInitial}
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h3 id="customer-modal-title" className="text-lg font-bold text-slate-900">
                  {customer.name}
                </h3>
                <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700">
                  {customer.customerId}
                </span>
              </div>
              <div className="mt-1 flex items-center gap-2">
                <CustomerGroupBadge group={customer.group} />
                <CustomerStatusBadge status={customer.status} />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={`/customers/${encodeURIComponent(customer.customerId)}`}
              title="Open full customer profile page"
              className="flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-blue-600"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Full Page</span>
            </Link>
            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
              aria-label="Close modal"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Quick KPI Stat Bar */}
        <div className="grid grid-cols-2 gap-3 border-b border-slate-100 bg-slate-50/70 p-4 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-100 bg-white p-3 shadow-2xs">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
              <ShoppingBag className="h-3.5 w-3.5 text-blue-500" />
              <span>Purchases</span>
            </div>
            <p className="mt-1 text-sm font-bold text-slate-900">
              {formatCurrency(customer.totalPurchase)}
            </p>
          </div>

          <div className="rounded-xl border border-slate-100 bg-white p-3 shadow-2xs">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
              <CreditCard className="h-3.5 w-3.5 text-emerald-500" />
              <span>Credit Limit</span>
            </div>
            <p className="mt-1 text-sm font-bold text-slate-900">
              {customer.creditLimit ? formatCurrency(customer.creditLimit) : "৳ 0"}
            </p>
          </div>

          <div className="rounded-xl border border-slate-100 bg-white p-3 shadow-2xs">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
              <Calendar className="h-3.5 w-3.5 text-amber-500" />
              <span>Terms</span>
            </div>
            <p className="mt-1 text-sm font-bold text-slate-900 truncate" title={customer.paymentTerms || "N/A"}>
              {customer.paymentTerms || "N/A"}
            </p>
          </div>

          <div className="rounded-xl border border-slate-100 bg-white p-3 shadow-2xs">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
              <FileText className="h-3.5 w-3.5 text-violet-500" />
              <span>Total Orders</span>
            </div>
            <p className="mt-1 text-sm font-bold text-slate-900">
              {detail?.totalOrders ?? (recentPurchases.length > 0 ? recentPurchases.length : 1)}
            </p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-100 px-5 sm:px-6 pt-2">
          <button
            type="button"
            onClick={() => setActiveTab("overview")}
            className={`border-b-2 px-3.5 py-2.5 text-xs sm:text-sm font-semibold transition cursor-pointer ${
              activeTab === "overview"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            Overview & Contact
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("financial")}
            className={`border-b-2 px-3.5 py-2.5 text-xs sm:text-sm font-semibold transition cursor-pointer ${
              activeTab === "financial"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            Financial & Balances
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("invoices")}
            className={`border-b-2 px-3.5 py-2.5 text-xs sm:text-sm font-semibold transition cursor-pointer ${
              activeTab === "invoices"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            Invoices & Orders ({recentPurchases.length})
          </button>
        </div>

        {/* Body Content */}
        <div className="overflow-y-auto p-5 sm:p-6 space-y-4 flex-1">
          {activeTab === "overview" && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-3.5">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-400">
                  <Phone className="h-3.5 w-3.5 text-blue-500" /> Phone Number
                </span>
                <p className="mt-1 text-sm font-medium text-slate-900">
                  {customer.phone !== "N/A" ? (
                    <a href={`tel:${customer.phone}`} className="text-blue-600 hover:underline">
                      {customer.phone}
                    </a>
                  ) : (
                    "N/A"
                  )}
                </p>
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-3.5">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-400">
                  <Mail className="h-3.5 w-3.5 text-blue-500" /> Email Address
                </span>
                <p className="mt-1 text-sm font-medium text-slate-900 truncate">
                  {customer.email !== "N/A" ? (
                    <a href={`mailto:${customer.email}`} className="text-blue-600 hover:underline">
                      {customer.email}
                    </a>
                  ) : (
                    "N/A"
                  )}
                </p>
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-3.5">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-400">
                  <User className="h-3.5 w-3.5 text-blue-500" /> Contact Person
                </span>
                <p className="mt-1 text-sm font-medium text-slate-900">
                  {customer.contactPerson || "N/A"}
                </p>
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-3.5">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-400">
                  <MapPin className="h-3.5 w-3.5 text-blue-500" /> Location / City
                </span>
                <p className="mt-1 text-sm font-medium text-slate-900">
                  {customer.location || "N/A"}
                </p>
              </div>

              <div className="sm:col-span-2 rounded-xl border border-slate-100 bg-slate-50/50 p-3.5">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-400">
                  <MapPin className="h-3.5 w-3.5 text-blue-500" /> Billing Address
                </span>
                <p className="mt-1 text-sm font-medium text-slate-900">
                  {customer.billingAddress || customer.location || "N/A"}
                </p>
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-3.5">
                <span className="text-xs font-semibold text-slate-400">Customer Type</span>
                <p className="mt-1 text-sm font-medium text-slate-900">
                  {customer.type || "Regular Customer"}
                </p>
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-3.5">
                <span className="text-xs font-semibold text-slate-400">Last Purchase</span>
                <p className="mt-1 text-sm font-medium text-slate-900">
                  {customer.lastPurchase || "N/A"}
                </p>
              </div>
            </div>
          )}

          {activeTab === "financial" && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-blue-100 bg-blue-50/40 p-3.5">
                  <p className="text-xs font-semibold text-blue-600">Total Purchase (মোট ক্রয়)</p>
                  <p className="mt-1 text-base font-bold text-blue-950 sm:text-lg">
                    {formatCurrency(customer.totalPurchase)}
                  </p>
                </div>

                <div className="rounded-xl border border-amber-100 bg-amber-50/40 p-3.5">
                  <p className="text-xs font-semibold text-amber-600">Total Return (মোট রিটার্ন)</p>
                  <p className="mt-1 text-base font-bold text-amber-800 sm:text-lg">
                    {formatCurrency(totalReturned)}
                  </p>
                </div>

                <div className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-3.5">
                  <p className="text-xs font-semibold text-emerald-600">Net Purchase (নিট ক্রয়)</p>
                  <p className="mt-1 text-base font-bold text-emerald-950 sm:text-lg">
                    {formatCurrency(netPurchase)}
                  </p>
                </div>

                <div className="rounded-xl border border-rose-100 bg-rose-50/40 p-3.5">
                  <p className="text-xs font-semibold text-rose-600">Current Due (বর্তমান বাকি)</p>
                  <p className="mt-1 text-base font-bold text-rose-700 sm:text-lg">
                    {formatCurrency(dueAmount)}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-slate-100 p-4 space-y-2.5">
                <div className="flex justify-between text-sm py-1 border-b border-slate-100">
                  <span className="text-slate-500">Credit Limit</span>
                  <span className="font-semibold text-slate-900">{formatCurrency(customer.creditLimit || 0)}</span>
                </div>
                <div className="flex justify-between text-sm py-1 border-b border-slate-100">
                  <span className="text-slate-500">Payment Terms</span>
                  <span className="font-semibold text-slate-900">{customer.paymentTerms || "Due on Receipt"}</span>
                </div>
                <div className="flex justify-between text-sm py-1">
                  <span className="text-slate-500">Account Status</span>
                  <span className="font-semibold text-emerald-600">{customer.status}</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === "invoices" && (
            <div>
              {recentPurchases.length > 0 ? (
                <div className="overflow-x-auto rounded-xl border border-slate-100">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-100 bg-slate-50 text-slate-500">
                        <th className="px-3 py-2.5 font-semibold">Invoice No</th>
                        <th className="px-3 py-2.5 font-semibold">Date</th>
                        <th className="px-3 py-2.5 font-semibold">Items</th>
                        <th className="px-3 py-2.5 font-semibold text-right">Amount (৳)</th>
                        <th className="px-3 py-2.5 font-semibold text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {recentPurchases.map((inv) => (
                        <tr key={inv.invoiceNo} className="hover:bg-slate-50/50">
                          <td className="px-3 py-2.5 font-mono font-semibold text-blue-600">
                            {inv.invoiceNo}
                          </td>
                          <td className="px-3 py-2.5 text-slate-600">{inv.date}</td>
                          <td className="px-3 py-2.5 text-slate-600">{inv.items} items</td>
                          <td className="px-3 py-2.5 font-semibold text-slate-900 text-right">
                            {formatCurrency(inv.totalAmount)}
                          </td>
                          <td className="px-3 py-2.5 text-center">
                            <span
                              className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                inv.status === "Paid"
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-amber-50 text-amber-700"
                              }`}
                            >
                              {inv.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <FileText className="h-8 w-8 text-slate-300" />
                  <p className="mt-2 text-sm font-semibold text-slate-700">No purchase records yet</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Recent orders and invoice transactions will appear here.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/50 px-5 py-3.5 sm:px-6">
          <Link
            href={`/customers/${encodeURIComponent(customer.customerId)}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Open Detailed Customer Page
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 cursor-pointer shadow-2xs"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(customer);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 transition cursor-pointer"
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit Customer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
