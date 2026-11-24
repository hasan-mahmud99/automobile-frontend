"use client";

import { useEffect, useState, useMemo } from "react";
import {
  Building2,
  Calendar,
  CreditCard,
  FileText,
  Globe,
  Mail,
  MapPin,
  Pencil,
  Phone,
  ShoppingBag,
  Tag,
  User,
  X,
  Clock,
} from "lucide-react";
import GrnStatusBadge from "@/components/purchase/GrnStatusBadge";
import SupplierCategoryBadge from "@/components/suppliers/SupplierCategoryBadge";
import SupplierStatusBadge from "@/components/suppliers/SupplierStatusBadge";
import { initialGoodsReceivedRecords } from "@/data/goodsReceived";
import type { Supplier } from "@/data/suppliers";
import { formatCurrency } from "@/lib/currency";

interface ViewSupplierModalProps {
  isOpen: boolean;
  supplier: Supplier | null;
  onClose: () => void;
  onEdit: (supplier: Supplier) => void;
}

type TabType = "overview" | "purchase-history" | "payment-history";

const paymentMethods = ["Bank Transfer", "Cash"];

export default function ViewSupplierModal({
  isOpen,
  supplier,
  onClose,
  onEdit,
}: ViewSupplierModalProps) {
  const [activeTab, setActiveTab] = useState<TabType>("overview");

  useEffect(() => {
    if (isOpen) {
      setActiveTab("overview");
    }
  }, [isOpen]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && isOpen) {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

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

  if (!isOpen || !supplier) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl border border-slate-100"
        role="dialog"
        aria-modal="true"
        aria-labelledby="supplier-modal-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xs font-bold shadow-2xs ${supplier.logoClassName}`}
            >
              {supplier.logoLabel}
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h3 id="supplier-modal-title" className="text-lg font-bold text-slate-900">
                  {supplier.name}
                </h3>
                {supplier.code && (
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700">
                    {supplier.code}
                  </span>
                )}
              </div>
              <div className="mt-1 flex items-center gap-2">
                <SupplierCategoryBadge category={supplier.category} />
                <SupplierStatusBadge status={supplier.status} />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(supplier);
              }}
              className="flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 hover:text-blue-600 cursor-pointer"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>Edit</span>
            </button>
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
              <span>Total Purchase</span>
            </div>
            <p className="mt-1 text-sm font-bold text-slate-900">
              {formatCurrency(supplier.totalPurchase)}
            </p>
          </div>

          <div className="rounded-xl border border-slate-100 bg-white p-3 shadow-2xs">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
              <CreditCard className="h-3.5 w-3.5 text-emerald-500" />
              <span>Credit Limit</span>
            </div>
            <p className="mt-1 text-sm font-bold text-slate-900">
              {supplier.creditLimit ? formatCurrency(supplier.creditLimit) : "৳ 0"}
            </p>
          </div>

          <div className="rounded-xl border border-slate-100 bg-white p-3 shadow-2xs">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
              <Clock className="h-3.5 w-3.5 text-amber-500" />
              <span>Payment Terms</span>
            </div>
            <p className="mt-1 text-sm font-bold text-slate-900">
              {supplier.paymentTerms || "30 Days"}
            </p>
          </div>

          <div className="rounded-xl border border-slate-100 bg-white p-3 shadow-2xs">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
              <Calendar className="h-3.5 w-3.5 text-violet-500" />
              <span>Last Purchase</span>
            </div>
            <p className="mt-1 text-xs font-bold text-slate-900 truncate">
              {supplier.lastPurchase || "N/A"}
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-100 px-5 sm:px-6">
          <button
            type="button"
            onClick={() => setActiveTab("overview")}
            className={`border-b-2 py-3 px-3 text-xs font-semibold transition cursor-pointer ${
              activeTab === "overview"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            Overview & Details
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("purchase-history")}
            className={`border-b-2 py-3 px-3 text-xs font-semibold transition cursor-pointer ${
              activeTab === "purchase-history"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            Purchase History ({purchaseHistory.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("payment-history")}
            className={`border-b-2 py-3 px-3 text-xs font-semibold transition cursor-pointer ${
              activeTab === "payment-history"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            Payment History ({paymentHistory.length})
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          {activeTab === "overview" && (
            <div className="space-y-6">
              {/* Contact Information */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                  Contact Information
                </h4>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/50 p-3">
                    <User className="h-4 w-4 text-slate-400 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs text-slate-400">Contact Person</p>
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {supplier.contactPerson}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/50 p-3">
                    <Phone className="h-4 w-4 text-slate-400 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs text-slate-400">Phone</p>
                      <a
                        href={`tel:${supplier.phone}`}
                        className="text-sm font-semibold text-blue-600 hover:underline truncate block"
                      >
                        {supplier.phone}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/50 p-3">
                    <Mail className="h-4 w-4 text-slate-400 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs text-slate-400">Email Address</p>
                      <a
                        href={`mailto:${supplier.email}`}
                        className="text-sm font-semibold text-blue-600 hover:underline truncate block"
                      >
                        {supplier.email}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/50 p-3">
                    <Globe className="h-4 w-4 text-slate-400 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs text-slate-400">Country / Origin</p>
                      <p className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                        <span>{supplier.country.flag}</span>
                        <span>{supplier.country.name}</span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Business & Address */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                  Business & Billing Details
                </h4>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/50 p-3">
                    <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs text-slate-400">Billing Address</p>
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {supplier.billingAddress || "Not provided"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/50 p-3">
                    <FileText className="h-4 w-4 text-slate-400 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs text-slate-400">Tax / VAT Number</p>
                      <p className="text-sm font-mono font-semibold text-slate-900 truncate">
                        {supplier.taxVatNumber || "N/A"}
                      </p>
                    </div>
                  </div>

                  {supplier.website && (
                    <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/50 p-3 sm:col-span-2">
                      <Globe className="h-4 w-4 text-slate-400 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs text-slate-400">Website</p>
                        <a
                          href={supplier.website.startsWith("http") ? supplier.website : `https://${supplier.website}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-sm font-semibold text-blue-600 hover:underline truncate block"
                        >
                          {supplier.website}
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {supplier.notes && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Internal Notes
                  </h4>
                  <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3 text-xs text-slate-600 leading-relaxed">
                    {supplier.notes}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === "purchase-history" && (
            <div>
              {purchaseHistory.length === 0 ? (
                <div className="py-12 text-center text-sm text-slate-400">
                  No goods received (GRN) records found for this supplier.
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-slate-100">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 border-b border-slate-100">
                      <tr>
                        <th className="py-2.5 px-3 font-semibold">GRN No.</th>
                        <th className="py-2.5 px-3 font-semibold">Date</th>
                        <th className="py-2.5 px-3 font-semibold">PO Ref</th>
                        <th className="py-2.5 px-3 font-semibold">Total Value</th>
                        <th className="py-2.5 px-3 font-semibold">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700">
                      {purchaseHistory.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50/50">
                          <td className="py-2.5 px-3 font-mono font-medium text-slate-900">
                            {item.grnNo}
                          </td>
                          <td className="py-2.5 px-3">{item.date}</td>
                          <td className="py-2.5 px-3 font-mono text-slate-500">{item.poNo}</td>
                          <td className="py-2.5 px-3 font-semibold text-slate-900">
                            {formatCurrency(item.totalValue)}
                          </td>
                          <td className="py-2.5 px-3">
                            <GrnStatusBadge status={item.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === "payment-history" && (
            <div>
              {paymentHistory.length === 0 ? (
                <div className="py-12 text-center text-sm text-slate-400">
                  No payment records found for this supplier.
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-slate-100">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 border-b border-slate-100">
                      <tr>
                        <th className="py-2.5 px-3 font-semibold">Payment Ref</th>
                        <th className="py-2.5 px-3 font-semibold">Date</th>
                        <th className="py-2.5 px-3 font-semibold">Method</th>
                        <th className="py-2.5 px-3 font-semibold">Amount</th>
                        <th className="py-2.5 px-3 font-semibold">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700">
                      {paymentHistory.map((item, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/50">
                          <td className="py-2.5 px-3 font-mono font-medium text-slate-900">
                            {item.paymentRef}
                          </td>
                          <td className="py-2.5 px-3">{item.date}</td>
                          <td className="py-2.5 px-3">{item.method}</td>
                          <td className="py-2.5 px-3 font-semibold text-slate-900">
                            {formatCurrency(item.amount)}
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                item.status === "Paid"
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-amber-50 text-amber-700"
                              }`}
                            >
                              {item.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/60 px-5 py-3 sm:px-6">
          <div className="text-xs text-slate-400">
            Supplier since: <span className="font-semibold text-slate-600">{supplier.supplierSince}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(supplier);
              }}
              className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700 cursor-pointer"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>Edit Supplier</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
