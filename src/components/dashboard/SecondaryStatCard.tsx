"use client";

import type { SecondaryStat } from "@/data/dashboard";
import Link from "next/link";

interface SecondaryStatCardProps {
  stat: SecondaryStat;
  onClick?: () => void;
  href?: string;
  title?: string;
}

export default function SecondaryStatCard({ stat, onClick, href, title }: SecondaryStatCardProps) {
  const Icon = stat.icon;
  const isInteractive = Boolean(onClick || href);

  const cardContent = (
    <div
      className={`flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-xs transition-all duration-200 ${
        isInteractive
          ? "group hover:border-blue-300 hover:shadow-md hover:-translate-y-0.5 cursor-pointer active:scale-[0.99]"
          : ""
      }`}
      title={title || (isInteractive ? `View ${stat.label} details` : undefined)}
    >
      <span
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 ${stat.iconClassName} ${
          isInteractive ? "group-hover:scale-105" : ""
        }`}
      >
        <Icon className="h-5 w-5" strokeWidth={2.25} />
      </span>
      <div className="min-w-0 flex-1">
        <p
          className={`text-sm text-slate-500 transition-colors ${
            isInteractive ? "group-hover:text-blue-600" : ""
          }`}
        >
          {stat.label}
        </p>
        <p className="text-lg font-bold text-slate-900" suppressHydrationWarning>
          {stat.value}
        </p>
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
