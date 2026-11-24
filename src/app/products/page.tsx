import type { Metadata } from "next";
import AppShell from "@/components/layout/AppShell";
import ProductsWorkspace from "@/components/products/ProductsWorkspace";

export const metadata: Metadata = {
  title: "Product Management | PartsPro",
  description: "Manage your products, view details, stock status, and pricing information.",
};

export default function ProductsPage() {
  return (
    <AppShell activeNavId="products-management">
      <ProductsWorkspace />
    </AppShell>
  );
}
