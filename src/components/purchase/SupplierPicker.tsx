"use client";

import { Check, ChevronDown, Plus, Search, Truck, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Supplier } from "@/data/suppliers";

interface SupplierPickerProps {
  suppliers: Supplier[];
  supplierId: string;
  onSelect: (supplierId: string) => void;
  onAddNewClick?: () => void;
}

export default function SupplierPicker({
  suppliers,
  supplierId,
  onSelect,
  onAddNewClick,
}: SupplierPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selectedSupplier = suppliers.find((s) => s.id === supplierId);

  const filteredSuppliers = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return suppliers;
    return suppliers.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        (s.code && s.code.toLowerCase().includes(q)) ||
        s.category.toLowerCase().includes(q) ||
        s.contactPerson.toLowerCase().includes(q) ||
        s.phone.toLowerCase().includes(q),
    );
  }, [suppliers, query]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleSelect(id: string) {
    onSelect(id);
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
        setActiveIndex((prev) => Math.min(prev + 1, filteredSuppliers.length - 1));
      }
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) => Math.max(prev - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (activeIndex >= 0 && filteredSuppliers[activeIndex]) {
        handleSelect(filteredSuppliers[activeIndex].id);
      } else if (filteredSuppliers.length > 0) {
        handleSelect(filteredSuppliers[0].id);
      }
    } else if (event.key === "Escape") {
      setIsOpen(false);
    }
  }

  return (
    <div ref={containerRef} className="relative w-full">
      {/* Search Input / Trigger */}
      <div className="relative">
        <Truck
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          strokeWidth={2}
        />
        <input
          ref={inputRef}
          type="text"
          value={isOpen ? query : selectedSupplier ? `${selectedSupplier.country?.flag || ""} ${selectedSupplier.name}` : ""}
          onFocus={() => {
            setIsOpen(true);
            setQuery("");
          }}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!isOpen) setIsOpen(true);
            setActiveIndex(0);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Select or search supplier..."
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
        />

        {selectedSupplier && !isOpen ? (
          <button
            type="button"
            onClick={() => {
              onSelect("");
              setQuery("");
              setTimeout(() => inputRef.current?.focus(), 50);
            }}
            aria-label="Clear selected supplier"
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setIsOpen((v) => !v);
              if (!isOpen) inputRef.current?.focus();
            }}
            tabIndex={-1}
            aria-label="Toggle supplier list"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
          >
            <ChevronDown
              className={`h-4 w-4 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
            />
          </button>
        )}
      </div>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute left-0 right-0 top-full z-50 mt-1.5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl ring-1 ring-black/5 animate-in fade-in zoom-in-95 duration-100">
          <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/80 px-4 py-2 text-xs font-semibold text-slate-500">
            <span>
              {query ? `Suppliers matching "${query}"` : "All Suppliers"} ({filteredSuppliers.length})
            </span>
            <span className="text-[11px] font-normal text-slate-400">↑↓ navigate · ↵ select</span>
          </div>

          <div className="max-h-64 overflow-y-auto p-1.5 divide-y divide-slate-50">
            {filteredSuppliers.length === 0 ? (
              <div className="p-4 text-center text-sm text-slate-400">
                No supplier found matching &ldquo;{query}&rdquo;
              </div>
            ) : (
              filteredSuppliers.map((supplier, idx) => {
                const isSelected = supplier.id === supplierId;
                const isItemActive = idx === activeIndex;

                return (
                  <div
                    key={supplier.id}
                    onClick={() => handleSelect(supplier.id)}
                    onMouseEnter={() => setActiveIndex(idx)}
                    className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl p-2.5 text-sm transition ${
                      isSelected
                        ? "bg-blue-50 text-blue-900 font-medium"
                        : isItemActive
                        ? "bg-slate-50 text-slate-900"
                        : "hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-base">
                        {supplier.country?.flag || "🏢"}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="truncate font-semibold text-slate-900">{supplier.name}</p>
                          {supplier.code && (
                            <span className="font-mono text-[10px] text-slate-400">
                              {supplier.code}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400">
                          <span>{supplier.contactPerson}</span>
                          <span> · {supplier.phone}</span>
                          <span> · {supplier.category}</span>
                        </p>
                      </div>
                    </div>

                    {isSelected && (
                      <Check className="h-4 w-4 shrink-0 text-blue-600" strokeWidth={2.5} />
                    )}
                  </div>
                );
              })
            )}
          </div>

          {onAddNewClick && (
            <div className="border-t border-slate-100 bg-slate-50/70 p-2">
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  onAddNewClick();
                }}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-blue-300 bg-blue-50/50 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
              >
                <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
                Add New Supplier
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
