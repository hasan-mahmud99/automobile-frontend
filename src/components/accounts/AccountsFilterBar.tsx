"use client";

import { useEffect, useRef } from "react";
import { RotateCcw, Search, X } from "lucide-react";
import ExportMenu from "@/components/common/ExportMenu";
import type { AccountBalance, CashTransaction } from "@/data/accounts";

export type AccountsSortBy = "newest" | "oldest" | "amount-high" | "amount-low";

const categories = [
  "Sales Revenue",
  "Customer Due Collection",
  "Supplier Payment",
  "Store Expense",
  "Customer Refund",
  "Capital / Owner Deposit",
  "Bank Withdrawal",
  "Other Income",
];

interface AccountsFilterBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  typeFilter: string;
  onTypeFilterChange: (value: string) => void;
  accountFilter: string;
  onAccountFilterChange: (value: string) => void;
  categoryFilter: string;
  onCategoryFilterChange: (value: string) => void;
  sortBy: AccountsSortBy;
  onSortByChange: (value: AccountsSortBy) => void;
  balances: AccountBalance[];
  transactions: CashTransaction[];
  isFiltered?: boolean;
  onReset: () => void;
}

const SELECT_H = "h-[40px]";
const selectCls =
  `${SELECT_H} rounded-xl border border-slate-200 bg-white px-3 text-xs sm:text-sm font-medium text-slate-700 ` +
  "focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer transition hover:border-slate-300 shrink-0";

export default function AccountsFilterBar({
  search,
  onSearchChange,
  typeFilter,
  onTypeFilterChange,
  accountFilter,
  onAccountFilterChange,
  categoryFilter,
  onCategoryFilterChange,
  sortBy,
  onSortByChange,
  balances,
  transactions,
  isFiltered,
  onReset,
}: AccountsFilterBarProps) {
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        const target = event.target as HTMLElement | null;
        if (target && target.tagName === "INPUT" && target !== searchInputRef.current) {
          return;
        }
        event.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-3 sm:p-3.5 shadow-sm">
      {/* Dynamic 1-Row Unified Search & Filter Toolbar */}
      <div className="flex flex-wrap items-center gap-2.5">
        {/* Dynamic Search Bar: Flexibly expands to fill available space */}
        <div className="relative min-w-[200px] flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            strokeWidth={2}
          />
          <input
            ref={searchInputRef}
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search transaction #, description, ref, or amount…"
            aria-label="Search cash book records"
            className={`${SELECT_H} w-full rounded-xl border border-slate-200 bg-slate-50/60 pl-9 pr-14 text-sm text-slate-800 placeholder-slate-400 outline-none transition hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100`}
          />
          {search ? (
            <button
              type="button"
              onClick={() => {
                onSearchChange("");
                searchInputRef.current?.focus();
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
              title="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 hidden font-mono text-[10px] text-slate-400 border border-slate-200 bg-white rounded px-1.5 py-0.5 lg:inline-block shadow-2xs">
              Ctrl+K
            </span>
          )}
        </div>

        {/* Flow Type Filter */}
        <select
          value={typeFilter}
          onChange={(e) => onTypeFilterChange(e.target.value)}
          className={selectCls}
          aria-label="Filter by flow type"
        >
          <option value="all">All Flow Types</option>
          <option value="Inflow">+ Cash Inflow (Debit)</option>
          <option value="Outflow">- Cash Outflow (Credit)</option>
        </select>

        {/* Account Filter */}
        <select
          value={accountFilter}
          onChange={(e) => onAccountFilterChange(e.target.value)}
          className={selectCls}
          aria-label="Filter by account"
        >
          <option value="all">All Accounts</option>
          {balances.map((b) => (
            <option key={b.id} value={b.name}>
              {b.name}
            </option>
          ))}
        </select>

        {/* Category Filter */}
        <select
          value={categoryFilter}
          onChange={(e) => onCategoryFilterChange(e.target.value)}
          className={selectCls}
          aria-label="Filter by category"
        >
          <option value="all">All Categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        {/* Sort */}
        <select
          value={sortBy}
          onChange={(e) => onSortByChange(e.target.value as AccountsSortBy)}
          className={selectCls}
          aria-label="Sort transactions"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="amount-high">Amount (High to Low)</option>
          <option value="amount-low">Amount (Low to High)</option>
        </select>

        {/* Divider */}
        <div className="hidden h-6 w-px shrink-0 bg-slate-200 sm:block" />

        {/* Export */}
        <ExportMenu
          filename="cash-book-ledger.csv"
          title="Cash Book & General Ledger"
          getCsvRows={() => [
            ["Txn #", "Date", "Flow", "Category", "Account", "Description", "Amount (BDT)", "Reference"],
            ...transactions.map((t) => [
              t.txnNo,
              t.date,
              t.type,
              t.category,
              t.accountName,
              t.description,
              t.amount,
              t.referenceNo || "",
            ]),
          ]}
        />

        {/* Reset Button */}
        {isFiltered && (
          <button
            type="button"
            onClick={onReset}
            className={`${SELECT_H} flex shrink-0 items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 cursor-pointer shadow-2xs`}
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={2.5} />
            <span>Reset</span>
          </button>
        )}
      </div>
    </div>
  );
}
