import type { Metadata } from "next";
import AppShell from "@/components/layout/AppShell";
import AddProductWorkspace from "@/components/products/AddProductWorkspace";

export const metadata: Metadata = {
  title: "Add Product | PartsPro",
  description: "Create a new product with pricing, stock, and classification details.",
};

export default function AddProductPage() {
  return (
    <AppShell activeNavId="products-management">
      <AddProductWorkspace />
    </AppShell>
  );
}
