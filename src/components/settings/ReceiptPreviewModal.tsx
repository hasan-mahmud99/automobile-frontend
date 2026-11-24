"use client";

import { Printer, X } from "lucide-react";
import type { StoreSettings } from "@/data/settings";

interface ReceiptPreviewModalProps {
  settings: StoreSettings;
  isOpen: boolean;
  onClose: () => void;
}

export default function ReceiptPreviewModal({
  settings,
  isOpen,
  onClose,
}: ReceiptPreviewModalProps) {
  if (!isOpen) return null;

  const sampleItems = [
    { name: "Engine Oil 10W-40 1L", qty: 2, price: 650 },
    { name: "Brake Pad (Front Disc)", qty: 1, price: 420 },
    { name: "NGK Spark Plug CR7E", qty: 2, price: 180 },
  ];

  const subtotal = sampleItems.reduce((acc, it) => acc + it.qty * it.price, 0);
  const taxAmount = (subtotal * (settings.taxRate || 0)) / 100;
  const grandTotal = subtotal + taxAmount;
  const paid = Math.ceil(grandTotal / 100) * 100;
  const change = paid - grandTotal;

  function handlePrintReceipt() {
    window.print();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close receipt preview"
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs cursor-pointer"
      />

      {/* Modal Dialog */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Live POS Receipt Preview"
        className="relative flex max-h-[92vh] w-full max-w-md flex-col overflow-hidden rounded-2xl bg-white shadow-2xl animate-in fade-in"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5 bg-slate-50">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
              <Printer className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Live POS Receipt Preview</h3>
              <p className="text-[11px] text-slate-500">
                Sample preview formatted for {settings.receiptPrintWidth || "80mm"} thermal printer
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-200 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>

        {/* Receipt Paper Simulation */}
        <div className="overflow-y-auto p-5 bg-slate-100/70 flex justify-center">
          <div className="w-full max-w-[340px] rounded-xl bg-white p-5 shadow-md border border-slate-200 text-slate-800 font-mono text-[11px] leading-snug">
            {/* Store Header */}
            <div className="text-center pb-3 border-b border-dashed border-slate-300">
              <h4 className="font-bold text-sm tracking-tight text-slate-900">
                {settings.storeName || "PartsPro Store"}
              </h4>
              {settings.tagline && (
                <p className="text-[10px] text-slate-500 mt-0.5">{settings.tagline}</p>
              )}
              <p className="text-[10px] text-slate-600 mt-1 whitespace-pre-wrap">
                {settings.address}
              </p>
              <p className="text-[10px] text-slate-600 mt-0.5">
                Tel: {settings.phone} | {settings.email}
              </p>
              {settings.binNumber && (
                <p className="text-[10px] font-bold text-slate-700 mt-0.5">
                  BIN/VAT: {settings.binNumber}
                </p>
              )}
            </div>

            {/* Invoice Meta */}
            <div className="py-2.5 border-b border-dashed border-slate-300 text-[10px] space-y-0.5">
              <div className="flex justify-between">
                <span>Inv #: INV-2024-9402</span>
                <span>POS-01 (Walk-in)</span>
              </div>
              <div className="flex justify-between">
                <span>Date: 24-Nov-2024 14:32</span>
                <span>Biller: Admin</span>
              </div>
            </div>

            {/* Line Items */}
            <div className="py-2.5 border-b border-dashed border-slate-300 space-y-2">
              <div className="flex justify-between font-bold text-[10px] text-slate-500 border-b border-slate-200 pb-1">
                <span>Item</span>
                <span className="text-right">Total ({settings.currencySymbol})</span>
              </div>
              {sampleItems.map((item, idx) => (
                <div key={idx} className="flex justify-between text-[11px]">
                  <div>
                    <div className="font-semibold">{item.name}</div>
                    <div className="text-[10px] text-slate-400">
                      {item.qty} x {settings.currencySymbol} {item.price}
                    </div>
                  </div>
                  <span className="font-semibold text-right">
                    {(item.qty * item.price).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div className="py-2.5 border-b border-dashed border-slate-300 space-y-1 text-[11px]">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>
                  {settings.currencySymbol} {subtotal.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Sales Tax / VAT ({settings.taxRate}%):</span>
                <span>
                  {settings.currencySymbol} {taxAmount.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between font-bold text-xs pt-1 border-t border-slate-200 text-slate-900">
                <span>Grand Total:</span>
                <span>
                  {settings.currencySymbol} {grandTotal.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-[10px] text-slate-500 pt-1">
                <span>Paid (Cash):</span>
                <span>
                  {settings.currencySymbol} {paid.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>Change:</span>
                <span>
                  {settings.currencySymbol} {change.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Terms & Warranty Notice */}
            {settings.receiptFooter && (
              <div className="pt-3 text-center text-[10px] text-slate-600 leading-tight">
                <p className="whitespace-pre-wrap">{settings.receiptFooter}</p>
              </div>
            )}

            {/* Barcode Simulation */}
            <div className="mt-4 pt-2 border-t border-dashed border-slate-200 text-center">
              <div className="inline-block h-6 w-48 bg-[repeating-linear-gradient(90deg,#000,#000_2px,#fff_2px,#fff_4px)] opacity-70" />
              <div className="text-[9px] text-slate-400 tracking-widest mt-0.5">
                *INV-2024-9402*
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between border-t border-slate-100 bg-white px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            Close
          </button>
          <button
            type="button"
            onClick={handlePrintReceipt}
            className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 cursor-pointer"
          >
            <Printer className="h-4 w-4" />
            <span>Test Print</span>
          </button>
        </div>
      </div>
    </div>
  );
}
