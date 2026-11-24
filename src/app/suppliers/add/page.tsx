import type { Metadata } from "next";
import AppShell from "@/components/layout/AppShell";
import AddSupplierWorkspace from "@/components/suppliers/AddSupplierWorkspace";

export const metadata: Metadata = {
  title: "Add Supplier | PartsPro",
  description: "Create a new supplier with complete details.",
};

export default function AddSupplierPage() {
  return (
    <AppShell activeNavId="suppliers-management">
      <AddSupplierWorkspace />
    </AppShell>
  );
}
