"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Compass,
  FileText,
  Search,
  ShoppingCart,
  Truck,
  Users,
  Wallet,
  X,
  ArrowRight,
  TrendingUp,
} from "lucide-react";
import { initialProducts, loadStoredProducts, type Product } from "@/data/products";
import { initialCustomers, type Customer } from "@/data/customers";
import { initialSuppliers, type Supplier } from "@/data/suppliers";
import { recentSales, recentPurchases } from "@/data/dashboard";
import { formatCurrency } from "@/lib/currency";

const DEFAULT_PLACEHOLDER = "Search products, customers, suppliers, invoices...";

interface SearchBarProps {
  placeholder?: string;
}

type SearchCategory = "all" | "products" | "customers" | "suppliers" | "invoices" | "pages";

interface SearchResultItem {
  id: string;
  type: "product" | "customer" | "supplier" | "invoice" | "page";
  title: string;
  subtitle: string;
  badge?: string;
  badgeColor?: string;
  extra?: string;
  url: string;
}

const QUICK_PAGES: SearchResultItem[] = [
  {
    id: "nav-pos",
    type: "page",
    title: "POS Billing Counter",
    subtitle: "New customer checkout, item barcode scanning & receipt printing",
    badge: "Quick Bill",
    badgeColor: "bg-blue-100 text-blue-700",
    url: "/pos",
  },
  {
    id: "nav-products",
    type: "page",
    title: "Products & Stock Catalog",
    subtitle: "Manage bike & auto spare parts inventory, pricing & categories",
    badge: "Inventory",
    badgeColor: "bg-emerald-100 text-emerald-700",
    url: "/products",
  },
  {
    id: "nav-inv-reports",
    type: "page",
    title: "Inventory Reports",
    subtitle: "Analyze stock entries, transfers, adjustments & warehouse logs",
    badge: "Reports",
    badgeColor: "bg-purple-100 text-purple-700",
    url: "/inventory/reports",
  },
  {
    id: "nav-sales",
    type: "page",
    title: "Sales Invoices",
    subtitle: "View customer sales, payment statuses, and invoice vouchers",
    badge: "Sales",
    badgeColor: "bg-amber-100 text-amber-700",
    url: "/sales",
  },
  {
    id: "nav-purchase",
    type: "page",
    title: "Purchase Orders & Bills",
    subtitle: "Manage vendor purchase orders, GRN shipments & bills",
    badge: "Purchase",
    badgeColor: "bg-cyan-100 text-cyan-700",
    url: "/purchase",
  },
  {
    id: "nav-expenses",
    type: "page",
    title: "Expenses & Vouchers",
    subtitle: "Record shop rent, staff wages, utilities & daily operational costs",
    badge: "Finance",
    badgeColor: "bg-rose-100 text-rose-700",
    url: "/expenses",
  },
  {
    id: "nav-accounts",
    type: "page",
    title: "Daily Cash Book & Accounts",
    subtitle: "Track cash in/out, ledgers, vouchers and bank balance",
    badge: "Accounts",
    badgeColor: "bg-emerald-100 text-emerald-700",
    url: "/accounts",
  },
  {
    id: "nav-users",
    type: "page",
    title: "Users & Roles",
    subtitle: "Store staff accounts, permissions & administrative controls",
    badge: "Security",
    badgeColor: "bg-violet-100 text-violet-700",
    url: "/users",
  },
  {
    id: "nav-settings",
    type: "page",
    title: "System Settings",
    subtitle: "Store branding, receipt notices, VAT rules, and backup",
    badge: "Settings",
    badgeColor: "bg-slate-100 text-slate-700",
    url: "/settings",
  },
];

export default function SearchBar({ placeholder = DEFAULT_PLACEHOLDER }: SearchBarProps) {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<SearchCategory>("all");
  const [selectedIndex, setSelectedIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Keyboard shortcut Ctrl+K
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const isShortcut = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";
      if (isShortcut) {
        event.preventDefault();
        inputRef.current?.focus();
        setIsOpen(true);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Close on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Dynamic search data lookup
  const searchResults = useMemo(() => {
    const q = value.trim().toLowerCase();
    if (!q) {
      return QUICK_PAGES;
    }

    const items: SearchResultItem[] = [];

    // 1. Products
    const products: Product[] = typeof window !== "undefined" ? loadStoredProducts() : initialProducts;
    for (const p of products) {
      const nameMatch = p.name.toLowerCase().includes(q);
      const codeMatch = p.code.toLowerCase().includes(q);
      const catMatch = p.category.toLowerCase().includes(q);
      const brandMatch = (p.brand || "").toLowerCase().includes(q);

      if (nameMatch || codeMatch || catMatch || brandMatch) {
        items.push({
          id: `prod-${p.id}`,
          type: "product",
          title: p.name,
          subtitle: `SKU: ${p.code} • ${p.category}${p.brand ? ` • ${p.brand}` : ""}`,
          badge: `${p.stock} in stock`,
          badgeColor: p.stock <= (p.reorderLevel || 10) ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800",
          extra: formatCurrency(p.sellingPrice),
          url: `/products`,
        });
      }
    }

    // 2. Customers
    const customers: Customer[] = initialCustomers;
    for (const c of customers) {
      const nameMatch = c.name.toLowerCase().includes(q);
      const phoneMatch = c.phone.toLowerCase().includes(q);
      const emailMatch = c.email.toLowerCase().includes(q);
      const idMatch = c.customerId.toLowerCase().includes(q);
      const contactMatch = (c.contactPerson || "").toLowerCase().includes(q);

      if (nameMatch || phoneMatch || emailMatch || idMatch || contactMatch) {
        items.push({
          id: `cust-${c.id}`,
          type: "customer",
          title: c.name,
          subtitle: `${c.customerId} • ${c.phone}${c.location ? ` • ${c.location}` : ""}`,
          badge: c.group,
          badgeColor: "bg-blue-100 text-blue-700",
          extra: `Purchased: ${formatCurrency(c.totalPurchase)}`,
          url: `/customers`,
        });
      }
    }

    // 3. Suppliers
    const suppliers: Supplier[] = initialSuppliers;
    for (const s of suppliers) {
      const nameMatch = s.name.toLowerCase().includes(q);
      const codeMatch = (s.code || s.id).toLowerCase().includes(q);
      const contactMatch = (s.contactPerson || "").toLowerCase().includes(q);
      const phoneMatch = s.phone.toLowerCase().includes(q);

      if (nameMatch || codeMatch || contactMatch || phoneMatch) {
        items.push({
          id: `supp-${s.id}`,
          type: "supplier",
          title: s.name,
          subtitle: `${s.code || s.id} • ${s.contactPerson} • ${s.phone}`,
          badge: s.category,
          badgeColor: "bg-purple-100 text-purple-700",
          extra: `Orders: ${formatCurrency(s.totalPurchase)}`,
          url: `/suppliers`,
        });
      }
    }

    // 4. Invoices / Transactions
    for (const s of recentSales) {
      const invMatch = s.invoiceNo.toLowerCase().includes(q);
      const custMatch = s.customer.toLowerCase().includes(q);
      if (invMatch || custMatch) {
        items.push({
          id: `inv-${s.id}`,
          type: "invoice",
          title: `Sales Invoice: ${s.invoiceNo}`,
          subtitle: `Customer: ${s.customer} • ${s.items} item(s)`,
          badge: s.status,
          badgeColor: s.status === "Paid" ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700",
          extra: s.total,
          url: `/sales`,
        });
      }
    }

    for (const p of recentPurchases) {
      const billMatch = p.billNo.toLowerCase().includes(q);
      const suppMatch = p.supplier.toLowerCase().includes(q);
      if (billMatch || suppMatch) {
        items.push({
          id: `bill-${p.id}`,
          type: "invoice",
          title: `Purchase Bill: ${p.billNo}`,
          subtitle: `Supplier: ${p.supplier} • ${p.items} item(s)`,
          badge: p.status,
          badgeColor: p.status === "Paid" ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700",
          extra: p.total,
          url: `/purchase`,
        });
      }
    }

    // 5. Pages & Navigation
    for (const page of QUICK_PAGES) {
      if (page.title.toLowerCase().includes(q) || page.subtitle.toLowerCase().includes(q)) {
        items.push(page);
      }
    }

    return items;
  }, [value]);

  // Filtered by category tab
  const filteredResults = useMemo(() => {
    if (activeCategory === "all") return searchResults;
    if (activeCategory === "products") return searchResults.filter((r) => r.type === "product");
    if (activeCategory === "customers") return searchResults.filter((r) => r.type === "customer");
    if (activeCategory === "suppliers") return searchResults.filter((r) => r.type === "supplier");
    if (activeCategory === "invoices") return searchResults.filter((r) => r.type === "invoice");
    if (activeCategory === "pages") return searchResults.filter((r) => r.type === "page");
    return searchResults;
  }, [searchResults, activeCategory]);

  // Counts for tabs
  const counts = useMemo(() => {
    return {
      all: searchResults.length,
      products: searchResults.filter((r) => r.type === "product").length,
      customers: searchResults.filter((r) => r.type === "customer").length,
      suppliers: searchResults.filter((r) => r.type === "supplier").length,
      invoices: searchResults.filter((r) => r.type === "invoice").length,
      pages: searchResults.filter((r) => r.type === "page").length,
    };
  }, [searchResults]);

  function handleSelect(item: SearchResultItem) {
    setIsOpen(false);
    setValue("");
    router.push(item.url);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Escape") {
      setIsOpen(false);
      inputRef.current?.blur();
      return;
    }

    if (!isOpen || filteredResults.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % filteredResults.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filteredResults.length) % filteredResults.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const current = filteredResults[selectedIndex];
      if (current) {
        handleSelect(current);
      }
    }
  }

  function getItemIcon(type: SearchResultItem["type"]) {
    switch (type) {
      case "product":
        return <Box className="h-4 w-4 text-emerald-600" />;
      case "customer":
        return <Users className="h-4 w-4 text-blue-600" />;
      case "supplier":
        return <Truck className="h-4 w-4 text-purple-600" />;
      case "invoice":
        return <FileText className="h-4 w-4 text-amber-600" />;
      case "page":
        return <Compass className="h-4 w-4 text-indigo-600" />;
    }
  }

  return (
    <div ref={containerRef} className="relative w-full max-w-xl">
      {/* Search Bar Input Container */}
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          strokeWidth={2}
        />
        <input
          ref={inputRef}
          type="search"
          value={value}
          onFocus={() => setIsOpen(true)}
          onChange={(event) => {
            setValue(event.target.value);
            setIsOpen(true);
            setSelectedIndex(0);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          aria-label={placeholder}
          className="w-full rounded-xl border border-slate-200 bg-slate-50/80 py-2.5 pl-10 pr-20 text-sm text-slate-800 placeholder:text-slate-400 transition hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-100"
        />

        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
          {value ? (
            <button
              type="button"
              onClick={() => {
                setValue("");
                inputRef.current?.focus();
              }}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
              title="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : (
            <span className="pointer-events-none hidden font-mono text-[10px] text-slate-400 border border-slate-200 bg-white rounded px-1.5 py-0.5 sm:inline-block shadow-2xs">
              Ctrl+K
            </span>
          )}
        </div>
      </div>

      {/* Floating Dynamic Search Dropdown */}
      {isOpen && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 flex max-h-[80vh] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl animate-in fade-in">
          {/* Category Tabs Header */}
          <div className="flex items-center gap-1 overflow-x-auto border-b border-slate-100 bg-slate-50/70 p-2 scrollbar-none text-xs">
            <button
              type="button"
              onClick={() => {
                setActiveCategory("all");
                setSelectedIndex(0);
              }}
              className={`rounded-lg px-2.5 py-1 font-semibold transition cursor-pointer ${
                activeCategory === "all"
                  ? "bg-blue-600 text-white shadow-xs"
                  : "text-slate-600 hover:bg-slate-200/60"
              }`}
            >
              All ({counts.all})
            </button>
            {counts.products > 0 && (
              <button
                type="button"
                onClick={() => {
                  setActiveCategory("products");
                  setSelectedIndex(0);
                }}
                className={`rounded-lg px-2.5 py-1 font-semibold transition cursor-pointer ${
                  activeCategory === "products"
                    ? "bg-blue-600 text-white shadow-xs"
                    : "text-slate-600 hover:bg-slate-200/60"
                }`}
              >
                Products ({counts.products})
              </button>
            )}
            {counts.customers > 0 && (
              <button
                type="button"
                onClick={() => {
                  setActiveCategory("customers");
                  setSelectedIndex(0);
                }}
                className={`rounded-lg px-2.5 py-1 font-semibold transition cursor-pointer ${
                  activeCategory === "customers"
                    ? "bg-blue-600 text-white shadow-xs"
                    : "text-slate-600 hover:bg-slate-200/60"
                }`}
              >
                Customers ({counts.customers})
              </button>
            )}
            {counts.suppliers > 0 && (
              <button
                type="button"
                onClick={() => {
                  setActiveCategory("suppliers");
                  setSelectedIndex(0);
                }}
                className={`rounded-lg px-2.5 py-1 font-semibold transition cursor-pointer ${
                  activeCategory === "suppliers"
                    ? "bg-blue-600 text-white shadow-xs"
                    : "text-slate-600 hover:bg-slate-200/60"
                }`}
              >
                Suppliers ({counts.suppliers})
              </button>
            )}
            {counts.invoices > 0 && (
              <button
                type="button"
                onClick={() => {
                  setActiveCategory("invoices");
                  setSelectedIndex(0);
                }}
                className={`rounded-lg px-2.5 py-1 font-semibold transition cursor-pointer ${
                  activeCategory === "invoices"
                    ? "bg-blue-600 text-white shadow-xs"
                    : "text-slate-600 hover:bg-slate-200/60"
                }`}
              >
                Invoices ({counts.invoices})
              </button>
            )}
            {counts.pages > 0 && (
              <button
                type="button"
                onClick={() => {
                  setActiveCategory("pages");
                  setSelectedIndex(0);
                }}
                className={`rounded-lg px-2.5 py-1 font-semibold transition cursor-pointer ${
                  activeCategory === "pages"
                    ? "bg-blue-600 text-white shadow-xs"
                    : "text-slate-600 hover:bg-slate-200/60"
                }`}
              >
                Pages ({counts.pages})
              </button>
            )}
          </div>

          {/* Result List Items */}
          <div className="flex-1 overflow-y-auto p-2 divide-y divide-slate-100">
            {filteredResults.length === 0 ? (
              <div className="py-10 text-center">
                <Search className="mx-auto h-8 w-8 text-slate-300 mb-2" />
                <p className="text-sm font-semibold text-slate-700">No matching results found</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  Check your spelling or try searching by SKU, phone, or name
                </p>
              </div>
            ) : (
              filteredResults.slice(0, 15).map((item, index) => {
                const isSelected = index === selectedIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item)}
                    onMouseEnter={() => setSelectedIndex(index)}
                    className={`w-full flex items-center justify-between gap-3 p-3 text-left transition rounded-xl cursor-pointer ${
                      isSelected
                        ? "bg-blue-50/80 text-blue-900 ring-1 ring-blue-200"
                        : "hover:bg-slate-50 text-slate-700"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 border border-slate-200/60">
                        {getItemIcon(item.type)}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm text-slate-900 truncate">
                            {item.title}
                          </span>
                          {item.badge && (
                            <span
                              className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                                item.badgeColor || "bg-slate-100 text-slate-700"
                              }`}
                            >
                              {item.badge}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 truncate mt-0.5">{item.subtitle}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {item.extra && (
                        <span className="text-xs font-bold text-slate-800 hidden sm:inline">
                          {item.extra}
                        </span>
                      )}
                      <ArrowRight className="h-4 w-4 text-slate-400" />
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Footer Shortcuts Info */}
          <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-4 py-2 text-[11px] text-slate-400">
            <span>Use ↑ ↓ to navigate, Enter to select</span>
            <span>ESC to close</span>
          </div>
        </div>
      )}
    </div>
  );
}
