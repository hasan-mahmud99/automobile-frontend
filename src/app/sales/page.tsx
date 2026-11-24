import type { Metadata } from "next";
import AppShell from "@/components/layout/AppShell";
import SalesWorkspace from "@/components/sales/SalesWorkspace";

export const metadata: Metadata = {
  title: "Sales List | PartsPro",
  description: "View, search and manage all sales invoices.",
};

export default function SalesPage() {
  return (
    <AppShell activeNavId="sales-list">
      <SalesWorkspace />
    </AppShell>
  );
}
