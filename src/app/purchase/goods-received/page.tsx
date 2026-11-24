import type { Metadata } from "next";
import AppShell from "@/components/layout/AppShell";
import GoodsReceivedWorkspace from "@/components/purchase/GoodsReceivedWorkspace";

export const metadata: Metadata = {
  title: "Goods Received | PartsPro",
  description: "Record and manage goods received against purchase orders.",
};

export default function GoodsReceivedPage() {
  return (
    <AppShell
      activeNavId="purchase-goods-received"
      searchPlaceholder="Search products, suppliers, purchase orders..."
    >
      <GoodsReceivedWorkspace />
    </AppShell>
  );
}
