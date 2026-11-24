"use client";

import {
  Calendar,
  CheckCircle2,
  Copy,
  Edit,
  Mail,
  Phone,
  Shield,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  UserX,
  X,
  XCircle,
} from "lucide-react";
import { useMemo, useState } from "react";
import type { UserAccount, PermissionKey } from "@/lib/auth";
import {
  ALL_PERMISSIONS,
  ALL_PERMISSION_KEYS,
  getDefaultPermissionsForRole,
} from "@/lib/auth";
import { ROLE_CONFIGS } from "@/data/users";

interface ViewUserModalProps {
  user: UserAccount | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit?: (user: UserAccount) => void;
  onToggleStatus?: (user: UserAccount) => void;
}

export default function ViewUserModal({
  user,
  isOpen,
  onClose,
  onEdit,
  onToggleStatus,
}: ViewUserModalProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [filterView, setFilterView] = useState<"all" | "granted" | "restricted">("all");

  const userPermissions = useMemo<Set<PermissionKey>>(() => {
    if (!user) return new Set();
    if (user.role === "Admin" || user.role === "Administrator") {
      return new Set(ALL_PERMISSION_KEYS);
    }
    const perms =
      user.permissions && user.permissions.length > 0
        ? user.permissions
        : getDefaultPermissionsForRole(user.role);
    return new Set(perms);
  }, [user]);

  // Group permissions by category
  const categories = useMemo(() => {
    const map = new Map<string, typeof ALL_PERMISSIONS>();
    ALL_PERMISSIONS.forEach((p) => {
      const isGranted = userPermissions.has(p.id);
      if (filterView === "granted" && !isGranted) return;
      if (filterView === "restricted" && isGranted) return;

      if (!map.has(p.category)) {
        map.set(p.category, []);
      }
      map.get(p.category)!.push(p);
    });
    return Array.from(map.entries());
  }, [userPermissions, filterView]);

  // All Hooks MUST be called before any early return
  if (!isOpen || !user) return null;

  const roleConfig = ROLE_CONFIGS[user.role] || ROLE_CONFIGS["Salesman"];
  const isActive = (user.status || "Active") === "Active";

  function handleCopyEmail() {
    if (!user) return;
    navigator.clipboard.writeText(user.email);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  }

  const grantedCount = userPermissions.size;
  const restrictedCount = ALL_PERMISSION_KEYS.length - grantedCount;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close user profile"
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs cursor-pointer"
      />

      {/* Modal Dialog */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`User Profile: ${user.name}`}
        className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl animate-in fade-in"
      >
        {/* Top Gradient Banner */}
        <div className="relative bg-gradient-to-r from-slate-900 via-slate-800 to-blue-900 px-6 pt-6 pb-16 text-white">
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 rounded-xl bg-white/10 p-2 text-white/80 transition hover:bg-white/20 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" strokeWidth={2} />
          </button>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-200">
            <ShieldCheck className="h-4 w-4" />
            <span>Staff Account &amp; Permission Profile</span>
          </div>
        </div>

        {/* Profile Card Overlay */}
        <div className="relative -mt-10 px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border-4 border-white bg-slate-100 text-2xl font-black text-slate-800 shadow-md">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="mb-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-xl font-bold text-slate-900">{user.name}</h2>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      isActive
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-rose-100 text-rose-700"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isActive ? "bg-emerald-500" : "bg-rose-500"
                      }`}
                    />
                    {user.status || "Active"}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-bold ${roleConfig.badgeBg} ${roleConfig.badgeText}`}
                  >
                    {user.role}
                  </span>
                </div>
                <p className="font-mono text-xs text-slate-400 mt-0.5">{user.id}</p>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-2">
              {onToggleStatus && user.id !== "usr_user" && user.id !== "usr_admin" && (
                <button
                  type="button"
                  onClick={() => onToggleStatus(user)}
                  className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition cursor-pointer shadow-2xs ${
                    isActive
                      ? "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                      : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                  }`}
                >
                  {isActive ? (
                    <>
                      <UserX className="h-3.5 w-3.5" />
                      <span>Deactivate</span>
                    </>
                  ) : (
                    <>
                      <UserCheck className="h-3.5 w-3.5" />
                      <span>Activate</span>
                    </>
                  )}
                </button>
              )}

              {onEdit && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onEdit(user);
                  }}
                  className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 cursor-pointer"
                >
                  <Edit className="h-3.5 w-3.5" />
                  <span>Edit Profile &amp; Permissions</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="mt-4 flex-1 overflow-y-auto px-6 pb-6 space-y-5">
          {/* Contact & Meta Cards */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                  <Mail className="h-4 w-4" />
                </span>
                <div>
                  <div className="text-[11px] font-medium text-slate-400">Email Address (Login)</div>
                  <div className="text-xs font-semibold text-slate-800">{user.email}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopyEmail}
                title="Copy email address"
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white hover:text-slate-600 cursor-pointer"
              >
                {copiedEmail ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </button>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600">
                <Phone className="h-4 w-4" />
              </span>
              <div>
                <div className="text-[11px] font-medium text-slate-400">Phone Number</div>
                <div className="text-xs font-semibold text-slate-800">
                  {user.phone || "+880 1711-XXXXXX"}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-100 text-purple-600">
                <Shield className="h-4 w-4" />
              </span>
              <div>
                <div className="text-[11px] font-medium text-slate-400">Assigned Role</div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                  <span>{user.role}</span>
                  <span
                    className={`rounded px-1.5 py-0.2 text-[10px] font-bold ${roleConfig.badgeBg} ${roleConfig.badgeText}`}
                  >
                    {roleConfig.shortCode}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-100 text-amber-600">
                <Calendar className="h-4 w-4" />
              </span>
              <div>
                <div className="text-[11px] font-medium text-slate-400">Account Created</div>
                <div className="text-xs font-semibold text-slate-800">
                  {new Date(user.createdAt).toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Role Description Card */}
          <div className={`rounded-xl border ${roleConfig.cardBorder} ${roleConfig.cardBg} p-4`}>
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
              <span
                className={`flex h-5 w-5 items-center justify-center rounded-md ${roleConfig.badgeBg} ${roleConfig.badgeText} text-[10px] font-black`}
              >
                {roleConfig.shortCode}
              </span>
              <span>Role Overview: {user.role}</span>
            </div>
            <p className="mt-1 text-xs text-slate-600 leading-relaxed">
              {roleConfig.description}
            </p>
            <p className="mt-0.5 text-xs text-slate-500 font-bangla">
              {roleConfig.bnDescription}
            </p>
          </div>

          {/* Granular Permissions Section */}
          <div className="space-y-3">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Live Permissions &amp; Access Rights (সিস্টেম অনুমতি)
                </h3>
                <p className="text-xs text-slate-500">
                  User login করলে এই permissions অনুযায়ী নির্দিষ্ট page ও sensitive actions ব্যবহার করতে পারবে
                </p>
              </div>

              {/* Filter Tabs */}
              <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 text-xs">
                <button
                  type="button"
                  onClick={() => setFilterView("all")}
                  className={`rounded-lg px-2.5 py-1 font-semibold transition cursor-pointer ${
                    filterView === "all" ? "bg-white text-slate-900 shadow-2xs" : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  All ({ALL_PERMISSION_KEYS.length})
                </button>
                <button
                  type="button"
                  onClick={() => setFilterView("granted")}
                  className={`rounded-lg px-2.5 py-1 font-semibold transition cursor-pointer ${
                    filterView === "granted" ? "bg-emerald-600 text-white shadow-2xs" : "text-emerald-700 hover:bg-emerald-50"
                  }`}
                >
                  Granted ({grantedCount})
                </button>
                <button
                  type="button"
                  onClick={() => setFilterView("restricted")}
                  className={`rounded-lg px-2.5 py-1 font-semibold transition cursor-pointer ${
                    filterView === "restricted" ? "bg-rose-600 text-white shadow-2xs" : "text-rose-700 hover:bg-rose-50"
                  }`}
                >
                  Restricted ({restrictedCount})
                </button>
              </div>
            </div>

            {/* Category Cards with Green vs Red Indicators */}
            <div className="space-y-3">
              {categories.map(([categoryName, perms]) => (
                <div
                  key={categoryName}
                  className="rounded-xl border border-slate-200/90 bg-white overflow-hidden shadow-2xs"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-4 py-2">
                    <span className="font-bold text-xs text-slate-800">{categoryName}</span>
                    <span className="text-[11px] font-semibold text-slate-500">
                      {perms.filter((p) => userPermissions.has(p.id)).length} / {perms.length} Active
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-2 p-3 sm:grid-cols-2">
                    {perms.map((p) => {
                      const isGranted = userPermissions.has(p.id);
                      return (
                        <div
                          key={p.id}
                          className={`flex items-start gap-2.5 rounded-lg border p-2.5 ${
                            isGranted
                              ? "border-emerald-200 bg-emerald-50/40"
                              : "border-slate-100 bg-slate-50/40 opacity-60"
                          }`}
                        >
                          <span
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md ${
                              isGranted
                                ? "bg-emerald-600 text-white"
                                : "bg-slate-200 text-slate-400"
                            }`}
                          >
                            {isGranted ? (
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            ) : (
                              <XCircle className="h-3.5 w-3.5" />
                            )}
                          </span>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span
                                className={`text-xs font-bold ${
                                  isGranted ? "text-slate-900" : "text-slate-500 line-through"
                                }`}
                              >
                                {p.label}
                              </span>
                              {p.isSensitive && (
                                <span className="rounded px-1.5 py-0.2 text-[9px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                                  ⚠️ Sensitive
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-slate-500 font-bangla">
                              {p.bnLabel}
                            </div>
                            <div className="text-[11px] text-slate-400 leading-tight mt-0.5">
                              {p.description}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/80 px-6 py-3.5">
          <div className="text-xs text-slate-500">
            Current Status:{" "}
            <strong className={isActive ? "text-emerald-600" : "text-rose-600"}>
              {isActive ? "Active Account" : "Deactivated Account"}
            </strong>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-5 py-2 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
