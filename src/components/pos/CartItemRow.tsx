import { Minus, Plus, X } from "lucide-react";
import type { Product } from "@/data/products";
import { formatCurrency } from "@/lib/currency";

interface CartItemRowProps {
  index: number;
  product: Product;
  quantity: number;
  onIncrease: (productId: string) => void;
  onDecrease: (productId: string) => void;
  onRemove: (productId: string) => void;
}

export default function CartItemRow({
  index,
  product,
  quantity,
  onIncrease,
  onDecrease,
  onRemove,
}: CartItemRowProps) {
  const Icon = product.icon;
  const subtotal = product.sellingPrice * quantity;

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
            <p className="text-[10px] text-slate-400 font-mono">{product.code}</p>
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
        {formatCurrency(product.sellingPrice)}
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
