import { useEffect, useState } from "react";
import { Barcode, Bike, Car, FileText, RefreshCw } from "lucide-react";
import {
  productBrands,
  productCategories,
  type ProductBrand,
  type ProductCategory,
  type ProductType,
  type ProductUnit,
} from "@/data/products";
import { loadStoredBrands, loadStoredCategories } from "@/data/categories";
import { generateEAN13Barcode } from "@/lib/barcode";

interface ProductBasicInformationCardProps {
  name: string;
  onNameChange: (value: string) => void;
  code: string;
  onCodeChange: (value: string) => void;
  barcode: string;
  onBarcodeChange: (value: string) => void;
  category: ProductCategory;
  onCategoryChange: (value: ProductCategory) => void;
  brand: ProductBrand;
  onBrandChange: (value: ProductBrand) => void;
  unit: ProductUnit;
  onUnitChange: (value: ProductUnit) => void;
  productType: ProductType;
  onProductTypeChange: (value: ProductType) => void;
  nameError?: string;
  codeError?: string;
}

const inputClassName =
  "w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100";
const iconInputClassName = `${inputClassName} pl-10`;
const labelClassName = "mb-1.5 block text-sm font-semibold text-slate-800";

const unitOptions: ProductUnit[] = ["pcs", "set", "Liter (L)"];

export default function ProductBasicInformationCard({
  name,
  onNameChange,
  code,
  onCodeChange,
  barcode,
  onBarcodeChange,
  category,
  onCategoryChange,
  brand,
  onBrandChange,
  unit,
  onUnitChange,
  productType,
  onProductTypeChange,
  nameError,
  codeError,
}: ProductBasicInformationCardProps) {
  const [availableCategories, setAvailableCategories] = useState<string[]>([...productCategories]);
  const [availableBrands, setAvailableBrands] = useState<string[]>([...productBrands]);

  useEffect(() => {
    const storedCats = loadStoredCategories();
    if (storedCats && storedCats.length > 0) {
      const merged = Array.from(new Set([...productCategories, ...storedCats.map((c) => c.name)]));
      setAvailableCategories(merged);
    }
    const storedBr = loadStoredBrands();
    if (storedBr && storedBr.length > 0) {
      const merged = Array.from(new Set([...productBrands, ...storedBr.map((b) => b.name)]));
      setAvailableBrands(merged);
    }
  }, []);
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center gap-2.5">
        <FileText className="h-5 w-5 text-slate-700" strokeWidth={2} />
        <h2 className="text-base font-bold text-slate-900">Basic Information</h2>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label htmlFor="product-name" className={labelClassName}>
            Product Name <span className="text-red-500">*</span>
          </label>
          <input
            id="product-name"
            type="text"
            value={name}
            onChange={(event) => onNameChange(event.target.value)}
            placeholder="e.g. Rear Brake Cable"
            className={inputClassName}
          />
          {nameError && <p className="mt-1 text-xs text-red-600">{nameError}</p>}
        </div>

        <div>
          <label htmlFor="product-code" className={labelClassName}>
            SKU / Product Code <span className="text-red-500">*</span>
          </label>
          <input
            id="product-code"
            type="text"
            value={code}
            onChange={(event) => onCodeChange(event.target.value)}
            placeholder="e.g. P-1011"
            className={inputClassName}
          />
          {codeError && <p className="mt-1 text-xs text-red-600">{codeError}</p>}
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="product-barcode" className="text-sm font-semibold text-slate-800">
              Barcode (EAN-13)
            </label>
            <button
              type="button"
              onClick={() => onBarcodeChange(generateEAN13Barcode())}
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:text-emerald-700"
            >
              <RefreshCw className="h-3 w-3" />
              Generate
            </button>
          </div>
          <div className="relative">
            <Barcode
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              strokeWidth={2}
            />
            <input
              id="product-barcode"
              type="text"
              value={barcode}
              onChange={(event) => onBarcodeChange(event.target.value)}
              placeholder="8901234567890"
              className={iconInputClassName}
            />
          </div>
        </div>

        <div>
          <label htmlFor="product-category" className={labelClassName}>
            Category <span className="text-red-500">*</span>
          </label>
          <select
            id="product-category"
            value={category}
            onChange={(event) => onCategoryChange(event.target.value as ProductCategory)}
            className={inputClassName}
          >
            {availableCategories.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="product-brand" className={labelClassName}>
            Brand <span className="text-red-500">*</span>
          </label>
          <select
            id="product-brand"
            value={brand}
            onChange={(event) => onBrandChange(event.target.value as ProductBrand)}
            className={inputClassName}
          >
            {availableBrands.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="product-unit" className={labelClassName}>
            Unit <span className="text-red-500">*</span>
          </label>
          <select
            id="product-unit"
            value={unit}
            onChange={(event) => onUnitChange(event.target.value as ProductUnit)}
            className={inputClassName}
          >
            {unitOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4">
        <p className={labelClassName}>
          Product Type <span className="text-red-500">*</span>
        </p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => onProductTypeChange("Bike Parts")}
            aria-pressed={productType === "Bike Parts"}
            className={`flex items-center gap-3 rounded-xl border-2 px-4 py-3 text-left transition ${
              productType === "Bike Parts" ? "border-blue-500 bg-blue-50" : "border-slate-200 hover:bg-slate-50"
            }`}
          >
            <span
              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 ${
                productType === "Bike Parts" ? "border-blue-600" : "border-slate-300"
              }`}
            >
              {productType === "Bike Parts" && <span className="h-2 w-2 rounded-full bg-blue-600" />}
            </span>
            <Bike className="h-5 w-5 text-slate-600" strokeWidth={2} />
            <span className="text-sm font-semibold text-slate-800">Bike Parts</span>
          </button>

          <button
            type="button"
            onClick={() => onProductTypeChange("Automobile Parts")}
            aria-pressed={productType === "Automobile Parts"}
            className={`flex items-center gap-3 rounded-xl border-2 px-4 py-3 text-left transition ${
              productType === "Automobile Parts" ? "border-blue-500 bg-blue-50" : "border-slate-200 hover:bg-slate-50"
            }`}
          >
            <span
              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 ${
                productType === "Automobile Parts" ? "border-blue-600" : "border-slate-300"
              }`}
            >
              {productType === "Automobile Parts" && <span className="h-2 w-2 rounded-full bg-blue-600" />}
            </span>
            <Car className="h-5 w-5 text-slate-600" strokeWidth={2} />
            <span className="text-sm font-semibold text-slate-800">Automobile Parts</span>
          </button>
        </div>
      </div>
    </div>
  );
}
