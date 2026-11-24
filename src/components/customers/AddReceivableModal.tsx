"use client";

import { useEffect, useState } from "react";
import { Plus, X, AlertCircle } from "lucide-react";
import {
  addStoredCustomer,
  loadStoredCustomers,
  updateStoredCustomer,
  initialCustomers,
  type Customer,
} from "@/data/customers";
import {
  agingStatuses,
  loadStoredReceivables,
  type AgingStatus,
  type ReceivableRecord,
} from "@/data/receivables";
import { formatCurrency } from "@/lib/currency";

interface AddReceivableModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (record: ReceivableRecord) => void;
}

export default function AddReceivableModal({
  isOpen,
  onClose,
  onSave,
}: AddReceivableModalProps) {
  const [customers, setCustomers] = useState<Customer[]>(initialCustomers);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>("");
  const [isNewCustomer, setIsNewCustomer] = useState(false);

  // Form Fields
  const [customerName, setCustomerName] = useState("");
  const [customerCode, setCustomerCode] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [phone, setPhone] = useState("");
  const [totalSales, setTotalSales] = useState<number | string>("");
  const [paidAmount, setPaidAmount] = useState<number | string>("0");
  const [agingDays, setAgingDays] = useState<number | string>("");
  const [status, setStatus] = useState<AgingStatus>("Current");
  const [lastPaymentDate, setLastPaymentDate] = useState(() => {
    return new Date().toISOString().split("T")[0];
  });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      const stored = loadStoredCustomers();
      const currentCustomers = stored && stored.length > 0 ? stored : initialCustomers;
      setCustomers(currentCustomers);
      setError(null);

      if (currentCustomers.length > 0) {
        setSelectedCustomerId(currentCustomers[0].id);
        fillFromCustomer(currentCustomers[0]);
      }
    }
  }, [isOpen]);

  function fillFromCustomer(c: Customer) {
    setCustomerName(c.name);
    setCustomerCode(c.customerId);
    setContactPerson(c.contactPerson || c.name);
    setPhone(c.phone || "N/A");

    // Check if customer already has existing receivable entry
    const existingRecs = loadStoredReceivables();
    const match = existingRecs.find(
      (r) => r.id === c.id || r.customerCode.toLowerCase() === c.customerId.toLowerCase(),
    );

    if (match) {
      setTotalSales(match.totalSales);
      setPaidAmount(match.paidAmount);
      setAgingDays(match.agingDays !== null ? match.agingDays : "");
      setStatus(match.status);
      setLastPaymentDate(match.lastPaymentDateISO || new Date().toISOString().split("T")[0]);
    } else {
      // New receivable entry for this customer
      setTotalSales(c.totalPurchase > 0 ? c.totalPurchase : "");
      setPaidAmount(0);
      setAgingDays("");
      setStatus("Current");
      setLastPaymentDate(new Date().toISOString().split("T")[0]);
    }
  }

  function handleSelectCustomer(customerId: string) {
    setSelectedCustomerId(customerId);
    const found = customers.find((c) => c.id === customerId);
    if (found) {
      fillFromCustomer(found);
    }
  }

  const numericSales = Math.max(0, Number(totalSales) || 0);
  const numericPaid = Math.max(0, Number(paidAmount) || 0);
  const calculatedDue = Math.max(0, numericSales - numericPaid);

  // Suggest status when aging days changes, but don't fight user's manual selection
  function handleAgingDaysChange(daysVal: string) {
    setAgingDays(daysVal);
    const days = Number(daysVal);
    if (calculatedDue === 0) {
      setStatus("Current");
    } else if (days > 60) {
      setStatus("Critical");
    } else if (days > 30) {
      setStatus("Overdue");
    } else if (days > 0) {
      setStatus("Due Soon");
    } else {
      setStatus("Current");
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!customerName.trim()) {
      setError("Please enter or select a customer name.");
      return;
    }
    if (numericSales <= 0) {
      setError("Total sales / bill amount must be greater than 0.");
      return;
    }

    const dateObj = new Date(lastPaymentDate || Date.now());
    const formattedDisplayDate = dateObj.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

    const chosenId = isNewCustomer
      ? `cus-${Date.now()}`
      : selectedCustomerId || `cus-${Date.now()}`;

    const chosenCode =
      customerCode.trim() || `CUS-${Math.floor(100 + Math.random() * 900)}`;

    const newRecord: ReceivableRecord = {
      id: chosenId,
      customerCode: chosenCode,
      customerName: customerName.trim(),
      contactPerson: contactPerson.trim() || customerName.trim(),
      phone: phone.trim() || "N/A",
      totalSales: numericSales,
      paidAmount: numericPaid,
      dueAmount: calculatedDue,
      agingDays: Number(agingDays) > 0 ? Number(agingDays) : null,
      lastPaymentDateISO: lastPaymentDate,
      lastPaymentDate: formattedDisplayDate,
      status: status,
      totalInvoices: 1,
    };

    // Synchronize customer into customers store
    if (isNewCustomer) {
      const newCustomer: Customer = {
        id: chosenId,
        customerId: chosenCode,
        name: customerName.trim(),
        type: "Regular Customer",
        contactPerson: contactPerson.trim() || customerName.trim(),
        phone: phone.trim() || "N/A",
        email: "N/A",
        group: "Retailer",
        location: "Dhaka",
        totalPurchase: numericSales,
        lastPurchaseDateISO: lastPaymentDate,
        lastPurchase: formattedDisplayDate,
        status: "Active",
        billingAddress: "Dhaka, Bangladesh",
        creditLimit: 50000,
        paymentTerms: "30 Days",
        avatarInitial: customerName.trim().charAt(0).toUpperCase(),
        avatarClassName: "bg-blue-100 text-blue-700",
      };
      addStoredCustomer(newCustomer);
    } else {
      const storedCusts = loadStoredCustomers();
      const match = storedCusts.find(
        (c) => c.id === chosenId || c.customerId.toLowerCase() === chosenCode.toLowerCase(),
      );
      if (match) {
        updateStoredCustomer({
          ...match,
          totalPurchase: Math.max(match.totalPurchase, numericSales),
          lastPurchase: formattedDisplayDate,
          lastPurchaseDateISO: lastPaymentDate,
        });
      }
    }

    onSave(newRecord);
    onClose();
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl border border-slate-100"
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-receivable-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Plus className="h-5 w-5" strokeWidth={2.5} />
            </span>
            <div>
              <h3 id="add-receivable-title" className="text-base font-bold text-slate-900">
                Add Customer Receivable Entry
              </h3>
              <p className="text-xs text-slate-500">Record customer credit, sales balance, and due amounts</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-y-auto">
          <div className="p-5 sm:p-6 space-y-4">
            {error && (
              <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Customer Selector Mode */}
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Customer Selection
              </label>
              <button
                type="button"
                onClick={() => {
                  setIsNewCustomer(!isNewCustomer);
                  if (isNewCustomer && customers[0]) {
                    fillFromCustomer(customers[0]);
                  } else {
                    setCustomerName("");
                    setCustomerCode("");
                    setPhone("");
                    setTotalSales("");
                    setPaidAmount("0");
                  }
                }}
                className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
              >
                {isNewCustomer ? "← Choose Existing Customer" : "+ Custom / New Customer"}
              </button>
            </div>

            {!isNewCustomer ? (
              <div>
                <label htmlFor="select-customer" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Select Customer from System
                </label>
                <select
                  id="select-customer"
                  value={selectedCustomerId}
                  onChange={(e) => handleSelectCustomer(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 transition focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 cursor-pointer"
                >
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.customerId} — {c.name} ({c.group})
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="rec-cust-name" className="mb-1 block text-xs font-semibold text-slate-700">
                    Customer Name *
                  </label>
                  <input
                    id="rec-cust-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Rahim Motors"
                    className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                  />
                </div>
                <div>
                  <label htmlFor="rec-cust-code" className="mb-1 block text-xs font-semibold text-slate-700">
                    Customer Code
                  </label>
                  <input
                    id="rec-cust-code"
                    type="text"
                    value={customerCode}
                    onChange={(e) => setCustomerCode(e.target.value)}
                    placeholder="e.g. CUS-029"
                    className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm font-mono focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                  />
                </div>
                <div>
                  <label htmlFor="rec-contact-person" className="mb-1 block text-xs font-semibold text-slate-700">
                    Contact Person
                  </label>
                  <input
                    id="rec-contact-person"
                    type="text"
                    value={contactPerson}
                    onChange={(e) => setContactPerson(e.target.value)}
                    placeholder="e.g. Md. Nasir"
                    className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                  />
                </div>
                <div>
                  <label htmlFor="rec-phone" className="mb-1 block text-xs font-semibold text-slate-700">
                    Phone Number
                  </label>
                  <input
                    id="rec-phone"
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 01712-345678"
                    className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                  />
                </div>
              </div>
            )}

            {/* Financial Amounts */}
            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Receivable & Due Breakdown
              </h4>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="rec-total-sales" className="mb-1 block text-xs font-semibold text-slate-700">
                    Total Sales / Bill Amount (৳) *
                  </label>
                  <input
                    id="rec-total-sales"
                    type="number"
                    min="1"
                    required
                    value={totalSales}
                    onChange={(e) => setTotalSales(e.target.value)}
                    placeholder="Enter sales amount"
                    className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label htmlFor="rec-paid-amount" className="mb-1 block text-xs font-semibold text-slate-700">
                    Paid Amount (৳)
                  </label>
                  <input
                    id="rec-paid-amount"
                    type="number"
                    min="0"
                    value={paidAmount}
                    onChange={(e) => setPaidAmount(e.target.value)}
                    placeholder="0"
                    className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                  />
                </div>
              </div>

              {/* Due Amount Highlight */}
              <div className="flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50/60 p-3">
                <span className="text-xs font-bold text-rose-700">Calculated Due Balance:</span>
                <span className="text-base font-extrabold text-rose-700 font-mono">
                  {formatCurrency(calculatedDue)}
                </span>
              </div>
            </div>

            {/* Aging and Payment Info */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label htmlFor="rec-aging-days" className="mb-1 block text-xs font-semibold text-slate-700">
                  Aging (Overdue Days)
                </label>
                <input
                  id="rec-aging-days"
                  type="number"
                  min="0"
                  value={agingDays}
                  onChange={(e) => handleAgingDaysChange(e.target.value)}
                  placeholder="e.g. 15"
                  className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                />
              </div>

              <div>
                <label htmlFor="rec-status" className="mb-1 block text-xs font-semibold text-slate-700">
                  Aging Status
                </label>
                <select
                  id="rec-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as AgingStatus)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 cursor-pointer font-medium"
                >
                  {agingStatuses.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="rec-last-payment-date" className="mb-1 block text-xs font-semibold text-slate-700">
                  Last Payment Date
                </label>
                <input
                  id="rec-last-payment-date"
                  type="date"
                  value={lastPaymentDate}
                  onChange={(e) => setLastPaymentDate(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 bg-slate-50 px-5 py-3.5 sm:px-6">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 cursor-pointer shadow-2xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 transition cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
              Add Receivable
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
