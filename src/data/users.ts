import {
  ShieldCheck,
  Shield,
  UserCheck,
  User as UserIcon,
  ShoppingBag,
  Package,
  FileText,
  DollarSign,
  Users,
  Settings,
  Truck,
  RotateCcw,
  Wallet,
  Calculator,
} from "lucide-react";
import {
  type UserAccount,
  type UserRole,
  type PermissionKey,
  ALL_PERMISSIONS,
  ALL_PERMISSION_KEYS,
  DEFAULT_ROLE_PERMISSIONS,
  getDefaultPermissionsForRole,
} from "@/lib/auth";

export const USER_ROLES: UserRole[] = [
  "Admin",
  "Manager",
  "Salesman",
  "Accountant",
  "Store Manager",
  "Sales Executive",
  "Inventory Specialist",
  "Custom",
];

export interface RoleConfig {
  role: UserRole;
  shortCode: string;
  badgeBg: string;
  badgeText: string;
  cardBorder: string;
  cardBg: string;
  avatarBg: string;
  avatarText: string;
  description: string;
  bnDescription: string;
  permissions: {
    name: string;
    description: string;
    icon: typeof ShieldCheck;
  }[];
}

export const ROLE_CONFIGS: Record<UserRole, RoleConfig> = {
  Admin: {
    role: "Admin",
    shortCode: "AD",
    badgeBg: "bg-purple-100",
    badgeText: "text-purple-700",
    cardBorder: "border-purple-200",
    cardBg: "bg-purple-50/60",
    avatarBg: "bg-purple-100",
    avatarText: "text-purple-700",
    description:
      "Full system owner with unrestricted access across all ERP modules, settings, financial ledgers, and user management.",
    bnDescription: "সম্পূর্ণ সিস্টেম নিয়ন্ত্রণ, সব মডিউল ও ইউজার ব্যবস্থাপনার পূর্ণ ক্ষমতা।",
    permissions: [
      { name: "Full System Control", description: "All administrative privileges & settings", icon: ShieldCheck },
      { name: "Financial & Ledgers", description: "Daily cash book, ledgers & audit trails", icon: DollarSign },
      { name: "User & Role Management", description: "Add, edit, assign permissions & deactivation", icon: Users },
      { name: "Sales & POS Invoicing", description: "POS counter, invoices, delete & returns", icon: ShoppingBag },
      { name: "Purchases & Suppliers", description: "Vendor POs, bills and GRN records", icon: Truck },
      { name: "Inventory Management", description: "Stock transfers, adjustments and audits", icon: Package },
      { name: "Reports & Analytics", description: "Sales, purchase, profit/loss & balance sheet", icon: FileText },
      { name: "System Settings", description: "Store profile, VAT rates and backups", icon: Settings },
    ],
  },
  Administrator: {
    role: "Administrator",
    shortCode: "AD",
    badgeBg: "bg-purple-100",
    badgeText: "text-purple-700",
    cardBorder: "border-purple-200",
    cardBg: "bg-purple-50/60",
    avatarBg: "bg-purple-100",
    avatarText: "text-purple-700",
    description:
      "Full system owner with unrestricted access across all ERP modules, settings, and financial ledgers.",
    bnDescription: "সম্পূর্ণ সিস্টেম নিয়ন্ত্রণ এবং সব মডিউলে প্রবেশাধিকার।",
    permissions: [
      { name: "Full System Control", description: "All administrative privileges", icon: ShieldCheck },
      { name: "Financial & Ledgers", description: "Daily cash book, ledgers & audit trails", icon: DollarSign },
      { name: "User & Role Management", description: "Add, edit, deactivate & remove accounts", icon: Users },
      { name: "Sales & Invoicing", description: "POS, invoices, receipts and refunds", icon: ShoppingBag },
      { name: "Purchases & Suppliers", description: "Vendor POs, bills and GRN records", icon: Truck },
      { name: "Inventory Management", description: "Stock transfers, adjustments and audits", icon: Package },
      { name: "Reports & Analytics", description: "Sales, purchase and inventory performance", icon: FileText },
      { name: "System Settings", description: "Store profile, VAT rates and configurations", icon: Settings },
    ],
  },
  Manager: {
    role: "Manager",
    shortCode: "MG",
    badgeBg: "bg-emerald-100",
    badgeText: "text-emerald-700",
    cardBorder: "border-emerald-200",
    cardBg: "bg-emerald-50/60",
    avatarBg: "bg-emerald-100",
    avatarText: "text-emerald-700",
    description:
      "Operational supervisor: Sales, Purchase, Inventory, Customer, Supplier, Sales Return approval, and business reports.",
    bnDescription: "ব্যবসার দৈনন্দিন পরিচালনা: বিক্রয়, ক্রয়, স্টক, কাস্টমার, সাপ্লায়ার ও রিটার্ন অনুমোদন।",
    permissions: [
      { name: "Sales & Invoicing", description: "POS billing, sales orders & invoice management", icon: ShoppingBag },
      { name: "Sales Return Authorize", description: "Review and approve customer return refunds", icon: RotateCcw },
      { name: "Purchases & Vendor POs", description: "Create and authorize supplier orders", icon: Truck },
      { name: "Stock & Inventory Control", description: "Audit stock levels, alerts and adjustments", icon: Package },
      { name: "Customer & Supplier Ledgers", description: "Monitor accounts receivable & payable", icon: Users },
      { name: "Operational Reports", description: "View sales, purchase & inventory reports", icon: FileText },
    ],
  },
  "Store Manager": {
    role: "Store Manager",
    shortCode: "SM",
    badgeBg: "bg-emerald-100",
    badgeText: "text-emerald-700",
    cardBorder: "border-emerald-200",
    cardBg: "bg-emerald-50/60",
    avatarBg: "bg-emerald-100",
    avatarText: "text-emerald-700",
    description:
      "Can approve purchase orders, oversee inventory, monitor daily cashflow and accounts.",
    bnDescription: "স্টোর পরিচালনা ও তত্ত্বাবধান।",
    permissions: [
      { name: "Inventory Oversight", description: "Audit stock levels, alerts and adjustments", icon: Package },
      { name: "Purchase Order Approvals", description: "Create and authorize supplier orders", icon: Truck },
      { name: "Cashflow & Accounts Audit", description: "View daily transactions and balances", icon: DollarSign },
      { name: "Staff Operational Supervision", description: "Monitor sales shifts and registers", icon: Users },
      { name: "Business Reports", description: "View store performance summaries", icon: FileText },
    ],
  },
  Salesman: {
    role: "Salesman",
    shortCode: "SL",
    badgeBg: "bg-blue-100",
    badgeText: "text-blue-700",
    cardBorder: "border-blue-200",
    cardBg: "bg-blue-50/60",
    avatarBg: "bg-blue-100",
    avatarText: "text-blue-700",
    description:
      "POS counter sales, new invoice creation, customer records, and return requests filing. Cannot delete sales or access financial ledgers.",
    bnDescription: "পিওএস কাউন্টার, নতুন বিক্রয় তৈরি, কাস্টমার এন্ট্রি ও রিটার্ন আবেদন। ইনভয়েস মোছা বা অ্যাকাউন্টসে অ্যাক্সেস নেই।",
    permissions: [
      { name: "POS Counter Billing", description: "Scan products and checkout customer sales", icon: ShoppingBag },
      { name: "Sales Invoices Create", description: "Generate new customer bills and print receipts", icon: FileText },
      { name: "Customer Directory", description: "Search customers and add new buyer records", icon: Users },
      { name: "File Return Request", description: "Initiate product return tickets for manager review", icon: RotateCcw },
    ],
  },
  "Sales Executive": {
    role: "Sales Executive",
    shortCode: "SE",
    badgeBg: "bg-blue-100",
    badgeText: "text-blue-700",
    cardBorder: "border-blue-200",
    cardBg: "bg-blue-50/60",
    avatarBg: "bg-blue-100",
    avatarText: "text-blue-700",
    description:
      "Dedicated POS counter access, customer billing, receipt printing, and sales return filing.",
    bnDescription: "কাউন্টার বিক্রয় ও কাস্টমার বিলিং।",
    permissions: [
      { name: "POS Counter Billing", description: "Scan products and checkout customer sales", icon: ShoppingBag },
      { name: "Receipt & Invoice Printing", description: "Print standard POS and tax invoices", icon: FileText },
      { name: "Customer Directory", description: "Search customers, loyalty points and receivables", icon: Users },
      { name: "Sales Returns & Exchanges", description: "File item returns with manager signoff", icon: RotateCcw },
    ],
  },
  Accountant: {
    role: "Accountant",
    shortCode: "AC",
    badgeBg: "bg-amber-100",
    badgeText: "text-amber-800",
    cardBorder: "border-amber-200",
    cardBg: "bg-amber-50/60",
    avatarBg: "bg-amber-100",
    avatarText: "text-amber-800",
    description:
      "Accounts, cash drawer, bank balances, store expenses, customer due collection, general ledger, and Profit & Loss reports.",
    bnDescription: "অ্যাকাউন্টস, ক্যাশ বুক, ব্যাংক ব্যালেন্স, দোকান খরচ, বকেয়া কালেকশন ও লাভ-ক্ষতি হিসাব।",
    permissions: [
      { name: "Cash Book & Accounts", description: "Monitor drawer cash, bank accounts & fund transfers", icon: DollarSign },
      { name: "Expense Recording", description: "Log daily operational, utility & shop expenses", icon: Wallet },
      { name: "Customer Receivables & Dues", description: "Track outstanding balances & payment receipts", icon: Users },
      { name: "General Ledger Audit", description: "Double-entry journal vouchers and balances", icon: Calculator },
      { name: "Profit & Loss Reports", description: "Financial statements, income and net profits", icon: FileText },
    ],
  },
  "Inventory Specialist": {
    role: "Inventory Specialist",
    shortCode: "IS",
    badgeBg: "bg-teal-100",
    badgeText: "text-teal-700",
    cardBorder: "border-teal-200",
    cardBg: "bg-teal-50/60",
    avatarBg: "bg-teal-100",
    avatarText: "text-teal-700",
    description:
      "Stock intake, Goods Received (GRN), warehouse transfers, and physical count adjustments.",
    bnDescription: "গুদাম ও ইনভেন্টরি স্টক নিয়ন্ত্রণ।",
    permissions: [
      { name: "Goods Received (GRN)", description: "Log supplier delivery shipments", icon: Truck },
      { name: "Stock In / Intake", description: "Add units to warehouse inventory", icon: Package },
      { name: "Warehouse Transfers", description: "Dispatch and receive inter-branch transfers", icon: Package },
      { name: "Physical Stock Count", description: "Audit stock and log discrepancies", icon: FileText },
    ],
  },
  Custom: {
    role: "Custom",
    shortCode: "CR",
    badgeBg: "bg-slate-100",
    badgeText: "text-slate-700",
    cardBorder: "border-slate-200",
    cardBg: "bg-slate-50/60",
    avatarBg: "bg-slate-100",
    avatarText: "text-slate-700",
    description:
      "Custom role with individually selected permission checkboxes assigned by the Administrator.",
    bnDescription: "অ্যাডমিন কর্তৃক কাস্টমাইজড পারমিশন সেট।",
    permissions: [
      { name: "Tailored Permissions", description: "Custom privileges designated by Admin", icon: Shield },
    ],
  },
};

export const INITIAL_STAFF_USERS: UserAccount[] = [
  {
    id: "usr_admin",
    name: "Owner / Admin",
    email: "admin@partsbiz.com",
    phone: "+880 1711-001001",
    password: "demo1234",
    role: "Admin",
    status: "Active",
    createdAt: "2024-01-01T00:00:00.000Z",
    permissions: [...ALL_PERMISSION_KEYS],
  },
  {
    id: "usr_rahim",
    name: "Rahim (Manager)",
    email: "rahim@partsbiz.com",
    phone: "+880 1712-002002",
    password: "pass1234",
    role: "Manager",
    status: "Active",
    createdAt: "2024-02-15T00:00:00.000Z",
    permissions: [...DEFAULT_ROLE_PERMISSIONS["Manager"]],
  },
  {
    id: "usr_karim",
    name: "Karim (Salesman)",
    email: "karim@partsbiz.com",
    phone: "+880 1713-003003",
    password: "pass1234",
    role: "Salesman",
    status: "Active",
    createdAt: "2024-03-01T00:00:00.000Z",
    permissions: [...DEFAULT_ROLE_PERMISSIONS["Salesman"]],
  },
  {
    id: "usr_hasan",
    name: "Hasan (Accountant)",
    email: "hasan@partsbiz.com",
    phone: "+880 1714-004004",
    password: "pass1234",
    role: "Accountant",
    status: "Active",
    createdAt: "2024-03-10T00:00:00.000Z",
    permissions: [...DEFAULT_ROLE_PERMISSIONS["Accountant"]],
  },
  {
    id: "usr_user",
    name: "Store Owner",
    email: "user@partsbiz.com",
    phone: "+880 1711-001000",
    password: "user1234",
    role: "Admin",
    status: "Active",
    createdAt: "2024-01-01T00:00:00.000Z",
    permissions: [...ALL_PERMISSION_KEYS],
  },
];

const STAFF_USERS_STORAGE_KEY = "partspro_staff_users_v3";
const AUTH_USERS_STORAGE_KEY = "partspro_registered_users";

export function loadStoredStaffUsers(): UserAccount[] {
  if (typeof window === "undefined") {
    return INITIAL_STAFF_USERS;
  }

  try {
    const raw = localStorage.getItem(STAFF_USERS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(
        STAFF_USERS_STORAGE_KEY,
        JSON.stringify(INITIAL_STAFF_USERS)
      );
      localStorage.setItem(
        AUTH_USERS_STORAGE_KEY,
        JSON.stringify(INITIAL_STAFF_USERS)
      );
      return INITIAL_STAFF_USERS;
    }
    const parsed: UserAccount[] = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      localStorage.setItem(
        STAFF_USERS_STORAGE_KEY,
        JSON.stringify(INITIAL_STAFF_USERS)
      );
      return INITIAL_STAFF_USERS;
    }

    // Ensure all 4 example staff exist in storage
    let updated = false;
    for (const init of INITIAL_STAFF_USERS) {
      const existingIdx = parsed.findIndex(
        (u) =>
          u.id === init.id ||
          u.email.toLowerCase() === init.email.toLowerCase()
      );
      if (existingIdx === -1) {
        parsed.push(init);
        updated = true;
      } else {
        if (!parsed[existingIdx].permissions || parsed[existingIdx].permissions?.length === 0) {
          parsed[existingIdx].permissions = init.permissions;
          updated = true;
        }
      }
    }
    if (updated) {
      localStorage.setItem(
        STAFF_USERS_STORAGE_KEY,
        JSON.stringify(parsed)
      );
      localStorage.setItem(
        AUTH_USERS_STORAGE_KEY,
        JSON.stringify(parsed)
      );
    }

    return parsed;
  } catch {
    return INITIAL_STAFF_USERS;
  }
}

export function saveStoredStaffUsers(users: UserAccount[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STAFF_USERS_STORAGE_KEY, JSON.stringify(users));
    localStorage.setItem(AUTH_USERS_STORAGE_KEY, JSON.stringify(users));
    window.dispatchEvent(new CustomEvent("auth:usersUpdated", { detail: users }));
  } catch {
    // ignore
  }
}

export type UsersSortBy =
  | "newest"
  | "oldest"
  | "name-asc"
  | "name-desc"
  | "role";
