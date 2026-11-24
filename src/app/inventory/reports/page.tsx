import type { Metadata } from "next";
import AppShell from "@/components/layout/AppShell";
import InventoryReportsWorkspace from "@/components/inventory/InventoryReportsWorkspace";

export const metadata: Metadata = {
  title: "Inventory Reports | PartsPro",
  description: "Analyze stock levels, movement, and value with detailed reports.",
};

export default function InventoryReportsPage() {
  return (
    <AppShell activeNavId="inventory-reports">
      <InventoryReportsWorkspace />
    </AppShell>
  );
}
