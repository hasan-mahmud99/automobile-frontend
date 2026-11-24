import CategoryBadge from "@/components/products/CategoryBadge";
import type { SalesInvoiceLineItem } from "@/data/sales";

interface InvoiceItemsCardProps {
  lines: SalesInvoiceLineItem[];
  isEditing: boolean;
  onQuantityChange: (id: string, quantity: number) => void;
  onUnitPriceChange: (id: string, unitPrice: number) => void;
  onDiscountChange: (id: string, discount: number) => void;
}

export default function InvoiceItemsCard({
  lines,
  isEditing,
  onQuantityChange,
  onUnitPriceChange,
  onDiscountChange,
}: InvoiceItemsCardProps) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="text-base font-bold text-slate-900">Invoice Items ({lines.length})</h2>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[680px] border-collapse text-sm">
          <thead>
            <tr className="text-left text-xs text-slate-400">
              <th className="pb-2 pr-3 font-medium">#</th>
              <th className="pb-2 pr-3 font-medium">Product</th>
              <th className="pb-2 pr-3 font-medium">Code</th>
              <th className="pb-2 pr-3 font-medium">Category</th>
              <th className="pb-2 pr-3 font-medium">Qty</th>
              <th className="pb-2 pr-3 font-medium">Unit Price (৳)</th>
              <th className="pb-2 pr-3 font-medium">Discount (৳)</th>
              <th className="pb-2 font-medium">Total (৳)</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((line, index) => {
              const Icon = line.product.icon;
              const total = Math.max(line.quantity * line.unitPrice - line.discount, 0);

              return (
                <tr key={line.id} className="border-t border-slate-50">
                  <td className="whitespace-nowrap py-3 pr-3 text-slate-400">{index + 1}</td>
                  <td className="py-3 pr-3">
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${line.product.iconClassName}`}
                      >
                        <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
                      </span>
                      <span className="whitespace-nowrap text-sm font-semibold text-slate-900">
                        {line.product.name}
                      </span>
                    </div>
                  </td>
                  <td className="whitespace-nowrap py-3 pr-3 text-slate-500">{line.product.code}</td>
                  <td className="whitespace-nowrap py-3 pr-3">
                    <CategoryBadge category={line.product.category} />
                  </td>
                  <td className="whitespace-nowrap py-3 pr-3">
                    {isEditing ? (
                      <input
                        type="number"
                        min={1}
                        value={line.quantity}
                        onChange={(event) => onQuantityChange(line.id, Number(event.target.value))}
                        aria-label={`Quantity of ${line.product.name}`}
                        className="w-16 rounded-lg border border-slate-200 px-2 py-1.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                      />
                    ) : (
                      line.quantity
                    )}
                  </td>
                  <td className="whitespace-nowrap py-3 pr-3">
                    {isEditing ? (
                      <input
                        type="number"
                        min={0}
                        value={line.unitPrice}
                        onChange={(event) => onUnitPriceChange(line.id, Number(event.target.value))}
                        aria-label={`Unit price of ${line.product.name}`}
                        className="w-24 rounded-lg border border-slate-200 px-2 py-1.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                      />
                    ) : (
                      line.unitPrice.toLocaleString("en-US")
                    )}
                  </td>
                  <td className="whitespace-nowrap py-3 pr-3">
                    {isEditing ? (
                      <input
                        type="number"
                        min={0}
                        value={line.discount}
                        onChange={(event) => onDiscountChange(line.id, Number(event.target.value))}
                        aria-label={`Discount for ${line.product.name}`}
                        className="w-20 rounded-lg border border-slate-200 px-2 py-1.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                      />
                    ) : (
                      line.discount.toLocaleString("en-US")
                    )}
                  </td>
                  <td className="whitespace-nowrap py-3 font-semibold text-slate-900">
                    {total.toLocaleString("en-US")}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
