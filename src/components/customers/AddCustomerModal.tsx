"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  Building2,
  Calendar,
  CreditCard,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  Plus,
  Save,
  Tag,
  User,
  X,
} from "lucide-react";
import Link from "next/link";
import {
  addStoredCustomer,
  customerGroups,
  customerStatuses,
  customerTypes,
  getNextCustomerId,
  paymentTermsOptions,
  updateStoredCustomer,
  type Customer,
  type CustomerGroup,
  type CustomerStatus,
  type CustomerType,
} from "@/data/customers";
import { CURRENCY_SYMBOL } from "@/lib/currency";

interface AddCustomerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (customer: Customer) => void;
  editingCustomer?: Customer | null;
}

export default function AddCustomerModal({
  isOpen,
  onClose,
  onSave,
  editingCustomer,
}: AddCustomerModalProps) {
  const [customerId, setCustomerId] = useState("");
  const [name, setName] = useState("");
  const [type, setType] = useState<CustomerType>("Regular Customer");
  const [group, setGroup] = useState<CustomerGroup>("Retailer");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [billingAddress, setBillingAddress] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [creditLimit, setCreditLimit] = useState("50000");
  const [paymentTerms, setPaymentTerms] = useState("30 Days");
  const [status, setStatus] = useState<CustomerStatus>("Active");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setError(null);
      if (editingCustomer) {
        setCustomerId(editingCustomer.customerId);
        setName(editingCustomer.name);
        setType(editingCustomer.type || "Regular Customer");
        setGroup(editingCustomer.group || "Retailer");
        setPhone(editingCustomer.phone || "");
        setEmail(editingCustomer.email || "");
        setBillingAddress(editingCustomer.billingAddress || "");
        setShippingAddress(editingCustomer.shippingAddress || "");
        setCreditLimit(editingCustomer.creditLimit?.toString() || "0");
        setPaymentTerms(editingCustomer.paymentTerms || "30 Days");
        setStatus(editingCustomer.status || "Active");
        setNotes(editingCustomer.notes || "");
      } else {
        setCustomerId(getNextCustomerId());
        setName("");
        setType("Regular Customer");
        setGroup("Retailer");
        setPhone("");
        setEmail("");
        setBillingAddress("");
        setShippingAddress("");
        setCreditLimit("50000");
        setPaymentTerms("30 Days");
        setStatus("Active");
        setNotes("");
      }
    }
  }, [isOpen, editingCustomer]);

  if (!isOpen) return null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!name.trim()) {
      setError("Customer Name is required.");
      return;
    }
    if (!phone.trim()) {
      setError("Phone number is required.");
      return;
    }
    if (!billingAddress.trim()) {
      setError("Billing address is required.");
      return;
    }

    const trimmedName = name.trim();
    const city =
      billingAddress.split(",")[1]?.trim() ||
      billingAddress.split("\n")[1]?.trim() ||
      "Dhaka";

    if (editingCustomer) {
      const updated: Customer = {
        ...editingCustomer,
        name: trimmedName,
        type,
        group,
        phone: phone.trim(),
        email: email.trim() || editingCustomer.email,
        status,
        billingAddress: billingAddress.trim(),
        shippingAddress: shippingAddress.trim() || billingAddress.trim(),
        creditLimit: Number(creditLimit) || 0,
        paymentTerms,
        notes: notes.trim() || undefined,
        location: city,
        avatarInitial: trimmedName.charAt(0).toUpperCase() || "C",
      };
      updateStoredCustomer(updated);
      onSave(updated);
    } else {
      const newCustomer: Customer = {
        id: `cus-${Date.now()}`,
        customerId,
        name: trimmedName,
        type,
        contactPerson: trimmedName,
        phone: phone.trim(),
        email: email.trim() || `${trimmedName.toLowerCase().replace(/[^a-z0-9]/g, "")}@example.com`,
        group,
        location: city,
        totalPurchase: 0,
        lastPurchaseDateISO: new Date().toISOString().split("T")[0],
        lastPurchase: "Never",
        status,
        avatarInitial: trimmedName.charAt(0).toUpperCase() || "C",
        avatarClassName: "bg-blue-100 text-blue-700",
        billingAddress: billingAddress.trim(),
        shippingAddress: shippingAddress.trim() || billingAddress.trim(),
        creditLimit: Number(creditLimit) || 0,
        paymentTerms,
        notes: notes.trim() || undefined,
      };
      addStoredCustomer(newCustomer);
      onSave(newCustomer);
    }

    onClose();
  }

  function handleFillDemo() {
    setName("Karim Bike Parts");
    setType("Regular Customer");
    setGroup("Retailer");
    setPhone("01823-456789");
    setEmail("karim@bike.com");
    setBillingAddress("House 12, Road 4, Tejgaon\nDhaka-1208, Bangladesh");
    setShippingAddress("House 12, Road 4, Tejgaon\nDhaka-1208, Bangladesh");
    setCreditLimit("50000");
    setPaymentTerms("30 Days");
    setError(null);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative z-10 flex max-h-[90vh] w-full max-w-3xl flex-col rounded-2xl bg-white shadow-2xl border border-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4.5">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-200">
              {editingCustomer ? <Save className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
            </span>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {editingCustomer ? `Edit Customer (${customerId})` : "Add New Customer"}
              </h2>
              <p className="text-xs text-slate-500">
                {editingCustomer
                  ? "Update customer contact, terms, and billing information"
                  : "Quickly register a new customer account"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!editingCustomer && (
              <>
                <button
                  type="button"
                  onClick={handleFillDemo}
                  className="hidden sm:inline-flex rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition"
                >
                  Demo Data
                </button>
                <Link
                  href="/customers/add"
                  className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline px-2 py-1"
                  onClick={onClose}
                >
                  <span>Full Form</span>
                  <ExternalLink className="h-3 w-3" />
                </Link>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="flex-1 overflow-y-auto p-6 space-y-5">
            {error && (
              <div className="flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm font-medium text-red-700">
                <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
                <span>{error}</span>
              </div>
            )}

            {/* Basic Information */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Basic Information
              </h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Customer Name <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="e.g. Karim Bike Parts"
                      className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Customer ID (Auto-Generated)
                  </label>
                  <input
                    type="text"
                    value={customerId}
                    readOnly
                    disabled
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-mono text-slate-500 cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Customer Type
                  </label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as CustomerType)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                  >
                    {customerTypes.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Customer Group
                  </label>
                  <select
                    value={group}
                    onChange={(e) => setGroup(e.target.value as CustomerGroup)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                  >
                    {customerGroups.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Phone <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="01823-456789"
                      className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="karim@bike.com"
                      className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Address Information */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Address Information
              </h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Billing Address <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    rows={2}
                    value={billingAddress}
                    onChange={(e) => {
                      setBillingAddress(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="House 12, Road 4, Tejgaon, Dhaka-1208"
                    className="w-full resize-none rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Shipping Address (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    placeholder="Same as billing or enter delivery location"
                    className="w-full resize-none rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                  />
                </div>
              </div>
            </div>

            {/* Additional Terms & Status */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Financial Terms & Status
              </h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Credit Limit ({CURRENCY_SYMBOL})
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={creditLimit}
                    onChange={(e) => setCreditLimit(e.target.value)}
                    placeholder="50000"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Payment Terms
                  </label>
                  <select
                    value={paymentTerms}
                    onChange={(e) => setPaymentTerms(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                  >
                    {paymentTermsOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as CustomerStatus)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                  >
                    {customerStatuses.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Notes (Optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Notes about business, preferences, or credit terms..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                />
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/50 px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              Cancel
            </button>

            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-200 transition hover:bg-blue-700 cursor-pointer"
              >
                {editingCustomer ? (
                  <>
                    <Save className="h-4 w-4" />
                    <span>Save Changes</span>
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    <span>Create Customer</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
