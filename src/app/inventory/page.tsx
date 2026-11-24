import type { Metadata } from "next";
import AppShell from "@/components/layout/AppShell";
import InventoryWorkspace from "@/components/inventory/InventoryWorkspace";

export const metadata: Metadata = {
  title: "Stock Management | PartsPro",
  description: "Monitor your inventory, track stock levels, and manage warehouse items.",
};

export default function InventoryPage() {
  return (
    <AppShell activeNavId="inventory-stock-management">
      <InventoryWorkspace />
    </AppShell>
  );
}
