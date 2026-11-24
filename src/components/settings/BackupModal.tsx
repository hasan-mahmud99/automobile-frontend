"use client";

import { useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  Download,
  RotateCcw,
  Upload,
  X,
} from "lucide-react";
import {
  exportSystemBackup,
  restoreSystemBackup,
  resetStoredSettings,
  type StoreSettings,
} from "@/data/settings";

interface BackupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSettingsRestored: (newSettings: StoreSettings) => void;
  onNotification: (type: "success" | "error", message: string) => void;
}

export default function BackupModal({
  isOpen,
  onClose,
  onSettingsRestored,
  onNotification,
}: BackupModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  if (!isOpen) return null;

  function handleDownloadBackup() {
    try {
      const dataStr = exportSystemBackup();
      const blob = new Blob([dataStr], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const dateStr = new Date().toISOString().split("T")[0];
      link.href = url;
      link.download = `partspro-backup-${dateStr}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      onNotification("success", "System backup exported and downloaded successfully.");
      onClose();
    } catch {
      onNotification("error", "Failed to export backup data.");
    }
  }

  function handleFileSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const res = restoreSystemBackup(text);
        if (res.success) {
          const parsed = JSON.parse(text);
          if (parsed.settings) {
            onSettingsRestored(parsed.settings);
          }
          onNotification("success", "System data restored successfully from backup.");
          onClose();
        } else {
          onNotification("error", res.message);
        }
      } catch {
        onNotification("error", "Failed to parse backup JSON file.");
      }
    };
    reader.readAsText(file);
  }

  function handleFactoryReset() {
    const defaults = resetStoredSettings();
    onSettingsRestored(defaults);
    onNotification("success", "System settings have been reset to factory defaults.");
    setConfirmReset(false);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close dialog"
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs cursor-pointer"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="System Backup & Recovery"
        className="relative flex w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl animate-in fade-in"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Database className="h-5 w-5" strokeWidth={2.25} />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900">System Backup & Recovery</h2>
              <p className="text-xs text-slate-500">
                Safeguard, export, or restore your store and ERP database
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
          >
            <X className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Export Action Card */}
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 transition hover:border-blue-200">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Download className="h-4 w-4 text-blue-600" />
                  <span>Download Full Data Backup</span>
                </h3>
                <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                  Export all store settings, registered users, inventory records, and financial logs to a standalone JSON file.
                </p>
              </div>
              <button
                type="button"
                onClick={handleDownloadBackup}
                className="shrink-0 flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export</span>
              </button>
            </div>
          </div>

          {/* Import Action Card */}
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 transition hover:border-emerald-200">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Upload className="h-4 w-4 text-emerald-600" />
                  <span>Restore from JSON File</span>
                </h3>
                <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                  Import a previously saved PartsPro JSON backup to recover configuration and records.
                </p>
              </div>
              <div>
                <input
                  type="file"
                  ref={fileInputRef}
                  accept=".json"
                  className="hidden"
                  onChange={handleFileSelected}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="shrink-0 flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Choose File</span>
                </button>
              </div>
            </div>
          </div>

          {/* Reset Action Card */}
          <div className="rounded-xl border border-rose-100 bg-rose-50/40 p-4">
            {!confirmReset ? (
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-sm font-bold text-rose-900 flex items-center gap-2">
                    <RotateCcw className="h-4 w-4 text-rose-600" />
                    <span>Reset Settings to Defaults</span>
                  </h3>
                  <p className="mt-1 text-xs text-rose-800/80 leading-relaxed">
                    Revert store profile, tax rules, and receipt preferences back to initial installation values.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="shrink-0 rounded-xl border border-rose-200 bg-white px-3.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer shadow-2xs"
                >
                  Reset
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-start gap-2 text-xs text-rose-800">
                  <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>
                    Are you sure? This will reset all store profile, tax rate, and receipt texts to default values.
                  </span>
                </div>
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleFactoryReset}
                    className="rounded-xl bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 cursor-pointer shadow-xs"
                  >
                    Confirm Reset
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end border-t border-slate-100 bg-slate-50 px-6 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
