"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, FileSpreadsheet, Plus, X } from "lucide-react";
import { productCategories, type ProductCategory } from "@/data/products";
import type { PurchaseReportRow, PurchaseReportStatus } from "@/data/purchaseReports";
import { formatCurrency } from "@/lib/currency";

interface AddPurchaseReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (row: PurchaseReportRow) => void;
  defaultDate?: string;
  nextBillNumber?: string;
}

const POPULAR_SUPPLIERS = [
  "Valeo Auto Parts",
  "Sakura Filters",
  "NSK Spark Plug",
  "Exide Batteries",
  "Castrol Lubricants",
  "Honda Genuine Parts",
  "Yamaha Motor BD",
  "RFL Auto Parts",
];

const PRESET_PRODUCTS: { name: string; category: ProductCategory; price: number }[] = [
  { name: "Brake Pad (Front)", category: "Bike Parts", price: 500 },
  { name: "Oil Filter", category: "Bike Parts", price: 320 },
  { name: "Spark Plug", category: "Bike Parts", price: 250 },
  { name: "Car Battery 12V", category: "Automobile Parts", price: 4500 },
  { name: "Engine Oil 1L", category: "Automobile Parts", price: 850 },
  { name: "Hydraulic Front Brake Master Cylinder Set", category: "Brake Parts", price: 1400 },
  { name: "Drive Chain 428H", category: "Bike Parts", price: 1250 },
  { name: "Headlight Bulb LED", category: "Electrical Parts", price: 620 },
];

export default function AddPurchaseReportModal({
  isOpen,
  onClose,
  onSubmit,
  defaultDate,
  nextBillNumber,
}: AddPurchaseReportModalProps) {
  const [billNo, setBillNo] = useState("");
  const [dateISO, setDateISO] = useState("");
  const [supplierName, setSupplierName] = useState("");
  const [productName, setProductName] = useState("");
  const [category, setCategory] = useState<ProductCategory>("Bike Parts");
  const [quantity, setQuantity] = useState<number>(8);
  const [unitPrice, setUnitPrice] = useState<number>(500);
  const [status, setStatus] = useState<PurchaseReportStatus>("Received");

  // Reinitialize defaults every time modal opens
  useEffect(() => {
    if (isOpen) {
      setBillNo(nextBillNumber || `PUR-2024-00${Math.floor(53 + Math.random() * 800)}`);
      setDateISO(defaultDate || "2024-11-24");
      setSupplierName("Valeo Auto Parts");
      setProductName("Brake Pad (Front)");
      setCategory("Bike Parts");
      setQuantity(8);
      setUnitPrice(500);
      setStatus("Received");
    }
  }, [isOpen, defaultDate, nextBillNumber]);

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
    if (!supplierName.trim() || !productName.trim() || quantity <= 0 || unitPrice <= 0) return;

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

    const newRow: PurchaseReportRow = {
      id: `pr-${Date.now()}`,
      dateISO,
      date: formattedDate,
      billNo: billNo.trim() || `PUR-2024-${Date.now().toString().slice(-4)}`,
      supplierName: supplierName.trim(),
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
        aria-labelledby="add-purchase-report-title"
        className="relative flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl border border-slate-100"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <FileSpreadsheet className="h-5 w-5" strokeWidth={2.25} />
            </span>
            <div>
              <h2 id="add-purchase-report-title" className="text-base font-bold text-slate-900 sm:text-lg">
                Add Purchase Report Entry
              </h2>
              <p className="text-xs text-slate-400">Record a supplier purchase bill into this report table</p>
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
          {/* Bill No & Date */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-semibold text-slate-700">
                Bill No. <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={billNo}
                onChange={(e) => setBillNo(e.target.value)}
                placeholder="PUR-2024-0053"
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

          {/* Supplier Name */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-semibold text-slate-700">
                Supplier Name <span className="text-rose-500">*</span>
              </label>
              <span className="text-[11px] text-slate-400">Select or type</span>
            </div>
            <input
              type="text"
              required
              list="supplier-suggestions"
              value={supplierName}
              onChange={(e) => setSupplierName(e.target.value)}
              placeholder="e.g. Valeo Auto Parts or Sakura Filters"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
            />
            <datalist id="supplier-suggestions">
              {POPULAR_SUPPLIERS.map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>

            {/* Quick Supplier Pills */}
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {POPULAR_SUPPLIERS.slice(0, 4).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSupplierName(s)}
                  className={`rounded-lg px-2 py-0.5 text-[11px] font-medium transition cursor-pointer ${
                    supplierName === s
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {s}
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
              list="purchase-product-suggestions"
              value={productName}
              onChange={(e) => handleSelectPresetProduct(e.target.value)}
              placeholder="e.g. Brake Pad (Front)"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
            />
            <datalist id="purchase-product-suggestions">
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
                Receiving Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as PurchaseReportStatus)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 cursor-pointer"
              >
                <option value="Received">Received</option>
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
                Unit Cost (৳)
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
              <span className="text-xs font-medium text-slate-500 block">Calculated Bill Total</span>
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
