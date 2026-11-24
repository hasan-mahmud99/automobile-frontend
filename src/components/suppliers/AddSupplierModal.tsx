"use client";

import { useState, useEffect, type FormEvent } from "react";
import {
  X,
  Save,
  Building2,
  Phone,
  Mail,
  User,
  MapPin,
  Tag,
  Globe,
  FileText,
  CreditCard,
  Clock,
} from "lucide-react";
import {
  supplierCategories,
  supplierCountries,
  getNextSupplierCode,
  type Supplier,
  type SupplierCategory,
  type SupplierStatus,
} from "@/data/suppliers";

interface AddSupplierModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (supplier: Supplier) => void;
  supplierToEdit?: Supplier | null;
}

const logoPalette = [
  "bg-red-100 text-red-700",
  "bg-rose-100 text-rose-700",
  "bg-amber-100 text-amber-700",
  "bg-emerald-100 text-emerald-700",
  "bg-blue-100 text-blue-700",
  "bg-indigo-100 text-indigo-700",
  "bg-orange-100 text-orange-700",
  "bg-teal-100 text-teal-700",
  "bg-sky-100 text-sky-700",
  "bg-violet-100 text-violet-700",
];

function pickLogoClass(name: string): string {
  const idx = name.charCodeAt(0) % logoPalette.length;
  return logoPalette[idx];
}

const inputCls =
  "h-[40px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 " +
  "placeholder-slate-400 outline-none transition focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100";

const labelCls = "mb-1 block text-xs font-semibold text-slate-600";

export default function AddSupplierModal({ isOpen, onClose, onSave, supplierToEdit }: AddSupplierModalProps) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState<SupplierCategory>("Brake & Clutch");
  const [contactPerson, setContactPerson] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [countryName, setCountryName] = useState(supplierCountries[0].name);
  const [website, setWebsite] = useState("");
  const [billingAddress, setBillingAddress] = useState("");
  const [taxVatNumber, setTaxVatNumber] = useState("");
  const [creditLimit, setCreditLimit] = useState("");
  const [paymentTerms, setPaymentTerms] = useState("30 Days");
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState<SupplierStatus>("Active");
  const [errors, setErrors] = useState<{ name?: string; contactPerson?: string; phone?: string }>({});

  useEffect(() => {
    if (supplierToEdit) {
      setName(supplierToEdit.name);
      setCategory(supplierToEdit.category);
      setContactPerson(supplierToEdit.contactPerson);
      setPhone(supplierToEdit.phone);
      setEmail(supplierToEdit.email);
      setCountryName(supplierToEdit.country.name);
      setWebsite(supplierToEdit.website || "");
      setBillingAddress(supplierToEdit.billingAddress || "");
      setTaxVatNumber(supplierToEdit.taxVatNumber || "");
      setCreditLimit(supplierToEdit.creditLimit ? String(supplierToEdit.creditLimit) : "");
      setPaymentTerms(supplierToEdit.paymentTerms || "30 Days");
      setNotes(supplierToEdit.notes || "");
      setStatus(supplierToEdit.status);
      setErrors({});
    } else {
      resetForm();
    }
  }, [supplierToEdit, isOpen]);

  if (!isOpen) return null;

  function resetForm() {
    setName(""); setCategory("Brake & Clutch"); setContactPerson(""); setPhone(""); setEmail("");
    setCountryName(supplierCountries[0].name); setWebsite(""); setBillingAddress(""); setTaxVatNumber("");
    setCreditLimit(""); setPaymentTerms("30 Days"); setNotes(""); setStatus("Active"); setErrors({});
  }

  function handleClose() {
    resetForm();
    onClose();
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const nextErrors: typeof errors = {};
    if (!name.trim()) nextErrors.name = "Supplier name is required.";
    if (!contactPerson.trim()) nextErrors.contactPerson = "Contact person is required.";
    if (!phone.trim()) nextErrors.phone = "Phone number is required.";
    if (Object.keys(nextErrors).length > 0) { setErrors(nextErrors); return; }

    const country = supplierCountries.find((c) => c.name === countryName) ?? supplierCountries[0];

    if (supplierToEdit) {
      const updatedSupplier: Supplier = {
        ...supplierToEdit,
        name: name.trim(),
        category,
        contactPerson: contactPerson.trim(),
        phone: phone.trim(),
        email: email.trim(),
        country,
        status,
        website: website.trim() || undefined,
        billingAddress: billingAddress.trim() || undefined,
        taxVatNumber: taxVatNumber.trim() || undefined,
        creditLimit: creditLimit ? Number(creditLimit) : undefined,
        paymentTerms: paymentTerms.trim() || "30 Days",
        notes: notes.trim() || undefined,
      };
      onSave(updatedSupplier);
      return;
    }

    const code = getNextSupplierCode();
    const logoLabel = name.trim().slice(0, 4).toUpperCase();

    const newSupplier: Supplier = {
      id: `sup-${Date.now()}`,
      code,
      name: name.trim(),
      category,
      contactPerson: contactPerson.trim(),
      phone: phone.trim(),
      email: email.trim(),
      country,
      status,
      logoLabel,
      logoClassName: pickLogoClass(name.trim()),
      website: website.trim() || undefined,
      billingAddress: billingAddress.trim() || undefined,
      taxVatNumber: taxVatNumber.trim() || undefined,
      creditLimit: creditLimit ? Number(creditLimit) : undefined,
      paymentTerms: paymentTerms.trim() || "30 Days",
      notes: notes.trim() || undefined,
      totalPurchase: 0,
      lastPurchaseDateISO: new Date().toISOString().split("T")[0],
      lastPurchase: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
      supplierSince: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
    };

    onSave(newSupplier);
    resetForm();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 px-4 backdrop-blur-sm"
      onClick={(e) => { if (e.target === e.currentTarget) handleClose(); }}
    >
      <div className="relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white px-6 py-5">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">
              <Building2 className="h-4.5 w-4.5" strokeWidth={2.25} />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {supplierToEdit ? `Edit Supplier: ${supplierToEdit.name}` : "Add New Supplier"}
              </h2>
              <p className="text-xs text-slate-400">
                {supplierToEdit ? "Update supplier profile and configuration" : "Fill in the details to register a new supplier"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close"
          >
            <X className="h-4 w-4" strokeWidth={2.25} />
          </button>
        </div>

        {/* Body */}
        <form id="add-supplier-form" onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Supplier Name */}
            <div className="sm:col-span-2">
              <label className={labelCls}>
                <span className="flex items-center gap-1.5">
                  <Building2 className="h-3.5 w-3.5 text-slate-400" /> Supplier Name <span className="text-rose-500">*</span>
                </span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. RFL Auto Parts"
                className={`${inputCls} ${errors.name ? "border-rose-400 bg-rose-50" : ""}`}
              />
              {errors.name && <p className="mt-1 text-xs text-rose-500">{errors.name}</p>}
            </div>

            {/* Category */}
            <div>
              <label className={labelCls}>
                <span className="flex items-center gap-1.5"><Tag className="h-3.5 w-3.5 text-slate-400" /> Category</span>
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as SupplierCategory)}
                className={inputCls}
              >
                {supplierCategories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            {/* Status */}
            <div>
              <label className={labelCls}>Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value as SupplierStatus)} className={inputCls}>
                <option value="Active">Active</option>
                <option value="Pending">Pending</option>
                <option value="Inactive">Inactive</option>
                <option value="Blocked">Blocked</option>
              </select>
            </div>

            {/* Contact Person */}
            <div>
              <label className={labelCls}>
                <span className="flex items-center gap-1.5"><User className="h-3.5 w-3.5 text-slate-400" /> Contact Person <span className="text-rose-500">*</span></span>
              </label>
              <input
                type="text"
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                placeholder="e.g. Mr. Alam"
                className={`${inputCls} ${errors.contactPerson ? "border-rose-400 bg-rose-50" : ""}`}
              />
              {errors.contactPerson && <p className="mt-1 text-xs text-rose-500">{errors.contactPerson}</p>}
            </div>

            {/* Phone */}
            <div>
              <label className={labelCls}>
                <span className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5 text-slate-400" /> Phone <span className="text-rose-500">*</span></span>
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01711-223344"
                className={`${inputCls} ${errors.phone ? "border-rose-400 bg-rose-50" : ""}`}
              />
              {errors.phone && <p className="mt-1 text-xs text-rose-500">{errors.phone}</p>}
            </div>

            {/* Email */}
            <div>
              <label className={labelCls}>
                <span className="flex items-center gap-1.5"><Mail className="h-3.5 w-3.5 text-slate-400" /> Email</span>
              </label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="supplier@email.com" className={inputCls} />
            </div>

            {/* Country */}
            <div>
              <label className={labelCls}>
                <span className="flex items-center gap-1.5"><Globe className="h-3.5 w-3.5 text-slate-400" /> Country</span>
              </label>
              <select value={countryName} onChange={(e) => setCountryName(e.target.value)} className={inputCls}>
                {supplierCountries.map((c) => <option key={c.name} value={c.name}>{c.flag} {c.name}</option>)}
              </select>
            </div>

            {/* Website */}
            <div>
              <label className={labelCls}>
                <span className="flex items-center gap-1.5"><Globe className="h-3.5 w-3.5 text-slate-400" /> Website</span>
              </label>
              <input type="url" value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://example.com" className={inputCls} />
            </div>

            {/* Tax/VAT */}
            <div>
              <label className={labelCls}>
                <span className="flex items-center gap-1.5"><FileText className="h-3.5 w-3.5 text-slate-400" /> Tax / VAT Number</span>
              </label>
              <input type="text" value={taxVatNumber} onChange={(e) => setTaxVatNumber(e.target.value)} placeholder="BIN-123456789" className={inputCls} />
            </div>

            {/* Credit Limit */}
            <div>
              <label className={labelCls}>
                <span className="flex items-center gap-1.5"><CreditCard className="h-3.5 w-3.5 text-slate-400" /> Credit Limit (৳)</span>
              </label>
              <input type="number" min="0" value={creditLimit} onChange={(e) => setCreditLimit(e.target.value)} placeholder="100000" className={inputCls} />
            </div>

            {/* Payment Terms */}
            <div>
              <label className={labelCls}>
                <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-slate-400" /> Payment Terms</span>
              </label>
              <select value={paymentTerms} onChange={(e) => setPaymentTerms(e.target.value)} className={inputCls}>
                {["15 Days", "30 Days", "45 Days", "60 Days", "On Delivery", "Advance"].map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            {/* Billing Address */}
            <div className="sm:col-span-2">
              <label className={labelCls}>
                <span className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-slate-400" /> Billing Address</span>
              </label>
              <textarea
                rows={2}
                value={billingAddress}
                onChange={(e) => setBillingAddress(e.target.value)}
                placeholder="House, Road, Area, City…"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100 resize-none"
              />
            </div>

            {/* Notes */}
            <div className="sm:col-span-2">
              <label className={labelCls}>
                <span className="flex items-center gap-1.5"><FileText className="h-3.5 w-3.5 text-slate-400" /> Notes</span>
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional notes about this supplier…"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100 resize-none"
              />
            </div>
          </div>
        </form>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/60 px-6 py-4">
          <button
            type="button"
            onClick={handleClose}
            className="rounded-xl border border-slate-200 bg-white px-5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="add-supplier-form"
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white shadow-sm shadow-blue-200 transition hover:bg-blue-700 cursor-pointer"
          >
            <Save className="h-4 w-4" strokeWidth={2.25} />
            {supplierToEdit ? "Update Supplier" : "Save Supplier"}
          </button>
        </div>
      </div>
    </div>
  );
}
