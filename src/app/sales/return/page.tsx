import { Suspense } from "react";
import type { Metadata } from "next";
import AppShell from "@/components/layout/AppShell";
import SalesReturnWorkspace from "@/components/returns/SalesReturnWorkspace";

export const metadata: Metadata = {
  title: "Sales Return | PartsPro",
  description: "Process customer product returns, warranty replacements, refunds and inventory adjustments.",
};

export default function SalesReturnSingularPage() {
  return (
    <AppShell
      activeNavId="sales-return"
      searchPlaceholder="Search return vouchers, customer invoices..."
    >
      <Suspense fallback={<div className="p-8 text-center text-xs text-slate-400">Loading sales return workspace...</div>}>
        <SalesReturnWorkspace />
      </Suspense>
    </AppShell>
  );
}
