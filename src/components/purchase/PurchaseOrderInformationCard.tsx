"use client";

import {
  Building2,
  Calendar,
  Check,
  CreditCard,
  FileSpreadsheet,
  FileText,
  Hash,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  Sparkles,
  Truck,
  User,
  Warehouse as WarehouseIcon,
} from "lucide-react";
import SupplierPicker from "@/components/purchase/SupplierPicker";
import type { Supplier } from "@/data/suppliers";
import { paymentTermsOptions, toDateInputValue } from "@/data/purchase";
import { warehouses, type Warehouse } from "@/data/stockMovement";

interface PurchaseOrderInformationCardProps {
  poNumber: string;
  onPoNumberChange: (value: string) => void;
  onAutoGenerate: () => void;
  poDate: string;
  onPoDateChange: (value: string) => void;
  expectedDeliveryDate: string;
  onExpectedDeliveryDateChange: (value: string) => void;
  suppliers: Supplier[];
  supplierId: string;
  onSupplierChange: (supplierId: string) => void;
  reference: string;
  onReferenceChange: (value: string) => void;
  paymentTerms: string;
  onPaymentTermsChange: (value: string) => void;
  warehouse: Warehouse;
  onWarehouseChange: (value: Warehouse) => void;
  remarks: string;
  onRemarksChange: (value: string) => void;
}

export default function PurchaseOrderInformationCard({
  poNumber,
  onPoNumberChange,
  onAutoGenerate,
  poDate,
  onPoDateChange,
  expectedDeliveryDate,
  onExpectedDeliveryDateChange,
  suppliers,
  supplierId,
  onSupplierChange,
  reference,
  onReferenceChange,
  paymentTerms,
  onPaymentTermsChange,
  warehouse,
  onWarehouseChange,
  remarks,
  onRemarksChange,
}: PurchaseOrderInformationCardProps) {
  const selectedSupplier = suppliers.find((s) => s.id === supplierId);

  function handleSetDeliveryDays(days: number) {
    const baseDate = poDate ? new Date(poDate) : new Date();
    const target = new Date(baseDate.getTime() + days * 86400000);
    onExpectedDeliveryDateChange(toDateInputValue(target));
  }

  function handleSetToday() {
    const today = toDateInputValue(new Date());
    onPoDateChange(today);
  }

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-4 ring-blue-50/50">
            <FileSpreadsheet className="h-5 w-5" strokeWidth={2} />
          </span>
          <div>
            <h2 className="text-base font-bold text-slate-900">Purchase Order Information</h2>
            <p className="text-xs text-slate-400">Order metadata, supplier details, and delivery terms</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onAutoGenerate}
          title="Auto-generate a new sequential PO Number"
          className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50/60 px-3 py-1.5 text-xs font-semibold text-blue-700 shadow-2xs transition hover:bg-blue-100 hover:border-blue-300 active:scale-95 cursor-pointer"
        >
          <Sparkles className="h-3.5 w-3.5 text-blue-600" />
          <span>Auto Generate PO #</span>
        </button>
      </div>

      {/* Primary Order Fields: 2 Columns on md/lg */}
      <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
        {/* 1. PO Number */}
        <div>
          <label htmlFor="po-number" className="block text-xs font-semibold text-slate-700 mb-1.5">
            PO Number <span className="text-red-500">*</span>
          </label>
          <div className="relative flex items-center">
            <Hash className="pointer-events-none absolute left-3.5 text-slate-400 h-4 w-4" />
            <input
              id="po-number"
              type="text"
              value={poNumber}
              onChange={(e) => onPoNumberChange(e.target.value)}
              placeholder="e.g. PO-2024-0042"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/30 py-2.5 pl-10 pr-10 text-sm font-mono font-medium text-slate-900 transition hover:bg-white focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
            />
            <button
              type="button"
              onClick={onAutoGenerate}
              title="Generate new sequential PO Number"
              className="absolute right-2.5 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-blue-600 transition cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">Unique purchase order identification number</p>
        </div>

        {/* 2. Supplier Picker */}
        <div>
          <label htmlFor="supplier-picker" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Supplier <span className="text-red-500">*</span>
          </label>
          <SupplierPicker
            suppliers={suppliers}
            supplierId={supplierId}
            onSelect={(id) => {
              onSupplierChange(id);
              const found = suppliers.find((s) => s.id === id);
              if (found?.paymentTerms) {
                onPaymentTermsChange(found.paymentTerms);
              }
            }}
          />
          <p className="mt-1 text-[11px] text-slate-400">Search by supplier name, code, contact or category</p>
        </div>

        {/* 3. PO Date */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="po-date" className="block text-xs font-semibold text-slate-700">
              PO Date <span className="text-red-500">*</span>
            </label>
            <button
              type="button"
              onClick={handleSetToday}
              className="text-[11px] font-semibold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer"
            >
              Set to Today
            </button>
          </div>
          <div className="relative">
            <Calendar
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4"
              strokeWidth={2}
            />
            <input
              id="po-date"
              type="date"
              value={poDate}
              onChange={(e) => onPoDateChange(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 transition hover:border-slate-300 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 cursor-pointer"
            />
          </div>
        </div>

        {/* 4. Expected Delivery Date */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="expected-delivery-date" className="block text-xs font-semibold text-slate-700">
              Expected Delivery Date <span className="text-red-500">*</span>
            </label>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleSetDeliveryDays(7)}
                className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 hover:bg-blue-100 hover:text-blue-700 transition cursor-pointer"
              >
                +7d
              </button>
              <button
                type="button"
                onClick={() => handleSetDeliveryDays(14)}
                className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 hover:bg-blue-100 hover:text-blue-700 transition cursor-pointer"
              >
                +14d
              </button>
              <button
                type="button"
                onClick={() => handleSetDeliveryDays(30)}
                className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 hover:bg-blue-100 hover:text-blue-700 transition cursor-pointer"
              >
                +30d
              </button>
            </div>
          </div>
          <div className="relative">
            <Calendar
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4"
              strokeWidth={2}
            />
            <input
              id="expected-delivery-date"
              type="date"
              value={expectedDeliveryDate}
              min={poDate}
              onChange={(e) => onExpectedDeliveryDateChange(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 transition hover:border-slate-300 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Selected Supplier Highlight Box */}
      {selectedSupplier && (
        <div className="mt-4 rounded-xl border border-blue-100 bg-gradient-to-r from-blue-50/70 via-indigo-50/30 to-blue-50/70 p-3.5 text-xs text-slate-700">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-sm text-white shadow-xs">
                {selectedSupplier.country?.flag || "🏢"}
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900 truncate">{selectedSupplier.name}</span>
                  {selectedSupplier.code && (
                    <span className="rounded bg-blue-100/80 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-blue-800">
                      {selectedSupplier.code}
                    </span>
                  )}
                  <span className="hidden sm:inline-block rounded-full bg-slate-200/70 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                    {selectedSupplier.category}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-slate-500 mt-0.5 text-[11px]">
                  {selectedSupplier.contactPerson && (
                    <span className="flex items-center gap-1">
                      <User className="h-3 w-3 text-slate-400" />
                      {selectedSupplier.contactPerson}
                    </span>
                  )}
                  {selectedSupplier.phone && (
                    <span className="flex items-center gap-1 font-mono text-slate-600">
                      <Phone className="h-3 w-3 text-slate-400" />
                      {selectedSupplier.phone}
                    </span>
                  )}
                  {selectedSupplier.email && (
                    <span className="hidden md:flex items-center gap-1 text-slate-600">
                      <Mail className="h-3 w-3 text-slate-400" />
                      {selectedSupplier.email}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="rounded-lg bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-800 flex items-center gap-1">
                <Check className="h-3 w-3" />
                Verified Supplier
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Logistics & Payment Details: 3 Columns on sm/md */}
      <div className="mt-5 pt-4 border-t border-slate-100 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {/* Destination Warehouse */}
        <div>
          <label htmlFor="po-warehouse" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Destination Warehouse <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <WarehouseIcon className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
            <select
              id="po-warehouse"
              value={warehouse}
              onChange={(e) => onWarehouseChange(e.target.value as Warehouse)}
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-8 text-sm text-slate-900 transition hover:border-slate-300 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 cursor-pointer"
            >
              {warehouses.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Payment Terms */}
        <div>
          <label htmlFor="payment-terms" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Payment Terms
          </label>
          <div className="relative">
            <CreditCard className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
            <select
              id="payment-terms"
              value={paymentTerms}
              onChange={(e) => onPaymentTermsChange(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-8 text-sm text-slate-900 transition hover:border-slate-300 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 cursor-pointer"
            >
              {paymentTermsOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Reference */}
        <div>
          <label htmlFor="po-reference" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Reference / Quote # <span className="text-[11px] font-normal text-slate-400">(Optional)</span>
          </label>
          <div className="relative">
            <FileText className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
            <input
              id="po-reference"
              type="text"
              value={reference}
              onChange={(e) => onReferenceChange(e.target.value)}
              placeholder="e.g. INV-9812, RFQ-204"
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition hover:border-slate-300 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
            />
          </div>
        </div>

        {/* Purchase Remarks / Notes (Full width of the row) */}
        <div className="sm:col-span-2 lg:col-span-3">
          <label htmlFor="purchase-remarks" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Purchase Remarks / Delivery Notes <span className="text-[11px] font-normal text-slate-400">(Optional)</span>
          </label>
          <input
            id="purchase-remarks"
            type="text"
            value={remarks}
            onChange={(e) => onRemarksChange(e.target.value)}
            placeholder="Add special delivery instructions, receiving bay, inspection criteria, transport terms..."
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition hover:border-slate-300 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
          />
        </div>
      </div>
    </div>
  );
}
