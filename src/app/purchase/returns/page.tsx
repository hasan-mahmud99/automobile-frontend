import { Suspense } from "react";
import type { Metadata } from "next";
import AppShell from "@/components/layout/AppShell";
import PurchaseReturnWorkspace from "@/components/returns/PurchaseReturnWorkspace";

export const metadata: Metadata = {
  title: "Purchase Returns | PartsPro",
  description: "Manage supplier product returns, vendor debit notes, and inventory balance adjustments.",
};

export default function PurchaseReturnsPage() {
  return (
    <AppShell
      activeNavId="purchase-returns"
      searchPlaceholder="Search supplier debit notes, PO numbers..."
    >
      <Suspense fallback={<div className="p-8 text-center text-xs text-slate-400">Loading purchase returns...</div>}>
        <PurchaseReturnWorkspace />
      </Suspense>
    </AppShell>
  );
}
