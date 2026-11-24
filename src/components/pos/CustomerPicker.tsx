"use client";

import { Check, ChevronDown, Plus, Search, User, UserPlus, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Customer } from "@/data/pos";

interface CustomerPickerProps {
  customers: Customer[];
  customerId: string;
  onSelect: (customerId: string) => void;
  onAddNewClick: (initialQuery?: string) => void;
  onQuickAddCustomer?: (name: string) => void;
}

export default function CustomerPicker({
  customers,
  customerId,
  onSelect,
  onAddNewClick,
  onQuickAddCustomer,
}: CustomerPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const selectedCustomer =
    customers.find((customer) => customer.id === customerId) ?? customers[0] ?? {
      id: "walk-in",
      name: "Walk-in Customer",
    };

  const filteredCustomers = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return customers;
    return customers.filter((customer) => {
      const matchName = customer.name.toLowerCase().includes(normalized);
      const matchPhone = customer.phone?.toLowerCase().includes(normalized) ?? false;
      const matchId = customer.customerId?.toLowerCase().includes(normalized) ?? false;
      const matchGroup = customer.group?.toLowerCase().includes(normalized) ?? false;
      const matchLocation = customer.location?.toLowerCase().includes(normalized) ?? false;
      return matchName || matchPhone || matchId || matchGroup || matchLocation;
    });
  }, [customers, query]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleSelectCustomer(id: string) {
    onSelect(id);
    setIsOpen(false);
    setQuery("");
    setActiveIndex(-1);
  }

  function handleQuickAdd(name: string) {
    const trimmed = name.trim();
    if (!trimmed) return;
    if (onQuickAddCustomer) {
      onQuickAddCustomer(trimmed);
    } else {
      onAddNewClick(trimmed);
    }
    setIsOpen(false);
    setQuery("");
    setActiveIndex(-1);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        setActiveIndex(0);
      } else {
        setActiveIndex((prev) => Math.min(prev + 1, filteredCustomers.length - 1));
      }
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) => Math.max(prev - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (activeIndex >= 0 && filteredCustomers[activeIndex]) {
        handleSelectCustomer(filteredCustomers[activeIndex].id);
      } else if (filteredCustomers.length === 1) {
        handleSelectCustomer(filteredCustomers[0].id);
      } else if (query.trim()) {
        handleQuickAdd(query);
      }
    } else if (event.key === "Escape") {
      setIsOpen(false);
      setActiveIndex(-1);
    }
  }

  return (
    <div ref={containerRef} className="relative flex flex-wrap items-center gap-2">
      {/* Selected Customer Indicator / Trigger */}
      <button
        type="button"
        onClick={() => {
          setIsOpen((value) => !value);
          if (!isOpen) {
            setTimeout(() => searchInputRef.current?.focus(), 50);
          }
        }}
        aria-expanded={isOpen}
        title={`Selected customer: ${selectedCustomer.name}`}
        className="flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-sm font-semibold text-blue-700 shadow-sm transition hover:bg-blue-100 hover:border-blue-300"
      >
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-200 text-[11px] font-bold text-blue-800">
          {selectedCustomer.name.charAt(0).toUpperCase()}
        </span>
        <span className="max-w-[140px] truncate sm:max-w-[180px]">{selectedCustomer.name}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
          strokeWidth={2}
        />
      </button>

      {/* Dynamic Search Customer Bar */}
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          strokeWidth={2}
        />
        <input
          ref={searchInputRef}
          type="text"
          value={query}
          onFocus={() => setIsOpen(true)}
          onChange={(event) => {
            setQuery(event.target.value);
            setIsOpen(true);
            setActiveIndex(0);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search customer..."
          aria-label="Search customer"
          className="w-48 rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-8 text-sm text-slate-800 placeholder:text-slate-400 shadow-sm transition focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 sm:w-60"
        />
        {query ? (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setActiveIndex(-1);
              searchInputRef.current?.focus();
            }}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-3.5 w-3.5" strokeWidth={2.5} />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setIsOpen((v) => !v);
              if (!isOpen) searchInputRef.current?.focus();
            }}
            tabIndex={-1}
            aria-label="Toggle dropdown"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
          >
            <ChevronDown className="h-4 w-4" strokeWidth={2} />
          </button>
        )}
      </div>

      {/* New Customer Button */}
      <button
        type="button"
        onClick={() => {
          onAddNewClick(query.trim() || undefined);
          setIsOpen(false);
        }}
        className="flex items-center gap-1.5 rounded-xl border border-blue-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-blue-600 shadow-sm transition hover:bg-blue-50 hover:border-blue-300"
        title={query.trim() ? `Add "${query.trim()}" as new customer` : "Add new customer"}
      >
        <Plus className="h-4 w-4" strokeWidth={2.5} />
        New
      </button>

      {/* Dynamic Filter Dropdown */}
      {isOpen && (
        <div className="absolute right-0 top-full z-50 mt-2 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl ring-1 ring-black/5 sm:w-96">
          {/* Dropdown Header */}
          <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/80 px-4 py-2.5 text-xs font-semibold text-slate-500">
            <span>
              {query ? `Matches for "${query}"` : "All Customers"} ({filteredCustomers.length})
            </span>
            <span className="text-[11px] font-normal text-slate-400">↑↓ to navigate · ↵ select</span>
          </div>

          {/* Customer list */}
          <div className="max-h-72 overflow-y-auto p-1.5 divide-y divide-slate-50">
            {filteredCustomers.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-5 text-center">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                  <UserPlus className="h-5 w-5" strokeWidth={1.5} />
                </div>
                <p className="mt-2 text-sm font-semibold text-slate-700">
                  No customer found for &ldquo;{query}&rdquo;
                </p>
                <p className="mt-0.5 text-xs text-slate-400">
                  Click below to quickly create and select this customer.
                </p>
                <button
                  type="button"
                  onClick={() => handleQuickAdd(query)}
                  className="mt-3.5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-200 transition hover:bg-blue-700"
                >
                  <Plus className="h-4 w-4" strokeWidth={2.5} />
                  Add &ldquo;{query.trim()}&rdquo; as Customer
                </button>
              </div>
            ) : (
              filteredCustomers.map((customer, index) => {
                const isSelected = customer.id === customerId;
                const isItemActive = index === activeIndex;

                return (
                  <button
                    key={customer.id}
                    type="button"
                    onClick={() => handleSelectCustomer(customer.id)}
                    onMouseEnter={() => setActiveIndex(index)}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition ${
                      isSelected
                        ? "bg-blue-50 text-blue-900 font-medium"
                        : isItemActive
                        ? "bg-slate-50 text-slate-900"
                        : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                          isSelected
                            ? "bg-blue-600 text-white"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {customer.name.charAt(0).toUpperCase()}
                      </span>
                      <div className="flex flex-col min-w-0">
                        <span className="truncate font-semibold text-slate-900">
                          {customer.name}
                        </span>
                        <div className="flex items-center gap-2 text-xs text-slate-400">
                          {customer.phone && <span>{customer.phone}</span>}
                          {customer.group && (
                            <span className="rounded bg-slate-100 px-1.5 py-0.2 text-[10px] font-medium text-slate-600">
                              {customer.group}
                            </span>
                          )}
                          {customer.customerId && (
                            <span className="text-[10px] text-slate-400 font-mono">
                              {customer.customerId}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {isSelected && (
                      <Check className="h-4 w-4 shrink-0 text-blue-600" strokeWidth={2.5} />
                    )}
                  </button>
                );
              })
            )}
          </div>

          {/* Quick Add footer option when query is typed and results are present */}
          {query.trim().length > 0 && filteredCustomers.length > 0 && (
            <div className="border-t border-slate-100 bg-slate-50/70 p-2">
              <button
                type="button"
                onClick={() => handleQuickAdd(query)}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-blue-300 bg-blue-50/50 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100/70"
              >
                <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
                Add &ldquo;{query.trim()}&rdquo; as a new customer
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
