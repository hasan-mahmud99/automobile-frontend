"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Modal from "@/components/common/Modal";
import type { Customer } from "@/data/pos";

interface AddCustomerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (customer: Customer) => void;
  initialName?: string;
}

export default function AddCustomerModal({
  isOpen,
  onClose,
  onAdd,
  initialName = "",
}: AddCustomerModalProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [customerType, setCustomerType] = useState<"Retail Customer" | "Wholesale Customer" | "Dealer / Distributor">("Retail Customer");
  const [group, setGroup] = useState<"Retailer" | "Workshop" | "Corporate" | "Distributor">("Retailer");
  const [error, setError] = useState("");
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setName(initialName);
      setPhone("");
      setCustomerType("Retail Customer");
      setGroup("Retailer");
      setError("");
      setTimeout(() => {
        if (nameInputRef.current) {
          nameInputRef.current.focus();
          if (initialName) {
            nameInputRef.current.select();
          }
        }
      }, 50);
    }
  }, [isOpen, initialName]);

  function handleClose() {
    setName("");
    setPhone("");
    setError("");
    onClose();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!name.trim()) {
      setError("Customer name is required.");
      return;
    }

    onAdd({
      id: `cus-${Date.now()}`,
      customerId: `CUS-${Math.floor(100 + Math.random() * 900)}`,
      name: name.trim(),
      phone: phone.trim() || undefined,
      group,
      type: customerType,
    });
    handleClose();
  }

  return (
    <Modal title="Add New Customer" isOpen={isOpen} onClose={handleClose}>
      <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
        <div>
          <label htmlFor="customer-name" className="mb-1.5 block text-sm font-semibold text-slate-800">
            Customer Name
          </label>
          <input
            ref={nameInputRef}
            id="customer-name"
            type="text"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setError("");
            }}
            placeholder="e.g. Karim Bike Parts"
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
          />
          {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
        </div>

        <div>
          <label htmlFor="customer-phone" className="mb-1.5 block text-sm font-semibold text-slate-800">
            Phone Number (Optional)
          </label>
          <input
            id="customer-phone"
            type="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="e.g. 01711-223344"
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
          />
        </div>

        <div>
          <label htmlFor="customer-type" className="mb-1.5 block text-sm font-semibold text-slate-800">
            Customer Type (Pricing Tier)
          </label>
          <select
            id="customer-type"
            value={customerType}
            onChange={(event) => {
              const val = event.target.value as "Retail Customer" | "Wholesale Customer" | "Dealer / Distributor";
              setCustomerType(val);
              if (val === "Dealer / Distributor") setGroup("Distributor");
            }}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
          >
            <option value="Retail Customer">Retail Customer</option>
            <option value="Wholesale Customer">Wholesale Customer</option>
            <option value="Dealer / Distributor">Dealer / Distributor</option>
          </select>
        </div>

        <div>
          <label htmlFor="customer-group" className="mb-1.5 block text-sm font-semibold text-slate-800">
            Customer Group
          </label>
          <select
            id="customer-group"
            value={group}
            onChange={(event) => setGroup(event.target.value as "Retailer" | "Workshop" | "Corporate" | "Distributor")}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
          >
            <option value="Retailer">Retailer</option>
            <option value="Workshop">Workshop</option>
            <option value="Corporate">Corporate</option>
            <option value="Distributor">Distributor</option>
          </select>
        </div>

        <div className="mt-2 flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={handleClose}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-200 transition hover:bg-blue-700"
          >
            Add Customer
          </button>
        </div>
      </form>
    </Modal>
  );
}
