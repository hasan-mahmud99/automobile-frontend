"use client";

import { AlertCircle, CheckCircle2, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import FormActionsBar from "@/components/common/FormActionsBar";
import StatusOptionsCard, { type StatusOption } from "@/components/common/StatusOptionsCard";
import TipsCard from "@/components/common/TipsCard";
import AddProductImageCard from "@/components/products/AddProductImageCard";
import AddProductPageHeader from "@/components/products/AddProductPageHeader";
import ProductBasicInformationCard from "@/components/products/ProductBasicInformationCard";
import ProductDescriptionCard from "@/components/products/ProductDescriptionCard";
import ProductInventoryInformationCard from "@/components/products/ProductInventoryInformationCard";
import ProductPricingInformationCard from "@/components/products/ProductPricingInformationCard";
import ProductQuickSummaryCard from "@/components/products/ProductQuickSummaryCard";
import { getInventoryStatus, type InventoryStatus } from "@/data/inventory";
import {
  getCategoryIcon,
  loadStoredProducts,
  productBrands,
  saveStoredProducts,
  type Product,
  type ProductBrand,
  type ProductCategory,
  type ProductStatus,
  type ProductType,
  type ProductUnit,
} from "@/data/products";
import { warehouses, type Warehouse } from "@/data/stockMovement";

interface ActionMessage {
  type: "success" | "error";
  text: string;
}

const productStatusOptions: StatusOption<ProductStatus>[] = [
  { value: "Active", badgeLabel: "Product will be available for sale", badgeClassName: "bg-emerald-100 text-emerald-700" },
  { value: "Draft", badgeLabel: "Save as draft, not visible in system", badgeClassName: "bg-amber-100 text-amber-700" },
  { value: "Inactive", badgeLabel: "Product will be hidden from sales", badgeClassName: "bg-rose-100 text-rose-600" },
];

const tips = [
  "Use a clear product name and correct category.",
  "Add high-quality images (JPG or PNG, max 2 MB).",
  "Set the right pricing and stock level for accurate inventory.",
  "You can edit all details later from the product list.",
];

export default function AddProductWorkspace() {
  const router = useRouter();

  const [name, setName] = useState("Yamaha Brake Pad");
  const [code, setCode] = useState("P-1011");
  const [barcode, setBarcode] = useState("8901234567811");
  const [category, setCategory] = useState<ProductCategory>("Brake Parts");
  const [brand, setBrand] = useState<ProductBrand>(productBrands[0]);
  const [unit, setUnit] = useState<ProductUnit>("pcs");
  const [productType, setProductType] = useState<ProductType>("Bike Parts");
  const [purchasePrice, setPurchasePrice] = useState("320");
  const [sellingPrice, setSellingPrice] = useState("450");
  const [wholesalePrice, setWholesalePrice] = useState("400");
  const [dealerPrice, setDealerPrice] = useState("370");
  const [minWholesaleQty, setMinWholesaleQty] = useState("10");
  const [taxVat, setTaxVat] = useState("5%");
  const [openingStock, setOpeningStock] = useState("45");
  const [reorderLevel, setReorderLevel] = useState("10");
  const [warehouse, setWarehouse] = useState<Warehouse>(warehouses[0]);
  const [stockStatus, setStockStatus] = useState<InventoryStatus>(
    getInventoryStatus(45, 10),
  );
  const [description, setDescription] = useState(
    "High quality Yamaha brake pad designed for superior braking performance and long-lasting durability.",
  );
  const [tags, setTags] = useState<string[]>(["Brake", "Yamaha", "Bike Parts"]);
  const [images, setImages] = useState<string[]>([]);
  const [status, setStatus] = useState<ProductStatus>("Active");
  const [errors, setErrors] = useState<{ name?: string; code?: string; purchasePrice?: string; sellingPrice?: string; openingStock?: string }>({});
  const [actionMessage, setActionMessage] = useState<ActionMessage | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    if (!actionMessage) return;
    const timer = window.setTimeout(() => setActionMessage(null), 4000);
    return () => window.clearTimeout(timer);
  }, [actionMessage]);

  function handleOpeningStockChange(value: string) {
    setOpeningStock(value);
    setStockStatus(getInventoryStatus(Number.parseInt(value, 10) || 0, Number.parseInt(reorderLevel, 10) || 0));
  }

  function handleReorderLevelChange(value: string) {
    setReorderLevel(value);
    setStockStatus(getInventoryStatus(Number.parseInt(openingStock, 10) || 0, Number.parseInt(value, 10) || 0));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitted) return;

    const nextErrors: typeof errors = {};
    if (!name.trim()) nextErrors.name = "Product name is required.";
    if (!code.trim()) nextErrors.code = "SKU / Product code is required.";
    if (!purchasePrice || Number(purchasePrice) <= 0) nextErrors.purchasePrice = "Enter a valid purchase price.";
    if (!sellingPrice || Number(sellingPrice) <= 0) nextErrors.sellingPrice = "Enter a valid sale price.";
    if (openingStock === "" || Number(openingStock) < 0) nextErrors.openingStock = "Enter a valid opening stock.";

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const newProduct: Product = {
      id: `prd-${Date.now()}`,
      name: name.trim(),
      code: code.trim(),
      barcode: barcode.trim() || undefined,
      category,
      brand,
      unit,
      productType,
      purchasePrice: Number(purchasePrice),
      sellingPrice: Number(sellingPrice),
      wholesalePrice: Number(wholesalePrice) > 0 ? Number(wholesalePrice) : undefined,
      dealerPrice: Number(dealerPrice) > 0 ? Number(dealerPrice) : undefined,
      minWholesaleQty: Number(minWholesaleQty) > 0 ? Number(minWholesaleQty) : 10,
      stock: Number(openingStock) || 0,
      reorderLevel: Number(reorderLevel) || 10,
      warehouse,
      status,
      icon: getCategoryIcon(category),
      iconClassName: "bg-blue-100 text-blue-700",
      description: description.trim() || undefined,
      tags: tags.length > 0 ? tags : undefined,
    };

    const currentProducts = loadStoredProducts();
    const updated = [newProduct, ...currentProducts];
    saveStoredProducts(updated);

    setErrors({});
    setIsSubmitted(true);
    setActionMessage({ type: "success", text: `Product ${code} ("${name.trim()}") was created and saved.` });

    window.setTimeout(() => router.push("/products"), 1200);
  }

  async function handleSaveAsDraft() {
    const draftProduct: Product = {
      id: `prd-${Date.now()}`,
      name: name.trim() || "Untitled Draft Part",
      code: code.trim() || `DFT-${Date.now().toString().slice(-4)}`,
      barcode: barcode.trim() || undefined,
      category,
      brand,
      unit,
      productType,
      purchasePrice: Number(purchasePrice) || 0,
      sellingPrice: Number(sellingPrice) || 0,
      stock: Number(openingStock) || 0,
      reorderLevel: Number(reorderLevel) || 10,
      warehouse,
      status: "Draft",
      icon: getCategoryIcon(category),
      iconClassName: "bg-amber-100 text-amber-700",
      description: description.trim() || undefined,
      tags: tags.length > 0 ? tags : undefined,
    };

    const currentProducts = loadStoredProducts();
    const updated = [draftProduct, ...currentProducts];
    saveStoredProducts(updated);

    setActionMessage({ type: "success", text: `Draft product "${draftProduct.name}" saved successfully.` });
    window.setTimeout(() => router.push("/products"), 1200);
  }

  return (
    <form className="flex flex-col gap-6" onSubmit={handleSubmit}>
      <AddProductPageHeader />

      {actionMessage && (
        <div
          role={actionMessage.type === "error" ? "alert" : "status"}
          className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium ${
            actionMessage.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {actionMessage.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={2.25} />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={2.25} />
          )}
          {actionMessage.text}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-6 xl:col-span-2">
          <ProductBasicInformationCard
            name={name}
            onNameChange={setName}
            code={code}
            onCodeChange={setCode}
            barcode={barcode}
            onBarcodeChange={setBarcode}
            category={category}
            onCategoryChange={setCategory}
            brand={brand}
            onBrandChange={setBrand}
            unit={unit}
            onUnitChange={setUnit}
            productType={productType}
            onProductTypeChange={setProductType}
            nameError={errors.name}
            codeError={errors.code}
          />

          <ProductPricingInformationCard
            purchasePrice={purchasePrice}
            onPurchasePriceChange={setPurchasePrice}
            sellingPrice={sellingPrice}
            onSellingPriceChange={setSellingPrice}
            wholesalePrice={wholesalePrice}
            onWholesalePriceChange={setWholesalePrice}
            dealerPrice={dealerPrice}
            onDealerPriceChange={setDealerPrice}
            minWholesaleQty={minWholesaleQty}
            onMinWholesaleQtyChange={setMinWholesaleQty}
            taxVat={taxVat}
            onTaxVatChange={setTaxVat}
            purchasePriceError={errors.purchasePrice}
            sellingPriceError={errors.sellingPrice}
          />

          <ProductInventoryInformationCard
            openingStock={openingStock}
            onOpeningStockChange={handleOpeningStockChange}
            reorderLevel={reorderLevel}
            onReorderLevelChange={handleReorderLevelChange}
            warehouse={warehouse}
            onWarehouseChange={setWarehouse}
            stockStatus={stockStatus}
            onStockStatusChange={setStockStatus}
            openingStockError={errors.openingStock}
          />

          <ProductDescriptionCard
            description={description}
            onDescriptionChange={setDescription}
            tags={tags}
            onTagsChange={setTags}
          />
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          <AddProductImageCard images={images} onImagesChange={setImages} />
          <ProductQuickSummaryCard
            category={category}
            brand={brand}
            unit={unit}
            sellingPrice={sellingPrice}
            openingStock={openingStock}
          />
          <StatusOptionsCard
            title="Product Status"
            fieldLabel="Status"
            options={productStatusOptions}
            selected={status}
            onChange={setStatus}
          />
          <TipsCard title="Notes / Tips" tips={tips} />
        </div>
      </div>

      <FormActionsBar
        cancelHref="/products"
        onSaveAsDraft={handleSaveAsDraft}
        submitLabel="Create Product"
        submitIcon={Plus}
      />
    </form>
  );
}
