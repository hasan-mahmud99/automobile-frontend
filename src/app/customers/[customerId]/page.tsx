import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AppShell from "@/components/layout/AppShell";
import CustomerDetailsWorkspace from "@/components/customers/CustomerDetailsWorkspace";
import { getCustomerDetail } from "@/data/customers";

export async function generateMetadata(props: PageProps<"/customers/[customerId]">): Promise<Metadata> {
  const { customerId } = await props.params;
  return {
    title: `Customer ${decodeURIComponent(customerId)} | PartsPro`,
    description: "View customer information, purchase history, and manage account details.",
  };
}

export default async function CustomerDetailsPage(props: PageProps<"/customers/[customerId]">) {
  const { customerId } = await props.params;
  const decodedCustomerId = decodeURIComponent(customerId);

  if (!getCustomerDetail(decodedCustomerId) && !decodedCustomerId.toLowerCase().startsWith("cus")) {
    notFound();
  }

  return (
    <AppShell activeNavId="customers-management">
      <CustomerDetailsWorkspace customerId={decodedCustomerId} />
    </AppShell>
  );
}
