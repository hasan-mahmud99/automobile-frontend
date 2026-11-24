"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  Bell,
  CheckCircle2,
  Database,
  Download,
  Eye,
  Globe,
  Printer,
  RotateCcw,
  Save,
  Settings as SettingsIcon,
  Sliders,
  Store,
  Upload,
} from "lucide-react";
import Breadcrumb from "@/components/common/Breadcrumb";
import ReceiptPreviewModal from "@/components/settings/ReceiptPreviewModal";
import BackupModal from "@/components/settings/BackupModal";
import {
  DEFAULT_STORE_SETTINGS,
  loadStoredSettings,
  saveStoredSettings,
  type StoreSettings,
} from "@/data/settings";

const CURRENCY_OPTIONS = [
  { symbol: "৳", code: "BDT", label: "BDT (৳) — Bangladeshi Taka" },
  { symbol: "$", code: "USD", label: "USD ($) — US Dollar" },
  { symbol: "€", code: "EUR", label: "EUR (€) — Euro" },
  { symbol: "₹", code: "INR", label: "INR (₹) — Indian Rupee" },
  { symbol: "£", code: "GBP", label: "GBP (£) — British Pound" },
];

export default function SettingsWorkspace() {
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);
  const [initialSettings, setInitialSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);

  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isBackupOpen, setIsBackupOpen] = useState(false);
  const [notification, setNotification] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Hydrate stored settings on client mount
  useEffect(() => {
    const loaded = loadStoredSettings();
    setSettings(loaded);
    setInitialSettings(loaded);
  }, []);

  function showMessage(type: "success" | "error", text: string) {
    setNotification({ type, text });
    window.setTimeout(() => setNotification(null), 4500);
  }

  const isDirty = JSON.stringify(settings) !== JSON.stringify(initialSettings);

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    saveStoredSettings(settings);
    setInitialSettings(settings);
    showMessage("success", "Store settings and receipt preferences saved successfully!");
  }

  function handleDiscard() {
    setSettings(initialSettings);
    showMessage("success", "Unsaved changes discarded.");
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-xs">
              <SettingsIcon className="h-5 w-5" strokeWidth={2.25} />
            </span>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">System Settings</h1>
              <p className="mt-1 text-sm text-slate-500">
                Configure business information, POS receipt rules, tax rates, and system preferences.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-start gap-3 lg:items-end">
          <Breadcrumb
            items={[
              { label: "Dashboard", href: "/dashboard" },
              { label: "Settings" },
            ]}
          />

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPreviewOpen(true)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 cursor-pointer"
            >
              <Eye className="h-4 w-4 text-blue-600" />
              <span>Preview POS Receipt</span>
            </button>
            <button
              type="button"
              onClick={() => setIsBackupOpen(true)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 cursor-pointer"
            >
              <Database className="h-4 w-4 text-slate-600" />
              <span>Backup & Recovery</span>
            </button>
          </div>
        </div>
      </div>

      {/* Notifications Toast */}
      {notification && (
        <div
          role={notification.type === "error" ? "alert" : "status"}
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium animate-in fade-in ${
            notification.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          {notification.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" strokeWidth={2.25} />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" strokeWidth={2.25} />
          )}
          <span>{notification.text}</span>
        </div>
      )}

      {/* Dirty Changes Floating Alert */}
      {isDirty && (
        <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50/90 px-4 py-2.5 text-xs font-semibold text-amber-900 shadow-xs">
          <span>You have unsaved changes in your system settings.</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDiscard}
              className="rounded-lg border border-amber-300 bg-white px-2.5 py-1 text-xs text-amber-800 hover:bg-amber-100/60 cursor-pointer"
            >
              Discard
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="rounded-lg bg-amber-600 px-3 py-1 text-xs text-white hover:bg-amber-700 cursor-pointer shadow-xs"
            >
              Save Now
            </button>
          </div>
        </div>
      )}

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Store Profile & Receipts */}
        <div className="lg:col-span-2 space-y-6">
          {/* Store Profile Card */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                  <Store className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-base font-bold text-slate-900">Store Profile & Identity</h2>
                  <p className="text-xs text-slate-400">
                    Your official company details printed on customer invoices and reports
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Business / Store Name
                </label>
                <input
                  type="text"
                  required
                  value={settings.storeName}
                  onChange={(e) =>
                    setSettings({ ...settings, storeName: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Tagline / Subtitle
                </label>
                <input
                  type="text"
                  value={settings.tagline}
                  onChange={(e) =>
                    setSettings({ ...settings, tagline: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Phone Number
                </label>
                <input
                  type="text"
                  required
                  value={settings.phone}
                  onChange={(e) =>
                    setSettings({ ...settings, phone: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Official Email
                </label>
                <input
                  type="email"
                  required
                  value={settings.email}
                  onChange={(e) =>
                    setSettings({ ...settings, email: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Store Physical Address
                </label>
                <input
                  type="text"
                  required
                  value={settings.address}
                  onChange={(e) =>
                    setSettings({ ...settings, address: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Trade License / BIN
                </label>
                <input
                  type="text"
                  value={settings.binNumber}
                  onChange={(e) =>
                    setSettings({ ...settings, binNumber: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-mono text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Low Stock Alert Threshold (Units)
                </label>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={settings.lowStockThreshold || 10}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      lowStockThreshold: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                />
              </div>
            </div>
          </div>

          {/* Receipt & Invoice Preferences */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                  <Printer className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-base font-bold text-slate-900">Receipt & Invoice Preferences</h2>
                  <p className="text-xs text-slate-400">
                    Configure VAT tax percentage, paper width, and footer notices
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsPreviewOpen(true)}
                className="flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-800 cursor-pointer"
              >
                <Eye className="h-3.5 w-3.5" />
                <span>Live Preview</span>
              </button>
            </div>

            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Default Sales Tax / VAT (%)
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      step="0.5"
                      value={settings.taxRate}
                      onChange={(e) =>
                        setSettings({ ...settings, taxRate: Number(e.target.value) })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-bold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                    />
                    <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                      %
                    </span>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Receipt Paper Format
                  </label>
                  <select
                    value={settings.receiptPrintWidth || "80mm"}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        receiptPrintWidth: e.target.value as "58mm" | "80mm" | "A4",
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 cursor-pointer"
                  >
                    <option value="80mm">80mm Thermal Receipt (Standard POS)</option>
                    <option value="58mm">58mm Thermal Receipt (Compact POS)</option>
                    <option value="A4">A4 Full Page Tax Invoice</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Invoice Terms & Warranty Policy Notice (Printed on Customer Receipts)
                </label>
                <textarea
                  rows={3}
                  value={settings.receiptFooter}
                  onChange={(e) =>
                    setSettings({ ...settings, receiptFooter: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 leading-relaxed"
                />
                <p className="mt-1 text-[11px] text-slate-400">
                  This custom notice appears at the bottom of all customer receipts and invoices.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Localization, System & Backup, Save */}
        <div className="space-y-6">
          {/* Localization Card */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
            <div className="flex items-center gap-2 pb-4 mb-4 border-b border-slate-100">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                <Globe className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-base font-bold text-slate-900">Localization</h2>
                <p className="text-xs text-slate-400">Currency symbols and regional timezone</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Currency Symbol & Code
                </label>
                <select
                  value={settings.currencySymbol}
                  onChange={(e) => {
                    const sel = CURRENCY_OPTIONS.find((c) => c.symbol === e.target.value);
                    setSettings({
                      ...settings,
                      currencySymbol: e.target.value,
                      currencyCode: sel ? sel.code : settings.currencyCode,
                    });
                  }}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 cursor-pointer"
                >
                  {CURRENCY_OPTIONS.map((c) => (
                    <option key={c.symbol} value={c.symbol}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Timezone
                </label>
                <input
                  type="text"
                  disabled
                  value={settings.timezone || "Asia/Dhaka (GMT +06:00)"}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-600"
                />
              </div>

              {/* Currency Display Simulation */}
              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs text-slate-600">
                <div className="text-[11px] font-medium text-slate-400">Sample Price Display</div>
                <div className="mt-1 font-mono text-base font-bold text-slate-900">
                  {settings.currencySymbol} 12,450.00
                </div>
              </div>
            </div>
          </div>

          {/* System & Backup Card */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
            <div className="flex items-center gap-2 pb-4 mb-4 border-b border-slate-100">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-50 text-purple-600">
                <Database className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-base font-bold text-slate-900">System & Backup</h2>
                <p className="text-xs text-slate-400">Operational status and offline storage</p>
              </div>
            </div>

            <div className="space-y-3 text-xs text-slate-600">
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span>System Build:</span>
                <span className="font-semibold text-slate-900">PartsPro v1.0.0</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span>Storage Engine:</span>
                <span className="font-semibold text-slate-900">Next.js App Router (Local)</span>
              </div>
              <div className="flex justify-between py-1">
                <span>Database Sync:</span>
                <span className="font-semibold text-emerald-600 flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Active & Operational
                </span>
              </div>
            </div>

            {/* Backup & Restore Action Buttons */}
            <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setIsBackupOpen(true)}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer shadow-2xs"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export Data</span>
              </button>
              <button
                type="button"
                onClick={() => setIsBackupOpen(true)}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer shadow-2xs"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>Restore Data</span>
              </button>
            </div>

            {/* Primary Save Changes Button */}
            <button
              type="submit"
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white shadow-sm shadow-blue-200 transition hover:bg-blue-700 active:scale-98 cursor-pointer"
            >
              <Save className="h-4 w-4" />
              <span>Save Changes</span>
            </button>
          </div>
        </div>
      </form>

      {/* Live POS Receipt Preview Modal */}
      <ReceiptPreviewModal
        settings={settings}
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
      />

      {/* Backup, Restore & Reset Modal */}
      <BackupModal
        isOpen={isBackupOpen}
        onClose={() => setIsBackupOpen(false)}
        onSettingsRestored={(newSettings) => {
          setSettings(newSettings);
          setInitialSettings(newSettings);
        }}
        onNotification={showMessage}
      />
    </div>
  );
}
