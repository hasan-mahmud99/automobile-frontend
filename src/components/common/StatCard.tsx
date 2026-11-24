"use client";

import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { trendIcon, type Trend } from "@/lib/trend";

interface StatCardProps {
  icon: LucideIcon;
  iconClassName: string;
  label: string;
  value: string;
  trend?: Trend;
  comparisonLabel?: string;
  caption?: string;
  onClick?: () => void;
  href?: string;
  title?: string;
}

export default function StatCard({
  icon: Icon,
  iconClassName,
  label,
  value,
  trend,
  comparisonLabel = "vs last month",
  caption,
  onClick,
  href,
  title,
}: StatCardProps) {
  const TrendIcon = trend ? trendIcon[trend.direction] : null;
  const trendColor = trend?.sentiment === "good" ? "text-emerald-600" : "text-rose-600";
  const isInteractive = Boolean(onClick || href);

  const cardContent = (
    <div
      className={`flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-xs transition-all duration-200 ${
        isInteractive
          ? "group hover:border-blue-300 hover:shadow-md hover:-translate-y-0.5 cursor-pointer active:scale-[0.99]"
          : ""
      }`}
      title={title || (isInteractive ? `View ${label} details` : undefined)}
    >
      <span
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 ${iconClassName} ${
          isInteractive ? "group-hover:scale-105" : ""
        }`}
      >
        <Icon className="h-6 w-6" strokeWidth={2.25} />
      </span>
      <div className="min-w-0 flex-1">
        <p
          className={`text-sm text-slate-500 transition-colors ${
            isInteractive ? "group-hover:text-blue-600" : ""
          }`}
        >
          {label}
        </p>
        <p className="text-xl font-bold text-slate-900" suppressHydrationWarning>
          {value}
        </p>
        {trend && TrendIcon ? (
          <p
            className={`flex items-center gap-1 text-xs font-semibold ${trendColor}`}
            suppressHydrationWarning
          >
            <TrendIcon className="h-3.5 w-3.5" strokeWidth={2.5} />
            {trend.value}
            <span className="font-normal text-slate-400">{comparisonLabel}</span>
          </p>
        ) : (
          caption && <p className="text-xs text-slate-400">{caption}</p>
        )}
      </div>
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="block w-full focus:outline-none focus:ring-2 focus:ring-blue-400 rounded-2xl">
        {cardContent}
      </Link>
    );
  }

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="block w-full text-left focus:outline-none focus:ring-2 focus:ring-blue-400 rounded-2xl cursor-pointer"
      >
        {cardContent}
      </button>
    );
  }

  return cardContent;
}
