"use client";

import { MapPin, Pencil, Phone, ShoppingBag, User } from "lucide-react";
import { useState } from "react";
import type { CustomerProfile } from "@/data/sales";
import { formatCurrency } from "@/lib/currency";

interface CustomerInformationCardProps {
  profile: CustomerProfile;
  onSave: (phone: string, address: string) => void;
}

export default function CustomerInformationCard({ profile, onSave }: CustomerInformationCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [phone, setPhone] = useState(profile.phone ?? "");
  const [address, setAddress] = useState(profile.address ?? "");

  function handleSave() {
    onSave(phone, address);
    setIsEditing(false);
  }

  function handleCancel() {
    setPhone(profile.phone ?? "");
    setAddress(profile.address ?? "");
    setIsEditing(false);
  }

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-bold text-slate-900">Customer Information</h2>
        {!isEditing && (
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="flex items-center gap-1.5 rounded-lg border border-blue-200 px-3 py-1.5 text-xs font-semibold text-blue-600 transition hover:bg-blue-50"
          >
            <Pencil className="h-3.5 w-3.5" strokeWidth={2} />
            Edit
          </button>
        )}
      </div>

      <div className="mt-4 flex items-center gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-violet-100 text-violet-600">
          <User className="h-6 w-6" strokeWidth={2} />
        </span>
        <p className="text-base font-bold text-slate-900">{profile.name}</p>
      </div>

      {isEditing ? (
        <div className="mt-4 flex flex-col gap-3">
          <div>
            <label htmlFor="customer-phone-edit" className="mb-1 block text-xs font-semibold text-slate-500">
              Phone
            </label>
            <input
              id="customer-phone-edit"
              type="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
          </div>
          <div>
            <label htmlFor="customer-address-edit" className="mb-1 block text-xs font-semibold text-slate-500">
              Address
            </label>
            <input
              id="customer-address-edit"
              type="text"
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
          </div>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={handleCancel}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
            >
              Save
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-4 space-y-2.5 text-sm text-slate-600">
          <p className="flex items-center gap-2.5">
            <Phone className="h-4 w-4 text-slate-400" strokeWidth={2} />
            {profile.phone || "Not provided"}
          </p>
          <p className="flex items-center gap-2.5">
            <MapPin className="h-4 w-4 text-slate-400" strokeWidth={2} />
            {profile.address || "Not provided"}
          </p>
          <p className="flex items-center gap-2.5">
            <User className="h-4 w-4 text-slate-400" strokeWidth={2} />
            {profile.customerType}
          </p>
          <p className="flex items-center gap-2.5">
            <ShoppingBag className="h-4 w-4 text-slate-400" strokeWidth={2} />
            Total Purchase: {formatCurrency(profile.totalPurchase)}
          </p>
          <p className="pt-1 text-xs text-slate-400">
            Previous Due: {formatCurrency(profile.previousDue)}
          </p>
        </div>
      )}
    </div>
  );
}
