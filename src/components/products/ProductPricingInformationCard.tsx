import { BarChart3, DollarSign, Info } from "lucide-react";
import { CURRENCY_SYMBOL, formatCurrency } from "@/lib/currency";

const taxVatOptions = ["0%", "5%", "10%", "15%"];

interface ProductPricingInformationCardProps {
  purchasePrice: string;
  onPurchasePriceChange: (value: string) => void;
  sellingPrice: string;
  onSellingPriceChange: (value: string) => void;
  wholesalePrice?: string;
  onWholesalePriceChange?: (value: string) => void;
  dealerPrice?: string;
  onDealerPriceChange?: (value: string) => void;
  minWholesaleQty?: string;
  onMinWholesaleQtyChange?: (value: string) => void;
  taxVat: string;
  onTaxVatChange: (value: string) => void;
  purchasePriceError?: string;
  sellingPriceError?: string;
}

const inputClassName =
  "w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100";
const iconInputClassName = `${inputClassName} pl-9`;
const labelClassName = "mb-1.5 block text-sm font-semibold text-slate-800";

export default function ProductPricingInformationCard({
  purchasePrice,
  onPurchasePriceChange,
  sellingPrice,
  onSellingPriceChange,
  wholesalePrice = "",
  onWholesalePriceChange,
  dealerPrice = "",
  onDealerPriceChange,
  minWholesaleQty = "10",
  onMinWholesaleQtyChange,
  taxVat,
  onTaxVatChange,
  purchasePriceError,
  sellingPriceError,
}: ProductPricingInformationCardProps) {
  const purchase = Number.parseFloat(purchasePrice) || 0;
  const sale = Number.parseFloat(sellingPrice) || 0;
  const profitPerUnit = sale - purchase;
  const profitMargin = purchase > 0 ? (profitPerUnit / purchase) * 100 : 0;

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center gap-2.5">
        <DollarSign className="h-5 w-5 text-slate-700" strokeWidth={2} />
        <h2 className="text-base font-bold text-slate-900">Pricing Information</h2>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1.2fr]">
        <div>
          <label htmlFor="product-purchase-price" className={labelClassName}>
            Purchase Price <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-400">
              {CURRENCY_SYMBOL}
            </span>
            <input
              id="product-purchase-price"
              type="number"
              min={0}
              value={purchasePrice}
              onChange={(event) => onPurchasePriceChange(event.target.value)}
              placeholder="0"
              className={iconInputClassName}
            />
          </div>
          {purchasePriceError && <p className="mt-1 text-xs text-red-600">{purchasePriceError}</p>}
        </div>

        <div>
          <label htmlFor="product-sale-price" className={labelClassName}>
            Retail Sale Price <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-400">
              {CURRENCY_SYMBOL}
            </span>
            <input
              id="product-sale-price"
              type="number"
              min={0}
              value={sellingPrice}
              onChange={(event) => onSellingPriceChange(event.target.value)}
              placeholder="0"
              className={iconInputClassName}
            />
          </div>
          {sellingPriceError && <p className="mt-1 text-xs text-red-600">{sellingPriceError}</p>}
        </div>

        <div>
          <label htmlFor="product-tax-vat" className={labelClassName}>
            Tax / VAT
          </label>
          <select
            id="product-tax-vat"
            value={taxVat}
            onChange={(event) => onTaxVatChange(event.target.value)}
            className={inputClassName}
          >
            {taxVatOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col justify-center gap-1 rounded-xl bg-emerald-50 px-4 py-3">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
            Profit Margin
            <Info className="h-3.5 w-3.5" strokeWidth={2} />
          </p>
          <p className="flex items-center gap-1.5 text-xl font-bold text-emerald-700">
            <BarChart3 className="h-5 w-5" strokeWidth={2} />
            {profitMargin.toFixed(1)}%
          </p>
          <p className="text-xs text-emerald-600">({formatCurrency(profitPerUnit)} per unit)</p>
        </div>
      </div>

      {/* Wholesale & Dealer Pricing Tier */}
      <div className="mt-4 grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-3">
        <div>
          <label htmlFor="product-wholesale-price" className={labelClassName}>
            Wholesale Price
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-400">
              {CURRENCY_SYMBOL}
            </span>
            <input
              id="product-wholesale-price"
              type="number"
              min={0}
              value={wholesalePrice}
              onChange={(event) => onWholesalePriceChange?.(event.target.value)}
              placeholder="e.g. 700"
              className={iconInputClassName}
            />
          </div>
        </div>

        <div>
          <label htmlFor="product-dealer-price" className={labelClassName}>
            Dealer Price
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-400">
              {CURRENCY_SYMBOL}
            </span>
            <input
              id="product-dealer-price"
              type="number"
              min={0}
              value={dealerPrice}
              onChange={(event) => onDealerPriceChange?.(event.target.value)}
              placeholder="e.g. 650"
              className={iconInputClassName}
            />
          </div>
        </div>

        <div>
          <label htmlFor="product-min-wholesale-qty" className={labelClassName}>
            Min Wholesale Qty
          </label>
          <input
            id="product-min-wholesale-qty"
            type="number"
            min={1}
            value={minWholesaleQty}
            onChange={(event) => onMinWholesaleQtyChange?.(event.target.value)}
            placeholder="10"
            className={inputClassName}
          />
        </div>
      </div>
    </div>
  );
}
