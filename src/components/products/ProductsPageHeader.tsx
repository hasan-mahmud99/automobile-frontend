import { Box, FileSpreadsheet, Plus } from "lucide-react";
import Link from "next/link";
import Breadcrumb from "@/components/common/Breadcrumb";
import ExportMenu from "@/components/common/ExportMenu";
import type { Product } from "@/data/products";

interface ProductsPageHeaderProps {
  onAddProductClick?: () => void;
  onImportClick?: () => void;
  products?: Product[];
  onExported?: (format: "CSV" | "PDF") => void;
}

export default function ProductsPageHeader({
  onAddProductClick,
  onImportClick,
  products,
  onExported,
}: ProductsPageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white">
          <Box className="h-5 w-5" strokeWidth={2} />
        </span>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Products</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your products, view details, stock status, and pricing information.
          </p>
        </div>
      </div>

      <div className="flex flex-col items-start gap-3 lg:items-end">
        <Breadcrumb
          items={[
            { label: "Dashboard", href: "/dashboard" },
            { label: "Products" },
            { label: "Product Management" },
          ]}
        />
        <div className="flex flex-wrap items-center gap-2">
          {products && onExported && (
            <ExportMenu
              filename="product-catalog.xlsx"
              title="Products Inventory Catalog"
              getCsvRows={() => [
                [
                  "#",
                  "Product Name",
                  "SKU / Code",
                  "Category",
                  "Brand",
                  "Stock Qty",
                  "Unit",
                  "Cost Price (৳)",
                  "Sell Price (৳)",
                  "Stock Valuation (৳)",
                  "Reorder Level",
                  "Barcode",
                  "Status",
                ],
                ...products.map((product, index) => [
                  index + 1,
                  product.name,
                  product.code,
                  product.category,
                  product.brand,
                  product.stock,
                  product.unit || "pcs",
                  product.purchasePrice,
                  product.sellingPrice,
                  product.stock * product.purchasePrice,
                  product.reorderLevel,
                  product.barcode || "",
                  product.status,
                ]),
              ]}
              onExported={onExported}
            />
          )}

          {onImportClick && (
            <button
              type="button"
              onClick={onImportClick}
              className="flex h-[40px] items-center gap-1.5 sm:gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-3 sm:px-3.5 text-xs sm:text-sm font-semibold text-emerald-800 shadow-2xs transition hover:bg-emerald-100 hover:border-emerald-400 cursor-pointer"
              title="Import or update products from Excel file"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-emerald-600" strokeWidth={2.2} />
              <span>Import</span>
            </button>
          )}

          {onAddProductClick ? (
            <button
              type="button"
              onClick={onAddProductClick}
              className="flex h-[40px] items-center gap-2 rounded-xl bg-blue-600 px-4 text-xs sm:text-sm font-semibold text-white shadow-sm shadow-blue-200 transition hover:bg-blue-700 cursor-pointer"
            >
              <Plus className="h-4 w-4" strokeWidth={2.5} />
              Add Product
            </button>
          ) : (
            <Link
              href="/products/add"
              className="flex h-[40px] items-center gap-2 rounded-xl bg-blue-600 px-4 text-xs sm:text-sm font-semibold text-white shadow-sm shadow-blue-200 transition hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" strokeWidth={2.5} />
              Add Product
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
