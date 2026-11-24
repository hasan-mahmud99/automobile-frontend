import type { Metadata } from "next";
import AppShell from "@/components/layout/AppShell";
import PurchaseOrdersWorkspace from "@/components/purchase/PurchaseOrdersWorkspace";

export const metadata: Metadata = {
  title: "Purchase Orders | PartsPro",
  description: "View and manage all purchase orders and supplier replenishment.",
};

export default function PurchaseOrdersPage() {
  return (
    <AppShell
      activeNavId="purchase-orders"
      searchPlaceholder="Search purchase orders, suppliers, products..."
    >
      <PurchaseOrdersWorkspace />
    </AppShell>
  );
}
