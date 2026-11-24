"use client";

import {
  Boxes,
  Calculator,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  FileText,
  Percent,
  Receipt,
  RefreshCw,
  Send,
  ShieldCheck,
  Tag,
  Truck,
} from "lucide-react";
import { CURRENCY_SYMBOL, formatCurrency } from "@/lib/currency";
import SupplierPicker from "@/components/purchase/SupplierPicker";
import type { Supplier } from "@/data/suppliers";

export type DiscountMode = "percent" | "flat";
export type VatMode = "percent" | "flat";

interface PurchaseSummaryCardProps {
  totalItems: number;
  totalQuantity: number;
  subtotal: number;
  discount: string;
  discountMode?: DiscountMode;
  onDiscountChange: (value: string) => void;
  onDiscountModeToggle?: () => void;
  discountAmount?: number;
  vat: string;
  vatMode?: VatMode;
  onVatChange: (value: string) => void;
  onVatModeToggle?: () => void;
  vatAmount?: number;
  grandTotal: number;
  paymentTerms?: string;
  supplierName?: string;
  poNumber?: string;
  onAutoGeneratePoNumber?: () => void;
  suppliers?: Supplier[];
  supplierId?: string;
  onSupplierChange?: (id: string) => void;
  onSaveAsDraft?: () => void;
  isSubmitting?: boolean;
}

export default function PurchaseSummaryCard({
  totalItems,
  totalQuantity,
  subtotal,
  discount,
  discountMode = "percent",
  onDiscountChange,
  onDiscountModeToggle,
  discountAmount,
  vat,
  vatMode = "percent",
  onVatChange,
  onVatModeToggle,
  vatAmount,
  grandTotal,
  paymentTerms,
  supplierName,
  poNumber,
  onAutoGeneratePoNumber,
  suppliers,
  supplierId,
  onSupplierChange,
  onSaveAsDraft,
  isSubmitting = false,
}: PurchaseSummaryCardProps) {
  // Fallbacks if computed amounts not passed
  const calcDiscountAmount =
    discountAmount !== undefined
      ? discountAmount
      : discountMode === "percent"
      ? subtotal * ((Number.parseFloat(discount) || 0) / 100)
      : Math.min(Number.parseFloat(discount) || 0, subtotal);

  const taxableAmount = Math.max(subtotal - calcDiscountAmount, 0);

  const calcVatAmount =
    vatAmount !== undefined
      ? vatAmount
      : vatMode === "percent"
      ? taxableAmount * ((Number.parseFloat(vat) || 0) / 100)
      : Number.parseFloat(vat) || 0;

  const discountPresets =
    discountMode === "percent" ? ["0", "5", "10", "15"] : ["0", "500", "1000", "2000"];
  const vatPresets =
    vatMode === "percent" ? ["0", "5", "7.5", "15"] : ["0", "1000", "2500", "5000"];

  return (
    <div className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6 sticky top-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-4 ring-blue-50/50">
            <Calculator className="h-5 w-5" strokeWidth={2} />
          </span>
          <div>
            <h2 className="text-base font-bold text-slate-900">Order Summary</h2>
            <p className="text-xs text-slate-400">Financial calculation & breakdown</p>
          </div>
        </div>

        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-600">
          {totalItems} {totalItems === 1 ? "line" : "lines"}
        </span>
      </div>

      {/* Breakdown Rows */}
      <div className="mt-3 divide-y divide-slate-100 text-sm">
        {/* Total Items & Qty */}
        <div className="flex items-center justify-between py-2.5">
          <span className="flex items-center gap-2 text-slate-500 text-xs">
            <ClipboardList className="h-4 w-4 text-slate-400" />
            Total Line Items
          </span>
          <span className="font-semibold text-slate-800 text-xs">{totalItems} items</span>
        </div>

        <div className="flex items-center justify-between py-2.5">
          <span className="flex items-center gap-2 text-slate-500 text-xs">
            <Boxes className="h-4 w-4 text-slate-400" />
            Total Order Quantity
          </span>
          <span className="font-semibold text-slate-800 text-xs">{totalQuantity} units</span>
        </div>

        {/* Subtotal */}
        <div className="flex items-center justify-between py-3">
          <span className="flex items-center gap-2 font-medium text-slate-700 text-xs">
            <Receipt className="h-4 w-4 text-slate-400" />
            Items Subtotal
          </span>
          <span className="font-bold text-slate-900 text-sm">{formatCurrency(subtotal)}</span>
        </div>

        {/* Discount Section */}
        <div className="py-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-slate-700">Discount</span>
              <button
                type="button"
                onClick={onDiscountModeToggle}
                title={`Switch discount between percentage and flat amount (currently: ${discountMode})`}
                className="rounded-md border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-amber-700 hover:bg-amber-100 transition cursor-pointer"
              >
                {discountMode === "percent" ? "%" : CURRENCY_SYMBOL}
              </button>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center rounded-lg border border-slate-200 bg-white px-2 py-1 shadow-2xs focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
                <input
                  id="purchase-discount"
                  type="number"
                  min={0}
                  max={discountMode === "percent" ? 100 : undefined}
                  value={discount}
                  onChange={(event) => onDiscountChange(event.target.value)}
                  placeholder="0"
                  className="w-12 text-right text-xs font-bold text-slate-900 focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
                <span className="pl-1 text-[11px] font-bold text-slate-400">
                  {discountMode === "percent" ? "%" : CURRENCY_SYMBOL}
                </span>
              </div>
              <span className="w-20 text-right text-xs font-bold text-amber-600">
                -{formatCurrency(calcDiscountAmount)}
              </span>
            </div>
          </div>

          {/* Quick Discount Presets */}
          <div className="flex items-center gap-1">
            <span className="text-[10px] text-slate-400">Quick:</span>
            {discountPresets.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => onDiscountChange(preset)}
                className={`rounded px-1.5 py-0.5 text-[10px] font-semibold transition cursor-pointer ${
                  discount === preset
                    ? "bg-amber-100 text-amber-800"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {preset}
                {discountMode === "percent" ? "%" : ""}
              </button>
            ))}
          </div>
        </div>

        {/* VAT / Tax Section */}
        <div className="py-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-slate-700">VAT / Tax</span>
              <button
                type="button"
                onClick={onVatModeToggle}
                title={`Switch tax between percentage and flat amount (currently: ${vatMode})`}
                className="rounded-md border border-blue-200 bg-blue-50 px-1.5 py-0.5 text-[10px] font-bold text-blue-700 hover:bg-blue-100 transition cursor-pointer"
              >
                {vatMode === "percent" ? "%" : CURRENCY_SYMBOL}
              </button>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center rounded-lg border border-slate-200 bg-white px-2 py-1 shadow-2xs focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
                <input
                  id="purchase-vat"
                  type="number"
                  min={0}
                  max={vatMode === "percent" ? 100 : undefined}
                  value={vat}
                  onChange={(event) => onVatChange(event.target.value)}
                  placeholder="0"
                  className="w-12 text-right text-xs font-bold text-slate-900 focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
                <span className="pl-1 text-[11px] font-bold text-slate-400">
                  {vatMode === "percent" ? "%" : CURRENCY_SYMBOL}
                </span>
              </div>
              <span className="w-20 text-right text-xs font-bold text-blue-600">
                +{formatCurrency(calcVatAmount)}
              </span>
            </div>
          </div>

          {/* Quick VAT Presets */}
          <div className="flex items-center gap-1">
            <span className="text-[10px] text-slate-400">Quick:</span>
            {vatPresets.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => onVatChange(preset)}
                className={`rounded px-1.5 py-0.5 text-[10px] font-semibold transition cursor-pointer ${
                  vat === preset
                    ? "bg-blue-100 text-blue-800"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {preset}
                {vatMode === "percent" ? "%" : ""}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grand Total Box with High-End Card Design */}
      <div className="mt-4 rounded-xl border border-blue-200/90 bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-700 p-4 text-white shadow-md shadow-blue-500/15">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-blue-100 uppercase tracking-wider">
              Payable Grand Total
            </span>
            <p className="text-[11px] text-blue-200 mt-0.5">Final order commitment value</p>
          </div>
          <span className="text-2xl font-black tracking-tight text-white drop-shadow-xs">
            {formatCurrency(grandTotal)}
          </span>
        </div>
      </div>

      {/* Order Meta Snapshot: PO Number & Supplier */}
      <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs space-y-2.5">
        {poNumber && (
          <div className="flex items-center justify-between text-slate-600">
            <span className="flex items-center gap-1.5 text-slate-400">
              <Tag className="h-3.5 w-3.5" />
              PO Number
            </span>
            <div className="flex items-center gap-1">
              <span className="font-mono font-bold text-slate-900 bg-white px-2 py-0.5 rounded border border-slate-200 text-[11px]">
                {poNumber}
              </span>
              {onAutoGeneratePoNumber && (
                <button
                  type="button"
                  onClick={onAutoGeneratePoNumber}
                  title="Generate new PO #"
                  className="rounded p-1 text-slate-400 hover:text-blue-600 hover:bg-slate-200 transition cursor-pointer"
                >
                  <RefreshCw className="h-3 w-3" />
                </button>
              )}
            </div>
          </div>
        )}

        {suppliers && onSupplierChange && supplierId !== undefined ? (
          <div>
            <div className="flex items-center justify-between text-slate-600 mb-1">
              <span className="flex items-center gap-1.5 text-slate-400">
                <Truck className="h-3.5 w-3.5" />
                Supplier
              </span>
              {paymentTerms && (
                <span className="rounded bg-white border border-slate-200 px-1.5 py-0.5 font-semibold text-slate-700 text-[10px]">
                  {paymentTerms}
                </span>
              )}
            </div>
            <SupplierPicker
              suppliers={suppliers}
              supplierId={supplierId}
              onSelect={onSupplierChange}
            />
          </div>
        ) : (
          supplierName && (
            <div className="flex items-center justify-between text-slate-600">
              <span className="flex items-center gap-1.5 text-slate-400">
                <Truck className="h-3.5 w-3.5" />
                Supplier
              </span>
              <strong className="font-semibold text-slate-800 truncate max-w-[170px]">
                {supplierName}
              </strong>
            </div>
          )
        )}
      </div>

      {/* Primary Actions in Summary Card */}
      <div className="mt-5 space-y-2.5">
        <button
          type="submit"
          disabled={isSubmitting || totalItems === 0}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-bold text-white shadow-md shadow-blue-500/20 transition hover:bg-blue-700 active:scale-98 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          <Send className="h-4 w-4" />
          <span>Submit Purchase Order</span>
        </button>

        {onSaveAsDraft && (
          <button
            type="button"
            onClick={onSaveAsDraft}
            disabled={totalItems === 0}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-2.5 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50 hover:text-slate-900 active:scale-98 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            <FileText className="h-3.5 w-3.5 text-slate-500" />
            <span>Save as Draft</span>
          </button>
        )}
      </div>
    </div>
  );
}
