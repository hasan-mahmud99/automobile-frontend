import type { Metadata } from "next";
import AppShell from "@/components/layout/AppShell";
import SupplierPendingPaymentsWorkspace from "@/components/suppliers/SupplierPendingPaymentsWorkspace";

export const metadata: Metadata = {
  title: "Supplier Bills | PartsPro",
  description: "View and manage supplier procurement bills and payment schedules.",
};

export default function SupplierBillsPage() {
  return (
    <AppShell
      activeNavId="purchase-supplier-bills"
      searchPlaceholder="Search supplier bills, vendor due..."
    >
      <SupplierPendingPaymentsWorkspace />
    </AppShell>
  );
}
