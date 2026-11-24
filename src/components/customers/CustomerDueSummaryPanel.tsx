"use client";

import { Mail, MapPin, MoreVertical, Phone, User, Users } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import CustomerStatusBadge from "@/components/customers/CustomerStatusBadge";
import type { Customer } from "@/data/customers";
import type { ReceivableRecord } from "@/data/receivables";
import { formatCurrency } from "@/lib/currency";

interface CustomerDueSummaryPanelProps {
  customer: Customer | null;
  record: ReceivableRecord | null;
  onMoreActionsClick: (action: "edit" | "print" | "export") => void;
}

export default function CustomerDueSummaryPanel({ customer, record, onMoreActionsClick }: CustomerDueSummaryPanelProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (!customer || !record) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 rounded-2xl border border-slate-100 bg-white p-6 text-center shadow-sm">
        <Users className="h-8 w-8 text-slate-300" strokeWidth={1.5} />
        <p className="text-sm font-semibold text-slate-700">No customer selected</p>
        <p className="max-w-xs text-sm text-slate-400">Select a customer from the list to view their due summary.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-bold text-slate-900">Customer Due Summary</h2>
        <div ref={menuRef} className="relative">
          <button
            type="button"
            onClick={() => setIsMenuOpen((value) => !value)}
            aria-label="More actions"
            aria-expanded={isMenuOpen}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          >
            <MoreVertical className="h-4 w-4" strokeWidth={2} />
          </button>

          {isMenuOpen && (
            <div className="absolute right-0 z-20 mt-2 w-44 overflow-hidden rounded-xl border border-slate-100 bg-white py-1.5 shadow-lg">
              <button
                type="button"
                onClick={() => {
                  onMoreActionsClick("edit");
                  setIsMenuOpen(false);
                }}
                className="flex w-full items-center px-4 py-2.5 text-left text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              >
                Edit Customer
              </button>
              <button
                type="button"
                onClick={() => {
                  onMoreActionsClick("print");
                  setIsMenuOpen(false);
                }}
                className="flex w-full items-center px-4 py-2.5 text-left text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              >
                Print Statement
              </button>
              <button
                type="button"
                onClick={() => {
                  onMoreActionsClick("export");
                  setIsMenuOpen(false);
                }}
                className="flex w-full items-center px-4 py-2.5 text-left text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              >
                Export Ledger
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-base font-bold ${customer.avatarClassName}`}
        >
          {customer.avatarInitial}
        </span>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-bold text-slate-900">{customer.name}</p>
            <CustomerStatusBadge status={customer.status} />
          </div>
          <p className="text-sm text-slate-500">
            {customer.customerId} | {customer.type}
          </p>
        </div>
      </div>

      <div className="space-y-2.5 text-sm">
        <div className="flex items-center gap-2.5 text-slate-500">
          <User className="h-4 w-4 shrink-0 text-slate-400" strokeWidth={2} />
          <span className="text-slate-700">{customer.contactPerson}</span>
        </div>
        <div className="flex items-center gap-2.5 text-slate-500">
          <Phone className="h-4 w-4 shrink-0 text-slate-400" strokeWidth={2} />
          <span className="text-slate-700">{customer.phone}</span>
        </div>
        <div className="flex items-center gap-2.5 text-slate-500">
          <Mail className="h-4 w-4 shrink-0 text-slate-400" strokeWidth={2} />
          <span className="text-slate-700">{customer.email}</span>
        </div>
        <div className="flex items-start gap-2.5 text-slate-500">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" strokeWidth={2} />
          <span className="text-slate-700">{customer.billingAddress ?? "N/A"}</span>
        </div>
      </div>

      <div className="divide-y divide-slate-50 border-t border-slate-100 pt-1 text-sm">
        <div className="flex items-center justify-between gap-4 py-2.5">
          <span className="text-slate-500">Credit Limit</span>
          <span className="font-semibold text-slate-900">
            {customer.creditLimit !== undefined ? formatCurrency(customer.creditLimit) : "N/A"}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4 py-2.5">
          <span className="text-slate-500">Total Sales</span>
          <span className="font-semibold text-slate-900">{formatCurrency(record.totalSales)}</span>
        </div>
        <div className="flex items-center justify-between gap-4 py-2.5">
          <span className="text-slate-500">Paid Amount</span>
          <span className="font-semibold text-slate-900">{formatCurrency(record.paidAmount)}</span>
        </div>
      </div>

      <div className="flex items-center justify-between rounded-xl bg-rose-50 px-4 py-3">
        <span className="text-sm font-bold text-rose-700">Due Amount</span>
        <span className="text-lg font-bold text-rose-700">{formatCurrency(record.dueAmount)}</span>
      </div>

      <div className="divide-y divide-slate-50 text-sm">
        <div className="flex items-center justify-between gap-4 py-2.5">
          <span className="text-slate-500">Last Payment Date</span>
          <span className="font-semibold text-slate-900">{record.lastPaymentDate}</span>
        </div>
        <div className="flex items-center justify-between gap-4 py-2.5">
          <span className="text-slate-500">Total Invoices</span>
          <span className="font-semibold text-slate-900">{record.totalInvoices}</span>
        </div>
        <div className="flex items-center justify-between gap-4 py-2.5">
          <span className="text-slate-500">Payment Terms</span>
          <span className="font-semibold text-slate-900">{customer.paymentTerms ?? "N/A"}</span>
        </div>
      </div>
    </div>
  );
}
