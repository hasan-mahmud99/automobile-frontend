"use client";

import { useEffect, useState } from "react";
import { Award, CheckCircle2, Package, X } from "lucide-react";
import type { ProductBrand } from "@/data/categories";

interface AddBrandModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (brand: ProductBrand) => void;
  editingBrand?: ProductBrand | null;
}

export default function AddBrandModal({
  isOpen,
  onClose,
  onSubmit,
  editingBrand,
}: AddBrandModalProps) {
  const [name, setName] = useState("");
  const [origin, setOrigin] = useState("");
  const [categoryFocus, setCategoryFocus] = useState("");
  const [totalProducts, setTotalProducts] = useState("0");
  const [status, setStatus] = useState<"Active" | "Inactive">("Active");

  useEffect(() => {
    if (isOpen) {
      if (editingBrand) {
        setName(editingBrand.name);
        setOrigin(editingBrand.origin);
        setCategoryFocus(editingBrand.categoryFocus);
        setTotalProducts(editingBrand.totalProducts?.toString() || "0");
        setStatus(editingBrand.status);
      } else {
        setName("");
        setOrigin("");
        setCategoryFocus("");
        setTotalProducts("0");
        setStatus("Active");
      }
    }
  }, [isOpen, editingBrand]);

  if (!isOpen) return null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;

    const savedBrand: ProductBrand = {
      id: editingBrand?.id || `br-${Date.now()}`,
      name: name.trim(),
      origin: origin.trim() || "Local / Import",
      categoryFocus: categoryFocus.trim() || "General Spares",
      totalProducts: Math.max(0, parseInt(totalProducts, 10) || 0),
      status,
    };

    onSubmit(savedBrand);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close dialog"
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={editingBrand ? "Edit Brand" : "Add Brand"}
        className="relative flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <Award className="h-5 w-5" strokeWidth={2.25} />
            </span>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {editingBrand ? `Edit "${editingBrand.name}"` : "Add Parts Brand"}
              </h2>
              <p className="text-xs text-slate-500">Register a new OEM or aftermarket manufacturer</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-6 overflow-y-auto">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Brand / Manufacturer Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Bosch, Denso, Castrol, Endurance"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 font-semibold"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Country of Origin
              </label>
              <input
                type="text"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                placeholder="e.g. Japan, Germany, India, Thailand"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as "Active" | "Inactive")}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-900 focus:border-blue-500 focus:outline-none"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Category / Model Focus
              </label>
              <input
                type="text"
                value={categoryFocus}
                onChange={(e) => setCategoryFocus(e.target.value)}
                placeholder="e.g. Brake Pads, Electrical, Oils"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Catalogued SKUs Count
              </label>
              <input
                type="number"
                min="0"
                value={totalProducts}
                onChange={(e) => setTotalProducts(e.target.value)}
                placeholder="e.g. 24"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-900 focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{editingBrand ? "Update Brand" : "Register Brand"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
