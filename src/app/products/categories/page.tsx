import type { Metadata } from "next";
import AppShell from "@/components/layout/AppShell";
import CategoriesBrandsWorkspace from "@/components/products/CategoriesBrandsWorkspace";

export const metadata: Metadata = {
  title: "Product Categories | PartsPro",
  description: "Manage classification groups, bike vs automobile parts taxonomy, and stock distribution.",
};

export default function ProductCategoriesPage() {
  return (
    <AppShell
      activeNavId="products-categories"
      searchPlaceholder="Search categories, codes, description..."
    >
      <CategoriesBrandsWorkspace initialTab="categories" />
    </AppShell>
  );
}
