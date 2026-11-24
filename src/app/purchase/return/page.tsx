import { Suspense } from "react";
import type { Metadata } from "next";
import AppShell from "@/components/layout/AppShell";
import PurchaseReturnWorkspace from "@/components/returns/PurchaseReturnWorkspace";

export const metadata: Metadata = {
  title: "Purchase Return | PartsPro",
  description: "Manage returns to suppliers, vendor RMA requests, debit notes, and inventory deductions.",
};

export default function PurchaseReturnSingularPage() {
  return (
    <AppShell
      activeNavId="purchase-returns"
      searchPlaceholder="Search supplier returns, purchase orders, debit notes..."
    >
      <Suspense fallback={<div className="p-8 text-center text-xs text-slate-400">Loading purchase returns...</div>}>
        <PurchaseReturnWorkspace />
      </Suspense>
    </AppShell>
  );
}
