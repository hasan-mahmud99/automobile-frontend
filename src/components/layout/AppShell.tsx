"use client";

import { X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import Header from "@/components/layout/Header";
import Sidebar from "@/components/layout/Sidebar";
import AccessDeniedGuard from "@/components/common/AccessDeniedGuard";
import { navItems } from "@/data/navigation";
import {
  canAccessNavItem,
  getCurrentUser,
  type UserAccount,
} from "@/lib/auth";

interface AppShellProps {
  activeNavId: string;
  children: ReactNode;
  searchPlaceholder?: string;
}

export default function AppShell({ activeNavId, children, searchPlaceholder }: AppShellProps) {
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [isMounted, setIsMounted] = useState(false);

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

  function handleToggleSidebar() {
    const isDesktop = window.matchMedia("(min-width: 1024px)").matches;
    if (isDesktop) {
      setIsSidebarCollapsed((value) => !value);
    } else {
      setIsMobileNavOpen(true);
    }
  }

  // Check authorization for current page
  const isAuthorized = !isMounted || !currentUser
    ? true
    : canAccessNavItem(currentUser, activeNavId);

  const currentNav = navItems.find(
    (n) => n.id === activeNavId || n.children?.some((c) => c.id === activeNavId)
  );
  const currentChild = currentNav?.children?.find((c) => c.id === activeNavId);
  const moduleLabel = currentChild?.label || currentNav?.label || activeNavId;

  return (
    <div className="flex min-h-screen bg-slate-50">
      <div className="hidden print:hidden lg:block">
        <Sidebar activeId={activeNavId} isCollapsed={isSidebarCollapsed} />
      </div>

      {isMobileNavOpen && (
        <div className="fixed inset-0 z-30 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setIsMobileNavOpen(false)}
            className="absolute inset-0 bg-slate-900/40"
          />
          <div className="relative flex h-full w-64 flex-col shadow-xl">
            <button
              type="button"
              onClick={() => setIsMobileNavOpen(false)}
              aria-label="Close navigation menu"
              className="absolute right-3 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10"
            >
              <X className="h-4 w-4" strokeWidth={2} />
            </button>
            <Sidebar
              activeId={activeNavId}
              className="w-full"
              onNavigate={() => setIsMobileNavOpen(false)}
            />
          </div>
        </div>
      )}

      <div className="flex min-h-screen flex-1 flex-col overflow-x-hidden">
        <div className="print:hidden">
          <Header onMenuClick={handleToggleSidebar} searchPlaceholder={searchPlaceholder} />
        </div>
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {isAuthorized ? (
            children
          ) : (
            <AccessDeniedGuard
              moduleName={moduleLabel}
              currentUser={currentUser}
            />
          )}
        </main>
      </div>
    </div>
  );
}
