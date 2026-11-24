"use client";

import { RotateCcw, Search, X } from "lucide-react";
import DateRangePicker from "@/components/sales/DateRangePicker";
import { salesCustomerOptions, salesPaymentMethods } from "@/data/sales";
import type { OrderStatus } from "@/data/dashboard";

interface SalesFilterBarProps {
  dateFrom: string;
  dateTo: string;
  onDateFromChange: (value: string) => void;
  onDateToChange: (value: string) => void;
  customer: string;
  onCustomerChange: (value: string) => void;
  paymentMethod: string;
  onPaymentMethodChange: (value: string) => void;
  status: string;
  onStatusChange: (value: string) => void;
  searchDraft: string;
  onSearchDraftChange: (value: string) => void;
  onSearchSubmit: () => void;
  onResetFilters?: () => void;
  isFiltered?: boolean;
  customerOptions?: string[];
}

const selectClassName =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 transition";
const labelClassName = "mb-1.5 block text-sm font-semibold text-slate-800";

const statusOptions: OrderStatus[] = ["Paid", "Due"];

export default function SalesFilterBar({
  dateFrom,
  dateTo,
  onDateFromChange,
  onDateToChange,
  customer,
  onCustomerChange,
  paymentMethod,
  onPaymentMethodChange,
  status,
  onStatusChange,
  searchDraft,
  onSearchDraftChange,
  onSearchSubmit,
  onResetFilters,
  isFiltered,
  customerOptions,
}: SalesFilterBarProps) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-xs">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {/* Date Range */}
        <div>
          <p className={labelClassName}>Date Range</p>
          <DateRangePicker from={dateFrom} to={dateTo} onFromChange={onDateFromChange} onToChange={onDateToChange} />
        </div>

        {/* Customer */}
        <div>
          <label htmlFor="filter-customer" className={labelClassName}>
            Customer
          </label>
          <select
            id="filter-customer"
            value={customer}
            onChange={(event) => onCustomerChange(event.target.value)}
            className={selectClassName}
            suppressHydrationWarning
          >
            <option value="all">All Customers</option>
            {(customerOptions && customerOptions.length > 0 ? customerOptions : salesCustomerOptions).map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        {/* Payment Method */}
        <div>
          <label htmlFor="filter-payment-method" className={labelClassName}>
            Payment Method
          </label>
          <select
            id="filter-payment-method"
            value={paymentMethod}
            onChange={(event) => onPaymentMethodChange(event.target.value)}
            className={selectClassName}
          >
            <option value="all">All Methods</option>
            {salesPaymentMethods.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Status */}
        <div>
          <label htmlFor="filter-status" className={labelClassName}>
            Status
          </label>
          <select
            id="filter-status"
            value={status}
            onChange={(event) => onStatusChange(event.target.value)}
            className={selectClassName}
          >
            <option value="all">All Status</option>
            {statusOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        {/* Dynamic Search Invoice */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="filter-search-invoice" className="text-sm font-semibold text-slate-800">
              Search Invoice
            </label>
            {isFiltered && onResetFilters && (
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                Reset all
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                strokeWidth={2}
              />
              <input
                id="filter-search-invoice"
                type="text"
                value={searchDraft}
                onChange={(event) => onSearchDraftChange(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") onSearchSubmit();
                }}
                placeholder="Invoice no, customer name..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-9 text-sm text-slate-700 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 transition"
              />
              {searchDraft.length > 0 && (
                <button
                  type="button"
                  onClick={() => onSearchDraftChange("")}
                  title="Clear search"
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={onSearchSubmit}
              title="Search invoices"
              className="shrink-0 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 active:scale-95 shadow-xs cursor-pointer"
            >
              Search
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
