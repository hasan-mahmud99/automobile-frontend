"use client";

import { useEffect, useRef } from "react";
import { Printer, RotateCcw, Search, X } from "lucide-react";
import ExportMenu from "@/components/common/ExportMenu";
import type { UserAccount } from "@/lib/auth";
import { USER_ROLES, type UsersSortBy } from "@/data/users";

interface UsersFilterBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  roleFilter: string;
  onRoleFilterChange: (value: string) => void;
  statusFilter: string;
  onStatusFilterChange: (value: string) => void;
  sortBy: UsersSortBy;
  onSortByChange: (value: UsersSortBy) => void;
  users: UserAccount[];
  isFiltered?: boolean;
  onReset: () => void;
  onPrint?: () => void;
}

const SELECT_H = "h-[40px]";
const selectCls =
  `${SELECT_H} rounded-xl border border-slate-200 bg-white px-3 text-xs sm:text-sm font-medium text-slate-700 ` +
  "focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer transition hover:border-slate-300 shrink-0";

export default function UsersFilterBar({
  search,
  onSearchChange,
  roleFilter,
  onRoleFilterChange,
  statusFilter,
  onStatusFilterChange,
  sortBy,
  onSortByChange,
  users,
  isFiltered,
  onReset,
  onPrint,
}: UsersFilterBarProps) {
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Keyboard shortcut Ctrl+K
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        const target = event.target as HTMLElement | null;
        if (target && target.tagName === "INPUT" && target !== searchInputRef.current) {
          return;
        }
        event.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  function getCsvRows(): (string | number)[][] {
    return [
      ["#", "Account ID", "Full Name", "Email Address", "Phone", "Role", "Status", "Created Date"],
      ...users.map((u, index) => [
        index + 1,
        u.id,
        u.name,
        u.email,
        u.phone || "—",
        u.role,
        u.status || "Active",
        u.createdAt.slice(0, 10),
      ]),
    ];
  }

  return (
    <div className="mb-4">
      {/* Dynamic 1-Row Unified Search & Filter Toolbar */}
      <div className="flex flex-wrap items-center gap-2.5">
        {/* Dynamic Elastic Search Bar */}
        <div className="relative min-w-[200px] flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            strokeWidth={2}
          />
          <input
            ref={searchInputRef}
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by name, email, phone, role, or ID…"
            aria-label="Search users"
            className={`${SELECT_H} w-full rounded-xl border border-slate-200 bg-slate-50/60 pl-9 pr-14 text-sm text-slate-800 placeholder-slate-400 outline-none transition hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100`}
          />
          {search ? (
            <button
              type="button"
              onClick={() => {
                onSearchChange("");
                searchInputRef.current?.focus();
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
              title="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 hidden font-mono text-[10px] text-slate-400 border border-slate-200 bg-white rounded px-1.5 py-0.5 lg:inline-block shadow-2xs">
              Ctrl+K
            </span>
          )}
        </div>

        {/* Role Filter */}
        <select
          value={roleFilter}
          onChange={(e) => onRoleFilterChange(e.target.value)}
          className={selectCls}
          aria-label="Filter by role"
        >
          <option value="all">All Roles</option>
          {USER_ROLES.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>

        {/* Status Filter */}
        <select
          value={statusFilter}
          onChange={(e) => onStatusFilterChange(e.target.value)}
          className={selectCls}
          aria-label="Filter by status"
        >
          <option value="all">All Status</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>

        {/* Sort Filter */}
        <select
          value={sortBy}
          onChange={(e) => onSortByChange(e.target.value as UsersSortBy)}
          className={selectCls}
          aria-label="Sort users"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="name-asc">Name (A to Z)</option>
          <option value="name-desc">Name (Z to A)</option>
          <option value="role">Role</option>
        </select>

        {/* Divider */}
        <div className="hidden h-6 w-px shrink-0 bg-slate-200 sm:block" />

        {/* Export Menu */}
        <ExportMenu
          filename="staff-users-roles.csv"
          title="Staff Users and Roles"
          getCsvRows={getCsvRows}
        />

        {/* Print Button */}
        {onPrint && (
          <button
            type="button"
            onClick={onPrint}
            className={`${SELECT_H} flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 cursor-pointer shadow-2xs`}
          >
            <Printer className="h-4 w-4" strokeWidth={2} />
            <span>Print</span>
          </button>
        )}

        {/* Reset Filters */}
        {isFiltered && (
          <button
            type="button"
            onClick={onReset}
            className={`${SELECT_H} flex shrink-0 items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 cursor-pointer shadow-2xs`}
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={2.5} />
            <span>Reset</span>
          </button>
        )}
      </div>
    </div>
  );
}
