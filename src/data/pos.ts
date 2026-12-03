import type { LucideIcon } from "lucide-react";
import { Banknote, Bike, Car, Cog, Droplet, FileText, Landmark, Smartphone, Wrench, Zap } from "lucide-react";
import type { ProductCategory } from "@/data/products";

export type CategoryFilter = "all" | ProductCategory;

export interface CategoryTab {
  id: CategoryFilter;
  label: string;
  icon: LucideIcon | null;
}

export const categoryTabs: CategoryTab[] = [
  { id: "all", label: "All Products", icon: null },
  { id: "Bike Parts", label: "Bike Parts", icon: Bike },
  { id: "Automobile Parts", label: "Automobile Parts", icon: Car },
  { id: "Engine Parts", label: "Engine Parts", icon: Cog },
  { id: "Electrical Parts", label: "Electrical Parts", icon: Zap },
  { id: "Body Parts", label: "Body Parts", icon: Wrench },
  { id: "Lubricants", label: "Lubricants", icon: Droplet },
  { id: "Accessories", label: "Accessories", icon: Wrench },
];

export interface Customer {
  id: string;
  name: string;
  phone?: string;
  customerId?: string;
  group?: string;
  location?: string;
  type?: string;
  advanceBalance?: number;
  specialContractPrices?: Record<string, number>;
  wholesaleDiscountPercent?: number;
}

export const customers: Customer[] = [
  { id: "walk-in", customerId: "CUS-000", name: "Walk-in Customer", phone: "", type: "Retail Customer" },
  { id: "cus-001", customerId: "CUS-001", name: "Rahim Autos", phone: "01712-345678", group: "Workshop", location: "Dhaka", type: "Retail Customer" },
  { id: "cus-002", customerId: "CUS-002", name: "Karim Bike Parts", phone: "01823-456789", group: "Retailer", location: "Dhaka", type: "Wholesale Customer", specialContractPrices: { "bp-001": 675, "of-002": 410 } },
  { id: "cus-003", customerId: "CUS-003", name: "Sohan Motors", phone: "01911-223344", group: "Workshop", location: "Dhaka", type: "Retail Customer" },
  { id: "cus-004", customerId: "CUS-004", name: "Mizan Auto", phone: "01798-765432", group: "Distributor", location: "Dhaka", type: "Dealer / Distributor", specialContractPrices: { "bp-001": 630, "cb-004": 4950 } },
  { id: "cus-005", customerId: "CUS-005", name: "Alif Enterprise", phone: "01845-667788", group: "Retailer", location: "Gazipur", type: "Wholesale Customer" },
  { id: "cus-006", customerId: "CUS-006", name: "Tarek Auto Parts", phone: "01671-998877", group: "Distributor", location: "Chattogram", type: "Dealer / Distributor" },
  { id: "c-rahul-motors", customerId: "CUS-006", name: "Rahul Motors", phone: "01711-223344", group: "Workshop", location: "Dhaka", type: "Retail Customer" },
  { id: "c-speed-bike-care", customerId: "CUS-007", name: "Speed Bike Care", phone: "01822-334455", group: "Retailer", location: "Dhaka", type: "Wholesale Customer" },
  { id: "c-metro-auto-parts", customerId: "CUS-008", name: "Metro Auto Parts", phone: "01933-445566", group: "Retailer", location: "Dhaka", type: "Retail Customer" },
  { id: "c-khan-auto-works", customerId: "CUS-009", name: "Khan Auto Works", phone: "01644-556677", group: "Workshop", location: "Dhaka", type: "Retail Customer" },
];

export type PaymentMethodId = "cash" | "bkash" | "nagad" | "bank" | "due";

export interface PaymentMethodOption {
  id: PaymentMethodId;
  label: string;
  icon: LucideIcon;
}

export const paymentMethods: PaymentMethodOption[] = [
  { id: "cash", label: "Cash", icon: Banknote },
  { id: "bkash", label: "bKash", icon: Smartphone },
  { id: "nagad", label: "Nagad", icon: Smartphone },
  { id: "bank", label: "Bank", icon: Landmark },
  { id: "due", label: "Due", icon: FileText },
];

export type DiscountMode = "percent" | "flat";

export interface InitialCartLine {
  productId: string;
  quantity: number;
}

export const initialCartLines: InitialCartLine[] = [
  { productId: "bp-001", quantity: 2 },
  { productId: "of-002", quantity: 1 },
  { productId: "eo-005", quantity: 1 },
  { productId: "sp-003", quantity: 4 },
];
