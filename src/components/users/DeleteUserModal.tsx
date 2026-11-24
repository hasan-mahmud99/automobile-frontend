"use client";

import { AlertTriangle, ShieldAlert, Trash2, X } from "lucide-react";
import type { UserAccount } from "@/lib/auth";

interface DeleteUserModalProps {
  user: UserAccount | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (user: UserAccount) => void;
}

export default function DeleteUserModal({
  user,
  isOpen,
  onClose,
  onConfirm,
}: DeleteUserModalProps) {
  if (!isOpen || !user) return null;

  const isRootAdmin = user.id === "usr_user" || user.id === "usr_admin";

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
        aria-label="Delete User Confirmation"
        className="relative flex w-full max-w-md flex-col overflow-hidden rounded-2xl bg-white shadow-2xl animate-in fade-in"
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span
              className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                isRootAdmin
                  ? "bg-amber-50 text-amber-600"
                  : "bg-rose-50 text-rose-600"
              }`}
            >
              {isRootAdmin ? (
                <ShieldAlert className="h-5 w-5" strokeWidth={2.25} />
              ) : (
                <Trash2 className="h-5 w-5" strokeWidth={2.25} />
              )}
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {isRootAdmin ? "System Protected Account" : "Delete Staff User"}
              </h2>
              <p className="text-xs text-slate-500">
                {isRootAdmin
                  ? "Root administrative account safeguard"
                  : "Permanent account removal"}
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

        <div className="p-6">
          {isRootAdmin ? (
            <div className="space-y-4">
              <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-800">
                <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-amber-900 font-semibold mb-1">
                    Action Not Permitted
                  </strong>
                  The account <strong className="font-bold">{user.name}</strong> ({user.id}) is a
                  permanent system administrator account and cannot be deleted to prevent locking out the ERP system.
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800 cursor-pointer"
                >
                  Understood
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-xs text-slate-600 leading-relaxed">
                Are you sure you want to delete the user account for{" "}
                <strong className="font-semibold text-slate-900">{user.name}</strong> (
                {user.email})? This action will revoke all system credentials and cannot be undone.
              </p>

              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs">
                <div className="flex items-center justify-between py-1 border-b border-slate-200/60">
                  <span className="text-slate-400">Account ID:</span>
                  <span className="font-mono font-semibold text-slate-800">{user.id}</span>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-slate-200/60">
                  <span className="text-slate-400">Assigned Role:</span>
                  <span className="font-semibold text-slate-800">{user.role}</span>
                </div>
                <div className="flex items-center justify-between py-1">
                  <span className="text-slate-400">Status:</span>
                  <span className="font-semibold text-slate-800">{user.status || "Active"}</span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onConfirm(user);
                    onClose();
                  }}
                  className="flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-rose-700 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>Delete Account</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
