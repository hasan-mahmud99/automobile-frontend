import type { Metadata } from "next";
import AppShell from "@/components/layout/AppShell";
import CustomersWorkspace from "@/components/customers/CustomersWorkspace";

export const metadata: Metadata = {
  title: "Customers | PartsPro",
  description: "Manage your customers, view details, and track their purchase history.",
};

export default function CustomersPage() {
  return (
    <AppShell activeNavId="customers-management">
      <CustomersWorkspace />
    </AppShell>
  );
}
