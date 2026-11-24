"use client";

import { ChevronDown, LogOut, Settings, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  canAccessNavItem,
  getCurrentUser,
  logoutUser,
  type UserAccount,
} from "@/lib/auth";

const roleColors: Record<string, string> = {
  Admin:      "from-violet-500 to-indigo-600",
  Salesman:   "from-amber-400 to-orange-500",
  Manager:    "from-blue-500 to-cyan-600",
  Accountant: "from-emerald-500 to-teal-600",
};

const roleBadge: Record<string, string> = {
  Admin:      "bg-violet-100 text-violet-700",
  Salesman:   "bg-amber-100 text-amber-700",
  Manager:    "bg-blue-100 text-blue-700",
  Accountant: "bg-emerald-100 text-emerald-700",
};

function Avatar({ name, role, size = "md" }: { name: string; role: string; size?: "sm" | "md" | "lg" }) {
  const gradient = roleColors[role] || "from-slate-500 to-slate-700";
  const cls = size === "lg" ? "h-12 w-12 text-base" : size === "sm" ? "h-7 w-7 text-[11px]" : "h-9 w-9 text-sm";
  return (
    <span className={`flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${gradient} font-bold text-white shadow-sm ${cls}`}>
      {name.charAt(0).toUpperCase()}
    </span>
  );
}

export default function ProfileMenu() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setCurrentUser(getCurrentUser());

    function handleUserChanged(e: Event) {
      const ev = e as CustomEvent<UserAccount>;
      setCurrentUser(ev.detail || getCurrentUser());
    }
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }

    window.addEventListener("auth:userChanged", handleUserChanged);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      window.removeEventListener("auth:userChanged", handleUserChanged);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  function handleLogout() {
    setIsOpen(false);
    logoutUser();
    router.push("/");
  }

  const name  = currentUser?.name  || "Admin";
  const role  = currentUser?.role  || "Admin";
  const email = currentUser?.email || "admin@partsbiz.com";

  return (
    <div ref={containerRef} className="relative">
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        aria-expanded={isOpen}
        className="flex items-center gap-2.5 rounded-xl px-2.5 py-1.5 transition hover:bg-slate-100 cursor-pointer"
      >
        <Avatar name={name} role={role} />
        <span className="hidden leading-tight sm:block">
          <span className="block text-xs font-bold text-slate-900 truncate max-w-[120px]">{name}</span>
          <span className={`block text-[11px] font-semibold truncate max-w-[120px] ${roleBadge[role]?.split(" ")[1] || "text-blue-600"}`}>
            {role}
          </span>
        </span>
        <ChevronDown
          className={`hidden h-3.5 w-3.5 text-slate-400 transition-transform sm:block ${isOpen ? "rotate-180" : ""}`}
          strokeWidth={2}
        />
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute right-0 z-50 mt-2 w-60 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-150">

          {/* ── User Info Header ── */}
          <div className="flex items-center gap-3 bg-gradient-to-br from-slate-50 to-slate-100/60 px-4 py-3.5 border-b border-slate-100">
            <Avatar name={name} role={role} size="lg" />
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-900 truncate">{name}</p>
              <p className="text-[11px] text-slate-400 truncate">{email}</p>
              <span className={`mt-1 inline-block rounded-md px-2 py-0.5 text-[10px] font-bold ${roleBadge[role] || "bg-blue-100 text-blue-700"}`}>
                {role}
              </span>
            </div>
          </div>



          {/* ── Actions ── */}
          <div className="p-2 space-y-0.5">
            {canAccessNavItem(currentUser, "users") && (
              <button
                type="button"
                onClick={() => { setIsOpen(false); router.push("/users"); }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
              >
                <Users className="h-4 w-4 text-blue-500 shrink-0" strokeWidth={2} />
                Manage Users & Roles
              </button>
            )}

            {canAccessNavItem(currentUser, "settings") && (
              <button
                type="button"
                onClick={() => { setIsOpen(false); router.push("/settings"); }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
              >
                <Settings className="h-4 w-4 text-slate-400 shrink-0" strokeWidth={2} />
                Settings
              </button>
            )}
          </div>

          {/* ── Log Out ── */}
          <div className="border-t border-slate-100 p-2">
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-bold text-rose-600 hover:bg-rose-50 transition cursor-pointer"
            >
              <LogOut className="h-4 w-4 shrink-0" strokeWidth={2} />
              Log Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
