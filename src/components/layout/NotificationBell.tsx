"use client";

import {
  AlertOctagon,
  AlertTriangle,
  Bell,
  Check,
  CheckCheck,
  CreditCard,
  ExternalLink,
  PackageX,
  Receipt,
  RotateCcw,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  dismissAllPopupNotifications,
  getLiveNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
  type LiveNotificationItem,
  type NotificationCategory,
  type NotificationSeverity,
} from "@/lib/notifications";
import CriticalAlertPopup from "@/components/layout/CriticalAlertPopup";

export default function NotificationBell() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<LiveNotificationItem[]>([]);
  const [activeTab, setActiveTab] = useState<"all" | "alerts" | "unread">("all");
  const containerRef = useRef<HTMLDivElement>(null);

  function refresh() {
    setNotifications(getLiveNotifications());
  }

  useEffect(() => {
    refresh();

    function handleUpdates() {
      refresh();
    }

    window.addEventListener("notificationsUpdated", handleUpdates);
    window.addEventListener("salesUpdated", handleUpdates);
    window.addEventListener("storage", handleUpdates);

    return () => {
      window.removeEventListener("notificationsUpdated", handleUpdates);
      window.removeEventListener("salesUpdated", handleUpdates);
      window.removeEventListener("storage", handleUpdates);
    };
  }, []);

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const criticalCount = notifications.filter((n) => n.severity === "critical").length;
  const hasUnreadCritical = notifications.some((n) => n.severity === "critical" && !n.isRead);

  const filteredNotifications = notifications.filter((item) => {
    if (activeTab === "unread") return !item.isRead;
    if (activeTab === "alerts") return item.severity === "critical" || item.severity === "warning";
    return true;
  });

  useEffect(() => {
    function handleClickOutside(event: MouseEvent | TouchEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("touchstart", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  function handleToggle() {
    setIsOpen((prev) => !prev);
  }

  function handleMarkAllAsRead() {
    markAllNotificationsAsRead(notifications.map((n) => n.id));
    dismissAllPopupNotifications(notifications.map((n) => n.id));
    setNotifications((prev) => prev.map((item) => ({ ...item, isRead: true })));
  }

  function handleNotificationClick(item: LiveNotificationItem) {
    markNotificationAsRead(item.id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === item.id ? { ...n, isRead: true } : n))
    );
    setIsOpen(false);
    if (item.link) {
      router.push(item.link);
    }
  }

  function getNotificationIcon(category: NotificationCategory, severity: NotificationSeverity) {
    if (severity === "critical") {
      if (category === "due") {
        return { icon: CreditCard, bg: "bg-rose-100 text-rose-600 border border-rose-200" };
      }
      if (category === "stock") {
        return { icon: PackageX, bg: "bg-rose-100 text-rose-600 border border-rose-200" };
      }
      return { icon: AlertOctagon, bg: "bg-rose-100 text-rose-600 border border-rose-200" };
    }

    if (category === "stock") {
      return { icon: AlertTriangle, bg: "bg-amber-100 text-amber-700 border border-amber-200" };
    }
    if (category === "due") {
      return { icon: CreditCard, bg: "bg-amber-100 text-amber-700 border border-amber-200" };
    }
    if (category === "supplier") {
      return { icon: AlertTriangle, bg: "bg-amber-100 text-amber-700 border border-amber-200" };
    }
    if (category === "purchase") {
      return { icon: ShoppingBag, bg: "bg-blue-100 text-blue-700 border border-blue-200" };
    }
    if (category === "sale") {
      return { icon: Receipt, bg: "bg-emerald-100 text-emerald-700 border border-emerald-200" };
    }

    return { icon: Check, bg: "bg-slate-100 text-slate-600" };
  }

  return (
    <>
      <div ref={containerRef} className="relative inline-block text-left">
        {/* Trigger Button */}
        <button
          type="button"
          onClick={handleToggle}
          aria-label="Notifications"
          aria-expanded={isOpen}
          aria-haspopup="true"
          className={`relative flex h-10 w-10 items-center justify-center rounded-xl border transition-all duration-150 cursor-pointer ${
            isOpen
              ? "border-blue-500 bg-blue-50/80 text-blue-600 ring-2 ring-blue-500/20 shadow-sm"
              : "border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50"
          }`}
        >
          <Bell className="h-5 w-5" strokeWidth={2} />

          {/* Badge counter */}
          {unreadCount > 0 && (
            <span
              className={`absolute -right-1 -top-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full px-1 text-[10px] font-extrabold text-white shadow-sm ring-2 ring-white animate-in zoom-in-50 ${
                hasUnreadCritical ? "bg-rose-600" : "bg-blue-600"
              }`}
            >
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </button>

        {/* Dropdown Panel */}
        {isOpen && (
          <div
            role="dialog"
            aria-label="Notifications list"
            className="absolute right-0 z-50 mt-2.5 w-[330px] sm:w-[420px] rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/15 ring-1 ring-slate-900/5 animate-in fade-in zoom-in-95 duration-150"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 sm:px-5 sm:py-3.5 bg-slate-50/70 rounded-t-2xl">
              <div className="flex items-center gap-2.5">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                  <Bell className="h-4 w-4" strokeWidth={2.2} />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                    Live ERP Alerts
                  </h3>
                </div>
                {unreadCount > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                      hasUnreadCritical
                        ? "bg-rose-100 text-rose-700"
                        : "bg-blue-100 text-blue-700"
                    }`}
                  >
                    {unreadCount} new
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1">
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAllAsRead}
                    title="Dismiss and mark all notifications as read"
                    className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    <span>Dismiss All</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close notifications"
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center gap-1 border-b border-slate-100 px-4 py-2 bg-white text-xs font-bold">
              <button
                type="button"
                onClick={() => setActiveTab("all")}
                className={`rounded-lg px-2.5 py-1 transition cursor-pointer ${
                  activeTab === "all"
                    ? "bg-slate-900 text-white shadow-2xs"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                All ({notifications.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("alerts")}
                className={`flex items-center gap-1 rounded-lg px-2.5 py-1 transition cursor-pointer ${
                  activeTab === "alerts"
                    ? "bg-rose-600 text-white shadow-2xs"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <span>Critical &amp; Dues</span>
                {criticalCount > 0 && (
                  <span
                    className={`rounded-full px-1 text-[10px] ${
                      activeTab === "alerts"
                        ? "bg-white text-rose-700 font-black"
                        : "bg-rose-100 text-rose-700"
                    }`}
                  >
                    {criticalCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("unread")}
                className={`rounded-lg px-2.5 py-1 transition cursor-pointer ${
                  activeTab === "unread"
                    ? "bg-slate-900 text-white shadow-2xs"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                Unread ({unreadCount})
              </button>
            </div>

            {/* Notifications List */}
            <div className="max-h-[380px] overflow-y-auto divide-y divide-slate-100">
              {filteredNotifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 px-4 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                    <Check className="h-6 w-6" strokeWidth={2.5} />
                  </div>
                  <p className="mt-3 text-sm font-bold text-slate-800">All clear!</p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {activeTab === "unread"
                      ? "You're all caught up! No unread notifications."
                      : "No critical dues or low stock alerts at this moment."}
                  </p>
                </div>
              ) : (
                filteredNotifications.map((item) => {
                  const iconInfo = getNotificationIcon(item.category, item.severity);
                  const IconComponent = iconInfo.icon;
                  const isCritical = item.severity === "critical";

                  return (
                    <div
                      key={item.id}
                      onClick={() => handleNotificationClick(item)}
                      className={`group relative flex items-start gap-3.5 p-3.5 sm:p-4 transition cursor-pointer hover:bg-slate-50/90 ${
                        item.isRead ? "bg-white" : isCritical ? "bg-rose-50/20" : "bg-blue-50/20"
                      }`}
                    >
                      {/* Unread indicator dot */}
                      {!item.isRead && (
                        <span
                          className={`absolute left-1.5 top-5 h-2 w-2 rounded-full ring-2 ring-white ${
                            isCritical ? "bg-rose-600 animate-pulse" : "bg-blue-600"
                          }`}
                        />
                      )}

                      {/* Notification Icon */}
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-105 ${iconInfo.bg}`}
                      >
                        <IconComponent className="h-4.5 w-4.5" strokeWidth={2.2} />
                      </div>

                      {/* Content */}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-1.5">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <h4
                              className={`text-xs sm:text-sm font-bold leading-tight ${
                                item.isRead ? "text-slate-800" : "text-slate-950 font-extrabold"
                              }`}
                            >
                              {item.title}
                            </h4>
                            {isCritical && (
                              <span className="rounded bg-rose-100 px-1.5 py-0.2 text-[9px] font-black uppercase text-rose-700 tracking-wider">
                                Urgent
                              </span>
                            )}
                          </div>
                          <span className="shrink-0 text-[10px] font-medium text-slate-400">
                            {item.time}
                          </span>
                        </div>

                        <p className="mt-1 text-xs text-slate-600 font-normal leading-relaxed">
                          {item.description}
                        </p>

                        {/* Small Details Chips */}
                        {item.details && item.details.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {item.details.map((d, i) => (
                              <span
                                key={i}
                                className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] ${
                                  d.tone === "danger"
                                    ? "bg-rose-50 text-rose-700 font-bold border border-rose-200/60"
                                    : d.tone === "warning"
                                    ? "bg-amber-50 text-amber-800 font-semibold border border-amber-200/60"
                                    : d.tone === "success"
                                    ? "bg-emerald-50 text-emerald-800 font-semibold border border-emerald-200/60"
                                    : "bg-slate-100 text-slate-700 border border-slate-200/60"
                                }`}
                              >
                                <span className="text-slate-500 font-medium">{d.label}:</span>
                                <span>{d.value}</span>
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Bottom action tags */}
                        <div className="mt-2.5 flex items-center justify-between">
                          <span
                            className={`inline-flex items-center gap-1 text-[11px] font-bold group-hover:underline ${
                              isCritical ? "text-rose-600" : "text-blue-600"
                            }`}
                          >
                            <span>{item.actionLabel || "View details"}</span>
                            <ExternalLink className="h-3 w-3" />
                          </span>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              markNotificationAsRead(item.id);
                              refresh();
                            }}
                            title={item.isRead ? "Read" : "Mark as read"}
                            className="rounded p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700 transition"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-slate-100 px-4 py-2.5 bg-slate-50/70 rounded-b-2xl text-xs">
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  router.push("/inventory/low-stock-alert");
                }}
                className="font-semibold text-slate-600 hover:text-blue-600 transition cursor-pointer"
              >
                Low Stock ({notifications.filter((n) => n.category === "stock").length})
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  router.push("/customers/receivables");
                }}
                className="font-bold text-rose-600 hover:text-rose-800 hover:underline transition cursor-pointer"
              >
                Customer Dues ({notifications.filter((n) => n.category === "due").length}) →
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Floating Screen Pop-up for Critical Dues and Low Stock */}
      <CriticalAlertPopup />
    </>
  );
}
