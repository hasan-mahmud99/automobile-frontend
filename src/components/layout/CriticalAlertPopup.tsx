"use client";

import { useEffect, useState } from "react";
import {
  AlertOctagon,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  ExternalLink,
  Maximize2,
  Minus,
  PackageX,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import {
  dismissAllPopupNotifications,
  dismissPopupNotification,
  getDismissedPopupIds,
  getLiveNotifications,
  markNotificationAsRead,
  type LiveNotificationItem,
} from "@/lib/notifications";

export default function CriticalAlertPopup() {
  const router = useRouter();
  const [criticalItems, setCriticalItems] = useState<LiveNotificationItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [position, setPosition] = useState<"bottom-right" | "top-right">("bottom-right");

  function refreshAlerts() {
    if (typeof window === "undefined") return;
    const all = getLiveNotifications();
    const dismissed = getDismissedPopupIds();

    // Select critical items that have not been dismissed in this session and are not read
    const pendingCritical = all.filter(
      (item) => item.severity === "critical" && !item.isRead && !dismissed.has(item.id)
    );

    setCriticalItems(pendingCritical);
    if (pendingCritical.length > 0) {
      setIsVisible(true);
      setCurrentIndex((prev) => Math.min(prev, pendingCritical.length - 1));
    } else {
      setIsVisible(false);
    }
  }

  useEffect(() => {
    // Initial check after short delay so initial layout settles
    const timer = window.setTimeout(() => {
      refreshAlerts();
    }, 700);

    function handleUpdates() {
      refreshAlerts();
    }

    window.addEventListener("notificationsUpdated", handleUpdates);
    window.addEventListener("notificationPopupDismissed", handleUpdates);
    window.addEventListener("storage", handleUpdates);
    window.addEventListener("salesUpdated", handleUpdates);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("notificationsUpdated", handleUpdates);
      window.removeEventListener("notificationPopupDismissed", handleUpdates);
      window.removeEventListener("storage", handleUpdates);
      window.removeEventListener("salesUpdated", handleUpdates);
    };
  }, []);

  if (!isVisible || criticalItems.length === 0) return null;

  const current = criticalItems[currentIndex] || criticalItems[0];
  if (!current) return null;

  function handleDismiss() {
    dismissPopupNotification(current.id);
    const remaining = criticalItems.filter((item) => item.id !== current.id);
    setCriticalItems(remaining);
    if (remaining.length === 0) {
      setIsVisible(false);
    } else {
      setCurrentIndex((prev) => (prev >= remaining.length ? 0 : prev));
    }
  }

  function handleDismissAll() {
    dismissAllPopupNotifications(criticalItems.map((item) => item.id));
    setCriticalItems([]);
    setIsVisible(false);
  }

  function handleActionClick() {
    markNotificationAsRead(current.id);
    dismissPopupNotification(current.id);
    setIsVisible(false);
    router.push(current.link);
  }

  function handleNext() {
    setCurrentIndex((prev) => (prev + 1) % criticalItems.length);
  }

  function handlePrev() {
    setCurrentIndex((prev) => (prev - 1 + criticalItems.length) % criticalItems.length);
  }

  function togglePosition() {
    setPosition((prev) => (prev === "bottom-right" ? "top-right" : "bottom-right"));
  }

  function getCategoryIcon(category: string) {
    switch (category) {
      case "due":
        return <CreditCard className="h-5 w-5 text-rose-600" />;
      case "stock":
        return <PackageX className="h-5 w-5 text-rose-600" />;
      case "supplier":
        return <AlertTriangle className="h-5 w-5 text-amber-600" />;
      default:
        return <AlertOctagon className="h-5 w-5 text-rose-600" />;
    }
  }

  const positionClasses =
    position === "top-right"
      ? "top-20 right-3 sm:top-24 sm:right-6"
      : "bottom-24 right-3 sm:bottom-28 sm:right-6"; // Elevated well above table pagination

  // Minimized floating pill mode to prevent obstructing any buttons or pagination
  if (isMinimized) {
    return (
      <div
        role="alert"
        aria-live="polite"
        className={`fixed ${positionClasses} z-40 animate-in fade-in duration-200`}
      >
        <div className="flex items-center gap-2 rounded-full border-2 border-rose-500/50 bg-white/95 px-3 py-1.5 shadow-xl shadow-rose-950/20 backdrop-blur-md">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-rose-600" />
          </span>
          <button
            type="button"
            onClick={() => setIsMinimized(false)}
            className="text-xs font-bold text-slate-800 hover:text-rose-600 transition truncate max-w-[180px] sm:max-w-[220px] cursor-pointer text-left"
            title="Click to expand alert"
          >
            {current.subjectLabel || current.title}
          </button>

          <div className="flex items-center gap-1 border-l border-slate-200 pl-1.5 ml-1">
            <button
              type="button"
              onClick={handleDismissAll}
              className="text-[10px] font-bold text-rose-600 hover:text-rose-800 transition px-1 cursor-pointer"
              title="Dismiss all alerts"
            >
              Dismiss All
            </button>
            <button
              type="button"
              onClick={togglePosition}
              className="flex h-6 w-6 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition cursor-pointer"
              title={position === "bottom-right" ? "Move to Top Right" : "Move to Bottom Right"}
              aria-label="Toggle alert position"
            >
              {position === "bottom-right" ? (
                <ArrowUpRight className="h-3 w-3" />
              ) : (
                <ArrowDownRight className="h-3 w-3" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setIsMinimized(false)}
              className="flex h-6 w-6 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition cursor-pointer"
              title="Expand alert details"
              aria-label="Expand alert"
            >
              <Maximize2 className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={handleDismiss}
              className="flex h-6 w-6 items-center justify-center rounded-full text-slate-400 hover:bg-rose-100 hover:text-rose-700 transition cursor-pointer"
              title="Dismiss alert"
              aria-label="Dismiss alert"
            >
              <X className="h-3.5 w-3.5" strokeWidth={2.5} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Full Expanded Alert Mode: Positioned elevated (bottom-24/28 or top-24) to never obstruct pagination or bottom buttons
  return (
    <div
      role="alert"
      aria-live="assertive"
      className={`fixed ${positionClasses} z-40 w-[92vw] max-w-sm sm:max-w-md animate-in fade-in duration-300`}
    >
      <div className="relative overflow-hidden rounded-2xl border-2 border-rose-500/40 bg-white p-3.5 sm:p-4 shadow-2xl shadow-rose-950/25 ring-1 ring-rose-900/10 backdrop-blur-md">
        {/* Top Header Row: Alert Badges, Pagination, Dismiss All, Reposition, Minimize & Cross Buttons */}
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-rose-800">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-rose-600" />
              </span>
              CRITICAL ALERT
            </span>

            {current.badgeLabel && (
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                {current.badgeLabel}
              </span>
            )}

            {criticalItems.length > 1 && (
              <div className="inline-flex items-center gap-1 bg-slate-100/90 rounded-md px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
                <button
                  type="button"
                  onClick={handlePrev}
                  className="p-0.5 hover:text-slate-900 transition cursor-pointer"
                  title="Previous Alert"
                  aria-label="Previous Alert"
                >
                  <ChevronLeft className="h-3 w-3" />
                </button>
                <span>
                  {currentIndex + 1}/{criticalItems.length}
                </span>
                <button
                  type="button"
                  onClick={handleNext}
                  className="p-0.5 hover:text-slate-900 transition cursor-pointer"
                  title="Next Alert"
                  aria-label="Next Alert"
                >
                  <ChevronRight className="h-3 w-3" />
                </button>
              </div>
            )}
          </div>

          {/* Controls: Dismiss All Pill, Position Toggle, Minimize, and Cross Button */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleDismissAll}
              className="rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-[10px] font-extrabold px-2 py-1 transition cursor-pointer border border-rose-200/60"
              title="Dismiss all active alerts"
            >
              Dismiss All
            </button>
            <button
              type="button"
              onClick={togglePosition}
              className="flex h-7 w-7 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition cursor-pointer"
              title={position === "bottom-right" ? "Move to Top Right" : "Move to Bottom Right"}
              aria-label="Toggle alert position"
            >
              {position === "bottom-right" ? (
                <ArrowUpRight className="h-4 w-4" />
              ) : (
                <ArrowDownRight className="h-4 w-4" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setIsMinimized(true)}
              className="flex h-7 w-7 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition cursor-pointer"
              title="Minimize alert to pill"
              aria-label="Minimize alert"
            >
              <Minus className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleDismiss}
              className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 hover:bg-rose-100 hover:text-rose-700 text-slate-500 transition-all cursor-pointer active:scale-95"
              title="Dismiss this alert (X)"
              aria-label="Dismiss alert"
            >
              <X className="h-4 w-4" strokeWidth={2.5} />
            </button>
          </div>
        </div>

        {/* Content Section */}
        <div className="pt-2.5">
          <div className="flex items-start gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-50 border border-rose-100 mt-0.5">
              {getCategoryIcon(current.category)}
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="text-sm font-extrabold text-slate-900 leading-snug">
                {current.subjectLabel || current.title}
              </h4>
            </div>
          </div>

          {/* Descriptive Text Box explaining what item is at low stock or who's due is critical */}
          <div className="mt-2 rounded-xl border border-rose-200/90 bg-rose-50/70 p-2.5 text-xs leading-relaxed text-slate-800">
            <div className="flex items-start gap-1.5">
              <AlertTriangle className="h-3.5 w-3.5 text-rose-600 shrink-0 mt-0.5" />
              <p className="font-medium text-slate-700 leading-snug">
                {current.description}
              </p>
            </div>
          </div>

          {/* Small Details Grid */}
          {current.details && current.details.length > 0 && (
            <div className="mt-2 rounded-xl bg-slate-50/90 border border-slate-200/80 p-2 sm:p-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-1.5">
                {current.details.map((detail, idx) => (
                  <div key={idx} className="flex flex-col">
                    <span className="text-[10px] font-medium text-slate-500">
                      {detail.label}
                    </span>
                    <span
                      className={`text-xs font-bold truncate ${
                        detail.tone === "danger"
                          ? "text-rose-600"
                          : detail.tone === "warning"
                          ? "text-amber-700"
                          : detail.tone === "success"
                          ? "text-emerald-700"
                          : "text-slate-800"
                      }`}
                      title={detail.value}
                    >
                      {detail.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Row */}
          <div className="mt-2.5 flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDismiss}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800 transition cursor-pointer px-1 py-0.5"
              >
                Dismiss
              </button>
              <span className="text-slate-300">•</span>
              <button
                type="button"
                onClick={handleDismissAll}
                className="text-xs font-bold text-rose-600 hover:text-rose-800 transition cursor-pointer px-1 py-0.5"
                title="Dismiss all active alerts"
              >
                Dismiss All{criticalItems.length > 1 ? ` (${criticalItems.length})` : ""}
              </button>
            </div>
            <button
              type="button"
              onClick={handleActionClick}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-rose-700 active:scale-95 transition cursor-pointer"
            >
              <span>{current.actionLabel || "Resolve Now"}</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
