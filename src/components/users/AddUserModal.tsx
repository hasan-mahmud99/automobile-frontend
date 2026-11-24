"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  ShieldAlert,
  ShieldCheck,
  ShoppingCart,
  UserPlus,
  Users,
  Wallet,
  X,
} from "lucide-react";
import type { UserAccount, UserRole, PermissionKey } from "@/lib/auth";
import {
  ALL_PERMISSIONS,
  ALL_PERMISSION_KEYS,
  getDefaultPermissionsForRole,
} from "@/lib/auth";
import { ROLE_CONFIGS } from "@/data/users";

interface AddUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (user: UserAccount) => void;
}

// Compute categories once statically outside the component to prevent Hook Order violations
const PERMISSION_CATEGORIES: [string, typeof ALL_PERMISSIONS][] = (() => {
  const map = new Map<string, typeof ALL_PERMISSIONS>();
  ALL_PERMISSIONS.forEach((p) => {
    if (!map.has(p.category)) {
      map.set(p.category, []);
    }
    map.get(p.category)!.push(p);
  });
  return Array.from(map.entries());
})();

const RECOMMENDED_ROLES: { id: UserRole; title: string; subtitle: string; icon: any }[] = [
  { id: "Admin", title: "Owner / Admin", subtitle: "Full Access (সবকিছু)", icon: ShieldCheck },
  { id: "Manager", title: "Manager (Rahim)", subtitle: "Operations & Reports", icon: Users },
  { id: "Salesman", title: "Salesman (Karim)", subtitle: "POS, Sales & Customers", icon: ShoppingCart },
  { id: "Accountant", title: "Accountant (Hasan)", subtitle: "Accounts, Expenses, Due", icon: Wallet },
];

export default function AddUserModal({
  isOpen,
  onClose,
  onSubmit,
}: AddUserModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<UserRole>("Salesman");
  const [status, setStatus] = useState<"Active" | "Inactive">("Active");
  const [selectedPermissions, setSelectedPermissions] = useState<Set<PermissionKey>>(
    () => new Set(getDefaultPermissionsForRole("Salesman"))
  );
  const [error, setError] = useState<string | null>(null);

  // All Hooks MUST be called above any early return (React Rules of Hooks)
  if (!isOpen) return null;

  function handleRoleChange(newRole: UserRole) {
    setRole(newRole);
    const defaults = getDefaultPermissionsForRole(newRole);
    setSelectedPermissions(new Set(defaults));
  }

  function togglePermission(key: PermissionKey) {
    setSelectedPermissions((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  }

  function handleSelectAllCategory(category: string) {
    const categoryPerms = ALL_PERMISSIONS.filter((p) => p.category === category);
    setSelectedPermissions((prev) => {
      const next = new Set(prev);
      categoryPerms.forEach((p) => next.add(p.id));
      return next;
    });
  }

  function handleDeselectAllCategory(category: string) {
    const categoryPerms = ALL_PERMISSIONS.filter((p) => p.category === category);
    setSelectedPermissions((prev) => {
      const next = new Set(prev);
      categoryPerms.forEach((p) => next.delete(p.id));
      return next;
    });
  }

  function handleResetToDefaults() {
    setSelectedPermissions(new Set(getDefaultPermissionsForRole(role)));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError("Please enter the user's full name.");
      return;
    }

    if (!email.trim() || !email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }

    const newUser: UserAccount = {
      id: `usr_${Date.now().toString().slice(-6)}`,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim() || "+880 1700-000000",
      password: password.trim() || "pass1234",
      role,
      status,
      permissions: Array.from(selectedPermissions),
      createdAt: new Date().toISOString(),
    };

    onSubmit(newUser);
    // Reset form
    setName("");
    setEmail("");
    setPhone("");
    setPassword("");
    setShowPassword(false);
    setRole("Salesman");
    setStatus("Active");
    setSelectedPermissions(new Set(getDefaultPermissionsForRole("Salesman")));
    setError(null);
    onClose();
  }

  const roleConfig = ROLE_CONFIGS[role] || ROLE_CONFIGS["Salesman"];

  const defaultPerms = getDefaultPermissionsForRole(role);
  const isCustomized =
    defaultPerms.length !== selectedPermissions.size ||
    defaultPerms.some((p) => !selectedPermissions.has(p));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4">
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
        aria-label="Add User Account & Assign Permissions"
        className="relative flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl animate-in fade-in"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 bg-slate-50/70">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
              <UserPlus className="h-5 w-5" strokeWidth={2.2} />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900">Add User</h2>
                <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-[10px] font-bold text-blue-800">
                  RBAC System
                </span>
              </div>
              <p className="text-xs text-slate-500">
                নতুন ইউজার তৈরি করুন এবং role ও permissions নির্ধারণ করুন
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-200 hover:text-slate-600 cursor-pointer"
          >
            <X className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>

        {error && (
          <div className="mx-6 mt-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* 1. BASIC INFORMATION */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-100 text-[11px] font-black text-blue-700">
                  1
                </span>
                <span>Basic User Information (ব্যবহারকারীর সাধারণ তথ্য)</span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {/* Full Name */}
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Full Name (নাম) *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setError(null);
                    }}
                    placeholder="e.g. Karim Ahmed"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                  />
                </div>

                {/* Email / Username */}
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Email / Login ID (ইউজারনেম) *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError(null);
                    }}
                    placeholder="karim@partsbiz.com"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                  />
                </div>

                {/* Phone */}
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Mobile Number (মোবাইল নম্বর)
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+880 1713-XXXXXX"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                  />
                </div>

                {/* Password */}
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Password / Temporary Password (পাসওয়ার্ড)
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="•••••••• (default: pass1234)"
                      className="w-full rounded-xl border border-slate-200 pl-3.5 pr-10 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      title={showPassword ? "Hide password (পাসওয়ার্ড লুকান)" : "Show password (পাসওয়ার্ড দেখুন)"}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Status */}
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Account Status (অবস্থা)
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as "Active" | "Inactive")}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 cursor-pointer"
                  >
                    <option value="Active">Active (সক্রিয়)</option>
                    <option value="Inactive">Inactive (নিষ্ক্রিয়)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* 2. ROLE SELECTION */}
            <div className="space-y-3 pt-3 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-100 text-[11px] font-black text-blue-700">
                    2
                  </span>
                  <span>Select Role (দায়িত্বের ধরন নির্বাচন)</span>
                </div>
                <span className="text-xs text-slate-400">
                  Role select করলেই system automatically তার permissions load করবে
                </span>
              </div>

              {/* 4 Recommended Roles Grid */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                {RECOMMENDED_ROLES.map((r) => {
                  const IconComp = r.icon;
                  const isSelected = role === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => handleRoleChange(r.id)}
                      className={`flex flex-col text-left p-3 rounded-xl border transition cursor-pointer ${
                        isSelected
                          ? "border-blue-600 bg-blue-50/80 shadow-xs ring-2 ring-blue-500/20"
                          : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span
                          className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                            isSelected ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          <IconComp className="h-4 w-4" />
                        </span>
                        {isSelected && (
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-white">
                            <Check className="h-3 w-3 stroke-[3]" />
                          </span>
                        )}
                      </div>
                      <div className="font-bold text-xs text-slate-900">{r.title}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">{r.subtitle}</div>
                    </button>
                  );
                })}
              </div>

              {/* Role Description Banner */}
              <div className={`rounded-xl border p-3 text-xs ${roleConfig.cardBorder} ${roleConfig.cardBg}`}>
                <div className="flex items-center justify-between">
                  <div className="font-bold text-slate-900 flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-blue-600" />
                    <span>{roleConfig.role} Access Scope:</span>
                  </div>
                  <span className="text-[11px] font-semibold text-slate-500">
                    Default: {getDefaultPermissionsForRole(role).length} of {ALL_PERMISSION_KEYS.length} permissions
                  </span>
                </div>
                <p className="mt-1 text-slate-600">{roleConfig.description}</p>
                <p className="mt-0.5 text-slate-500 italic font-bangla">{roleConfig.bnDescription}</p>
              </div>
            </div>

            {/* 3. PERMISSIONS ASSIGNMENT & CUSTOMIZATION */}
            <div className="space-y-3 pt-3 border-t border-slate-100">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-100 text-[11px] font-black text-blue-700">
                    3
                  </span>
                  <span>
                    Permissions Matrix (কোন কোন কাজ করতে পারবে নির্ধারণ করুন)
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                    Selected: {selectedPermissions.size} / {ALL_PERMISSION_KEYS.length}
                  </span>
                  {isCustomized && (
                    <button
                      type="button"
                      onClick={handleResetToDefaults}
                      className="text-[11px] font-semibold text-blue-600 hover:text-blue-800 hover:underline cursor-pointer"
                    >
                      Reset to {role} Defaults
                    </button>
                  )}
                </div>
              </div>

              {/* Sensitive action callout */}
              <div className="flex items-center gap-2 rounded-xl bg-amber-50/80 border border-amber-200/80 px-3 py-2 text-xs text-amber-800">
                <ShieldAlert className="h-4 w-4 text-amber-600 shrink-0" />
                <span>
                  <strong>Sensitive Actions:</strong> যেমন Salesman-এর জন্য <code>Sales Create</code> চালু থাকলেও <code>Sales Delete</code> বন্ধ রাখা হয়েছে। Manager-এর জন্য <code>Sales Return Approve</code> অনুমোদিত।
                </span>
              </div>

              {/* Categories & Checkboxes */}
              <div className="space-y-3.5">
                {PERMISSION_CATEGORIES.map(([categoryName, perms]) => (
                  <div
                    key={categoryName}
                    className="rounded-xl border border-slate-200/90 bg-white overflow-hidden shadow-2xs"
                  >
                    {/* Category Header */}
                    <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/80 px-4 py-2.5">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs text-slate-800">{categoryName}</span>
                        <span className="rounded-full bg-slate-200 px-1.5 py-0.2 text-[10px] font-bold text-slate-600">
                          {perms.filter((p) => selectedPermissions.has(p.id)).length} / {perms.length}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <button
                          type="button"
                          onClick={() => handleSelectAllCategory(categoryName)}
                          className="text-[11px] font-semibold text-blue-600 hover:text-blue-800 cursor-pointer"
                        >
                          Select All
                        </button>
                        <span className="text-slate-300">•</span>
                        <button
                          type="button"
                          onClick={() => handleDeselectAllCategory(categoryName)}
                          className="text-[11px] font-semibold text-slate-500 hover:text-slate-700 cursor-pointer"
                        >
                          Clear
                        </button>
                      </div>
                    </div>

                    {/* Permissions List Grid */}
                    <div className="grid grid-cols-1 gap-2 p-3 sm:grid-cols-2">
                      {perms.map((p) => {
                        const isChecked = selectedPermissions.has(p.id);
                        return (
                          <label
                            key={p.id}
                            className={`flex items-start gap-2.5 rounded-lg border p-2.5 transition cursor-pointer ${
                              isChecked
                                ? "border-blue-200 bg-blue-50/40"
                                : "border-slate-100 bg-slate-50/30 opacity-75 hover:opacity-100 hover:bg-slate-50"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => togglePermission(p.id)}
                              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="font-bold text-xs text-slate-900">{p.label}</span>
                                {p.isSensitive && (
                                  <span className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.2 text-[9px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                                    ⚠️ Sensitive
                                  </span>
                                )}
                              </div>
                              <div className="text-[10px] text-blue-600/80 font-medium font-bangla">
                                {p.bnLabel}
                              </div>
                              <p className="text-[11px] text-slate-500 mt-0.5 leading-tight">
                                {p.description}
                              </p>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/80 px-6 py-3.5">
            <div className="text-xs text-slate-500">
              Assigned: <strong className="text-slate-900">{selectedPermissions.size}</strong> privileges to <strong>{role}</strong>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>Create &amp; Save User</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
