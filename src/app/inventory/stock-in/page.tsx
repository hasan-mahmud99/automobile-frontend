import type { Metadata } from "next";
import AppShell from "@/components/layout/AppShell";
import StockInWorkspace from "@/components/inventory/StockInWorkspace";

export const metadata: Metadata = {
  title: "Stock In | PartsPro",
  description: "Add new stock to update your inventory.",
};

export default function StockInPage() {
  return (
    <AppShell activeNavId="inventory-stock-in">
      <StockInWorkspace />
    </AppShell>
  );
}
