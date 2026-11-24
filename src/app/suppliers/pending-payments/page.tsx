import type { Metadata } from "next";
import AppShell from "@/components/layout/AppShell";
import SupplierPendingPaymentsWorkspace from "@/components/suppliers/SupplierPendingPaymentsWorkspace";

export const metadata: Metadata = {
  title: "Supplier Pending Payments | PartsPro",
  description: "View and manage supplier payables, outstanding procurement bills, and payment records.",
};

export default function SupplierPendingPaymentsPage() {
  return (
    <AppShell
      activeNavId="suppliers-pending-payments"
      searchPlaceholder="Search supplier bills, vendor due..."
    >
      <SupplierPendingPaymentsWorkspace />
    </AppShell>
  );
}
