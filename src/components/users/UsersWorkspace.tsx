"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Lock,
  Plus,
  Shield,
  ShieldAlert,
  ShieldCheck,
  ShoppingCart,
  User,
  UserCheck,
  UserCog,
  Users,
  Wallet,
  Zap,
} from "lucide-react";
import Breadcrumb from "@/components/common/Breadcrumb";
import Pagination from "@/components/common/Pagination";
import StatCard from "@/components/common/StatCard";
import AddUserModal from "@/components/users/AddUserModal";
import EditUserModal from "@/components/users/EditUserModal";
import DeleteUserModal from "@/components/users/DeleteUserModal";
import ViewUserModal from "@/components/users/ViewUserModal";
import UsersFilterBar from "@/components/users/UsersFilterBar";
import UsersTable from "@/components/users/UsersTable";
import type { UserAccount, UserRole } from "@/lib/auth";
import {
  getCurrentUser,
  switchActiveUser,
  hasPermission,
} from "@/lib/auth";
import {
  INITIAL_STAFF_USERS,
  loadStoredStaffUsers,
  ROLE_CONFIGS,
  saveStoredStaffUsers,
  type UsersSortBy,
} from "@/data/users";

interface ActionNotification {
  type: "success" | "error";
  text: string;
}

export default function UsersWorkspace() {
  const [users, setUsers] = useState<UserAccount[]>(INITIAL_STAFF_USERS);
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState<UsersSortBy>("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Modals state
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [viewingUser, setViewingUser] = useState<UserAccount | null>(null);
  const [editingUser, setEditingUser] = useState<UserAccount | null>(null);
  const [deletingUser, setDeletingUser] = useState<UserAccount | null>(null);
  const [notification, setNotification] = useState<ActionNotification | null>(null);

  // Hydrate stored users on client load
  useEffect(() => {
    const loaded = loadStoredStaffUsers();
    if (loaded && loaded.length > 0) {
      setUsers(loaded);
    }
    setCurrentUser(getCurrentUser());

    function handleUserChanged(e: Event) {
      const customEvent = e as CustomEvent<UserAccount>;
      setCurrentUser(customEvent.detail || getCurrentUser());
    }

    function handleUsersUpdated(e: Event) {
      const customEvent = e as CustomEvent<UserAccount[]>;
      if (customEvent.detail) {
        setUsers(customEvent.detail);
      }
    }

    window.addEventListener("auth:userChanged", handleUserChanged);
    window.addEventListener("auth:usersUpdated", handleUsersUpdated);
    return () => {
      window.removeEventListener("auth:userChanged", handleUserChanged);
      window.removeEventListener("auth:usersUpdated", handleUsersUpdated);
    };
  }, []);

  function showMessage(type: "success" | "error", text: string) {
    setNotification({ type, text });
    window.setTimeout(() => setNotification(null), 4500);
  }

  // Live KPI Calculations
  const totalUsers = users.length;
  const activeCount = users.filter((u) => (u.status || "Active") === "Active").length;
  const adminCount = users.filter((u) => u.role === "Admin" || u.role === "Administrator").length;
  const managerCount = users.filter((u) => u.role === "Manager" || u.role === "Store Manager").length;
  const salesmanCount = users.filter((u) => u.role === "Salesman" || u.role === "Sales Executive").length;
  const accountantCount = users.filter((u) => u.role === "Accountant").length;

  // Filter check
  const isFiltered =
    searchTerm.trim().length > 0 ||
    roleFilter !== "all" ||
    statusFilter !== "all" ||
    sortBy !== "newest";

  // Filter users
  const filteredUsers = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return users.filter((u) => {
      // Role filter
      if (roleFilter !== "all") {
        if (roleFilter === "Admin" && !(u.role === "Admin" || u.role === "Administrator")) return false;
        else if (roleFilter === "Manager" && !(u.role === "Manager" || u.role === "Store Manager")) return false;
        else if (roleFilter === "Salesman" && !(u.role === "Salesman" || u.role === "Sales Executive")) return false;
        else if (roleFilter === "Accountant" && u.role !== "Accountant") return false;
        else if (roleFilter !== "Admin" && roleFilter !== "Manager" && roleFilter !== "Salesman" && roleFilter !== "Accountant" && u.role !== roleFilter) return false;
      }

      // Status filter
      const userStatus = u.status || "Active";
      if (statusFilter !== "all" && userStatus !== statusFilter) return false;

      // Search filter
      if (!q) return true;
      const nameMatch = u.name.toLowerCase().includes(q);
      const emailMatch = u.email.toLowerCase().includes(q);
      const idMatch = u.id.toLowerCase().includes(q);
      const roleMatch = u.role.toLowerCase().includes(q);
      const phoneMatch = (u.phone || "").toLowerCase().includes(q);

      return nameMatch || emailMatch || idMatch || roleMatch || phoneMatch;
    });
  }, [users, searchTerm, roleFilter, statusFilter]);

  // Sort users
  const sortedUsers = useMemo(() => {
    const list = [...filteredUsers];
    switch (sortBy) {
      case "newest":
        return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      case "oldest":
        return list.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
      case "name-asc":
        return list.sort((a, b) => a.name.localeCompare(b.name));
      case "name-desc":
        return list.sort((a, b) => b.name.localeCompare(a.name));
      case "role":
        return list.sort((a, b) => a.role.localeCompare(b.role));
      default:
        return list;
    }
  }, [filteredUsers, sortBy]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(sortedUsers.length / pageSize));
  const validPage = Math.min(currentPage, totalPages);
  const paginatedUsers = useMemo(() => {
    const start = (validPage - 1) * pageSize;
    return sortedUsers.slice(start, start + pageSize);
  }, [sortedUsers, validPage, pageSize]);

  // Actions
  function handleResetFilters() {
    setSearchTerm("");
    setRoleFilter("all");
    setStatusFilter("all");
    setSortBy("newest");
    setCurrentPage(1);
  }

  function handleAddUser(newUser: UserAccount) {
    const nextUsers = [newUser, ...users];
    setUsers(nextUsers);
    saveStoredStaffUsers(nextUsers);
    handleResetFilters();
    showMessage("success", `User account "${newUser.name}" (${newUser.role}) created with customized permissions!`);
  }

  function handleEditUser(updatedUser: UserAccount) {
    const nextUsers = users.map((u) => (u.id === updatedUser.id ? updatedUser : u));
    setUsers(nextUsers);
    saveStoredStaffUsers(nextUsers);

    // If edited the active user, update active session
    if (currentUser && currentUser.id === updatedUser.id) {
      switchActiveUser(updatedUser.id);
    }

    showMessage("success", `Account "${updatedUser.name}" updated successfully.`);
  }

  function handleDeleteUser(userToDelete: UserAccount) {
    const nextUsers = users.filter((u) => u.id !== userToDelete.id);
    setUsers(nextUsers);
    saveStoredStaffUsers(nextUsers);
    setDeletingUser(null);
    showMessage("success", `User "${userToDelete.name}" removed from the system.`);
  }

  function handleToggleStatus(targetUser: UserAccount) {
    if (targetUser.id === "usr_user" || targetUser.id === "usr_admin") {
      showMessage("error", "The primary administrator account cannot be deactivated.");
      return;
    }

    const nextStatus: "Active" | "Inactive" =
      (targetUser.status || "Active") === "Active" ? "Inactive" : "Active";

    const nextUsers = users.map((u) =>
      u.id === targetUser.id ? { ...u, status: nextStatus } : u
    );
    setUsers(nextUsers);
    saveStoredStaffUsers(nextUsers);

    showMessage(
      "success",
      `User "${targetUser.name}" has been ${nextStatus === "Active" ? "activated" : "deactivated"}.`
    );
  }

  function handleSwitchUser(target: UserAccount) {
    const switched = switchActiveUser(target.id);
    setCurrentUser(switched);
    showMessage(
      "success",
      `Session switched to: ${switched.name} (${switched.role}). Navigation and permissions updated live!`
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-xs">
              <UserCog className="h-5 w-5" strokeWidth={2.25} />
            </span>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                Users &amp; Roles Management
              </h1>
              <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                Admin user তৈরি করবে এবং Role/Permission assign করে কে কোন কাজ করতে পারবে তা নিয়ন্ত্রণ করবে
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-start gap-3 sm:items-end">
          <Breadcrumb
            items={[
              { label: "Dashboard", href: "/dashboard" },
              { label: "Settings", href: "/settings" },
              { label: "Users & Roles" },
            ]}
          />

          <button
            type="button"
            onClick={() => setIsAddOpen(true)}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-200 hover:bg-blue-700 transition cursor-pointer"
          >
            <Plus className="h-4 w-4" strokeWidth={2.5} />
            <span>+ Add User</span>
          </button>
        </div>
      </div>

      {/* Action Notification Toast */}
      {notification && (
        <div
          role="alert"
          className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-medium animate-in fade-in ${
            notification.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          {notification.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
          )}
          <span>{notification.text}</span>
        </div>
      )}

      {/* Stats Row */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={ShieldCheck}
          iconClassName="bg-purple-100 text-purple-700"
          label="Owner / Admins"
          value={adminCount.toString()}
          caption="Full system control"
        />
        <StatCard
          icon={Users}
          iconClassName="bg-emerald-100 text-emerald-700"
          label="Managers"
          value={managerCount.toString()}
          caption="Operations & Return Approve"
        />
        <StatCard
          icon={ShoppingCart}
          iconClassName="bg-blue-100 text-blue-700"
          label="Salesmen / POS"
          value={salesmanCount.toString()}
          caption="POS billing & Customer"
        />
        <StatCard
          icon={Wallet}
          iconClassName="bg-amber-100 text-amber-800"
          label="Accountants"
          value={accountantCount.toString()}
          caption="Accounts, Dues & Ledger"
        />
      </div>

      {/* Filter and Table Container */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-2xs">
        {/* Filter Bar */}
        <UsersFilterBar
          search={searchTerm}
          onSearchChange={(val: string) => {
            setSearchTerm(val);
            setCurrentPage(1);
          }}
          roleFilter={roleFilter}
          onRoleFilterChange={(val: string) => {
            setRoleFilter(val);
            setCurrentPage(1);
          }}
          statusFilter={statusFilter}
          onStatusFilterChange={(val: string) => {
            setStatusFilter(val);
            setCurrentPage(1);
          }}
          sortBy={sortBy}
          onSortByChange={(val: UsersSortBy) => {
            setSortBy(val);
            setCurrentPage(1);
          }}
          users={users}
          onReset={handleResetFilters}
          isFiltered={isFiltered}
        />

        {/* Users Table */}
        <UsersTable
          users={paginatedUsers}
          currentUser={currentUser}
          onView={(user) => setViewingUser(user)}
          onEdit={(user) => setEditingUser(user)}
          onDelete={(user) => setDeletingUser(user)}
          onToggleStatus={handleToggleStatus}
          onSwitchUser={handleSwitchUser}
        />

        {/* Pagination */}
        {sortedUsers.length > 0 && (
          <div className="pt-2 border-t border-slate-100">
            <Pagination
              currentPage={validPage}
              totalPages={totalPages}
              visibleCount={paginatedUsers.length}
              totalCount={sortedUsers.length}
              itemLabel="users"
              pageSize={pageSize}
              onPageChange={(p) => setCurrentPage(p)}
            />
          </div>
        )}
      </div>

      {/* Modals */}
      <AddUserModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onSubmit={handleAddUser}
      />

      <EditUserModal
        user={editingUser}
        isOpen={Boolean(editingUser)}
        onClose={() => setEditingUser(null)}
        onSubmit={handleEditUser}
      />

      <ViewUserModal
        user={viewingUser}
        isOpen={Boolean(viewingUser)}
        onClose={() => setViewingUser(null)}
        onEdit={(user) => {
          setViewingUser(null);
          setEditingUser(user);
        }}
        onToggleStatus={handleToggleStatus}
      />

      <DeleteUserModal
        user={deletingUser}
        isOpen={Boolean(deletingUser)}
        onClose={() => setDeletingUser(null)}
        onConfirm={() => {
          if (deletingUser) {
            handleDeleteUser(deletingUser);
          }
        }}
      />
    </div>
  );
}
