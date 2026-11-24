import type { Metadata } from "next";
import AppShell from "@/components/layout/AppShell";
import CategoriesBrandsWorkspace from "@/components/products/CategoriesBrandsWorkspace";

export const metadata: Metadata = {
  title: "Brands Management | PartsPro",
  description: "View and manage parts manufacturers, OEM suppliers, and brand lines.",
};

export default function BrandsPage() {
  return (
    <AppShell
      activeNavId="products-brands"
      searchPlaceholder="Search brands, manufacturers, origins..."
    >
      <CategoriesBrandsWorkspace initialTab="brands" />
    </AppShell>
  );
}
