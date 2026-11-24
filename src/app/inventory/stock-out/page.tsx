import type { Metadata } from "next";
import AppShell from "@/components/layout/AppShell";
import StockOutWorkspace from "@/components/inventory/StockOutWorkspace";

export const metadata: Metadata = {
  title: "Stock Out | PartsPro",
  description: "Create a new stock out entry to issue products from inventory.",
};

export default function StockOutPage() {
  return (
    <AppShell activeNavId="inventory-stock-out">
      <StockOutWorkspace />
    </AppShell>
  );
}
