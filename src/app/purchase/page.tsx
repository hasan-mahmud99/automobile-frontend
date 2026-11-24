import type { Metadata } from "next";
import AppShell from "@/components/layout/AppShell";
import PurchaseWorkspace from "@/components/purchase/PurchaseWorkspace";

export const metadata: Metadata = {
  title: "Create Purchase Order | PartsPro",
  description: "Create and manage purchase orders to replenish your inventory.",
};

export default function PurchasePage() {
  return (
    <AppShell
      activeNavId="purchase-create"
      searchPlaceholder="Search products, suppliers, purchase orders..."
    >
      <PurchaseWorkspace />
    </AppShell>
  );
}
