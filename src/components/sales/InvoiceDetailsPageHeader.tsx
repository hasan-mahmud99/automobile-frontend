import Breadcrumb from "@/components/common/Breadcrumb";

export default function InvoiceDetailsPageHeader() {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Sales Invoice Details</h1>
        <p className="mt-1 text-sm text-slate-500">
          View invoice details, items, payment information and print or share.
        </p>
      </div>

      <Breadcrumb
        items={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Sales", href: "/sales" },
          { label: "Sales List", href: "/sales" },
          { label: "Invoice Details" },
        ]}
      />
    </div>
  );
}
