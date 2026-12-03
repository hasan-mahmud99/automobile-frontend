import type { LucideIcon } from "lucide-react";
import { ShoppingCart, UserPlus, UserX, Users } from "lucide-react";
import type { OrderStatus } from "@/data/dashboard";
import { initialSalesInvoices, type SalesInvoice } from "@/data/sales";
import type { Trend } from "@/lib/trend";
import { formatNumber } from "@/lib/currency";

export type CustomerGroup = "Retailer" | "Workshop" | "Distributor" | "Corporate";

export const customerGroups: CustomerGroup[] = ["Retailer", "Workshop", "Distributor", "Corporate"];

export type CustomerType =
  | "Retail Customer"
  | "Wholesale Customer"
  | "Dealer / Distributor"
  | "Regular Customer"
  | "Walk-in Customer";

export const customerTypes: CustomerType[] = [
  "Retail Customer",
  "Wholesale Customer",
  "Dealer / Distributor",
];

export type PriceTier = "retail" | "wholesale" | "dealer";

export function getCustomerPriceTier(type?: string, group?: string): PriceTier {
  const t = (type || "").toLowerCase();
  const g = (group || "").toLowerCase();
  if (t.includes("dealer") || t.includes("distributor") || g === "distributor") return "dealer";
  if (t.includes("wholesale") || g === "corporate") return "wholesale";
  return "retail";
}

export type CustomerStatus = "Active" | "Inactive" | "Blocked";

export const customerStatuses: CustomerStatus[] = ["Active", "Inactive", "Blocked"];

export const paymentTermsOptions = ["Due on Receipt", "15 Days", "30 Days", "45 Days", "60 Days"];

export interface Customer {
  id: string;
  customerId: string;
  name: string;
  type: CustomerType;
  contactPerson: string;
  phone: string;
  email: string;
  group: CustomerGroup;
  location: string;
  totalPurchase: number;
  lastPurchaseDateISO: string;
  lastPurchase: string;
  status: CustomerStatus;
  avatarInitial: string;
  avatarClassName: string;
  nid?: string;
  dateOfBirth?: string;
  billingAddress?: string;
  shippingAddress?: string;
  creditLimit?: number;
  paymentTerms?: string;
  notes?: string;
  photoDataUrl?: string;
  advanceBalance?: number;
  openingBalance?: number;
  specialContractPrices?: Record<string, number>;
  wholesaleDiscountPercent?: number;
}

const avatarPalette = [
  "bg-indigo-100 text-indigo-700",
  "bg-blue-100 text-blue-700",
  "bg-teal-100 text-teal-700",
  "bg-rose-100 text-rose-700",
  "bg-amber-100 text-amber-700",
  "bg-cyan-100 text-cyan-700",
  "bg-emerald-100 text-emerald-700",
  "bg-red-100 text-red-700",
  "bg-slate-200 text-slate-600",
  "bg-slate-200 text-slate-500",
];

type CustomerSeed = Omit<Customer, "avatarInitial" | "avatarClassName">;

const customerSeeds: CustomerSeed[] = [
  {
    id: "cus-001",
    customerId: "CUS-001",
    name: "Rahim Autos",
    type: "Retail Customer",
    contactPerson: "Md. Rahim Uddin",
    phone: "01712-345678",
    email: "rahim@autos.com",
    group: "Workshop",
    location: "Dhaka",
    totalPurchase: 125500,
    lastPurchaseDateISO: "2024-11-24",
    lastPurchase: "24 Nov 2024",
    status: "Active",
    billingAddress: "House 12, Road 4, Tejgaon, Dhaka-1208, Bangladesh",
    creditLimit: 50000,
    paymentTerms: "30 Days",
  },
  {
    id: "cus-002",
    customerId: "CUS-002",
    name: "Karim Bike Parts",
    type: "Wholesale Customer",
    contactPerson: "Abdul Karim",
    phone: "01823-456789",
    email: "karim@bike.com",
    group: "Retailer",
    location: "Dhaka",
    totalPurchase: 340200,
    lastPurchaseDateISO: "2024-11-23",
    lastPurchase: "23 Nov 2024",
    status: "Active",
    billingAddress: "Mirpur, Dhaka, Bangladesh",
    creditLimit: 80000,
    paymentTerms: "15 Days",
    specialContractPrices: { "bp-001": 675, "of-002": 410 },
    wholesaleDiscountPercent: 2,
  },
  {
    id: "cus-003",
    customerId: "CUS-003",
    name: "Sohan Motors",
    type: "Retail Customer",
    contactPerson: "Md. Sohan Khan",
    phone: "01911-223344",
    email: "sohan@motors.com",
    group: "Workshop",
    location: "Dhaka",
    totalPurchase: 85300,
    lastPurchaseDateISO: "2024-11-22",
    lastPurchase: "22 Nov 2024",
    status: "Active",
    billingAddress: "Uttara, Dhaka, Bangladesh",
    creditLimit: 40000,
    paymentTerms: "Due on Receipt",
  },
  {
    id: "cus-004",
    customerId: "CUS-004",
    name: "Mizan Auto",
    type: "Dealer / Distributor",
    contactPerson: "Mizanur Rahman",
    phone: "01798-765432",
    email: "mizan@auto.com",
    group: "Distributor",
    location: "Dhaka",
    totalPurchase: 520100,
    lastPurchaseDateISO: "2024-11-20",
    lastPurchase: "20 Nov 2024",
    status: "Active",
    billingAddress: "Savar, Dhaka, Bangladesh",
    creditLimit: 150000,
    paymentTerms: "45 Days",
    specialContractPrices: { "bp-001": 630, "cb-004": 4950 },
    wholesaleDiscountPercent: 5,
  },
  {
    id: "cus-005",
    customerId: "CUS-005",
    name: "Alif Enterprise",
    type: "Wholesale Customer",
    contactPerson: "Alif Hossain",
    phone: "01845-667788",
    email: "alif@enterprise.com",
    group: "Retailer",
    location: "Gazipur",
    totalPurchase: 92450,
    lastPurchaseDateISO: "2024-11-19",
    lastPurchase: "19 Nov 2024",
    status: "Active",
    billingAddress: "Gazipur, Bangladesh",
    creditLimit: 30000,
    paymentTerms: "15 Days",
  },
  {
    id: "cus-006",
    customerId: "CUS-006",
    name: "Tarek Auto Parts",
    type: "Dealer / Distributor",
    contactPerson: "Tarek Ahmed",
    phone: "01671-998877",
    email: "tarek@auto.com",
    group: "Distributor",
    location: "Chattogram",
    totalPurchase: 45600,
    lastPurchaseDateISO: "2024-11-18",
    lastPurchase: "18 Nov 2024",
    status: "Active",
    billingAddress: "Chattogram, Bangladesh",
    creditLimit: 60000,
    paymentTerms: "30 Days",
  },
  {
    id: "cus-007",
    customerId: "CUS-007",
    name: "Friends Motors",
    type: "Regular Customer",
    contactPerson: "Jashim Uddin",
    phone: "01987-554433",
    email: "friends@motors.com",
    group: "Retailer",
    location: "Narayanganj",
    totalPurchase: 612300,
    lastPurchaseDateISO: "2024-11-17",
    lastPurchase: "17 Nov 2024",
    status: "Active",
    billingAddress: "Narayanganj, Bangladesh",
    creditLimit: 200000,
    paymentTerms: "60 Days",
  },
  {
    id: "cus-008",
    customerId: "CUS-008",
    name: "Rafiq Bike House",
    type: "Regular Customer",
    contactPerson: "Rafiqul Islam",
    phone: "01866-332211",
    email: "rafiq@bike.com",
    group: "Distributor",
    location: "Comilla",
    totalPurchase: 102750,
    lastPurchaseDateISO: "2024-11-16",
    lastPurchase: "16 Nov 2024",
    status: "Active",
    billingAddress: "Comilla, Bangladesh",
    creditLimit: 70000,
    paymentTerms: "30 Days",
  },
  {
    id: "cus-009",
    customerId: "CUS-009",
    name: "New Star Auto",
    type: "Regular Customer",
    contactPerson: "Nasir Uddin",
    phone: "01744-556677",
    email: "newstar@auto.com",
    group: "Retailer",
    location: "Bogura",
    totalPurchase: 78900,
    lastPurchaseDateISO: "2024-11-15",
    lastPurchase: "15 Nov 2024",
    status: "Inactive",
    billingAddress: "Bogura, Bangladesh",
    creditLimit: 35000,
    paymentTerms: "15 Days",
  },
  {
    id: "cus-010",
    customerId: "CUS-010",
    name: "Walk-in Customer",
    type: "Walk-in Customer",
    contactPerson: "N/A",
    phone: "N/A",
    email: "N/A",
    group: "Retailer",
    location: "N/A",
    totalPurchase: 66300,
    lastPurchaseDateISO: "2024-11-14",
    lastPurchase: "14 Nov 2024",
    status: "Active",
    billingAddress: "N/A",
    creditLimit: 20000,
    paymentTerms: "Due on Receipt",
  },
];

export const initialCustomers: Customer[] = customerSeeds.map((customer, index) => ({
  ...customer,
  avatarInitial: customer.name.charAt(0).toUpperCase(),
  avatarClassName: avatarPalette[index % avatarPalette.length],
}));

export const customerLocations: string[] = Array.from(
  new Set(initialCustomers.map((customer) => customer.location).filter((location) => location !== "N/A")),
);

export const totalCustomerCount = 128;
export const totalCustomerPages = 13;

export const CUSTOMERS_STORAGE_KEY = "erp_customers_store";

export function loadStoredCustomers(): Customer[] {
  if (typeof window === "undefined") return initialCustomers;
  try {
    const raw = localStorage.getItem(CUSTOMERS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(CUSTOMERS_STORAGE_KEY, JSON.stringify(initialCustomers));
      return initialCustomers;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return initialCustomers;
    }

    // Track seen IDs and renumber any exact duplicates (e.g. if two customers got CUS-011)
    const seenCodes = new Set<string>();
    let maxFoundNumber = 10;

    // First pass to discover highest existing numeric suffix
    parsed.forEach((c: any) => {
      const code = c.customerId || "";
      const digits = code.replace(/\D/g, "");
      const val = digits ? parseInt(digits, 10) : 0;
      if (val > maxFoundNumber) maxFoundNumber = val;
    });

    const mapped = parsed.map((c: any, index: number) => {
      let code = (c.customerId || "").trim();
      const lower = code.toLowerCase();

      if (!code || seenCodes.has(lower)) {
        maxFoundNumber += 1;
        code = `CUS-${String(maxFoundNumber).padStart(3, "0")}`;
      }
      seenCodes.add(code.toLowerCase());

      return {
        ...c,
        customerId: code,
        avatarInitial: c.avatarInitial || (c.name ? c.name.charAt(0).toUpperCase() : "C"),
        avatarClassName: c.avatarClassName || avatarPalette[index % avatarPalette.length],
        type: c.type || "Regular Customer",
        group: c.group || "Retailer",
        status: c.status || "Active",
        totalPurchase: typeof c.totalPurchase === "number" ? c.totalPurchase : 0,
        location: c.location || "Dhaka",
        lastPurchaseDateISO: c.lastPurchaseDateISO || new Date().toISOString().split("T")[0],
        lastPurchase: c.lastPurchase || "N/A",
      };
    });

    return mapped;
  } catch (err) {
    console.error("Failed to load stored customers:", err);
    return initialCustomers;
  }
}

export function saveStoredCustomers(customers: Customer[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(CUSTOMERS_STORAGE_KEY, JSON.stringify(customers));
    window.dispatchEvent(new CustomEvent("erp_customers_updated", { detail: customers }));
  } catch (err) {
    console.error("Failed to save stored customers:", err);
  }
}

export function addStoredCustomer(newCustomer: Customer): Customer[] {
  const current = loadStoredCustomers();
  // Ensure customer ID is not already used
  let finalId = newCustomer.customerId;
  if (current.some((c) => c.customerId.toLowerCase() === finalId.toLowerCase())) {
    finalId = getNextCustomerId(current);
  }
  const toAdd = { ...newCustomer, customerId: finalId };
  const updated = [toAdd, ...current];
  saveStoredCustomers(updated);
  return updated;
}

export function updateStoredCustomer(updatedCustomer: Customer): Customer[] {
  const current = loadStoredCustomers();
  const updated = current.map((c) =>
    c.id === updatedCustomer.id || c.customerId === updatedCustomer.customerId
      ? { ...c, ...updatedCustomer }
      : c,
  );
  saveStoredCustomers(updated);
  return updated;
}

export function deleteStoredCustomer(customerIdOrId: string): Customer[] {
  const current = loadStoredCustomers();
  const updated = current.filter(
    (c) => c.id !== customerIdOrId && c.customerId !== customerIdOrId,
  );
  saveStoredCustomers(updated);
  return updated;
}

export function getNextCustomerId(list?: Customer[]): string {
  const source = list && list.length > 0 ? list : (typeof window !== "undefined" ? loadStoredCustomers() : initialCustomers);
  const maxNumber = source.reduce((max, customer) => {
    if (!customer?.customerId) return max;
    const digits = customer.customerId.replace(/\D/g, "");
    const value = digits ? parseInt(digits, 10) : 0;
    return Math.max(max, isNaN(value) ? 0 : value);
  }, 0);
  return `CUS-${String(maxNumber + 1).padStart(3, "0")}`;
}

export function recordCustomerSale(
  customerName: string,
  customerPhone?: string,
  saleAmount: number = 0,
): Customer {
  const current = loadStoredCustomers();
  const todayISO = new Date().toISOString().split("T")[0];
  const todayLabel = new Date().toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const amount = Math.round(saleAmount || 0);

  const cleanName = customerName.trim();
  const cleanPhone = (customerPhone || "").trim();

  const existingIndex = current.findIndex(
    (c) =>
      c.name.toLowerCase() === cleanName.toLowerCase() ||
      (cleanPhone && cleanPhone !== "N/A" && c.phone === cleanPhone),
  );

  if (existingIndex !== -1) {
    const existing = current[existingIndex];
    const updatedCustomer: Customer = {
      ...existing,
      totalPurchase: (existing.totalPurchase || 0) + amount,
      lastPurchaseDateISO: todayISO,
      lastPurchase: todayLabel,
      phone: cleanPhone && cleanPhone !== "N/A" ? cleanPhone : existing.phone,
      status: "Active",
    };
    current[existingIndex] = updatedCustomer;
    saveStoredCustomers(current);
    return updatedCustomer;
  }

  // Create new customer record
  const nextCid = getNextCustomerId(current);
  const newCustomer: Customer = {
    id: `cus-${Date.now()}`,
    customerId: nextCid,
    name: cleanName,
    type: "Regular Customer",
    contactPerson: cleanName,
    phone: cleanPhone || "N/A",
    email: `${cleanName.toLowerCase().replace(/[^a-z0-9]/g, "") || "customer"}@example.com`,
    group: "Retailer",
    location: "Dhaka",
    totalPurchase: amount,
    lastPurchaseDateISO: todayISO,
    lastPurchase: todayLabel,
    status: "Active",
    avatarInitial: cleanName.charAt(0).toUpperCase() || "C",
    avatarClassName: avatarPalette[current.length % avatarPalette.length],
  };

  const updated = [newCustomer, ...current];
  saveStoredCustomers(updated);
  return newCustomer;
}

export interface CustomerStat {
  id: string;
  label: string;
  value: string;
  icon: LucideIcon;
  iconClassName: string;
  trend: Trend;
}

export const customerStats: CustomerStat[] = [
  {
    id: "total-customers",
    label: "Total Customers",
    value: formatNumber(totalCustomerCount),
    icon: Users,
    iconClassName: "bg-violet-500 text-white",
    trend: { direction: "up", value: "+12%", sentiment: "good" },
  },
  {
    id: "active-customers",
    label: "Active Customers",
    value: formatNumber(112),
    icon: ShoppingCart,
    iconClassName: "bg-emerald-500 text-white",
    trend: { direction: "up", value: "+8%", sentiment: "good" },
  },
  {
    id: "new-customers",
    label: "New Customers",
    value: formatNumber(6),
    icon: UserPlus,
    iconClassName: "bg-orange-500 text-white",
    trend: { direction: "up", value: "+2%", sentiment: "good" },
  },
  {
    id: "inactive-customers",
    label: "Inactive Customers",
    value: formatNumber(16),
    icon: UserX,
    iconClassName: "bg-rose-500 text-white",
    trend: { direction: "down", value: "-3%", sentiment: "bad" },
  },
];

export interface PurchaseHistoryRow {
  invoiceNo: string;
  date: string;
  items: number;
  totalAmount: number;
  status: OrderStatus;
}

function formatDisplayDate(date: Date): string {
  return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

function generateOlderPurchaseRows(anchor: SalesInvoice, isInactive: boolean): PurchaseHistoryRow[] {
  const anchorDate = new Date(anchor.dateISO);

  return Array.from({ length: 4 }, (_, index) => {
    const step = index + 1;
    const serial = anchor.serial + step * 7;
    const date = new Date(anchorDate);
    date.setDate(date.getDate() - step * 8);
    const items = ((serial + step) % 5) + 1;
    const totalAmount = 900 + ((serial * 43 + step * 271) % 5200);
    const status: OrderStatus = isInactive && step === 2 ? "Due" : "Paid";

    return {
      invoiceNo: `SL-${String(Math.max(116 - serial, 1)).padStart(6, "0")}`,
      date: formatDisplayDate(date),
      items,
      totalAmount,
      status,
    };
  });
}

function buildRecentPurchases(customerName: string, isInactive: boolean): PurchaseHistoryRow[] {
  const anchor = initialSalesInvoices.find((invoice) => invoice.customer === customerName);
  if (!anchor) return [];

  const anchorRow: PurchaseHistoryRow = {
    invoiceNo: anchor.invoiceNo,
    date: anchor.date,
    items: anchor.items,
    totalAmount: anchor.totalAmount,
    status: anchor.status,
  };

  return [anchorRow, ...generateOlderPurchaseRows(anchor, isInactive)];
}

export interface CustomerDetailExtra {
  billingLine1: string;
  customerSince: string;
  totalOrders: number;
  dueAmount: number;
  recentPurchases: PurchaseHistoryRow[];
}

const customerDetailExtras: Record<string, Omit<CustomerDetailExtra, "recentPurchases">> = {
  "cus-001": { billingLine1: "Tejgaon, Dhaka-1208", customerSince: "12 Jan 2023", totalOrders: 12, dueAmount: 8450 },
  "cus-002": { billingLine1: "Mirpur, Dhaka", customerSince: "05 Mar 2023", totalOrders: 9, dueAmount: 0 },
  "cus-003": { billingLine1: "Uttara, Dhaka", customerSince: "18 Feb 2023", totalOrders: 7, dueAmount: 1200 },
  "cus-004": { billingLine1: "Savar, Dhaka", customerSince: "22 Apr 2023", totalOrders: 18, dueAmount: 3450 },
  "cus-005": { billingLine1: "Gazipur", customerSince: "10 May 2023", totalOrders: 5, dueAmount: 0 },
  "cus-006": { billingLine1: "Chattogram", customerSince: "30 Jan 2023", totalOrders: 11, dueAmount: 2100 },
  "cus-007": { billingLine1: "Narayanganj", customerSince: "14 Jun 2023", totalOrders: 6, dueAmount: 450 },
  "cus-008": { billingLine1: "Comilla", customerSince: "02 Jul 2023", totalOrders: 14, dueAmount: 0 },
  "cus-009": { billingLine1: "Bogura", customerSince: "25 Aug 2023", totalOrders: 8, dueAmount: 5600 },
  "cus-010": { billingLine1: "N/A", customerSince: "N/A", totalOrders: 15, dueAmount: 0 },
};

const rahimRecentPurchases: PurchaseHistoryRow[] = [
  { invoiceNo: "SL-000125", date: "24 Nov 2024", items: 3, totalAmount: 2450, status: "Paid" },
  { invoiceNo: "SL-000118", date: "18 Nov 2024", items: 5, totalAmount: 5620, status: "Paid" },
  { invoiceNo: "SL-000110", date: "12 Nov 2024", items: 2, totalAmount: 1800, status: "Paid" },
  { invoiceNo: "SL-000105", date: "05 Nov 2024", items: 4, totalAmount: 6840, status: "Due" },
  { invoiceNo: "SL-000098", date: "28 Oct 2024", items: 3, totalAmount: 3920, status: "Paid" },
];

export interface CustomerDetail {
  customer: Customer;
  billingLine1: string;
  customerSince: string;
  totalOrders: number;
  dueAmount: number;
  paidAmount: number;
  advanceBalance?: number;
  openingBalance?: number;
  recentPurchases: PurchaseHistoryRow[];
}

export function computeCustomerStats(customers: Customer[]): CustomerStat[] {
  const baseTotal = 128;
  const baseActive = 112;
  const baseNew = 6;
  const baseInactive = 16;

  const addedCount = Math.max(0, customers.length - initialCustomers.length);

  const activeCount = customers.filter((c) => c.status === "Active").length;
  const initActiveCount = initialCustomers.filter((c) => c.status === "Active").length;
  const activeDelta = activeCount - initActiveCount;

  const inactiveCount = customers.filter((c) => c.status === "Inactive").length;
  const initInactiveCount = initialCustomers.filter((c) => c.status === "Inactive").length;
  const inactiveDelta = inactiveCount - initInactiveCount;

  const total = Math.max(customers.length, baseTotal + addedCount);
  const active = Math.max(activeCount, baseActive + activeDelta);
  const newCustomers = baseNew + addedCount;
  const inactive = Math.max(inactiveCount, baseInactive + inactiveDelta);

  return [
    {
      id: "total-customers",
      label: "Total Customers",
      value: formatNumber(total),
      icon: Users,
      iconClassName: "bg-violet-500 text-white",
      trend: { direction: "up", value: "+12%", sentiment: "good" },
    },
    {
      id: "active-customers",
      label: "Active Customers",
      value: formatNumber(active),
      icon: ShoppingCart,
      iconClassName: "bg-emerald-500 text-white",
      trend: { direction: "up", value: "+8%", sentiment: "good" },
    },
    {
      id: "new-customers",
      label: "New Customers",
      value: formatNumber(newCustomers),
      icon: UserPlus,
      iconClassName: "bg-orange-500 text-white",
      trend: { direction: "up", value: "+2%", sentiment: "good" },
    },
    {
      id: "inactive-customers",
      label: "Inactive Customers",
      value: formatNumber(inactive),
      icon: UserX,
      iconClassName: "bg-rose-500 text-white",
      trend: { direction: "down", value: "-3%", sentiment: "bad" },
    },
  ];
}

export function getCustomerDetail(customerId: string, customList?: Customer[]): CustomerDetail | null {
  const source =
    customList && customList.length > 0
      ? customList
      : typeof window !== "undefined"
      ? loadStoredCustomers()
      : initialCustomers;

  const normalized = customerId.toLowerCase();
  const customer = source.find(
    (item) => item.customerId.toLowerCase() === normalized || item.id.toLowerCase() === normalized,
  );
  if (!customer) return null;

  const extra = customerDetailExtras[customer.id];
  if (!extra) {
    return {
      customer,
      billingLine1: customer.billingAddress || customer.location || "Tejgaon, Dhaka",
      customerSince: "Today",
      totalOrders: 0,
      dueAmount: 0,
      paidAmount: customer.totalPurchase || 0,
      advanceBalance: customer.advanceBalance || 0,
      openingBalance: customer.openingBalance || 0,
      recentPurchases: [],
    };
  }

  return {
    customer,
    billingLine1: extra.billingLine1,
    customerSince: extra.customerSince,
    totalOrders: extra.totalOrders,
    dueAmount: extra.dueAmount,
    paidAmount: customer.totalPurchase - extra.dueAmount,
    advanceBalance: customer.advanceBalance || 0,
    openingBalance: customer.openingBalance || 0,
    recentPurchases:
      customer.id === "cus-001" ? rahimRecentPurchases : buildRecentPurchases(customer.name, customer.status === "Inactive"),
  };
}

