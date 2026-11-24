import { recordFinancialTransaction } from "@/data/accounts";

export type ExpenseType = "Business Operational" | "Owner Drawing / Personal";

export type ExpenseCategory =
  | "Shop Rent"
  | "Electricity & Utilities"
  | "Staff Wages & Salary"
  | "Transport & Courier"
  | "Maintenance & Repair"
  | "Tea, Snacks & Refreshment"
  | "Packaging & Boxes"
  | "Office & Printing Supplies"
  | "Internet & Software"
  | "Trade License & Taxes"
  | "Owner Personal Drawing"
  | "Other"
  | (string & {});

export const DEFAULT_EXPENSE_CATEGORIES: string[] = [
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

export const CUSTOM_CATEGORIES_STORAGE_KEY = "erp_custom_expense_categories";

export function loadStoredCustomCategories(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CUSTOM_CATEGORIES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error("Failed to load custom expense categories:", err);
    return [];
  }
}

export function loadStoredExpenseCategories(): string[] {
  if (typeof window === "undefined") return DEFAULT_EXPENSE_CATEGORIES;
  const custom = loadStoredCustomCategories();
  if (!custom.length) return DEFAULT_EXPENSE_CATEGORIES;
  const combined = [...DEFAULT_EXPENSE_CATEGORIES];
  for (const c of custom) {
    if (typeof c === "string" && c.trim() && !combined.includes(c.trim())) {
      const otherIdx = combined.indexOf("Other");
      if (otherIdx !== -1) {
        combined.splice(otherIdx, 0, c.trim());
      } else {
        combined.push(c.trim());
      }
    }
  }
  return combined;
}

export function saveCustomExpenseCategory(newCategory: string): string[] {
  if (typeof window === "undefined") return DEFAULT_EXPENSE_CATEGORIES;
  const trimmed = newCategory.trim();
  if (!trimmed) return loadStoredExpenseCategories();

  try {
    const custom = loadStoredCustomCategories();
    if (!custom.includes(trimmed)) {
      custom.push(trimmed);
      localStorage.setItem(CUSTOM_CATEGORIES_STORAGE_KEY, JSON.stringify(custom));
      window.dispatchEvent(new CustomEvent("erp_expense_categories_updated", { detail: custom }));
    }
  } catch (err) {
    console.error("Failed to save custom category:", err);
  }
  return loadStoredExpenseCategories();
}

export function deleteCustomExpenseCategory(categoryToDelete: string): string[] {
  if (typeof window === "undefined") return DEFAULT_EXPENSE_CATEGORIES;
  try {
    const custom = loadStoredCustomCategories();
    const filtered = custom.filter((c) => c !== categoryToDelete);
    localStorage.setItem(CUSTOM_CATEGORIES_STORAGE_KEY, JSON.stringify(filtered));
    window.dispatchEvent(new CustomEvent("erp_expense_categories_updated", { detail: filtered }));
  } catch (err) {
    console.error("Failed to delete custom category:", err);
  }
  return loadStoredExpenseCategories();
}

export interface ExpenseRecord {
  id: string;
  voucherNo: string;
  dateISO: string;
  date: string;
  category: ExpenseCategory;
  expenseType: ExpenseType;
  description: string;
  amount: number;
  paymentMethod: "Cash" | "Bank Transfer" | "bKash" | "Nagad";
  accountName?: string;
  spentBy: string;
  receiptAttached?: boolean;
}

export const initialExpenses: ExpenseRecord[] = [
  {
    id: "exp-01",
    voucherNo: "EXP-2024-001",
    dateISO: "2024-11-24",
    date: "24 Nov 2024",
    category: "Tea, Snacks & Refreshment",
    expenseType: "Business Operational",
    description: "Daily customer & staff tea and biscuits",
    amount: 350,
    paymentMethod: "Cash",
    accountName: "Cash in Hand (Counter Drawer)",
    spentBy: "Manager",
  },
  {
    id: "exp-02",
    voucherNo: "EXP-2024-002",
    dateISO: "2024-11-23",
    date: "23 Nov 2024",
    category: "Transport & Courier",
    expenseType: "Business Operational",
    description: "Sundarban Courier fee for urgent brake shoe parcel",
    amount: 680,
    paymentMethod: "Cash",
    accountName: "Cash in Hand (Counter Drawer)",
    spentBy: "Sales Staff",
  },
  {
    id: "exp-03",
    voucherNo: "EXP-2024-003",
    dateISO: "2024-11-22",
    date: "22 Nov 2024",
    category: "Packaging & Boxes",
    expenseType: "Business Operational",
    description: "Bubble wrap rolls & tape for parts dispatch",
    amount: 1450,
    paymentMethod: "bKash",
    accountName: "bKash Merchant (01712-345678)",
    spentBy: "Store Keeper",
  },
  {
    id: "exp-04",
    voucherNo: "EXP-2024-004",
    dateISO: "2024-11-20",
    date: "20 Nov 2024",
    category: "Electricity & Utilities",
    expenseType: "Business Operational",
    description: "DESCO electricity bill for parts showroom",
    amount: 4800,
    paymentMethod: "bKash",
    accountName: "bKash Merchant (01712-345678)",
    spentBy: "Accountant",
  },
  {
    id: "exp-05",
    voucherNo: "EXP-2024-005",
    dateISO: "2024-11-15",
    date: "15 Nov 2024",
    category: "Maintenance & Repair",
    expenseType: "Business Operational",
    description: "Parts display rack welding and lighting maintenance",
    amount: 2200,
    paymentMethod: "Cash",
    accountName: "Cash in Hand (Counter Drawer)",
    spentBy: "Manager",
  },
  {
    id: "exp-06",
    voucherNo: "EXP-2024-006",
    dateISO: "2024-11-05",
    date: "05 Nov 2024",
    category: "Shop Rent",
    expenseType: "Business Operational",
    description: "Monthly showroom shop advance rent payment",
    amount: 25000,
    paymentMethod: "Bank Transfer",
    accountName: "City Bank (A/C: 1102938475)",
    spentBy: "Owner",
  },
  {
    id: "exp-07",
    voucherNo: "EXP-2024-007",
    dateISO: "2024-11-12",
    date: "12 Nov 2024",
    category: "Owner Personal Drawing",
    expenseType: "Owner Drawing / Personal",
    description: "Proprietor personal cash withdrawal for family expense",
    amount: 15000,
    paymentMethod: "Cash",
    accountName: "Cash in Hand (Counter Drawer)",
    spentBy: "Owner",
  },
];

export const EXPENSES_STORAGE_KEY = "erp_expenses_data";

export function loadStoredExpenses(): ExpenseRecord[] {
  if (typeof window === "undefined") return initialExpenses;
  try {
    const raw = localStorage.getItem(EXPENSES_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(EXPENSES_STORAGE_KEY, JSON.stringify(initialExpenses));
      return initialExpenses;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return initialExpenses;
    return parsed;
  } catch {
    return initialExpenses;
  }
}

export function saveStoredExpenses(expenses: ExpenseRecord[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(EXPENSES_STORAGE_KEY, JSON.stringify(expenses));
    window.dispatchEvent(new CustomEvent("erp_expenses_updated", { detail: expenses }));
  } catch (err) {
    console.error("Failed to save expenses to localStorage:", err);
  }
}

// Check for potential duplicate expense within the same date / amount / category
export function checkDuplicateExpense(
  amount: number,
  category: ExpenseCategory,
  dateISO?: string
): ExpenseRecord | null {
  const current = loadStoredExpenses();
  const targetDate = dateISO || new Date().toISOString().slice(0, 10);
  const found = current.find(
    (e) =>
      e.amount === amount &&
      e.category === category &&
      e.dateISO === targetDate
  );
  return found || null;
}

export interface RecurringExpenseItem {
  id: string;
  name: string;
  category: ExpenseCategory;
  typicalAmount: number;
  dueDayOfMonth: number;
  frequency: "Monthly" | "Weekly" | "Annual";
}

export const standardRecurringExpenses: RecurringExpenseItem[] = [
  {
    id: "rec-rent",
    name: "দোকান ভাড়া (Shop Showroom Rent)",
    category: "Shop Rent",
    typicalAmount: 25000,
    dueDayOfMonth: 5,
    frequency: "Monthly",
  },
  {
    id: "rec-salary",
    name: "কর্মচারীদের বেতন (Staff Wages & Salary)",
    category: "Staff Wages & Salary",
    typicalAmount: 32000,
    dueDayOfMonth: 7,
    frequency: "Monthly",
  },
  {
    id: "rec-electricity",
    name: "বিদ্যুৎ বিল (DESCO / DPDC Electricity)",
    category: "Electricity & Utilities",
    typicalAmount: 4800,
    dueDayOfMonth: 15,
    frequency: "Monthly",
  },
  {
    id: "rec-internet",
    name: "ইন্টারনেট ও সফটওয়্যার (Broadband & ERP)",
    category: "Internet & Software",
    typicalAmount: 1500,
    dueDayOfMonth: 10,
    frequency: "Monthly",
  },
  {
    id: "rec-transport",
    name: "কুরিয়ার ও পরিবহন (Courier & Transport)",
    category: "Transport & Courier",
    typicalAmount: 2500,
    dueDayOfMonth: 20,
    frequency: "Monthly",
  },
];

export interface RecurringExpenseStatus extends RecurringExpenseItem {
  isPaidThisMonth: boolean;
  paidAmount: number;
  paidVoucherNo?: string;
}

export function computeRecurringExpensesStatus(expenses: ExpenseRecord[]): RecurringExpenseStatus[] {
  const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM

  return standardRecurringExpenses.map((item) => {
    const matched = expenses.filter(
      (e) => e.category === item.category && e.dateISO.startsWith(currentMonth)
    );

    const paidAmount = matched.reduce((sum, e) => sum + e.amount, 0);
    const isPaid = paidAmount > 0;
    const paidVoucherNo = matched[0]?.voucherNo;

    return {
      ...item,
      isPaidThisMonth: isPaid,
      paidAmount,
      paidVoucherNo,
    };
  });
}

export function getRecurringExpensesStatus(): RecurringExpenseStatus[] {
  const expenses = loadStoredExpenses();
  return computeRecurringExpensesStatus(expenses);
}
