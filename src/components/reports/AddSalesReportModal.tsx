"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, FileSpreadsheet, Plus, X } from "lucide-react";
import { productCategories, type ProductCategory } from "@/data/products";
import type { SalesReportRow, SalesReportStatus } from "@/data/salesReports";
import { formatCurrency } from "@/lib/currency";

interface AddSalesReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (row: SalesReportRow) => void;
  defaultDate?: string;
  nextInvoiceNumber?: string;
}

const POPULAR_CUSTOMERS = [
  "Walk-in Customer",
  "Mizan Auto",
  "Alif Enterprise",
  "Rafiq Bike House",
  "New Star Auto",
  "Tarek Auto Parts",
  "Friends Motors",
  "Rahim Autos",
  "Karim Bike Parts",
];

const PRESET_PRODUCTS: { name: string; category: ProductCategory; price: number }[] = [
  { name: "Brake Pad (Front)", category: "Bike Parts", price: 700 },
  { name: "Hydraulic Front Brake Master Cylinder Set", category: "Brake Parts", price: 1850 },
  { name: "Oil Filter", category: "Bike Parts", price: 480 },
  { name: "Spark Plug", category: "Bike Parts", price: 400 },
  { name: "Car Battery 12V", category: "Automobile Parts", price: 5800 },
  { name: "Engine Oil 1L", category: "Automobile Parts", price: 1200 },
  { name: "Headlight Bulb LED", category: "Electrical Parts", price: 850 },
  { name: "Drive Chain 428H", category: "Bike Parts", price: 1650 },
  { name: "Piston & Ring Set", category: "Engine Parts", price: 2400 },
  { name: "Rear View Mirror Set", category: "Body Parts", price: 950 },
];

export default function AddSalesReportModal({
  isOpen,
  onClose,
  onSubmit,
  defaultDate,
  nextInvoiceNumber,
}: AddSalesReportModalProps) {
  const [invoiceNo, setInvoiceNo] = useState("");
  const [dateISO, setDateISO] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [productName, setProductName] = useState("");
  const [category, setCategory] = useState<ProductCategory>("Bike Parts");
  const [quantity, setQuantity] = useState<number>(1);
  const [unitPrice, setUnitPrice] = useState<number>(700);
  const [status, setStatus] = useState<SalesReportStatus>("Completed");

  // Reinitialize defaults every time modal opens
  useEffect(() => {
    if (isOpen) {
      setInvoiceNo(nextInvoiceNumber || `INV-2024-00${Math.floor(130 + Math.random() * 800)}`);
      setDateISO(defaultDate || "2024-11-24");
      setCustomerName("Walk-in Customer");
      setProductName("Brake Pad (Front)");
      setCategory("Bike Parts");
      setQuantity(1);
      setUnitPrice(700);
      setStatus("Completed");
    }
  }, [isOpen, defaultDate, nextInvoiceNumber]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && isOpen) {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  function handleSelectPresetProduct(selectedName: string) {
    setProductName(selectedName);
    const matched = PRESET_PRODUCTS.find((p) => p.name === selectedName);
    if (matched) {
      setCategory(matched.category);
      setUnitPrice(matched.price);
    }
  }

  if (!isOpen) return null;

  const total = quantity * unitPrice;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!customerName.trim() || !productName.trim() || quantity <= 0 || unitPrice <= 0) return;

    let formattedDate = dateISO;
    try {
      const d = new Date(`${dateISO}T00:00:00`);
      formattedDate = d.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    } catch {
      formattedDate = dateISO;
    }

    const newRow: SalesReportRow = {
      id: `sr-${Date.now()}`,
      dateISO,
      date: formattedDate,
      invoiceNo: invoiceNo.trim() || `INV-2024-${Date.now().toString().slice(-5)}`,
      customerName: customerName.trim(),
      productName: productName.trim(),
      category,
      quantity,
      unitPrice,
      total,
      status,
    };

    onSubmit(newRow);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-sales-report-title"
        className="relative flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl border border-slate-100"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <FileSpreadsheet className="h-5 w-5" strokeWidth={2.25} />
            </span>
            <div>
              <h2 id="add-sales-report-title" className="text-base font-bold text-slate-900 sm:text-lg">
                Add Sales Report Entry
              </h2>
              <p className="text-xs text-slate-400">Record a new sales invoice into this report table</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
          >
            <X className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 overflow-y-auto p-6 text-xs sm:text-sm">
          {/* Invoice No & Date */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-semibold text-slate-700">
                Invoice No. <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={invoiceNo}
                onChange={(e) => setInvoiceNo(e.target.value)}
                placeholder="INV-2024-00126"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 font-mono text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold text-slate-700">
                Date <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                required
                value={dateISO}
                onChange={(e) => setDateISO(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
              />
            </div>
          </div>

          {/* Customer Name */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-semibold text-slate-700">
                Customer Name <span className="text-rose-500">*</span>
              </label>
              <span className="text-[11px] text-slate-400">Select or type</span>
            </div>
            <input
              type="text"
              required
              list="customer-suggestions"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="e.g. Mizan Auto or Walk-in Customer"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
            />
            <datalist id="customer-suggestions">
              {POPULAR_CUSTOMERS.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>

            {/* Quick Pills */}
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {POPULAR_CUSTOMERS.slice(0, 4).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCustomerName(c)}
                  className={`rounded-lg px-2 py-0.5 text-[11px] font-medium transition cursor-pointer ${
                    customerName === c
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* Product Name */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-semibold text-slate-700">
                Product Name <span className="text-rose-500">*</span>
              </label>
              <span className="text-[11px] text-slate-400">Select preset or type</span>
            </div>
            <input
              type="text"
              required
              list="product-suggestions"
              value={productName}
              onChange={(e) => handleSelectPresetProduct(e.target.value)}
              placeholder="e.g. Brake Pad (Front)"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
            />
            <datalist id="product-suggestions">
              {PRESET_PRODUCTS.map((p) => (
                <option key={p.name} value={p.name} />
              ))}
            </datalist>

            {/* Quick Product Pills */}
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {PRESET_PRODUCTS.slice(0, 4).map((p) => (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => handleSelectPresetProduct(p.name)}
                  className={`rounded-lg px-2 py-0.5 text-[11px] font-medium transition cursor-pointer ${
                    productName === p.name
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {p.name}
                </button>
              ))}
            </div>
          </div>

          {/* Category & Status */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-semibold text-slate-700">
                Product Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ProductCategory)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 cursor-pointer"
              >
                {productCategories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block font-semibold text-slate-700">
                Order Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as SalesReportStatus)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 cursor-pointer"
              >
                <option value="Completed">Completed</option>
                <option value="Pending">Pending</option>
                <option value="Processing">Processing</option>
              </select>
            </div>
          </div>

          {/* Quantity & Unit Price */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-semibold text-slate-700">
                Quantity
              </label>
              <input
                type="number"
                required
                min={1}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
              />
            </div>

            <div>
              <label className="mb-1 block font-semibold text-slate-700">
                Unit Price (৳)
              </label>
              <input
                type="number"
                required
                min={1}
                value={unitPrice}
                onChange={(e) => setUnitPrice(Math.max(1, parseFloat(e.target.value) || 1))}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
              />
            </div>
          </div>

          {/* Calculated Total Summary Card */}
          <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-3.5 flex items-center justify-between">
            <div>
              <span className="text-xs font-medium text-slate-500 block">Calculated Invoice Total</span>
              <span className="text-xs text-slate-400">
                {quantity} unit(s) × {formatCurrency(unitPrice)}
              </span>
            </div>
            <div className="text-right">
              <span className="text-lg font-bold font-mono text-blue-700">
                {formatCurrency(total)}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 transition active:scale-95 cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Add Record</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
