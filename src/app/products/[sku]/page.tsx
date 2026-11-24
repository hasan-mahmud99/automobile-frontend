import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AppShell from "@/components/layout/AppShell";
import ProductDetailsWorkspace from "@/components/products/ProductDetailsWorkspace";
import { getProductDetail } from "@/data/productDetails";

export async function generateMetadata(props: PageProps<"/products/[sku]">): Promise<Metadata> {
  const { sku } = await props.params;
  return {
    title: `Product ${decodeURIComponent(sku)} | PartsPro`,
    description: "View product information, stock status, pricing, and transaction history.",
  };
}

export default async function ProductDetailsPage(props: PageProps<"/products/[sku]">) {
  const { sku } = await props.params;
  const decodedSku = decodeURIComponent(sku);

  if (!getProductDetail(decodedSku)) notFound();

  return (
    <AppShell activeNavId="products-management">
      <ProductDetailsWorkspace code={decodedSku} />
    </AppShell>
  );
}
