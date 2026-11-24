import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AppShell from "@/components/layout/AppShell";
import InvoiceDetailsWorkspace from "@/components/sales/InvoiceDetailsWorkspace";
import { getInvoiceDetail } from "@/data/sales";

export async function generateMetadata(props: PageProps<"/sales/[invoiceNo]">): Promise<Metadata> {
  const { invoiceNo } = await props.params;
  return {
    title: `Invoice ${decodeURIComponent(invoiceNo)} | PartsPro`,
    description: "View invoice details, items, payment information and print or share.",
  };
}

export default async function InvoiceDetailsPage(props: PageProps<"/sales/[invoiceNo]">) {
  const { invoiceNo } = await props.params;
  const decodedInvoiceNo = decodeURIComponent(invoiceNo);

  if (!getInvoiceDetail(decodedInvoiceNo)) notFound();

  return (
    <AppShell activeNavId="sales-list">
      <InvoiceDetailsWorkspace invoiceNo={decodedInvoiceNo} />
    </AppShell>
  );
}
