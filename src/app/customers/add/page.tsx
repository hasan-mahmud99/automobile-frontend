import type { Metadata } from "next";
import AppShell from "@/components/layout/AppShell";
import AddCustomerWorkspace from "@/components/customers/AddCustomerWorkspace";

export const metadata: Metadata = {
  title: "Add Customer | PartsPro",
  description: "Create a new customer account with contact and billing information.",
};

export default function AddCustomerPage() {
  return (
    <AppShell activeNavId="customers-management">
      <AddCustomerWorkspace />
    </AppShell>
  );
}
