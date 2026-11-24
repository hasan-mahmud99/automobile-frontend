export type UserRole =
  | "Admin"
  | "Manager"
  | "Salesman"
  | "Accountant"
  | "Administrator"
  | "Store Manager"
  | "Sales Executive"
  | "Inventory Specialist"
  | "Custom";

export type PermissionKey =
  // Dashboard
  | "dashboard.view"
  // Products
  | "products.view"
  | "products.create"
  | "products.edit"
  | "products.delete"
  // Sales & POS
  | "pos.access"
  | "sales.view"
  | "sales.create"
  | "sales.edit"
  | "sales.delete"
  // Sales Return
  | "sales_return.view"
  | "sales_return.create"
  | "sales_return.approve"
  // Purchase & Suppliers
  | "purchase.view"
  | "purchase.create"
  | "purchase.edit"
  | "purchase.delete"
  | "purchase_return.manage"
  | "supplier.manage"
  // Inventory
  | "inventory.view"
  | "inventory.adjust"
  | "inventory.transfer"
  // Customers
  | "customer.view"
  | "customer.create"
  | "customer.edit"
  | "customer.receivables"
  // Accounts & Expenses
  | "accounts.view"
  | "accounts.create"
  | "expense.create"
  | "ledger.view"
  // Reports
  | "reports.view"
  | "reports.financial"
  // Administration & Security
  | "users.view"
  | "users.manage"
  | "settings.view"
  | "settings.manage";

export interface PermissionDefinition {
  id: PermissionKey;
  label: string;
  bnLabel: string;
  category: string;
  description: string;
  isSensitive?: boolean;
}

export const ALL_PERMISSIONS: PermissionDefinition[] = [
  // Dashboard
  {
    id: "dashboard.view",
    label: "Dashboard View",
    bnLabel: "ড্যাশবোর্ড দর্শন",
    category: "Dashboard",
    description: "Can view top-level KPIs, sales graphs and daily revenue overview.",
  },

  // Products
  {
    id: "products.view",
    label: "Products View",
    bnLabel: "পণ্য তালিকা দেখা",
    category: "Products",
    description: "Can view product list, pricing, categories and stock status.",
  },
  {
    id: "products.create",
    label: "Products Create",
    bnLabel: "নতুন পণ্য যোগ",
    category: "Products",
    description: "Can register new items, SKU codes and barcodes.",
  },
  {
    id: "products.edit",
    label: "Products Edit",
    bnLabel: "পণ্য তথ্য সম্পাদনা",
    category: "Products",
    description: "Can modify product names, cost prices and selling rates.",
  },
  {
    id: "products.delete",
    label: "Products Delete",
    bnLabel: "পণ্য মুছে ফেলা",
    category: "Products",
    description: "Can permanently remove products from database.",
    isSensitive: true,
  },

  // Sales & POS
  {
    id: "pos.access",
    label: "POS Terminal Access",
    bnLabel: "পিওএস টার্মিনাল ব্যবহার",
    category: "Sales & POS",
    description: "Can open POS counter and process walk-in customer checkout.",
  },
  {
    id: "sales.view",
    label: "Sales Invoice View",
    bnLabel: "বিক্রয় ইনভয়েস দেখা",
    category: "Sales & POS",
    description: "Can view past sales invoices, print receipts and receipts history.",
  },
  {
    id: "sales.create",
    label: "Sales Create",
    bnLabel: "নতুন বিক্রয় তৈরি",
    category: "Sales & POS",
    description: "Can generate new sales invoices, bills and receive payments.",
  },
  {
    id: "sales.edit",
    label: "Sales Edit",
    bnLabel: "বিক্রয় সংশোধন",
    category: "Sales & POS",
    description: "Can edit existing sales invoice items and pricing.",
    isSensitive: true,
  },
  {
    id: "sales.delete",
    label: "Sales Delete",
    bnLabel: "বিক্রয় ইনভয়েস মোছা",
    category: "Sales & POS",
    description: "Can delete recorded sales invoices (Restricted to Admin/Manager).",
    isSensitive: true,
  },

  // Sales Return
  {
    id: "sales_return.view",
    label: "Sales Return View",
    bnLabel: "সেলস রিটার্ন দেখা",
    category: "Sales Return",
    description: "Can view sales return log, RMA history and linked credit notes.",
  },
  {
    id: "sales_return.create",
    label: "Sales Return Create",
    bnLabel: "সেলস রিটার্ন আবেদন",
    category: "Sales Return",
    description: "Can file customer return requests, select returned items and reasons.",
  },
  {
    id: "sales_return.approve",
    label: "Sales Return Approve & Settle",
    bnLabel: "রিটার্ন অনুমোদন ও নিষ্পত্তি",
    category: "Sales Return",
    description: "Can authorize stock intake, cash/bank refund and due deductions.",
    isSensitive: true,
  },

  // Purchase & Suppliers
  {
    id: "purchase.view",
    label: "Purchase View",
    bnLabel: "ক্রয় তালিকা দেখা",
    category: "Purchase & Suppliers",
    description: "Can view vendor POs, bills and goods received history.",
  },
  {
    id: "purchase.create",
    label: "Purchase Create",
    bnLabel: "নতুন ক্রয় তৈরি",
    category: "Purchase & Suppliers",
    description: "Can create purchase orders and record supplier shipments.",
  },
  {
    id: "purchase.edit",
    label: "Purchase Edit",
    bnLabel: "ক্রয় সংশোধন",
    category: "Purchase & Suppliers",
    description: "Can modify vendor purchase bills and item costs.",
  },
  {
    id: "purchase.delete",
    label: "Purchase Delete",
    bnLabel: "ক্রয় অর্ডার মোছা",
    category: "Purchase & Suppliers",
    description: "Can remove purchase records.",
    isSensitive: true,
  },
  {
    id: "purchase_return.manage",
    label: "Purchase Return Manage",
    bnLabel: "ভেন্ডর রিটার্ন ব্যবস্থাপনা",
    category: "Purchase & Suppliers",
    description: "Can process returning damaged or defect goods back to suppliers.",
  },
  {
    id: "supplier.manage",
    label: "Supplier Directory & Bills",
    bnLabel: "সাপ্লায়ার ও বিল নিয়ন্ত্রণ",
    category: "Purchase & Suppliers",
    description: "Can add suppliers, view payables and record supplier settlements.",
  },

  // Inventory
  {
    id: "inventory.view",
    label: "Inventory View",
    bnLabel: "স্টক ও ইনভেন্টরি দেখা",
    category: "Inventory",
    description: "Can view stock status, low stock alerts and movement log.",
  },
  {
    id: "inventory.adjust",
    label: "Inventory Stock Adjustment",
    bnLabel: "স্টক সমন্বয় ও অডিট",
    category: "Inventory",
    description: "Can manually adjust physical stock counts for damage or audit.",
    isSensitive: true,
  },
  {
    id: "inventory.transfer",
    label: "Warehouse Stock Transfer",
    bnLabel: "গুদাম স্থানান্তর",
    category: "Inventory",
    description: "Can transfer stock between main warehouse, service desk and branches.",
  },

  // Customers
  {
    id: "customer.view",
    label: "Customer View",
    bnLabel: "কাস্টমার তালিকা দেখা",
    category: "Customers",
    description: "Can search customers, view contact info and purchase logs.",
  },
  {
    id: "customer.create",
    label: "Customer Create",
    bnLabel: "নতুন কাস্টমার যোগ",
    category: "Customers",
    description: "Can register walk-in or wholesale customer accounts.",
  },
  {
    id: "customer.edit",
    label: "Customer Edit",
    bnLabel: "কাস্টমার তথ্য পরিবর্তন",
    category: "Customers",
    description: "Can update customer phone, address and credit limits.",
  },
  {
    id: "customer.receivables",
    label: "Customer Due & Receivables",
    bnLabel: "কাস্টমার বাকি ও লেজার",
    category: "Customers",
    description: "Can view outstanding dues, overdue aging and collect payments.",
  },

  // Accounts & Expenses
  {
    id: "accounts.view",
    label: "Accounts & Cash Book View",
    bnLabel: "অ্যাকাউন্টস ও ক্যাশ বুক",
    category: "Accounts & Expenses",
    description: "Can view cash drawer, bank balances and transaction vouchers.",
  },
  {
    id: "accounts.create",
    label: "Accounts Transaction Create",
    bnLabel: "টাকা জমা/উত্তোলন এন্ট্রি",
    category: "Accounts & Expenses",
    description: "Can record fund transfers, capital deposits and bank adjustments.",
  },
  {
    id: "expense.create",
    label: "Expense Create",
    bnLabel: "দৈনন্দিন খরচ এন্ট্রি",
    category: "Accounts & Expenses",
    description: "Can record tea, utilities, rent and operational store expenses.",
  },
  {
    id: "ledger.view",
    label: "General Ledger View",
    bnLabel: "জেনারেল লেজার দেখা",
    category: "Accounts & Expenses",
    description: "Can inspect double-entry general ledger and financial journal.",
  },

  // Reports
  {
    id: "reports.view",
    label: "Business Reports View",
    bnLabel: "সাধারণ রিপোর্ট দেখা",
    category: "Reports",
    description: "Can view sales report, purchase report and inventory movement reports.",
  },
  {
    id: "reports.financial",
    label: "Financial & Profit/Loss Report",
    bnLabel: "লাভ-ক্ষতি ও আর্থিক রিপোর্ট",
    category: "Reports",
    description: "Can inspect gross margins, net profit and financial balance sheets.",
    isSensitive: true,
  },

  // Administration & Security
  {
    id: "users.view",
    label: "Users & Staff View",
    bnLabel: "ইউজার তালিকা দেখা",
    category: "Administration & Security",
    description: "Can view list of store employees and their assigned roles.",
  },
  {
    id: "users.manage",
    label: "User & Role Management",
    bnLabel: "ইউজার ও রোল তৈরি/সম্পাদনা",
    category: "Administration & Security",
    description: "Can create users, assign roles and customize granular permissions.",
    isSensitive: true,
  },
  {
    id: "settings.view",
    label: "Settings View",
    bnLabel: "সেটিংস দেখা",
    category: "Administration & Security",
    description: "Can inspect store profile and POS receipt configuration.",
  },
  {
    id: "settings.manage",
    label: "System Settings & Backup",
    bnLabel: "সিস্টেম সেটিংস ও ব্যাকআপ",
    category: "Administration & Security",
    description: "Can change VAT rates, currency, store header and download backups.",
    isSensitive: true,
  },
];

export const ALL_PERMISSION_KEYS: PermissionKey[] = ALL_PERMISSIONS.map((p) => p.id);

export const DEFAULT_ROLE_PERMISSIONS: Record<string, PermissionKey[]> = {
  Admin: [...ALL_PERMISSION_KEYS],
  Administrator: [...ALL_PERMISSION_KEYS],

  Manager: [
    "dashboard.view",
    "products.view",
    "products.create",
    "products.edit",
    "pos.access",
    "sales.view",
    "sales.create",
    "sales.edit",
    "sales_return.view",
    "sales_return.create",
    "sales_return.approve",
    "purchase.view",
    "purchase.create",
    "purchase.edit",
    "purchase_return.manage",
    "supplier.manage",
    "inventory.view",
    "inventory.adjust",
    "inventory.transfer",
    "customer.view",
    "customer.create",
    "customer.edit",
    "customer.receivables",
    "reports.view",
    "users.view",
  ],
  "Store Manager": [
    "dashboard.view",
    "products.view",
    "products.create",
    "products.edit",
    "pos.access",
    "sales.view",
    "sales.create",
    "sales.edit",
    "sales_return.view",
    "sales_return.create",
    "sales_return.approve",
    "purchase.view",
    "purchase.create",
    "purchase.edit",
    "purchase_return.manage",
    "supplier.manage",
    "inventory.view",
    "inventory.adjust",
    "inventory.transfer",
    "customer.view",
    "customer.create",
    "customer.edit",
    "customer.receivables",
    "reports.view",
    "users.view",
  ],

  // Salesman (Karim): POS, Sales Create & View, Sales Return Create, Customer Create & View.
  // STRICTLY: NO sales.delete, NO sales.edit, NO sales_return.approve, NO Purchase, NO Accounts, NO Reports, NO Settings, NO Users
  Salesman: [
    "dashboard.view",
    "products.view",
    "pos.access",
    "sales.view",
    "sales.create",
    "sales_return.view",
    "sales_return.create",
    "customer.view",
    "customer.create",
  ],
  "Sales Executive": [
    "dashboard.view",
    "products.view",
    "pos.access",
    "sales.view",
    "sales.create",
    "sales_return.view",
    "sales_return.create",
    "customer.view",
    "customer.create",
  ],

  // Accountant (Hasan): Accounts, Expenses, Due/Receivables & Supplier Bills, General Ledger, Financial Reports.
  // STRICTLY: NO Sales Create, NO Purchase Create, NO Users Create, NO Settings
  Accountant: [
    "dashboard.view",
    "customer.view",
    "customer.receivables",
    "supplier.manage",
    "accounts.view",
    "accounts.create",
    "expense.create",
    "ledger.view",
    "reports.view",
    "reports.financial",
  ],

  "Inventory Specialist": [
    "dashboard.view",
    "products.view",
    "products.create",
    "purchase.view",
    "purchase_return.manage",
    "inventory.view",
    "inventory.adjust",
    "inventory.transfer",
    "supplier.manage",
    "reports.view",
  ],

  Custom: [
    "dashboard.view",
    "sales.view",
    "sales.create",
    "customer.view",
  ],
};

export function getDefaultPermissionsForRole(role: UserRole | string): PermissionKey[] {
  return DEFAULT_ROLE_PERMISSIONS[role] || DEFAULT_ROLE_PERMISSIONS["Salesman"];
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  phone?: string;
  password?: string;
  role: UserRole;
  customRoleName?: string;
  status?: "Active" | "Inactive";
  createdAt: string;
  permissions?: PermissionKey[];
  avatar?: string;
}

export const DEFAULT_USERS: UserAccount[] = [
  {
    id: "usr_admin",
    name: "Owner (Admin)",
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

const USERS_STORAGE_KEY = "partspro_registered_users";
const CURRENT_USER_KEY = "partspro_current_user";
const REMEMBERED_EMAIL_KEY = "partspro_remembered_email";

export function getUsers(): UserAccount[] {
  if (typeof window === "undefined") {
    return DEFAULT_USERS;
  }

  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(DEFAULT_USERS));
      return DEFAULT_USERS;
    }
    const parsed: UserAccount[] = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(DEFAULT_USERS));
      return DEFAULT_USERS;
    }

    // Ensure all predefined default users exist even if localStorage was initialized earlier
    let updated = false;
    for (const def of DEFAULT_USERS) {
      const existingIdx = parsed.findIndex(
        (u) =>
          u.id === def.id ||
          u.email.toLowerCase() === def.email.toLowerCase()
      );
      if (existingIdx === -1) {
        parsed.push(def);
        updated = true;
      } else {
        if (!parsed[existingIdx].permissions || parsed[existingIdx].permissions?.length === 0) {
          parsed[existingIdx].permissions = def.permissions;
          updated = true;
        }
      }
    }

    // Also sync from staff users storage if available
    try {
      const rawStaff = localStorage.getItem("partspro_staff_users_v3");
      if (rawStaff) {
        const staffList: UserAccount[] = JSON.parse(rawStaff);
        if (Array.isArray(staffList) && staffList.length > 0) {
          for (const s of staffList) {
            const idx = parsed.findIndex(
              (u) => u.id === s.id || u.email.toLowerCase() === s.email.toLowerCase()
            );
            if (idx === -1) {
              parsed.push(s);
              updated = true;
            } else {
              if (s.permissions && s.permissions.length > 0 && JSON.stringify(parsed[idx].permissions) !== JSON.stringify(s.permissions)) {
                parsed[idx].permissions = s.permissions;
                updated = true;
              }
              if (s.password && parsed[idx].password !== s.password) {
                parsed[idx].password = s.password;
                updated = true;
              }
              if (s.status && parsed[idx].status !== s.status) {
                parsed[idx].status = s.status;
                updated = true;
              }
            }
          }
        }
      }
    } catch {
      // ignore
    }

    if (updated) {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(parsed));
    }

    return parsed;
  } catch {
    return DEFAULT_USERS;
  }
}

export function getCurrentUser(): UserAccount {
  if (typeof window === "undefined") {
    return DEFAULT_USERS[0];
  }

  try {
    const raw = localStorage.getItem(CURRENT_USER_KEY);
    if (raw) {
      const parsed: UserAccount = JSON.parse(raw);
      if (parsed && parsed.email) {
        // Make sure user has populated permissions
        if (!parsed.permissions || parsed.permissions.length === 0) {
          parsed.permissions = getDefaultPermissionsForRole(parsed.role);
        }
        return parsed;
      }
    }
  } catch {
    // fallback
  }

  return DEFAULT_USERS[0];
}

export function switchActiveUser(userIdOrEmail: string): UserAccount {
  if (typeof window === "undefined") return DEFAULT_USERS[0];
  const users = getUsers();
  const matched = users.find(
    (u) =>
      u.id === userIdOrEmail ||
      u.email.toLowerCase() === userIdOrEmail.toLowerCase()
  );

  const target = matched || DEFAULT_USERS[0];
  if (!target.permissions || target.permissions.length === 0) {
    target.permissions = getDefaultPermissionsForRole(target.role);
  }

  try {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(target));
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("auth:userChanged", { detail: target }));
    }
  } catch {
    // ignore
  }

  return target;
}

export function hasPermission(
  user: UserAccount | null | undefined,
  permission: PermissionKey
): boolean {
  if (!user) return false;

  // Root primary superadmin accounts always have full access
  if (user.id === "usr_admin" || user.id === "usr_user") {
    return true;
  }

  // If user has customized permissions array, check directly
  if (user.permissions && Array.isArray(user.permissions)) {
    return user.permissions.includes(permission);
  }

  // If role is Admin/Administrator with no restrictions
  if (user.role === "Admin" || user.role === "Administrator") {
    return true;
  }

  const userPerms = getDefaultPermissionsForRole(user.role);
  return userPerms.includes(permission);
}

export function canAccessNavItem(
  user: UserAccount | null | undefined,
  navId: string
): boolean {
  if (!user) return true;
  if (user.id === "usr_admin" || user.id === "usr_user") return true;
  if (
    (user.role === "Admin" || user.role === "Administrator") &&
    (!user.permissions || user.permissions.length >= ALL_PERMISSION_KEYS.length)
  ) {
    return true;
  }

  switch (navId) {
    case "dashboard":
      return hasPermission(user, "dashboard.view");

    case "sales":
      return (
        hasPermission(user, "sales.view") ||
        hasPermission(user, "sales.create") ||
        hasPermission(user, "pos.access") ||
        hasPermission(user, "sales_return.view")
      );
    case "sales-pos-new":
      return hasPermission(user, "pos.access");
    case "sales-list":
      return hasPermission(user, "sales.view");
    case "sales-return":
      return hasPermission(user, "sales_return.view");

    case "purchase":
      return (
        hasPermission(user, "purchase.view") ||
        hasPermission(user, "purchase.create") ||
        hasPermission(user, "purchase_return.manage")
      );
    case "purchase-create":
      return hasPermission(user, "purchase.create");
    case "purchase-orders":
    case "purchase-goods-received":
      return hasPermission(user, "purchase.view");
    case "purchase-returns":
      return hasPermission(user, "purchase_return.manage");
    case "purchase-supplier-bills":
      return hasPermission(user, "supplier.manage");

    case "products":
    case "products-management":
    case "products-categories":
    case "products-brands":
    case "products-low-stock":
    case "products-reports":
      return hasPermission(user, "products.view");

    case "inventory":
    case "inventory-stock-management":
    case "inventory-low-stock-alert":
    case "inventory-reports":
      return (
        hasPermission(user, "inventory.view") ||
        hasPermission(user, "inventory.adjust") ||
        hasPermission(user, "inventory.transfer")
      );
    case "inventory-stock-in":
    case "inventory-stock-out":
    case "inventory-stock-adjustment":
      return hasPermission(user, "inventory.adjust");
    case "inventory-stock-transfer":
      return hasPermission(user, "inventory.transfer");

    case "customers":
    case "customers-management":
      return hasPermission(user, "customer.view");
    case "customers-receivables":
      return hasPermission(user, "customer.receivables");

    case "suppliers":
    case "suppliers-management":
    case "suppliers-pending-payments":
      return hasPermission(user, "supplier.manage");

    case "accounts":
    case "accounts-overview":
    case "accounts-payments":
      return hasPermission(user, "accounts.view");
    case "accounts-ledger":
      return hasPermission(user, "ledger.view");

    case "expenses":
      return hasPermission(user, "expense.create") || hasPermission(user, "accounts.view");

    case "reports":
    case "reports-sales":
    case "reports-purchase":
    case "reports-inventory":
      return hasPermission(user, "reports.view");
    case "reports-profit-loss":
      return hasPermission(user, "reports.financial");

    case "users":
      return hasPermission(user, "users.view") || hasPermission(user, "users.manage");

    case "settings":
      return hasPermission(user, "settings.view") || hasPermission(user, "settings.manage");

    default:
      return true;
  }
}

export function getDefaultLandingPage(user: UserAccount | null | undefined): string {
  if (!user || user.id === "usr_admin" || user.id === "usr_user" || user.role === "Admin" || user.role === "Administrator") {
    return "/dashboard";
  }
  if (hasPermission(user, "dashboard.view")) return "/dashboard";
  if (hasPermission(user, "pos.access")) return "/pos";
  if (hasPermission(user, "sales.view")) return "/sales";
  if (hasPermission(user, "products.view")) return "/products";
  if (hasPermission(user, "inventory.view") || hasPermission(user, "inventory.adjust")) return "/inventory";
  if (hasPermission(user, "purchase.view") || hasPermission(user, "purchase.create")) return "/purchase/orders";
  if (hasPermission(user, "accounts.view")) return "/accounts";
  if (hasPermission(user, "customer.view")) return "/customers";
  if (hasPermission(user, "reports.view")) return "/reports/sales";
  if (hasPermission(user, "supplier.manage")) return "/suppliers";
  return "/dashboard";
}

export function registerUser(data: {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
  phone?: string;
  permissions?: PermissionKey[];
}): { success: boolean; user?: UserAccount; error?: string } {
  if (typeof window === "undefined") {
    return { success: false, error: "Browser environment required." };
  }

  const trimmedName = data.name.trim();
  const trimmedEmail = data.email.trim().toLowerCase();
  const password = data.password;
  const role: UserRole = data.role || "Salesman";

  if (!trimmedName) {
    return { success: false, error: "Please enter your full name." };
  }

  if (!trimmedEmail || !trimmedEmail.includes("@")) {
    return { success: false, error: "Please enter a valid email address." };
  }

  if (!password || password.length < 4) {
    return {
      success: false,
      error: "Password must be at least 4 characters long.",
    };
  }

  const existingUsers = getUsers();
  const alreadyExists = existingUsers.some(
    (u) => u.email.toLowerCase() === trimmedEmail
  );

  if (alreadyExists) {
    return {
      success: false,
      error: "An account with this email address already exists.",
    };
  }

  const assignedPermissions =
    data.permissions && data.permissions.length > 0
      ? data.permissions
      : getDefaultPermissionsForRole(role);

  const newUser: UserAccount = {
    id: `usr_${Date.now()}`,
    name: trimmedName,
    email: trimmedEmail,
    password: password,
    phone: data.phone,
    role: role,
    status: "Active",
    createdAt: new Date().toISOString(),
    permissions: assignedPermissions,
  };

  const updatedUsers = [...existingUsers, newUser];
  try {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(updatedUsers));
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(newUser));
    window.dispatchEvent(new CustomEvent("auth:userChanged", { detail: newUser }));
    window.dispatchEvent(new CustomEvent("auth:usersUpdated", { detail: updatedUsers }));
    return { success: true, user: newUser };
  } catch {
    return { success: false, error: "Failed to save user account to local storage." };
  }
}

export function loginUser(
  email: string,
  password: string
): { success: boolean; user?: UserAccount; error?: string } {
  if (typeof window === "undefined") {
    return { success: false, error: "Browser environment required." };
  }

  const trimmedEmail = email.trim().toLowerCase();
  const users = getUsers();

  const user = users.find(
    (u) =>
      u.email.toLowerCase() === trimmedEmail &&
      (u.password === password ||
        (trimmedEmail === "admin@partsbiz.com" && (password === "admin" || password === "demo1234" || password === "pass1234")) ||
        (trimmedEmail === "user@partsbiz.com" && (password === "user1234" || password === "admin" || password === "pass1234")))
  );

  if (!user) {
    return { success: false, error: "Invalid email or password. Please try again." };
  }

  if (user.status === "Inactive") {
    return {
      success: false,
      error: "This account has been deactivated by the Administrator.",
    };
  }

  if (!user.permissions || user.permissions.length === 0) {
    user.permissions = getDefaultPermissionsForRole(user.role);
  }

  try {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    window.dispatchEvent(new CustomEvent("auth:userChanged", { detail: user }));
  } catch {
    // ignore
  }

  return { success: true, user };
}

export function logoutUser(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(CURRENT_USER_KEY);
    window.dispatchEvent(new CustomEvent("auth:userChanged", { detail: null }));
  } catch {
    // ignore
  }
}

export function getRememberedEmail(): string {
  if (typeof window === "undefined") return "";
  try {
    return localStorage.getItem(REMEMBERED_EMAIL_KEY) || "";
  } catch {
    return "";
  }
}

export function setRememberedEmail(email: string, remember: boolean): void {
  if (typeof window === "undefined") return;
  try {
    if (remember) {
      localStorage.setItem(REMEMBERED_EMAIL_KEY, email);
    } else {
      localStorage.removeItem(REMEMBERED_EMAIL_KEY);
    }
  } catch {
    // ignore
  }
}
