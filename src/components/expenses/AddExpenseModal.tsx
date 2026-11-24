"use client";

import { useEffect, useState } from "react";
import { AlertCircle, AlertTriangle, CheckCircle2, DollarSign, Plus, UserCheck, Wallet, X } from "lucide-react";
import type { ExpenseCategory, ExpenseRecord, ExpenseType } from "@/data/expenses";
import {
  checkDuplicateExpense,
  loadStoredExpenseCategories,
  loadStoredCustomCategories,
  saveCustomExpenseCategory,
  deleteCustomExpenseCategory,
} from "@/data/expenses";
import { loadStoredAccountBalances, type AccountBalance } from "@/data/accounts";
import { formatCurrency } from "@/lib/currency";

interface AddExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (record: ExpenseRecord, isEdit?: boolean) => void;
  initialData?: ExpenseRecord | null;
  defaultCategory?: ExpenseCategory;
  defaultAmount?: number;
}

const CATEGORIES: ExpenseCategory[] = [
  "Shop Rent",
  "Electricity & Utilities",
  "Staff Wages & Salary",
  "Transport & Courier",
  "Maintenance & Repair",
  "Tea, Snacks & Refreshment",
  "Packaging & Boxes",
  "Office & Printing Supplies",
  "Internet & Software",
  "Trade License & Taxes",
  "Owner Personal Drawing",
  "Other",
];

export default function AddExpenseModal({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  defaultCategory,
  defaultAmount,
}: AddExpenseModalProps) {
  const [expenseType, setExpenseType] = useState<ExpenseType>("Business Operational");
  const [category, setCategory] = useState<ExpenseCategory>("Tea, Snacks & Refreshment");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState<number | "">("");
  const [paymentMethod, setPaymentMethod] = useState<"Cash" | "Bank Transfer" | "bKash" | "Nagad">("Cash");
  const [accountName, setAccountName] = useState("");
  const [spentBy, setSpentBy] = useState("Store Manager");
  const [accounts, setAccounts] = useState<AccountBalance[]>([]);
  const [duplicateWarning, setDuplicateWarning] = useState<ExpenseRecord | null>(null);
  const [ignoreDuplicateWarning, setIgnoreDuplicateWarning] = useState(false);
  const [categoriesList, setCategoriesList] = useState<string[]>(CATEGORIES);
  const [customCategories, setCustomCategories] = useState<string[]>([]);
  const [showAddSector, setShowAddSector] = useState(false);
  const [newSectorName, setNewSectorName] = useState("");

  useEffect(() => {
    function handleCategoriesUpdate() {
      setCategoriesList(loadStoredExpenseCategories());
      setCustomCategories(loadStoredCustomCategories());
    }
    window.addEventListener("erp_expense_categories_updated", handleCategoriesUpdate);
    return () => window.removeEventListener("erp_expense_categories_updated", handleCategoriesUpdate);
  }, []);

  function handleAddSector() {
    const trimmed = newSectorName.trim();
    if (!trimmed) return;
    saveCustomExpenseCategory(trimmed);
    const updated = loadStoredExpenseCategories();
    setCategoriesList(updated);
    setCustomCategories(loadStoredCustomCategories());
    setCategory(trimmed);
    if (!description || description.startsWith("Payment for")) {
      setDescription(`Payment for ${trimmed}`);
    }
    setNewSectorName("");
    setShowAddSector(false);
  }

  function handleDeleteSector(sectorToDelete: string) {
    deleteCustomExpenseCategory(sectorToDelete);
    const updated = loadStoredExpenseCategories();
    setCategoriesList(updated);
    setCustomCategories(loadStoredCustomCategories());
    if (category === sectorToDelete) {
      setCategory(updated[0] || "Tea, Snacks & Refreshment");
    }
  }

  useEffect(() => {
    if (isOpen) {
      setCategoriesList(loadStoredExpenseCategories());
      setCustomCategories(loadStoredCustomCategories());
      setShowAddSector(false);
      setNewSectorName("");
      const loadedAccounts = loadStoredAccountBalances();
      setAccounts(loadedAccounts);

      if (initialData) {
        setExpenseType(initialData.expenseType || "Business Operational");
        setCategory(initialData.category);
        setDescription(initialData.description);
        setAmount(initialData.amount);
        setPaymentMethod(initialData.paymentMethod);
        setAccountName(initialData.accountName || loadedAccounts[0]?.name || "Cash in Hand (Counter Drawer)");
        setSpentBy(initialData.spentBy);
      } else {
        setExpenseType(defaultCategory === "Owner Personal Drawing" ? "Owner Drawing / Personal" : "Business Operational");
        setCategory(defaultCategory || "Tea, Snacks & Refreshment");
        setDescription(defaultCategory ? `Payment for ${defaultCategory}` : "");
        setAmount(defaultAmount || "");
        setPaymentMethod("Cash");
        const defaultCashAcc = loadedAccounts.find((a) => a.type === "Cash")?.name || loadedAccounts[0]?.name || "Cash in Hand (Counter Drawer)";
        setAccountName(defaultCashAcc);
        setSpentBy("Store Manager");
      }
      setDuplicateWarning(null);
      setIgnoreDuplicateWarning(false);
    }
  }, [isOpen, initialData, defaultCategory, defaultAmount]);

  // When payment method changes, select appropriate default account
  function handlePaymentMethodChange(method: "Cash" | "Bank Transfer" | "bKash" | "Nagad") {
    setPaymentMethod(method);
    if (method === "Cash") {
      const match = accounts.find((a) => a.type === "Cash");
      if (match) setAccountName(match.name);
    } else if (method === "Bank Transfer") {
      const match = accounts.find((a) => a.type === "Bank");
      if (match) setAccountName(match.name);
    } else if (method === "bKash" || method === "Nagad") {
      const match = accounts.find((a) => a.type === "Mobile Money");
      if (match) setAccountName(match.name);
    }
  }

  // Duplicate entry live check
  function handleAmountBlur() {
    if (!initialData && amount && Number(amount) > 0) {
      const dup = checkDuplicateExpense(Number(amount), category);
      if (dup) {
        setDuplicateWarning(dup);
      } else {
        setDuplicateWarning(null);
      }
    }
  }

  function handleCategoryChange(newCat: ExpenseCategory) {
    setCategory(newCat);
    if (newCat === "Owner Personal Drawing") {
      setExpenseType("Owner Drawing / Personal");
    } else if (expenseType === "Owner Drawing / Personal") {
      setExpenseType("Business Operational");
    }

    if (!initialData && amount && Number(amount) > 0) {
      const dup = checkDuplicateExpense(Number(amount), newCat);
      if (dup) {
        setDuplicateWarning(dup);
      } else {
        setDuplicateWarning(null);
      }
    }
  }

  if (!isOpen) return null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!amount || amount <= 0 || !description.trim()) return;

    if (duplicateWarning && !ignoreDuplicateWarning && !initialData) {
      return;
    }

    const todayISO = new Date().toISOString().slice(0, 10);
    const formattedDate = new Date().toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

    const newRecord: ExpenseRecord = {
      id: initialData?.id || `exp-${Date.now()}`,
      voucherNo: initialData?.voucherNo || `EXP-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
      dateISO: initialData?.dateISO || todayISO,
      date: initialData?.date || formattedDate,
      category,
      expenseType,
      description: description.trim(),
      amount: Number(amount),
      paymentMethod,
      accountName: accountName || (accounts[0]?.name ?? "Cash in Hand (Counter Drawer)"),
      spentBy,
    };

    onSubmit(newRecord, Boolean(initialData));
    setDescription("");
    setAmount("");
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
        aria-label="Add Expense"
        className="relative flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl border border-slate-100"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 bg-slate-50/60">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <Wallet className="h-5 w-5" strokeWidth={2.25} />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {initialData ? "Edit / Reassign Expense Voucher" : "Add Store Expense (খরচ রেকর্ড)"}
              </h2>
              <p className="text-xs text-slate-500">
                {initialData
                  ? "Modify amount, classification, or posting account"
                  : "Record business operating expense or owner drawing"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
          >
            <X className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-6 overflow-y-auto">
          {/* 1. Expense Classification: Business vs Personal Drawing */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              খরচের ধরন (Expense Classification) *
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setExpenseType("Business Operational");
                  if (category === "Owner Personal Drawing") setCategory("Tea, Snacks & Refreshment");
                }}
                className={`flex items-center justify-center gap-1.5 rounded-xl border p-2.5 text-xs font-semibold transition cursor-pointer ${
                  expenseType === "Business Operational"
                    ? "border-blue-500 bg-blue-50 text-blue-700 shadow-2xs"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                <DollarSign className="h-3.5 w-3.5" />
                ব্যবসায়িক খরচ (Business)
              </button>

              <button
                type="button"
                onClick={() => {
                  setExpenseType("Owner Drawing / Personal");
                  setCategory("Owner Personal Drawing");
                }}
                className={`flex items-center justify-center gap-1.5 rounded-xl border p-2.5 text-xs font-semibold transition cursor-pointer ${
                  expenseType === "Owner Drawing / Personal"
                    ? "border-purple-500 bg-purple-50 text-purple-700 shadow-2xs"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                <UserCheck className="h-3.5 w-3.5" />
                মালিকের ব্যক্তিগত উত্তোলন (Drawing)
              </button>
            </div>
            <p className="mt-1 text-[11px] text-slate-400">
              {expenseType === "Owner Drawing / Personal"
                ? "💡 ব্যক্তিগত উত্তোলন লাভের (P&L Operating Expense) অংশ নয়, এটি ক্যাশ থেকে মালিকের উত্তোলন হিসেবে আলাদা থাকবে।"
                : "💡 ব্যবসায়িক খরচ সরাসরি নিট প্রফিট (Net Profit) হিসাবের সময় বিয়োগ হবে।"}
            </p>
          </div>

          {/* 2. Category & Sector Management */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="block text-xs font-semibold text-slate-700">
                খরচের খাত (Expense Category) *
              </label>
              <button
                type="button"
                onClick={() => setShowAddSector(!showAddSector)}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{showAddSector ? "প্যানেল বন্ধ করুন" : "নতুন খাত যোগ / অ্যাডজাস্ট"}</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <select
                  value={category}
                  onChange={(e) => handleCategoryChange(e.target.value as ExpenseCategory)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-blue-500 focus:outline-none"
                >
                  {categoriesList.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={() => setShowAddSector(!showAddSector)}
                title="নতুন খরচের খাত যুক্ত করুন (Add Sector)"
                className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition shadow-2xs cursor-pointer ${
                  showAddSector
                    ? "border-blue-500 bg-blue-600 text-white"
                    : "border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 hover:border-blue-300"
                }`}
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            {/* Quick Add / Adjust Sector Inline Drawer */}
            {showAddSector && (
              <div className="mt-2.5 rounded-xl border border-blue-200 bg-blue-50/70 p-3 space-y-2.5 animate-in fade-in duration-150">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-blue-900 flex items-center gap-1.5">
                    <Plus className="h-3.5 w-3.5 text-blue-600" />
                    নতুন খরচের খাত (Sector) যোগ করুন
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowAddSector(false)}
                    className="text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="খাতের নাম লিখুন (যেমন: জেনারেটর ডিজেল, বিজ্ঞাপন, সিকিউরিটি)..."
                    value={newSectorName}
                    onChange={(e) => setNewSectorName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddSector();
                      }
                    }}
                    autoFocus
                    className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddSector}
                    disabled={!newSectorName.trim()}
                    className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50 transition cursor-pointer"
                  >
                    যোগ করুন
                  </button>
                </div>

                {customCategories.length > 0 && (
                  <div className="pt-2 border-t border-blue-200/60">
                    <div className="text-[10px] font-medium text-slate-600 mb-1.5">
                      ব্যবহারকারীর তৈরি খাতসমূহ (ক্লিক করে নির্বাচন করুন বা মুছে ফেলুন):
                    </div>
                    <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                      {customCategories.map((c) => (
                        <div
                          key={c}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] font-medium transition ${
                            category === c
                              ? "border-blue-500 bg-blue-100 text-blue-900 font-semibold"
                              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setCategory(c);
                              if (!description || description.startsWith('Payment for')) {
                                setDescription(`Payment for ${c}`);
                              }
                              setShowAddSector(false);
                            }}
                            className="cursor-pointer hover:underline"
                            title="এই খাত নির্বাচন করুন"
                          >
                            {c}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteSector(c)}
                            title="এই কাস্টম খাতটি মুছুন"
                            className="text-slate-400 hover:text-rose-600 cursor-pointer ml-0.5"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 3. Amount & Duplicate Warning */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              খরচের পরিমাণ (Amount in BDT) *
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                ৳
              </span>
              <input
                type="number"
                min="1"
                step="any"
                required
                placeholder="0.00"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value === "" ? "" : Number(e.target.value));
                  setDuplicateWarning(null);
                }}
                onBlur={handleAmountBlur}
                className="w-full rounded-xl border border-slate-200 py-2 pl-7 pr-3 text-xs font-bold text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
              />
            </div>

            {duplicateWarning && (
              <div className="mt-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 animate-in fade-in">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">সম্ভাব্য ডুপ্লিকেট এন্ট্রি সতর্কতা!</p>
                    <p className="mt-0.5 text-slate-600">
                      আজকে ইতিমধ্যে <strong>{formatCurrency(duplicateWarning.amount)}</strong> টাকার একটি &ldquo;{duplicateWarning.category}&rdquo; খরচ (ভাউচার: {duplicateWarning.voucherNo}) রেকর্ড করা আছে।
                    </p>
                    <label className="mt-2 flex items-center gap-2 cursor-pointer font-semibold text-amber-900">
                      <input
                        type="checkbox"
                        checked={ignoreDuplicateWarning}
                        onChange={(e) => setIgnoreDuplicateWarning(e.target.checked)}
                        className="rounded border-slate-300 text-amber-600 focus:ring-amber-500"
                      />
                      <span>এটি ডুপ্লিকেট নয়, আলাদা আরেকটি খরচ (Proceed anyway)</span>
                    </label>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 4. Payment Method & Specific Account */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                পেমেন্ট চ্যানেল (Payment Method) *
              </label>
              <select
                value={paymentMethod}
                onChange={(e) =>
                  handlePaymentMethodChange(e.target.value as "Cash" | "Bank Transfer" | "bKash" | "Nagad")
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-blue-500 focus:outline-none"
              >
                <option value="Cash">Cash (কাউন্টার ক্যাশ ড্রয়ার)</option>
                <option value="Bank Transfer">Bank Transfer (ব্যাংক একাউন্ট)</option>
                <option value="bKash">bKash (বিকাশ মার্চেন্ট)</option>
                <option value="Nagad">Nagad (নগদ ওয়ালেট)</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                কোন একাউন্ট থেকে পরিশোধিত *
              </label>
              <select
                value={accountName}
                onChange={(e) => setAccountName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-blue-500 focus:outline-none"
              >
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.name}>
                    {acc.name} ({formatCurrency(acc.balance)})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 5. Description */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              বিবরণ (Description / Notes) *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Courier fee for brake pad parcel from Dhaka"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-slate-200 py-2 px-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
            />
          </div>

          {/* 6. Spent By */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              খরচকারী / অনুমোদিত (Spent By)
            </label>
            <input
              type="text"
              placeholder="e.g. Store Manager, Cashier, Owner"
              value={spentBy}
              onChange={(e) => setSpentBy(e.target.value)}
              className="w-full rounded-xl border border-slate-200 py-2 px-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
            />
          </div>

          {/* Actions */}
          <div className="mt-2 flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={Boolean(duplicateWarning && !ignoreDuplicateWarning && !initialData)}
              className={`rounded-xl px-5 py-2 text-xs font-semibold text-white shadow-xs transition cursor-pointer ${
                duplicateWarning && !ignoreDuplicateWarning && !initialData
                  ? "bg-slate-400 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-700"
              }`}
            >
              {initialData ? "Update Voucher" : "Save Expense Voucher"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
