import { CheckCircle2, UserX, Wallet, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { Trend } from "@/lib/trend";
import { formatCurrency, formatNumber } from "@/lib/currency";
import { recordFinancialTransaction } from "@/data/accounts";

export type SupplierCategory =
  | "Brake & Clutch"
  | "Engine Parts"
  | "Electrical Parts"
  | "Ignition Parts"
  | "Lubricants"
  | "Batteries"
  | "Filters"
  | "Body Parts"
  | "Transmission";

export const supplierCategories: SupplierCategory[] = [
  "Brake & Clutch",
  "Engine Parts",
  "Electrical Parts",
  "Ignition Parts",
  "Lubricants",
  "Batteries",
  "Filters",
  "Body Parts",
  "Transmission",
];

export type SupplierStatus = "Active" | "Pending" | "Inactive" | "Blocked";

export const supplierStatuses: SupplierStatus[] = ["Active", "Pending", "Inactive", "Blocked"];

export interface SupplierCountry {
  name: string;
  flag: string;
}

export const supplierCountries: SupplierCountry[] = [
  { name: "Bangladesh", flag: "🇧🇩" },
  { name: "Japan", flag: "🇯🇵" },
  { name: "Germany", flag: "🇩🇪" },
  { name: "UK", flag: "🇬🇧" },
  { name: "India", flag: "🇮🇳" },
  { name: "China", flag: "🇨🇳" },
  { name: "France", flag: "🇫🇷" },
];

export interface Supplier {
  id: string;
  name: string;
  category: SupplierCategory;
  contactPerson: string;
  phone: string;
  email: string;
  country: SupplierCountry;
  status: SupplierStatus;
  logoLabel: string;
  logoClassName: string;
  code?: string;
  website?: string;
  billingAddress?: string;
  shippingAddress?: string;
  taxVatNumber?: string;
  creditLimit?: number;
  paymentTerms?: string;
  totalPurchase: number;
  lastPurchaseDateISO: string;
  lastPurchase: string;
  supplierSince: string;
  notes?: string;
  logoDataUrl?: string;
  advanceBalance?: number;
  openingBalance?: number;
}

const logoPalette = [
  "bg-red-100 text-red-700",
  "bg-rose-100 text-rose-700",
  "bg-slate-200 text-slate-700",
  "bg-amber-100 text-amber-700",
  "bg-emerald-100 text-emerald-700",
  "bg-blue-100 text-blue-700",
  "bg-indigo-100 text-indigo-700",
  "bg-orange-100 text-orange-700",
  "bg-teal-100 text-teal-700",
  "bg-sky-100 text-sky-700",
];

type SupplierSeed = Omit<Supplier, "logoClassName">;

const supplierSeeds: SupplierSeed[] = [
  {
    id: "sup-001",
    code: "SUP-001",
    name: "RFL Auto Parts",
    category: "Brake & Clutch",
    contactPerson: "Mr. Alam",
    phone: "01711-223344",
    email: "alam@rflparts.com",
    country: supplierCountries[0],
    status: "Active",
    logoLabel: "RFL",
    billingAddress: "House 12, Road 4, Tejgaon\nDhaka-1208, Bangladesh",
    paymentTerms: "30 Days",
    totalPurchase: 215600,
    lastPurchaseDateISO: "2024-11-20",
    lastPurchase: "20 Nov 2024",
    supplierSince: "15 Jan 2023",
    taxVatNumber: "001234567-0001",
  },
  {
    id: "sup-002",
    code: "SUP-002",
    name: "Toyo Motors Ltd.",
    category: "Engine Parts",
    contactPerson: "Mr. Tanaka",
    phone: "01823-456789",
    email: "tanaka@toyomotors.jp",
    country: supplierCountries[1],
    status: "Active",
    logoLabel: "TOYO",
    paymentTerms: "15 Days",
    totalPurchase: 185400,
    lastPurchaseDateISO: "2024-11-18",
    lastPurchase: "18 Nov 2024",
    supplierSince: "22 Mar 2023",
    taxVatNumber: "JP-9988776655",
  },
  {
    id: "sup-003",
    code: "SUP-003",
    name: "Bosch Automotive",
    category: "Electrical Parts",
    contactPerson: "Mr. Schmidt",
    phone: "01798-765432",
    email: "schmidt@bosch.com",
    country: supplierCountries[2],
    status: "Active",
    logoLabel: "BSH",
    paymentTerms: "30 Days",
    totalPurchase: 122800,
    lastPurchaseDateISO: "2024-11-15",
    lastPurchase: "15 Nov 2024",
    supplierSince: "10 Feb 2023",
    taxVatNumber: "DE-312456789",
  },
  {
    id: "sup-004",
    code: "SUP-004",
    name: "NGK Spark Plug",
    category: "Ignition Parts",
    contactPerson: "Mr. Sato",
    phone: "01671-998877",
    email: "sato@ngk.co.jp",
    country: supplierCountries[1],
    status: "Active",
    logoLabel: "NGK",
    paymentTerms: "45 Days",
    totalPurchase: 98500,
    lastPurchaseDateISO: "2024-11-10",
    lastPurchase: "10 Nov 2024",
    supplierSince: "05 Apr 2023",
    taxVatNumber: "JP-1122334455",
  },
  {
    id: "sup-005",
    code: "SUP-005",
    name: "Castrol Lubricants",
    category: "Lubricants",
    contactPerson: "Mr. Wilson",
    phone: "01845-667788",
    email: "wilson@castrol.com",
    country: supplierCountries[3],
    status: "Pending",
    logoLabel: "CAS",
    paymentTerms: "30 Days",
    totalPurchase: 245300,
    lastPurchaseDateISO: "2024-11-08",
    lastPurchase: "08 Nov 2024",
    supplierSince: "18 May 2023",
    taxVatNumber: "GB-556677889",
  },
  {
    id: "sup-006",
    code: "SUP-006",
    name: "Exide Batteries",
    category: "Batteries",
    contactPerson: "Mr. Roy",
    phone: "01911-223366",
    email: "roy@exide.co.in",
    country: supplierCountries[4],
    status: "Active",
    logoLabel: "EXD",
    paymentTerms: "15 Days",
    totalPurchase: 76200,
    lastPurchaseDateISO: "2024-11-05",
    lastPurchase: "05 Nov 2024",
    supplierSince: "02 Jun 2023",
    taxVatNumber: "IN-4455667788",
  },
  {
    id: "sup-007",
    code: "SUP-007",
    name: "Mitsuba Parts",
    category: "Electrical Parts",
    contactPerson: "Mr. Yamamoto",
    phone: "01744-556677",
    email: "yama@mitsuba.jp",
    country: supplierCountries[1],
    status: "Active",
    logoLabel: "MTB",
    paymentTerms: "30 Days",
    totalPurchase: 105400,
    lastPurchaseDateISO: "2024-11-12",
    lastPurchase: "12 Nov 2024",
    supplierSince: "28 Jun 2023",
    taxVatNumber: "JP-6677889900",
  },
  {
    id: "sup-008",
    code: "SUP-008",
    name: "Sakura Filters",
    category: "Filters",
    contactPerson: "Mr. Chen",
    phone: "01866-332211",
    email: "chen@sakurafilter.com",
    country: supplierCountries[5],
    status: "Inactive",
    logoLabel: "SKR",
    paymentTerms: "45 Days",
    totalPurchase: 195600,
    lastPurchaseDateISO: "2024-10-20",
    lastPurchase: "20 Oct 2024",
    supplierSince: "14 Jul 2023",
    taxVatNumber: "CN-3344556677",
  },
  {
    id: "sup-009",
    code: "SUP-009",
    name: "Valeo Auto Parts",
    category: "Body Parts",
    contactPerson: "Mr. Laurent",
    phone: "01712-889900",
    email: "laurent@valeo.com",
    country: supplierCountries[6],
    status: "Active",
    logoLabel: "VAL",
    paymentTerms: "30 Days",
    totalPurchase: 325800,
    lastPurchaseDateISO: "2024-11-21",
    lastPurchase: "21 Nov 2024",
    supplierSince: "09 Aug 2023",
    taxVatNumber: "FR-7788990011",
  },
  {
    id: "sup-010",
    code: "SUP-010",
    name: "Aisin Seiki",
    category: "Transmission",
    contactPerson: "Mr. Kobayashi",
    phone: "01678-445566",
    email: "koba@aisin.co.jp",
    country: supplierCountries[1],
    status: "Active",
    logoLabel: "AISIN",
    paymentTerms: "15 Days",
    totalPurchase: 84300,
    lastPurchaseDateISO: "2024-11-02",
    lastPurchase: "02 Nov 2024",
    supplierSince: "17 Sep 2023",
    taxVatNumber: "JP-8899001122",
  },
];

export const initialSuppliers: Supplier[] = supplierSeeds.map((supplier, index) => ({
  ...supplier,
  logoClassName: logoPalette[index % logoPalette.length],
}));

export const totalSupplierCount = 45;
export const totalSupplierPages = 5;
export const totalSupplierPurchaseValue = 1285600;

export const supplierLocations: string[] = Array.from(
  new Set(initialSuppliers.map((supplier) => supplier.country.name)),
);

export function getNextSupplierCode(): string {
  const maxNumber = initialSuppliers.reduce((max, supplier) => {
    const match = supplier.id.match(/(\d+)$/);
    const value = match ? Number(match[1]) : 0;
    return Math.max(max, value);
  }, 0);
  return `SUP-${String(maxNumber + 1).padStart(3, "0")}`;
}

export interface SupplierStat {
  id: string;
  label: string;
  value: string;
  icon: LucideIcon;
  iconClassName: string;
  trend: Trend;
}

export const supplierStats: SupplierStat[] = [
  {
    id: "total-suppliers",
    label: "Total Suppliers",
    value: formatNumber(totalSupplierCount),
    icon: Users,
    iconClassName: "bg-violet-500 text-white",
    trend: { direction: "up", value: "+5", sentiment: "good" },
  },
  {
    id: "active-suppliers",
    label: "Active Suppliers",
    value: formatNumber(38),
    icon: CheckCircle2,
    iconClassName: "bg-emerald-500 text-white",
    trend: { direction: "up", value: "+4", sentiment: "good" },
  },
  {
    id: "inactive-suppliers",
    label: "Inactive Suppliers",
    value: formatNumber(7),
    icon: UserX,
    iconClassName: "bg-rose-500 text-white",
    trend: { direction: "down", value: "-1", sentiment: "bad" },
  },
  {
    id: "total-purchase-value",
    label: "Total Purchase (৳)",
    value: formatCurrency(totalSupplierPurchaseValue),
    icon: Wallet,
    iconClassName: "bg-blue-500 text-white",
    trend: { direction: "up", value: "+18%", sentiment: "good" },
  },
];

export const SUPPLIERS_STORAGE_KEY = "partspro_suppliers_store_v1";

export function loadStoredSuppliers(): Supplier[] {
  if (typeof window === "undefined") return initialSuppliers;
  try {
    const raw = localStorage.getItem(SUPPLIERS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(SUPPLIERS_STORAGE_KEY, JSON.stringify(initialSuppliers));
      return initialSuppliers;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return initialSuppliers;
    return parsed.map((s, idx) => ({
      ...s,
      advanceBalance: typeof s.advanceBalance === "number" ? s.advanceBalance : 0,
      openingBalance: typeof s.openingBalance === "number" ? s.openingBalance : 0,
      logoClassName: s.logoClassName || logoPalette[idx % logoPalette.length],
    }));
  } catch {
    return initialSuppliers;
  }
}

export function saveStoredSuppliers(suppliers: Supplier[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(SUPPLIERS_STORAGE_KEY, JSON.stringify(suppliers));
    window.dispatchEvent(new CustomEvent("erp_suppliers_updated", { detail: suppliers }));
  } catch (err) {
    console.error("Failed to save suppliers:", err);
  }
}

export function updateStoredSupplier(supplier: Supplier): Supplier[] {
  const current = loadStoredSuppliers();
  const updated = current.map((s) => (s.id === supplier.id || (s.code && s.code === supplier.code) ? supplier : s));
  saveStoredSuppliers(updated);
  return updated;
}

export interface RecordSupplierAdvanceParams {
  supplierId: string;
  amount: number;
  paymentMethod: string;
  referenceNo: string;
  notes?: string;
}

export function recordSupplierAdvance(params: RecordSupplierAdvanceParams): Supplier | null {
  const { supplierId, amount, paymentMethod, referenceNo, notes } = params;
  if (!amount || amount <= 0) return null;
  const suppliers = loadStoredSuppliers();
  const target = suppliers.find((s) => s.id === supplierId || s.code === supplierId);
  if (!target) return null;

  const newAdvance = (target.advanceBalance || 0) + amount;
  const updatedSupplier: Supplier = {
    ...target,
    advanceBalance: newAdvance,
  };

  updateStoredSupplier(updatedSupplier);

  // Record Cash Outflow in Accounts
  const todayISO = new Date().toISOString().split("T")[0];
  recordFinancialTransaction({
    type: "Outflow",
    category: "Supplier Advance Payment",
    accountName: paymentMethod,
    description: `Advance payment to supplier ${target.name} (${target.code || target.id}): ${notes || "Advance payment"}`,
    amount,
    referenceNo,
    dateISO: todayISO,
  });

  return updatedSupplier;
}

export interface AdjustSupplierBalanceParams {
  supplierId: string;
  adjustmentType: "increase" | "decrease" | "set_opening";
  adjustmentAmount: number;
  reason: string;
}

export function adjustSupplierBalance(params: AdjustSupplierBalanceParams): Supplier | null {
  const { supplierId, adjustmentType, adjustmentAmount, reason } = params;
  const suppliers = loadStoredSuppliers();
  const target = suppliers.find((s) => s.id === supplierId || s.code === supplierId);
  if (!target) return null;

  let newOpening = target.openingBalance || 0;
  if (adjustmentType === "set_opening") {
    newOpening = adjustmentAmount;
  } else if (adjustmentType === "increase") {
    newOpening += adjustmentAmount;
  } else if (adjustmentType === "decrease") {
    newOpening = Math.max(0, newOpening - adjustmentAmount);
  }

  const updatedSupplier: Supplier = {
    ...target,
    openingBalance: newOpening,
  };

  updateStoredSupplier(updatedSupplier);

  const todayISO = new Date().toISOString().split("T")[0];
  recordFinancialTransaction({
    type: adjustmentType === "increase" ? "Outflow" : "Inflow",
    category: "Opening Balance Adjustment",
    description: `Supplier balance adjustment for ${target.name}: ${reason} (৳${adjustmentAmount})`,
    amount: adjustmentAmount,
    referenceNo: `SUP-ADJ-${Date.now().toString().slice(-4)}`,
    dateISO: todayISO,
  });

  return updatedSupplier;
}

