import type { Metadata } from "next";
import AppShell from "@/components/layout/AppShell";
import StockAdjustmentWorkspace from "@/components/inventory/StockAdjustmentWorkspace";

export const metadata: Metadata = {
  title: "Stock Adjustment | PartsPro",
  description: "Adjust stock quantity to correct inventory records.",
};

export default function StockAdjustmentPage() {
  return (
    <AppShell activeNavId="inventory-stock-adjustment">
      <StockAdjustmentWorkspace />
    </AppShell>
  );
}
