"use client";

import { useEffect, useRef, useState } from "react";
import {
  Barcode,
  Check,
  Copy,
  Download,
  Printer,
  RefreshCw,
  Sparkles,
  Tag,
  X,
} from "lucide-react";
import type { Product } from "@/data/products";
import {
  drawBarcodeLabel,
  downloadBarcodePNG,
  generateEAN13Barcode,
  getProductBarcode,
  printBarcodeLabels,
} from "@/lib/barcode";
import { formatCurrency } from "@/lib/currency";

interface BarcodeViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product | null;
  onUpdateBarcode?: (product: Product, barcode: string) => void;
}

export default function BarcodeViewModal({
  isOpen,
  onClose,
  product,
  onUpdateBarcode,
}: BarcodeViewModalProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [currentBarcode, setCurrentBarcode] = useState<string>("");
  const [quantity, setQuantity] = useState<number>(1);
  const [copied, setCopied] = useState(false);
  const [showPrice, setShowPrice] = useState(true);
  const [showStoreName, setShowStoreName] = useState(true);
  const [showSku, setShowSku] = useState(true);

  useEffect(() => {
    if (product) {
      const code = getProductBarcode(product);
      setCurrentBarcode(code);
      setQuantity(1);
    }
  }, [product]);

  useEffect(() => {
    if (canvasRef.current && product && currentBarcode) {
      drawBarcodeLabel(canvasRef.current, product, {
        customBarcode: currentBarcode,
        showPrice,
        showStoreName,
        showSku,
      });
    }
  }, [product, currentBarcode, showPrice, showStoreName, showSku]);

  if (!isOpen || !product) return null;

  function handleGenerateNew() {
    if (!product) return;
    const newCode = generateEAN13Barcode();
    setCurrentBarcode(newCode);
    if (onUpdateBarcode) {
      onUpdateBarcode(product, newCode);
    }
  }

  function handleCopy() {
    navigator.clipboard.writeText(currentBarcode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleDownload() {
    if (!product) return;
    downloadBarcodePNG(product, currentBarcode);
  }

  function handlePrint() {
    if (!product) return;
    printBarcodeLabels([{ product: { ...product, barcode: currentBarcode }, quantity }], {
      showPrice,
      showStoreName,
      showSku,
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl border border-slate-100 flex flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 bg-slate-50/70">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
              <Barcode className="h-5 w-5" strokeWidth={2} />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900">Product Barcode Label</h2>
              <p className="text-xs text-slate-500">View, generate and print scannable label</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-200/60 hover:text-slate-700 transition cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5 overflow-y-auto max-h-[calc(85vh-130px)]">
          {/* Live Preview Canvas */}
          <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/60 p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-3">
              Live Label Preview (50 × 30 mm Thermal / A4)
            </p>
            <div className="w-full max-w-[340px] rounded-xl overflow-hidden bg-white shadow-md border border-slate-200">
              <canvas ref={canvasRef} className="w-full h-auto block" />
            </div>
          </div>

          {/* Barcode Value & Generate Controls */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700">
                Barcode Number / Value (বারকোড নম্বর)
              </label>
              <button
                type="button"
                onClick={handleGenerateNew}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-100 transition cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Generate New (নতুন তৈরি করুন)</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={currentBarcode}
                  onChange={(e) => {
                    setCurrentBarcode(e.target.value);
                    if (onUpdateBarcode) onUpdateBarcode(product, e.target.value);
                  }}
                  placeholder="Enter or scan barcode..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 font-mono text-sm font-semibold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                />
              </div>
              <button
                type="button"
                onClick={handleCopy}
                title="Copy barcode"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition cursor-pointer"
              >
                {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Customization Options */}
          <div className="space-y-2">
            <p className="text-xs font-bold text-slate-700">Label Options (লেবেলে যা দেখাবে)</p>
            <div className="grid grid-cols-3 gap-2">
              <label className="flex items-center gap-2 rounded-xl border border-slate-200 p-2.5 text-xs font-medium text-slate-700 cursor-pointer hover:bg-slate-50">
                <input
                  type="checkbox"
                  checked={showStoreName}
                  onChange={(e) => setShowStoreName(e.target.checked)}
                  className="h-4 w-4 rounded text-blue-600 focus:ring-blue-200"
                />
                <span>Store Name</span>
              </label>
              <label className="flex items-center gap-2 rounded-xl border border-slate-200 p-2.5 text-xs font-medium text-slate-700 cursor-pointer hover:bg-slate-50">
                <input
                  type="checkbox"
                  checked={showPrice}
                  onChange={(e) => setShowPrice(e.target.checked)}
                  className="h-4 w-4 rounded text-blue-600 focus:ring-blue-200"
                />
                <span>Price (৳)</span>
              </label>
              <label className="flex items-center gap-2 rounded-xl border border-slate-200 p-2.5 text-xs font-medium text-slate-700 cursor-pointer hover:bg-slate-50">
                <input
                  type="checkbox"
                  checked={showSku}
                  onChange={(e) => setShowSku(e.target.checked)}
                  className="h-4 w-4 rounded text-blue-600 focus:ring-blue-200"
                />
                <span>SKU Code</span>
              </label>
            </div>
          </div>

          {/* Print Quantity Selector */}
          <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
            <div>
              <span className="block text-xs font-bold text-slate-800">Print Quantity (কয়টি স্টিকার)</span>
              <span className="text-[11px] text-slate-500">Current stock: {product.stock} {product.unit || "pcs"}</span>
            </div>
            <div className="flex items-center gap-2">
              {[1, 5, product.stock > 0 ? product.stock : 10].map((qty) => (
                <button
                  key={qty}
                  type="button"
                  onClick={() => setQuantity(qty)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold transition cursor-pointer ${
                    quantity === qty
                      ? "bg-blue-600 text-white"
                      : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {qty === product.stock ? `Stock (${qty})` : `${qty}x`}
                </button>
              ))}
              <input
                type="number"
                min={1}
                max={200}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value, 10) || 1))}
                className="w-14 rounded-lg border border-slate-200 bg-white py-1 text-center text-xs font-bold text-slate-900 focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Modal Actions Footer */}
        <div className="flex items-center justify-between border-t border-slate-100 px-6 py-4 bg-slate-50/50">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition cursor-pointer"
          >
            Close
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-white px-4 py-2 text-xs font-semibold text-blue-700 shadow-2xs hover:bg-blue-50 transition cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>Download PNG (ইমেজ)</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-blue-200 hover:bg-blue-700 transition cursor-pointer"
            >
              <Printer className="h-4 w-4" />
              <span>Print {quantity > 1 ? `(${quantity} Labels)` : "Label"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
