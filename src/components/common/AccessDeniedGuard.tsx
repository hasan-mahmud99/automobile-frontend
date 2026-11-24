"use client";

import { ArrowLeft, Lock, ShieldAlert, Users, Zap } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getCurrentUser, switchActiveUser, type UserAccount } from "@/lib/auth";

interface AccessDeniedGuardProps {
  moduleName?: string;
  requiredRole?: string;
  currentUser?: UserAccount | null;
}

export default function AccessDeniedGuard({
  moduleName = "This Module",
  requiredRole = "Administrator",
  currentUser,
}: AccessDeniedGuardProps) {
  const router = useRouter();
  const user = currentUser || getCurrentUser();

  function handleSwitchToAdmin() {
    switchActiveUser("usr_admin");
    window.location.reload();
  }

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center p-4 text-center animate-in fade-in">
      <div className="relative mb-4 flex h-20 w-20 items-center justify-center rounded-3xl bg-rose-50 text-rose-600 ring-8 ring-rose-50/50">
        <Lock className="h-10 w-10" strokeWidth={1.75} />
        <span className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-amber-500 text-white shadow-xs">
          <ShieldAlert className="h-4 w-4" />
        </span>
      </div>

      <div className="max-w-md space-y-2">
        <span className="inline-block rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-800">
          Access Restricted • অনুমতি নেই
        </span>
        <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
          Access Denied for {user.role}
        </h2>
        <p className="text-xs text-slate-500 sm:text-sm leading-relaxed">
          আপনার বর্তমান রোল <strong>{user.name} ({user.role})</strong> এর জন্য <strong>{moduleName}</strong> মডিউলটিতে প্রবেশের অনুমতি প্রদান করা হয়নি।
        </p>
        <p className="text-xs text-slate-400">
          Security Policy: Only authorized roles with granular permission can view or modify financial accounts, store configurations, or user permissions.
        </p>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-slate-800 transition"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Dashboard</span>
        </Link>

        {user.role === "Salesman" && (
          <Link
            href="/pos"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 transition"
          >
            <span>Go to POS Counter</span>
          </Link>
        )}

        {/* 1-Click test button to switch back to Admin */}
        <button
          type="button"
          onClick={handleSwitchToAdmin}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 transition cursor-pointer"
        >
          <Zap className="h-3.5 w-3.5 text-amber-500" />
          <span>Switch to Admin (Test Mode)</span>
        </button>
      </div>
    </div>
  );
}
