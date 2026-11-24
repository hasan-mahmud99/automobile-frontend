"use client";

import {
  CheckCircle2,
  Edit3,
  Eye,
  LogIn,
  Mail,
  Phone,
  Shield,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserX,
  Users as UsersIcon,
  Zap,
} from "lucide-react";
import type { UserAccount } from "@/lib/auth";
import { ALL_PERMISSION_KEYS, getDefaultPermissionsForRole } from "@/lib/auth";
import { ROLE_CONFIGS } from "@/data/users";

interface UsersTableProps {
  users: UserAccount[];
  currentUser?: UserAccount | null;
  onView: (user: UserAccount) => void;
  onEdit: (user: UserAccount) => void;
  onDelete: (user: UserAccount) => void;
  onToggleStatus: (user: UserAccount) => void;
  onSwitchUser?: (user: UserAccount) => void;
}

export default function UsersTable({
  users,
  currentUser,
  onView,
  onEdit,
  onDelete,
  onToggleStatus,
  onSwitchUser,
}: UsersTableProps) {
  if (users.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 mb-3">
          <UsersIcon className="h-6 w-6" />
        </span>
        <h3 className="text-sm font-semibold text-slate-700">No users found</h3>
        <p className="mt-1 text-xs text-slate-400">
          Try adjusting your search query, role filter, or status filter.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[940px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-slate-100 text-left text-xs font-semibold text-slate-400 bg-slate-50/50">
            <th className="py-3 px-4">User &amp; ID</th>
            <th className="py-3 px-4">Email / Login</th>
            <th className="py-3 px-4">Phone</th>
            <th className="py-3 px-4">Assigned Role</th>
            <th className="py-3 px-4 text-center">Permissions</th>
            <th className="py-3 px-4 text-center">Status</th>
            <th className="py-3 px-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-slate-700">
          {users.map((u) => {
            const roleConfig = ROLE_CONFIGS[u.role] || ROLE_CONFIGS["Salesman"];
            const isActive = (u.status || "Active") === "Active";
            const isRootAdmin = u.id === "usr_user" || u.id === "usr_admin";
            const isCurrent = currentUser?.id === u.id || currentUser?.email === u.email;

            const permCount =
              u.role === "Admin" || u.role === "Administrator"
                ? ALL_PERMISSION_KEYS.length
                : (u.permissions && u.permissions.length > 0
                    ? u.permissions.length
                    : getDefaultPermissionsForRole(u.role).length);

            return (
              <tr
                key={u.id}
                className={`transition group ${
                  isCurrent ? "bg-blue-50/40" : "hover:bg-slate-50/80"
                }`}
              >
                {/* User Column */}
                <td className="whitespace-nowrap py-3.5 px-4">
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-bold shadow-2xs ${roleConfig.avatarBg} ${roleConfig.avatarText}`}
                    >
                      {u.name.charAt(0).toUpperCase()}
                    </span>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-slate-900 group-hover:text-blue-600 transition">
                          {u.name}
                        </span>
                        {isCurrent && (
                          <span className="rounded bg-blue-600 px-1.5 py-0.2 text-[9px] font-bold text-white">
                            YOU
                          </span>
                        )}
                      </div>
                      <span className="font-mono text-xs text-slate-400">{u.id}</span>
                    </div>
                  </div>
                </td>

                {/* Email Column */}
                <td className="whitespace-nowrap py-3.5 px-4 text-xs font-medium text-slate-600">
                  <div className="flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5 text-slate-400" />
                    <span>{u.email}</span>
                  </div>
                </td>

                {/* Phone Column */}
                <td className="whitespace-nowrap py-3.5 px-4 text-xs font-medium text-slate-600">
                  <div className="flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-slate-400" />
                    <span>{u.phone || "+880 1711-XXXXXX"}</span>
                  </div>
                </td>

                {/* Assigned Role */}
                <td className="whitespace-nowrap py-3.5 px-4">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${roleConfig.badgeBg} ${roleConfig.badgeText}`}
                  >
                    <span className="font-black text-[10px]">{roleConfig.shortCode}</span>
                    <span>{u.role}</span>
                  </span>
                </td>

                {/* Permissions Count */}
                <td className="whitespace-nowrap py-3.5 px-4 text-center">
                  <span
                    className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-mono font-semibold ${
                      permCount === ALL_PERMISSION_KEYS.length
                        ? "bg-purple-50 text-purple-700"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    <Shield className="h-3 w-3" />
                    <span>
                      {permCount}/{ALL_PERMISSION_KEYS.length}
                    </span>
                  </span>
                </td>

                {/* Status Column */}
                <td className="whitespace-nowrap py-3.5 px-4 text-center">
                  <button
                    type="button"
                    disabled={isRootAdmin}
                    onClick={() => onToggleStatus(u)}
                    title={
                      isRootAdmin
                        ? "Protected root account"
                        : `Click to ${isActive ? "deactivate" : "activate"} user`
                    }
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold transition ${
                      isRootAdmin ? "cursor-default" : "cursor-pointer hover:opacity-80"
                    } ${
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
                    <span>{u.status || "Active"}</span>
                  </button>
                </td>

                {/* Action Buttons */}
                <td className="whitespace-nowrap py-3.5 px-4 text-right">
                  <div className="flex items-center justify-end gap-1.5">
                    {/* Live Switch User button */}
                    {onSwitchUser && (
                      <button
                        type="button"
                        onClick={() => onSwitchUser(u)}
                        title={`Log in as ${u.name} (${u.role}) to test permissions`}
                        className={`flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold transition cursor-pointer ${
                          isCurrent
                            ? "bg-blue-600 text-white shadow-xs"
                            : "bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-blue-700"
                        }`}
                      >
                        <Zap className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">
                          {isCurrent ? "Active" : "Switch"}
                        </span>
                      </button>
                    )}

                    {/* View Details */}
                    <button
                      type="button"
                      onClick={() => onView(u)}
                      title={`View ${u.name} permissions profile`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600 transition hover:bg-blue-50 hover:text-blue-600 cursor-pointer"
                    >
                      <Eye className="h-4 w-4" />
                    </button>

                    {/* Edit Profile */}
                    <button
                      type="button"
                      onClick={() => onEdit(u)}
                      title={`Edit ${u.name} role & permissions`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600 transition hover:bg-amber-50 hover:text-amber-600 cursor-pointer"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>

                    {/* Delete Account */}
                    {!isRootAdmin && (
                      <button
                        type="button"
                        onClick={() => onDelete(u)}
                        title={`Delete ${u.name} account`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
