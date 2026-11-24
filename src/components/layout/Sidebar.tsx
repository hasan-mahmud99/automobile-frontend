"use client";

import { ChevronDown, Shield, ShieldCheck, UserCheck, Zap } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import BrandLogo from "@/components/brand/BrandLogo";
import { navItems, type NavItem, type NavChild } from "@/data/navigation";
import {
  canAccessNavItem,
  getCurrentUser,
  type UserAccount,
} from "@/lib/auth";

interface SidebarProps {
  activeId?: string;
  className?: string;
  onNavigate?: () => void;
  isCollapsed?: boolean;
}

function findParentIdForChild(childId: string): string | null {
  const parent = navItems.find((item) =>
    item.children?.some((child) => child.id === childId)
  );
  return parent?.id ?? null;
}

export default function Sidebar({
  activeId = "dashboard",
  className = "",
  onNavigate,
  isCollapsed = false,
}: SidebarProps) {
  const [active, setActive] = useState(activeId);
  const [expandedId, setExpandedId] = useState<string | null>(() =>
    findParentIdForChild(activeId)
  );
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setActive(activeId);
    const parentId = findParentIdForChild(activeId);
    if (parentId) {
      setExpandedId(parentId);
    }
  }, [activeId]);

  useEffect(() => {
    setIsMounted(true);
    setCurrentUser(getCurrentUser());

    function handleUserChanged(e: Event) {
      const customEvent = e as CustomEvent<UserAccount>;
      setCurrentUser(customEvent.detail || getCurrentUser());
    }

    window.addEventListener("auth:userChanged", handleUserChanged);
    return () => {
      window.removeEventListener("auth:userChanged", handleUserChanged);
    };
  }, []);

  // Filter navigation items strictly based on user's authorized privileges
  const visibleNavItems = useMemo(() => {
    if (!isMounted || !currentUser) {
      return navItems;
    }

    // Root superadmins have full access
    if (currentUser.id === "usr_admin" || currentUser.id === "usr_user") {
      return navItems;
    }

    return navItems
      .map((item) => {
        if (!canAccessNavItem(currentUser, item.id)) {
          return null;
        }

        if (item.children && item.children.length > 0) {
          const permittedChildren = item.children.filter((child) =>
            canAccessNavItem(currentUser, child.id)
          );

          if (permittedChildren.length === 0 && !item.href) {
            return null;
          }

          return {
            ...item,
            children: permittedChildren,
          };
        }

        return item;
      })
      .filter((item): item is NavItem => item !== null);
  }, [isMounted, currentUser]);

  const userRole = currentUser?.role || "Admin";
  const userName = currentUser?.name || "Admin";

  return (
    <aside
      className={`flex h-full shrink-0 flex-col bg-slate-900 transition-[width] duration-200 ${
        isCollapsed ? "w-20" : "w-64"
      } ${className}`}
    >
      {/* Brand Header */}
      <div
        className={`flex items-center border-b border-white/10 px-5 py-6 ${
          isCollapsed ? "justify-center px-3" : ""
        }`}
      >
        {isCollapsed ? (
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-600 to-blue-700 text-white shadow-md">
            <span className="text-sm font-bold">P</span>
          </div>
        ) : (
          <BrandLogo size="sm" variant="dark" />
        )}
      </div>

      {/* Navigation List */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {visibleNavItems.map((item) => {
          const Icon = item.icon;
          const hasChildren = Boolean(item.children?.length);
          const isExpanded = expandedId === item.id;
          const isActive = item.id === active;
          const isParentOfActive =
            item.children?.some((child) => child.id === active) ?? false;

          const itemClassName = `flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
            isCollapsed ? "justify-center px-0" : ""
          } ${
            isActive
              ? "bg-blue-600 text-white shadow-sm shadow-blue-900/40"
              : isParentOfActive
                ? "bg-white/5 text-white"
                : "text-slate-300 hover:bg-white/5 hover:text-white"
          }`;

          const itemContent = (
            <>
              <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={2} />
              {!isCollapsed && <span className="flex-1 text-left">{item.label}</span>}
              {!isCollapsed && hasChildren && (
                <ChevronDown
                  className={`h-4 w-4 shrink-0 transition-transform ${
                    isExpanded ? "rotate-180" : ""
                  }`}
                  strokeWidth={2}
                />
              )}
            </>
          );

          return (
            <div key={item.id}>
              {!hasChildren && item.href ? (
                <Link
                  href={item.href}
                  title={isCollapsed ? item.label : undefined}
                  onClick={() => {
                    setActive(item.id);
                    onNavigate?.();
                  }}
                  aria-current={isActive ? "page" : undefined}
                  className={itemClassName}
                >
                  {itemContent}
                </Link>
              ) : (
                <button
                  type="button"
                  title={isCollapsed ? item.label : undefined}
                  onClick={() => {
                    if (hasChildren) {
                      setExpandedId((current) =>
                        current === item.id ? null : item.id
                      );
                      return;
                    }
                    setActive(item.id);
                    onNavigate?.();
                  }}
                  aria-current={isActive ? "page" : undefined}
                  aria-expanded={hasChildren ? isExpanded : undefined}
                  className={itemClassName}
                >
                  {itemContent}
                </button>
              )}

              {!isCollapsed && hasChildren && isExpanded && (
                <div className="mt-1 space-y-1 border-l border-white/10 pl-6">
                  {item.children!.map((child) => {
                    const isChildActive = active === child.id;
                    const childClassName = `block w-full rounded-lg px-3 py-2 text-left text-sm transition ${
                      isChildActive
                        ? "bg-blue-600 font-semibold text-white shadow-sm shadow-blue-900/40"
                        : "text-slate-400 hover:bg-white/5 hover:text-white"
                    }`;

                    return child.href ? (
                      <Link
                        key={child.id}
                        href={child.href}
                        onClick={() => {
                          setActive(child.id);
                          onNavigate?.();
                        }}
                        aria-current={isChildActive ? "page" : undefined}
                        className={childClassName}
                      >
                        {child.label}
                      </Link>
                    ) : (
                      <button
                        key={child.id}
                        type="button"
                        onClick={() => {
                          setActive(child.id);
                          onNavigate?.();
                        }}
                        aria-current={isChildActive ? "page" : undefined}
                        className={childClassName}
                      >
                        {child.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Role Indicator Footer in Sidebar */}
      {!isCollapsed && (
        <div className="border-t border-white/10 bg-slate-950/50 p-3" suppressHydrationWarning>
          <div className="flex items-center gap-2.5 rounded-xl bg-white/5 p-2" suppressHydrationWarning>
            <span
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-500/20 text-blue-400 font-bold text-xs"
              suppressHydrationWarning
            >
              {isMounted ? userName.charAt(0).toUpperCase() : "A"}
            </span>
            <div className="min-w-0 flex-1" suppressHydrationWarning>
              <div
                className="truncate text-xs font-bold text-white leading-tight"
                suppressHydrationWarning
              >
                {isMounted ? userName : "Admin"}
              </div>
              <div
                className="flex items-center gap-1 text-[11px] text-slate-400"
                suppressHydrationWarning
              >
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                <span className="truncate" suppressHydrationWarning>
                  {isMounted ? userRole : "Admin"}
                </span>
              </div>
            </div>
            {isMounted && canAccessNavItem(currentUser, "users") && (
              <Link
                href="/users"
                title="Manage users & roles"
                className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white transition"
              >
                <Zap className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </div>
      )}
    </aside>
  );
}
