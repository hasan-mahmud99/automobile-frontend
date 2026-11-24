"use client";

import { ArrowRightLeft, FileText, Lock, Plus } from "lucide-react";
import Breadcrumb from "@/components/common/Breadcrumb";

interface AccountsPageHeaderProps {
  onAddTransaction: () => void;
  onDailyClosing?: () => void;
  onFundTransfer?: () => void;
  title?: string;
  subtitle?: string;
  breadcrumbItems?: { label: string; href?: string }[];
}

export default function AccountsPageHeader({
  onAddTransaction,
  onDailyClosing,
  onFundTransfer,
  title = "Accounts & Cash Book",
  subtitle = "Manage cash registers, bank balances, customer inflows, vendor outflows, and general ledger.",
  breadcrumbItems = [
    { label: "Dashboard", href: "/dashboard" },
    { label: "Accounts" },
  ],
}: AccountsPageHeaderProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <FileText className="h-5 w-5" strokeWidth={2.25} />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">{title}</h1>
            <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>
          </div>
        </div>

        <div className="flex flex-col items-start gap-3 lg:items-end">
          <Breadcrumb items={breadcrumbItems} />

          <div className="flex flex-wrap items-center gap-2">
            {onDailyClosing && (
              <button
                type="button"
                onClick={onDailyClosing}
                className="flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 shadow-2xs transition hover:bg-emerald-100 cursor-pointer"
              >
                <Lock className="h-3.5 w-3.5 text-emerald-700" />
                <span>দৈনিক ক্যাশ ক্লোজিং (Daily Closing)</span>
              </button>
            )}

            {onFundTransfer && (
              <button
                type="button"
                onClick={onFundTransfer}
                className="flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-semibold text-blue-700 shadow-2xs transition hover:bg-blue-100 cursor-pointer"
              >
                <ArrowRightLeft className="h-3.5 w-3.5 text-blue-600" />
                <span>ফান্ড ট্রান্সফার (Transfer)</span>
              </button>
            )}

            <button
              type="button"
              onClick={onAddTransaction}
              className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
              <span>New Entry</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
