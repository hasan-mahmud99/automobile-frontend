"use client";

import { Check, Edit3, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { PurchaseLineItem } from "@/data/purchase";
import { CURRENCY_SYMBOL, formatCurrency } from "@/lib/currency";

interface EditPurchaseLineModalProps {
  line: PurchaseLineItem | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (id: string, quantity: number, unitPrice: number) => void;
}

export default function EditPurchaseLineModal({
  line,
  isOpen,
  onClose,
  onSave,
}: EditPurchaseLineModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [unitPrice, setUnitPrice] = useState(0);

  useEffect(() => {
    if (line) {
      setQuantity(line.quantity);
      setUnitPrice(line.unitPrice);
    }
  }, [line]);

  if (!isOpen || !line) return null;

  const total = quantity * unitPrice;

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!line) return;
    onSave(line.id, Math.max(1, quantity), Math.max(0, unitPrice));
    onClose();
  }

  function handleAddQty(amount: number) {
    setQuantity((prev) => Math.max(1, prev + amount));
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-md rounded-2xl border border-slate-100 bg-white p-6 shadow-2xl animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Edit3 className="h-5 w-5" strokeWidth={2} />
            </span>
            <div>
              <h3 className="text-base font-bold text-slate-900">Edit Purchase Item</h3>
              <p className="text-xs text-slate-500">{line.name} ({line.code})</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" strokeWidth={2} />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="edit-po-qty" className="block text-xs font-semibold text-slate-700">
                Purchase Quantity:
              </label>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleAddQty(1)}
                  className="rounded px-1.5 py-0.5 text-[11px] font-medium bg-slate-100 hover:bg-slate-200 text-slate-700"
                >
                  +1
                </button>
                <button
                  type="button"
                  onClick={() => handleAddQty(5)}
                  className="rounded px-1.5 py-0.5 text-[11px] font-medium bg-slate-100 hover:bg-slate-200 text-slate-700"
                >
                  +5
                </button>
                <button
                  type="button"
                  onClick={() => handleAddQty(10)}
                  className="rounded px-1.5 py-0.5 text-[11px] font-medium bg-slate-100 hover:bg-slate-200 text-slate-700"
                >
                  +10
                </button>
              </div>
            </div>
            <input
              id="edit-po-qty"
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSubmit(e);
              }}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
            />
          </div>

          <div>
            <label htmlFor="edit-po-cost" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Unit Purchase Cost ({CURRENCY_SYMBOL}):
            </label>
            <div className="flex items-center rounded-xl border border-slate-200 px-3">
              <span className="text-slate-400 font-semibold">{CURRENCY_SYMBOL}</span>
              <input
                id="edit-po-cost"
                type="number"
                min={0}
                value={unitPrice}
                onChange={(e) => setUnitPrice(Math.max(0, Number(e.target.value)))}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSubmit(e);
                }}
                className="w-full py-2.5 pl-2 text-sm text-slate-900 focus:outline-none"
              />
            </div>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5 flex items-center justify-between text-sm">
            <span className="text-slate-500 font-medium">Calculated Total:</span>
            <span className="text-base font-bold text-emerald-600">{formatCurrency(total)}</span>
          </div>

          <div className="mt-6 flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-200 hover:bg-blue-700"
            >
              <Check className="h-4 w-4" strokeWidth={2.5} />
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
