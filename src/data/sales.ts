import type { LucideIcon } from "lucide-react";
import { CircleDollarSign, FileText, ShoppingCart, User } from "lucide-react";
import { paymentMethods, type PaymentMethodId, type PaymentMethodOption } from "@/data/pos";
import type { OrderStatus } from "@/data/dashboard";
import { initialProducts, loadStoredProducts, type Product } from "@/data/products";
import type { Trend } from "@/lib/trend";
import { formatCurrency } from "@/lib/currency";

export interface SalesStat {
  id: string;
  label: string;
  value: string;
  icon: LucideIcon;
  iconClassName: string;
  trend: Trend;
}

export const salesStats: SalesStat[] = [
  {
    id: "total-sales",
    label: "Total Sales (This Month)",
    value: formatCurrency(125450),
    icon: ShoppingCart,
    iconClassName: "bg-emerald-500 text-white",
    trend: { direction: "up", value: "+12%", sentiment: "good" },
  },
  {
    id: "total-invoices",
    label: "Total Invoices",
    value: "320",
    icon: FileText,
    iconClassName: "bg-blue-500 text-white",
    trend: { direction: "up", value: "+8%", sentiment: "good" },
  },
  {
    id: "total-customers",
    label: "Total Customers",
    value: "185",
    icon: User,
    iconClassName: "bg-amber-500 text-white",
    trend: { direction: "up", value: "+5%", sentiment: "good" },
  },
  {
    id: "average-sale-value",
    label: "Average Sale Value",
    value: formatCurrency(392),
    icon: CircleDollarSign,
    iconClassName: "bg-violet-500 text-white",
    trend: { direction: "up", value: "+10%", sentiment: "good" },
  },
];

export const salesPaymentMethods: PaymentMethodOption[] = paymentMethods.filter(
  (method) => method.id !== "due",
);

export type SalesChannel = "Retail" | "Wholesale" | "Dealer";

export interface SalesInvoice {
  id: string;
  serial: number;
  invoiceNo: string;
  dateISO: string;
  date: string;
  time: string;
  customer: string;
  customerPhone?: string;
  customerAddress?: string;
  customerType?: string;
  salesChannel?: SalesChannel;
  items: number;
  totalAmount: number;
  paid: number;
  due: number;
  discountAmount?: number;
  specialDiscount?: number;
  managerOverride?: boolean;
  taxAmount?: number;
  salesman?: string;
  paymentMethod: PaymentMethodId;
  status: OrderStatus;
  notes?: string;
  lines?: SalesInvoiceLineItem[];
}

export const initialSalesInvoices: SalesInvoice[] = [
  { id: "sl1", serial: 125, invoiceNo: "SL-000125", dateISO: "2024-11-24", date: "24 Nov 2024", time: "10:45 AM", customer: "Rahim Autos", salesChannel: "Retail", customerType: "Retail Customer", salesman: "Hasan Mahmud", items: 3, totalAmount: 2450, paid: 2450, due: 0, discountAmount: 50, paymentMethod: "cash", status: "Paid" },
  { id: "sl2", serial: 124, invoiceNo: "SL-000124", dateISO: "2024-11-24", date: "24 Nov 2024", time: "09:20 AM", customer: "Karim Bike Parts", salesChannel: "Wholesale", customerType: "Wholesale Customer", salesman: "Hasan Mahmud", items: 15, totalAmount: 14200, paid: 10000, due: 4200, discountAmount: 450, specialDiscount: 200, paymentMethod: "bkash", status: "Due" },
  { id: "sl3", serial: 123, invoiceNo: "SL-000123", dateISO: "2024-11-23", date: "23 Nov 2024", time: "06:15 PM", customer: "Walk-in Customer", salesChannel: "Retail", customerType: "Retail Customer", salesman: "Rafiq Islam", items: 2, totalAmount: 1180, paid: 1000, due: 180, paymentMethod: "nagad", status: "Due" },
  { id: "sl4", serial: 122, invoiceNo: "SL-000122", dateISO: "2024-11-23", date: "23 Nov 2024", time: "03:40 PM", customer: "Sohan Motors", salesChannel: "Retail", customerType: "Retail Customer", salesman: "Rafiq Islam", items: 4, totalAmount: 2960, paid: 2960, due: 0, paymentMethod: "bank", status: "Paid" },
  { id: "sl5", serial: 121, invoiceNo: "SL-000121", dateISO: "2024-11-22", date: "22 Nov 2024", time: "11:22 AM", customer: "Mizan Auto", salesChannel: "Dealer", customerType: "Dealer / Distributor", salesman: "Hasan Mahmud", items: 32, totalAmount: 28500, paid: 28500, due: 0, discountAmount: 1200, specialDiscount: 500, managerOverride: true, paymentMethod: "cash", status: "Paid" },
  { id: "sl6", serial: 120, invoiceNo: "SL-000120", dateISO: "2024-11-22", date: "22 Nov 2024", time: "10:10 AM", customer: "Alif Enterprise", salesChannel: "Wholesale", customerType: "Wholesale Customer", salesman: "Karim Mia", items: 18, totalAmount: 16500, paid: 12000, due: 4500, discountAmount: 300, paymentMethod: "bkash", status: "Due" },
  { id: "sl7", serial: 119, invoiceNo: "SL-000119", dateISO: "2024-11-21", date: "21 Nov 2024", time: "05:30 PM", customer: "Tarek Auto Parts", salesChannel: "Dealer", customerType: "Dealer / Distributor", salesman: "Hasan Mahmud", items: 24, totalAmount: 22400, paid: 22400, due: 0, discountAmount: 800, paymentMethod: "nagad", status: "Paid" },
  { id: "sl8", serial: 118, invoiceNo: "SL-000118", dateISO: "2024-11-21", date: "21 Nov 2024", time: "01:15 PM", customer: "Friends Motors", salesChannel: "Retail", customerType: "Retail Customer", salesman: "Rafiq Islam", items: 3, totalAmount: 1950, paid: 1500, due: 450, paymentMethod: "bank", status: "Due" },
  { id: "sl9", serial: 117, invoiceNo: "SL-000117", dateISO: "2024-11-20", date: "20 Nov 2024", time: "04:20 PM", customer: "Rafiq Bike House", salesChannel: "Wholesale", customerType: "Wholesale Customer", salesman: "Karim Mia", items: 12, totalAmount: 9600, paid: 9600, due: 0, discountAmount: 250, paymentMethod: "cash", status: "Paid" },
  { id: "sl10", serial: 116, invoiceNo: "SL-000116", dateISO: "2024-11-20", date: "20 Nov 2024", time: "11:05 AM", customer: "New Star Auto", salesChannel: "Retail", customerType: "Retail Customer", salesman: "Rafiq Islam", items: 2, totalAmount: 1400, paid: 1000, due: 400, paymentMethod: "bkash", status: "Due" },
];

export const totalInvoiceCount = 320;
export const totalInvoicePages = 32;

export const salesCustomerOptions = Array.from(
  new Set(initialSalesInvoices.map((invoice) => invoice.customer)),
).sort((a, b) => a.localeCompare(b));

export const defaultDateFrom = "2024-01-01";
export const defaultDateTo = new Date().toISOString().slice(0, 10);

export interface SalesInvoiceLineItem {
  id: string;
  product: Product;
  quantity: number;
  unitPrice: number;
  discount: number;
}

function lineTotal(line: SalesInvoiceLineItem): number {
  return Math.max(line.quantity * line.unitPrice - line.discount, 0);
}

function findProduct(id: string): Product {
  const allProds = typeof window !== "undefined" ? loadStoredProducts() : initialProducts;
  const product =
    allProds.find((item) => item.id === id || item.code.toLowerCase() === id.toLowerCase()) ||
    initialProducts.find((item) => item.id === id || item.code.toLowerCase() === id.toLowerCase());
  if (!product) {
    return initialProducts[0];
  }
  return product;
}

const fixedInvoiceLines: Record<string, SalesInvoiceLineItem[]> = {
  "SL-000125": [
    { id: "sl125-1", product: findProduct("bp-001"), quantity: 2, unitPrice: 700, discount: 0 },
    { id: "sl125-2", product: findProduct("of-002"), quantity: 1, unitPrice: 480, discount: 0 },
    { id: "sl125-3", product: findProduct("sp-003"), quantity: 2, unitPrice: 400, discount: 0 },
  ],
};

/**
 * Generated (non-fixed) invoices don't have a real historical item breakdown, so line
 * totals are fit to sum exactly to the invoice's known grand total (discount = 0),
 * rather than using today's catalog price and papering over the gap with a fake
 * discount — which produced absurd numbers (e.g. an 87% "discount") for invoices
 * whose target total was small relative to an expensive product's current price.
 */
function generateInvoiceLines(invoice: SalesInvoice): SalesInvoiceLineItem[] {
  if (invoice.lines && invoice.lines.length > 0) {
    return invoice.lines;
  }
  const fixed = fixedInvoiceLines[invoice.invoiceNo];
  if (fixed) return fixed;

  const lineCount = Math.max(invoice.items, 1);
  const target = invoice.totalAmount;

  const weights = Array.from({ length: lineCount }, (_, index) => 1 + ((invoice.serial + index * 5) % 3));
  const weightSum = weights.reduce((sum, weight) => sum + weight, 0);

  const lines: SalesInvoiceLineItem[] = weights.map((weight, index) => {
    const product = initialProducts[(invoice.serial + index) % initialProducts.length];
    const quantity = ((invoice.serial + index * 3) % 3) + 1;
    const plannedTotal = Math.max(Math.round((target * weight) / weightSum), quantity);

    return {
      id: `${invoice.invoiceNo}-${index + 1}`,
      product,
      quantity,
      unitPrice: Math.max(Math.round(plannedTotal / quantity), 1),
      discount: 0,
    };
  });

  // Rounding unitPrice to a whole number drifts the sum slightly from the target;
  // absorb most of that drift in the last line's unit price...
  const subtotalExceptLast = lines.slice(0, -1).reduce((sum, line) => sum + lineTotal(line), 0);
  const lastLine = lines[lines.length - 1];
  lastLine.unitPrice = Math.max(Math.round((target - subtotalExceptLast) / lastLine.quantity), 1);

  // ...and then close any remaining residual exactly: if the rounded unit price still
  // overshoots the target, absorb it as a small last-line discount; if it undershoots,
  // bump the unit price up (then re-check for a small overshoot from that bump). Either
  // way, subtotal - discount always equals the invoice's known grand total exactly.
  let rawSubtotal = lines.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0);
  if (rawSubtotal < target) {
    lastLine.unitPrice += Math.ceil((target - rawSubtotal) / lastLine.quantity);
    rawSubtotal = lines.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0);
  }
  lastLine.discount = Math.max(rawSubtotal - target, 0);

  return lines;
}

export const SALES_INVOICES_STORAGE_KEY = "automobile_erp_sales_invoices";

export function getStoredSalesInvoices(): SalesInvoice[] {
  if (typeof window === "undefined") {
    return initialSalesInvoices;
  }
  try {
    const raw = localStorage.getItem(SALES_INVOICES_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(SALES_INVOICES_STORAGE_KEY, JSON.stringify(initialSalesInvoices));
      return initialSalesInvoices;
    }
    const parsed = JSON.parse(raw) as SalesInvoice[];
    if (Array.isArray(parsed) && parsed.length > 0) {
      // Normalize serial from invoiceNo so numeric order is always preserved
      return parsed.map((inv) => {
        const num = parseInt(inv.invoiceNo?.replace(/\D/g, "") || "0", 10);
        if (!isNaN(num) && num > 0 && (inv.serial < 100 || !inv.serial)) {
          return { ...inv, serial: num };
        }
        return inv;
      });
    }
    return initialSalesInvoices;
  } catch (error) {
    console.error("Failed to load stored sales invoices:", error);
    return initialSalesInvoices;
  }
}

export function saveStoredSalesInvoices(invoices: SalesInvoice[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(SALES_INVOICES_STORAGE_KEY, JSON.stringify(invoices));
    window.dispatchEvent(new CustomEvent("salesUpdated", { detail: invoices }));
  } catch (error) {
    console.error("Failed to save stored sales invoices:", error);
  }
}

export function addStoredSalesInvoice(invoice: SalesInvoice): SalesInvoice[] {
  const current = getStoredSalesInvoices();
  const updated = [
    invoice,
    ...current.filter((inv) => inv.id !== invoice.id && inv.invoiceNo !== invoice.invoiceNo),
  ];
  saveStoredSalesInvoices(updated);
  return updated;
}

export function deleteStoredSalesInvoice(id: string): SalesInvoice[] {
  const current = getStoredSalesInvoices();
  const updated = current.filter((inv) => inv.id !== id);
  saveStoredSalesInvoices(updated);
  return updated;
}

export interface InvoiceDetail {
  invoice: SalesInvoice;
  lines: SalesInvoiceLineItem[];
  subtotal: number;
  discountAmount: number;
  vatAmount: number;
  grandTotal: number;
}

export function getInvoiceDetailForRecord(invoice: SalesInvoice): InvoiceDetail {
  const lines = invoice.lines && invoice.lines.length > 0 ? invoice.lines : generateInvoiceLines(invoice);
  const subtotal = lines.reduce((sum, line) => sum + lineTotal(line), 0);
  const grandTotal = invoice.totalAmount;
  const discountAmount = Math.max(subtotal - grandTotal, 0);
  const vatAmount = 0;

  return { invoice, lines, subtotal, discountAmount, vatAmount, grandTotal };
}

export function getInvoiceDetail(invoiceNo: string): InvoiceDetail | null {
  const stored = typeof window !== "undefined" ? getStoredSalesInvoices() : initialSalesInvoices;
  const invoice =
    stored.find((item) => item.invoiceNo === invoiceNo) ||
    initialSalesInvoices.find((item) => item.invoiceNo === invoiceNo);
  if (!invoice) return null;

  return getInvoiceDetailForRecord(invoice);
}

export interface CustomerProfile {
  name: string;
  phone?: string;
  address?: string;
  customerType: string;
  totalPurchase: number;
  previousDue: number;
}

export const customerProfiles: Record<string, CustomerProfile> = {
  "Rahim Autos": {
    name: "Rahim Autos",
    phone: "01712-345678",
    address: "Tejgaon, Dhaka",
    customerType: "Regular customer",
    totalPurchase: 45620,
    previousDue: 0,
  },
  "Karim Bike Parts": {
    name: "Karim Bike Parts",
    phone: "01813-234567",
    address: "Mirpur, Dhaka",
    customerType: "Regular customer",
    totalPurchase: 28400,
    previousDue: 0,
  },
  "Walk-in Customer": {
    name: "Walk-in Customer",
    customerType: "Walk-in customer",
    totalPurchase: 0,
    previousDue: 0,
  },
  "Sohan Motors": {
    name: "Sohan Motors",
    phone: "01914-345678",
    address: "Uttara, Dhaka",
    customerType: "Regular customer",
    totalPurchase: 32100,
    previousDue: 0,
  },
  "Mizan Auto": {
    name: "Mizan Auto",
    phone: "01615-456789",
    address: "Savar, Dhaka",
    customerType: "Regular customer",
    totalPurchase: 12300,
    previousDue: 0,
  },
  "Alif Enterprise": {
    name: "Alif Enterprise",
    phone: "01716-567890",
    address: "Gazipur",
    customerType: "Regular customer",
    totalPurchase: 51200,
    previousDue: 0,
  },
  "Tarek Auto Parts": {
    name: "Tarek Auto Parts",
    phone: "01817-678901",
    address: "Chattogram",
    customerType: "Regular customer",
    totalPurchase: 67800,
    previousDue: 0,
  },
  "Friends Motors": {
    name: "Friends Motors",
    phone: "01918-789012",
    address: "Narayanganj",
    customerType: "Regular customer",
    totalPurchase: 19500,
    previousDue: 0,
  },
  "Rafiq Bike House": {
    name: "Rafiq Bike House",
    phone: "01619-890123",
    address: "Comilla",
    customerType: "Regular customer",
    totalPurchase: 24700,
    previousDue: 0,
  },
  "New Star Auto": {
    name: "New Star Auto",
    phone: "01720-901234",
    address: "Bogura",
    customerType: "Regular customer",
    totalPurchase: 8900,
    previousDue: 0,
  },
};

export function getCustomerProfile(name: string, phone?: string): CustomerProfile {
  const profile = customerProfiles[name];
  if (profile) {
    if (phone && !profile.phone) {
      return { ...profile, phone };
    }
    return profile;
  }
  return {
    name,
    phone: phone || undefined,
    customerType: "Regular customer",
    totalPurchase: 0,
    previousDue: 0,
  };
}

export interface ShopInfo {
  name: string;
  tagline: string;
  address: string;
  phone: string;
  email: string;
}

export const shopInfo: ShopInfo = {
  name: "PartsPro",
  tagline: "Bike & Automobile Parts",
  address: "Shop No. 12, Tejgaon, Dhaka-1208",
  phone: "01712-345678",
  email: "info@partspro.com",
};
