import type { Metadata } from "next";
import AppShell from "@/components/layout/AppShell";
import StockTransferWorkspace from "@/components/inventory/StockTransferWorkspace";

export const metadata: Metadata = {
  title: "Stock Transfer | PartsPro",
  description: "Transfer products between warehouses or locations.",
};

export default function StockTransferPage() {
  return (
    <AppShell activeNavId="inventory-stock-transfer">
      <StockTransferWorkspace />
    </AppShell>
  );
}
