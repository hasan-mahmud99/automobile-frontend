export interface StoreSettings {
  storeName: string;
  tagline: string;
  phone: string;
  email: string;
  address: string;
  binNumber: string;
  taxRate: number;
  currencySymbol: string;
  currencyCode: string;
  timezone: string;
  receiptFooter: string;
  receiptPrintWidth: "58mm" | "80mm" | "A4";
  lowStockThreshold: number;
  enableSoundAlerts: boolean;
  showLogoOnReceipt: boolean;
}

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  storeName: "PartsPro Bike & Automobile Parts",
  tagline: "Reliable Parts. Smarter Business.",
  phone: "+880 1712-345678",
  email: "support@partspro.com",
  address: "14/B Bangshal Road, Automobile Spares Hub, Dhaka - 1100, Bangladesh",
  binNumber: "BIN-00293847291",
  taxRate: 0,
  currencySymbol: "৳",
  currencyCode: "BDT",
  timezone: "Asia/Dhaka (GMT +06:00)",
  receiptFooter:
    "Electrical and electronic goods once sold cannot be returned without warranty card. Thank you for choosing PartsPro!",
  receiptPrintWidth: "80mm",
  lowStockThreshold: 10,
  enableSoundAlerts: true,
  showLogoOnReceipt: true,
};

const SETTINGS_STORAGE_KEY = "partspro_system_settings_v1";

export function loadStoredSettings(): StoreSettings {
  if (typeof window === "undefined") {
    return DEFAULT_STORE_SETTINGS;
  }

  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(
        SETTINGS_STORAGE_KEY,
        JSON.stringify(DEFAULT_STORE_SETTINGS)
      );
      return DEFAULT_STORE_SETTINGS;
    }
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_STORE_SETTINGS,
      ...parsed,
    };
  } catch {
    return DEFAULT_STORE_SETTINGS;
  }
}

export function saveStoredSettings(settings: StoreSettings): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // ignore
  }
}

export function resetStoredSettings(): StoreSettings {
  if (typeof window === "undefined") return DEFAULT_STORE_SETTINGS;
  try {
    localStorage.setItem(
      SETTINGS_STORAGE_KEY,
      JSON.stringify(DEFAULT_STORE_SETTINGS)
    );
  } catch {
    // ignore
  }
  return DEFAULT_STORE_SETTINGS;
}

export function exportSystemBackup(): string {
  if (typeof window === "undefined") return "{}";

  const backupData: Record<string, unknown> = {
    exportedAt: new Date().toISOString(),
    version: "1.0.0",
    settings: loadStoredSettings(),
  };

  const keysToBackup = [
    "partspro_products",
    "partspro_staff_users_v2",
    "partspro_registered_users",
    "partspro_inventory_movements",
    "partspro_expenses_v1",
    "partspro_sales_reports_v1",
    "partspro_purchase_reports_v1",
    "partspro_accounts_transactions_v1",
  ];

  for (const key of keysToBackup) {
    try {
      const item = localStorage.getItem(key);
      if (item) {
        backupData[key] = JSON.parse(item);
      }
    } catch {
      // ignore
    }
  }

  return JSON.stringify(backupData, null, 2);
}

export function restoreSystemBackup(jsonString: string): {
  success: boolean;
  message: string;
} {
  if (typeof window === "undefined") {
    return { success: false, message: "Browser environment required." };
  }

  try {
    const parsed = JSON.parse(jsonString);
    if (!parsed || typeof parsed !== "object") {
      return { success: false, message: "Invalid backup file format." };
    }

    if (parsed.settings) {
      saveStoredSettings(parsed.settings);
    }

    const keysToRestore = [
      "partspro_products",
      "partspro_staff_users_v2",
      "partspro_registered_users",
      "partspro_inventory_movements",
      "partspro_expenses_v1",
      "partspro_sales_reports_v1",
      "partspro_purchase_reports_v1",
      "partspro_accounts_transactions_v1",
    ];

    for (const key of keysToRestore) {
      if (parsed[key]) {
        localStorage.setItem(key, JSON.stringify(parsed[key]));
      }
    }

    return { success: true, message: "System backup restored successfully." };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Unknown error";
    return { success: false, message: `Failed to restore backup: ${errorMsg}` };
  }
}
