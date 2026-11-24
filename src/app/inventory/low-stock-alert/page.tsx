import type { Metadata } from "next";
import AppShell from "@/components/layout/AppShell";
import LowStockAlertWorkspace from "@/components/inventory/LowStockAlertWorkspace";

export const metadata: Metadata = {
  title: "Low Stock Alert | PartsPro",
  description: "Products that are at or below the minimum stock level.",
};

export default function LowStockAlertPage() {
  return (
    <AppShell activeNavId="inventory-low-stock-alert">
      <LowStockAlertWorkspace />
    </AppShell>
  );
}
