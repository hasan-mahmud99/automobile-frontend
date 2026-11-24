import type { Metadata } from "next";
import AppShell from "@/components/layout/AppShell";
import SuppliersWorkspace from "@/components/suppliers/SuppliersWorkspace";

export const metadata: Metadata = {
  title: "Supplier Management | PartsPro",
  description: "Manage your suppliers, contact details, payment terms and performance.",
};

export default function SuppliersPage() {
  return (
    <AppShell activeNavId="suppliers-management">
      <SuppliersWorkspace />
    </AppShell>
  );
}
