import { Minus, Plus, X } from "lucide-react";
import type { Product } from "@/data/products";
import { formatCurrency } from "@/lib/currency";

interface CartItemRowProps {
  index: number;
  product: Product;
  quantity: number;
  unitPrice?: number;
  priceSource?: "contract" | "dealer" | "wholesale" | "retail";
  belowMinWholesaleQty?: boolean;
  minWholesaleQty?: number;
  onIncrease: (productId: string) => void;
  onDecrease: (productId: string) => void;
  onRemove: (productId: string) => void;
}

export default function CartItemRow({
  index,
  product,
  quantity,
  unitPrice,
  priceSource = "retail",
  belowMinWholesaleQty = false,
  minWholesaleQty = 10,
  onIncrease,
  onDecrease,
  onRemove,
}: CartItemRowProps) {
  const Icon = product.icon;
  const effectivePrice = unitPrice ?? product.sellingPrice;
  const subtotal = effectivePrice * quantity;

  return (
    <tr className="border-t border-slate-100 hover:bg-slate-50/60">
      <td className="whitespace-nowrap py-1.5 pr-1.5 text-center text-xs text-slate-400 font-mono">{index}</td>
      <td className="py-1.5 pr-2">
        <div className="flex items-center gap-2">
          <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${product.iconClassName}`}>
            <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
          </span>
          <div className="min-w-0 max-w-[130px] sm:max-w-[150px]">
            <p className="truncate text-xs font-semibold text-slate-900 leading-tight" title={product.name}>{product.name}</p>
            <div className="flex flex-wrap items-center gap-1">
              <span className="text-[10px] text-slate-400 font-mono">{product.code}</span>
              {priceSource !== "retail" && (
                <span
                  className={`rounded px-1 py-0.2 text-[9px] font-bold uppercase ${
                    priceSource === "contract"
                      ? "bg-amber-100 text-amber-800"
                      : priceSource === "dealer"
                      ? "bg-violet-100 text-violet-700"
                      : "bg-blue-100 text-blue-700"
                  }`}
                >
                  {priceSource}
                </span>
              )}
              {belowMinWholesaleQty && (
                <span className="rounded bg-amber-50 px-1 text-[9px] font-semibold text-amber-700">
                  Min {minWholesaleQty}
                </span>
              )}
            </div>
          </div>
        </div>
      </td>
      <td className="py-1.5 pr-1.5">
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => onDecrease(product.id)}
            aria-label={`Decrease quantity of ${product.name}`}
            className="flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border border-slate-200 text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <Minus className="h-2 w-2" strokeWidth={2.5} />
          </button>
          <span className="w-5 shrink-0 text-center text-xs font-bold text-slate-800">{quantity}</span>
          <button
            type="button"
            onClick={() => onIncrease(product.id)}
            aria-label={`Increase quantity of ${product.name}`}
            className="flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border border-slate-200 text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <Plus className="h-2 w-2" strokeWidth={2.5} />
          </button>
        </div>
      </td>
      <td className="whitespace-nowrap py-1.5 pr-2 text-right text-xs text-slate-600 font-mono">
        {formatCurrency(effectivePrice)}
      </td>
      <td className="whitespace-nowrap py-1.5 pr-2 text-right text-xs font-bold text-slate-900 font-mono">
        {formatCurrency(subtotal)}
      </td>
      <td className="py-1.5 text-right">
        <button
          type="button"
          onClick={() => onRemove(product.id)}
          aria-label={`Remove ${product.name} from cart`}
          className="rounded p-0.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
        >
          <X className="h-3.5 w-3.5" strokeWidth={2} />
        </button>
      </td>
    </tr>
  );
}
