import type { Metadata } from "next";
import AppShell from "@/components/layout/AppShell";
import ReceivablesWorkspace from "@/components/customers/ReceivablesWorkspace";

export const metadata: Metadata = {
  title: "Customer Receivables | PartsPro",
  description: "Track outstanding customer balances, overdue invoices, and collection progress.",
};

export default function ReceivablesPage() {
  return (
    <AppShell
      activeNavId="customers-receivables"
      searchPlaceholder="Search products, customers, suppliers, invoices..."
    >
      <ReceivablesWorkspace />
    </AppShell>
  );
}
