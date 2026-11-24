import Breadcrumb from "@/components/common/Breadcrumb";

export default function AddProductPageHeader() {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Add Product</h1>
        <p className="mt-1 text-sm text-slate-500">Create a new product with pricing, stock, and classification details.</p>
      </div>

      <Breadcrumb
        items={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Products", href: "/products" },
          { label: "Add Product" },
        ]}
      />
    </div>
  );
}
