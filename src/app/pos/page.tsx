import type { Metadata } from "next";
import AppShell from "@/components/layout/AppShell";
import PosWorkspace from "@/components/pos/PosWorkspace";

export const metadata: Metadata = {
  title: "POS - New Sale | PartsPro",
  description: "Quickly add products and create a sale invoice.",
};

export default function PosPage() {
  return (
    <AppShell
      activeNavId="sales-pos-new"
      searchPlaceholder="Search products (name, code, brand...) or scan barcode..."
    >
      <PosWorkspace />
    </AppShell>
  );
}
