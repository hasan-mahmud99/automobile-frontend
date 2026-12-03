"use client";

import { AlertCircle, CheckCircle2, FileDown, LogIn, Phone, ShoppingCart, Trash2, User, Wallet } from "lucide-react";
import AmountAdjustmentRow from "@/components/common/AmountAdjustmentRow";
import PaymentMethodPicker from "@/components/common/PaymentMethodPicker";
import CartItemRow from "@/components/pos/CartItemRow";
import type { DiscountMode, PaymentMethodId } from "@/data/pos";
import type { Product } from "@/data/products";
import { CURRENCY_SYMBOL, formatCurrency } from "@/lib/currency";

export interface CartLine {
  product: Product;
  quantity: number;
  unitPrice?: number;
  priceSource?: "contract" | "dealer" | "wholesale" | "retail";
  belowMinWholesaleQty?: boolean;
  minWholesaleQty?: number;
}

export interface ActionMessage {
  type: "success" | "error";
  text: string;
}

interface CartPanelProps {
  cartLines: CartLine[];
  customerName?: string;
  onIncrease: (productId: string) => void;
  onDecrease: (productId: string) => void;
  onRemove: (productId: string) => void;
  onClearAll: () => void;
  onLoadDemoItems?: () => void;
  discountValue: number;
  discountMode: DiscountMode;
  onDiscountValueChange: (value: number) => void;
  onToggleDiscountMode: () => void;
  vatPercent: number;
  onVatPercentChange: (value: number) => void;
  paymentMethod: PaymentMethodId;
  onPaymentMethodChange: (method: PaymentMethodId) => void;
  amountReceived: string;
  onAmountReceivedChange: (value: string) => void;
  note: string;
  onNoteChange: (value: string) => void;
  onCompleteSale: () => void;
  actionMessage: ActionMessage | null;
  subtotal: number;
  discountAmount: number;
  vatAmount: number;
  grandTotal: number;
  change: number;
  walkinName: string;
  walkinPhone: string;
  onWalkinNameChange: (v: string) => void;
  onWalkinPhoneChange: (v: string) => void;
  customerAdvanceBalance?: number;
  useAdvanceBalance?: boolean;
  onToggleUseAdvanceBalance?: () => void;
  advanceDeduction?: number;
  priceTier?: "retail" | "wholesale" | "dealer";
  specialDiscount?: number;
  onSpecialDiscountChange?: (value: number) => void;
  managerOverride?: boolean;
  onRequestManagerUnlock?: () => void;
}

export default function CartPanel({
  cartLines,
  customerName,
  onIncrease,
  onDecrease,
  onRemove,
  onClearAll,
  onLoadDemoItems,
  discountValue,
  discountMode,
  onDiscountValueChange,
  onToggleDiscountMode,
  vatPercent,
  onVatPercentChange,
  paymentMethod,
  onPaymentMethodChange,
  amountReceived,
  onAmountReceivedChange,
  note,
  onNoteChange,
  onCompleteSale,
  actionMessage,
  subtotal,
  discountAmount,
  vatAmount,
  grandTotal,
  change,
  walkinName,
  walkinPhone,
  onWalkinNameChange,
  onWalkinPhoneChange,
  customerAdvanceBalance = 0,
  useAdvanceBalance = false,
  onToggleUseAdvanceBalance,
  advanceDeduction = 0,
  priceTier = "retail",
  specialDiscount = 0,
  onSpecialDiscountChange,
  managerOverride = false,
  onRequestManagerUnlock,
}: CartPanelProps) {
  const totalItemCount = cartLines.reduce((sum, line) => sum + line.quantity, 0);
  const hasBelowMinQtyWarning =
    priceTier === "wholesale" && !managerOverride && cartLines.some((line) => line.belowMinWholesaleQty);

  function handleSetExactCash() {
    const net = Math.max(0, grandTotal - (useAdvanceBalance ? advanceDeduction : 0));
    onAmountReceivedChange(net > 0 ? String(net) : "");
  }

  function handleAddCash(extra: number) {
    const current = Number.parseFloat(amountReceived) || 0;
    onAmountReceivedChange(String(current + extra));
  }

  return (
    <div
      id="pos-cart-panel"
      className="flex min-w-0 flex-col rounded-2xl border border-slate-100 bg-white p-3.5 shadow-sm sm:p-4"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-slate-900">Current Sale</h2>
            <span className="flex h-5 items-center justify-center rounded-full bg-blue-100 px-2 text-[11px] font-bold text-blue-700">
              {totalItemCount} {totalItemCount === 1 ? "item" : "items"}
            </span>
          </div>
          {customerName && (
            <p className="mt-0.5 text-[11px] text-slate-500">
              Customer: <span className="font-semibold text-blue-600">{customerName}</span>
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={onClearAll}
          disabled={cartLines.length === 0}
          className="flex items-center gap-1 text-xs font-semibold text-red-500 transition hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
        >
          <Trash2 className="h-3 w-3" strokeWidth={2} />
          Clear All
        </button>
      </div>

      {/* Cart Items List - Max-Height Scrollable */}
      <div className="mt-2 max-h-[170px] overflow-y-auto overflow-x-hidden border-b border-slate-100 pb-2">
        {cartLines.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-1.5 py-5 text-center">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-blue-500">
              <ShoppingCart className="h-4 w-4" strokeWidth={1.5} />
            </span>
            <p className="text-xs font-bold text-slate-700">Cart is empty</p>
            <p className="max-w-[200px] text-[11px] text-slate-400">
              Click &ldquo;+ Add&rdquo; on any product card to add items.
            </p>
            {onLoadDemoItems && (
              <button
                type="button"
                onClick={onLoadDemoItems}
                className="mt-1 inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-100 cursor-pointer"
              >
                <FileDown className="h-3 w-3" />
                Load Demo Cart
              </button>
            )}
          </div>
        ) : (
          <table className="w-full min-w-[280px] border-collapse text-xs">
            <thead>
              <tr className="text-left text-[10px] uppercase font-semibold text-slate-400">
                <th className="pb-1 pr-1.5 text-center w-6">#</th>
                <th className="pb-1 pr-2">Product</th>
                <th className="pb-1 pr-1.5 text-center w-16">Qty</th>
                <th className="pb-1 pr-2 text-right">Price</th>
                <th className="pb-1 pr-2 text-right">Total</th>
                <th className="pb-1 text-right w-6">
                  <span className="sr-only">Remove</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {cartLines.map((line, index) => (
                <CartItemRow
                  key={line.product.id}
                  index={index + 1}
                  product={line.product}
                  quantity={line.quantity}
                  unitPrice={line.unitPrice}
                  priceSource={line.priceSource}
                  belowMinWholesaleQty={line.belowMinWholesaleQty}
                  minWholesaleQty={line.minWholesaleQty}
                  onIncrease={onIncrease}
                  onDecrease={onDecrease}
                  onRemove={onRemove}
                />
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Wholesale Minimum Qty Warning */}
      {hasBelowMinQtyWarning && (
        <div className="mt-2 flex items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-2.5 py-2 text-[11px] text-amber-800">
          <span>
            Some items are below min wholesale qty (Retail rate applied).
          </span>
          {onRequestManagerUnlock && (
            <button
              type="button"
              onClick={onRequestManagerUnlock}
              className="shrink-0 rounded-lg bg-amber-600 px-2 py-1 text-[10px] font-bold text-white hover:bg-amber-700 cursor-pointer"
            >
              Override (PIN)
            </button>
          )}
        </div>
      )}

      {/* Totals Summary */}
      <div className="mt-2 space-y-1 text-xs">
        <div className="flex items-center justify-between text-slate-600">
          <span>Subtotal</span>
          <span className="font-semibold text-slate-900 font-mono">{formatCurrency(subtotal)}</span>
        </div>
        <AmountAdjustmentRow
          label="Discount"
          mode={discountMode}
          onToggleMode={onToggleDiscountMode}
          value={discountValue}
          onValueChange={onDiscountValueChange}
          computedAmount={discountAmount}
        />
        <div className="flex items-center justify-between text-slate-600">
          <span>Manager Special Discount</span>
          {managerOverride && onSpecialDiscountChange ? (
            <div className="flex items-center gap-1.5">
              <div className="flex items-center rounded-md border border-amber-300 bg-amber-50/40">
                <span className="pl-1.5 text-[10px] text-amber-700">{CURRENCY_SYMBOL}</span>
                <input
                  type="number"
                  min={0}
                  value={specialDiscount}
                  onChange={(e) => onSpecialDiscountChange(Math.max(0, Number(e.target.value) || 0))}
                  aria-label="Manager Special Discount"
                  className="w-14 rounded-md bg-transparent py-0.5 px-1 text-right text-xs font-bold text-amber-800 focus:outline-none"
                />
              </div>
              <span className="w-16 text-right font-medium text-amber-700 font-mono">
                -{formatCurrency(specialDiscount)}
              </span>
            </div>
          ) : (
            <button
              type="button"
              onClick={onRequestManagerUnlock}
              className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold text-slate-600 hover:bg-amber-50 hover:text-amber-700 hover:border-amber-200 cursor-pointer"
            >
              Unlock (PIN)
            </button>
          )}
        </div>
        <div className="flex items-center justify-between text-slate-600">
          <span>VAT</span>
          <div className="flex items-center gap-1.5">
            <div className="flex items-center rounded-md border border-slate-200">
              <input
                type="number"
                min={0}
                max={100}
                value={vatPercent}
                onChange={(event) => onVatPercentChange(Number(event.target.value))}
                aria-label="VAT percentage"
                className="w-10 rounded-md py-0.5 pl-1.5 pr-0.5 text-right text-xs text-slate-900 focus:outline-none"
              />
              <span className="pr-1.5 text-[10px] text-slate-400">%</span>
            </div>
            <span className="w-16 text-right font-medium text-slate-900 font-mono">{formatCurrency(vatAmount)}</span>
          </div>
        </div>
        <div className="flex items-center justify-between border-t border-slate-100 pt-1.5 text-sm font-bold text-slate-900">
          <span>Grand Total</span>
          <span className="text-base font-black text-blue-700 font-mono">{formatCurrency(grandTotal)}</span>
        </div>
        {useAdvanceBalance && advanceDeduction > 0 && (
          <div className="mt-1 flex items-center justify-between text-xs font-bold text-emerald-700 pt-1 border-t border-dashed border-emerald-200">
            <span>Net Payable (After Advance)</span>
            <span className="text-sm font-mono">{formatCurrency(Math.max(0, grandTotal - advanceDeduction))}</span>
          </div>
        )}
      </div>

      {/* Customer Advance Wallet Card */}
      {customerAdvanceBalance > 0 && (
        <div className="mt-2.5 rounded-xl border border-emerald-200 bg-emerald-50/80 p-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                <Wallet className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[11px] font-bold text-emerald-950">Customer Advance Available</p>
                <p className="text-xs font-mono font-bold text-emerald-700">
                  {formatCurrency(customerAdvanceBalance)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleUseAdvanceBalance}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                useAdvanceBalance
                  ? "bg-emerald-600 text-white shadow-2xs"
                  : "bg-white border border-emerald-300 text-emerald-800 hover:bg-emerald-100"
              }`}
            >
              {useAdvanceBalance ? "Using Advance ✓" : "Apply Advance"}
            </button>
          </div>
          {useAdvanceBalance && (
            <div className="mt-2 pt-1.5 border-t border-emerald-200/60 flex items-center justify-between text-[11px] text-emerald-900">
              <span>Advance Deducted from this bill:</span>
              <span className="font-bold font-mono text-emerald-800">-{formatCurrency(advanceDeduction)}</span>
            </div>
          )}
        </div>
      )}

      {/* Payment Method */}
      <div className="mt-2.5">
        <p className="mb-1 text-xs font-bold text-slate-700">Payment Method</p>
        <PaymentMethodPicker selected={paymentMethod} onChange={onPaymentMethodChange} />
      </div>

      {/* Received Amount */}
      <div className="mt-2.5">
        <div className="mb-1 flex items-center justify-between">
          <label htmlFor="received-amount" className="block text-xs font-bold text-slate-700">
            Received Amount
          </label>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleSetExactCash}
              className="rounded border border-blue-200 bg-blue-50 px-1.5 py-0.5 text-[10px] font-bold text-blue-700 transition hover:bg-blue-100 cursor-pointer"
            >
              Exact
            </button>
            <button
              type="button"
              onClick={() => handleAddCash(100)}
              className="rounded border border-slate-200 px-1.5 py-0.5 text-[10px] text-slate-600 transition hover:bg-slate-50 cursor-pointer"
            >
              +100
            </button>
            <button
              type="button"
              onClick={() => handleAddCash(500)}
              className="rounded border border-slate-200 px-1.5 py-0.5 text-[10px] text-slate-600 transition hover:bg-slate-50 cursor-pointer"
            >
              +500
            </button>
            <button
              type="button"
              onClick={() => handleAddCash(1000)}
              className="rounded border border-slate-200 px-1.5 py-0.5 text-[10px] text-slate-600 transition hover:bg-slate-50 cursor-pointer"
            >
              +1000
            </button>
          </div>
        </div>
        <div className="flex items-center rounded-lg border border-slate-200 px-2.5 bg-white">
          <span className="text-xs text-slate-400">{CURRENCY_SYMBOL}</span>
          <input
            id="received-amount"
            type="number"
            min={0}
            value={amountReceived}
            onChange={(event) => onAmountReceivedChange(event.target.value)}
            className="w-full rounded-lg py-1.5 pl-1.5 text-xs font-bold text-slate-900 focus:outline-none font-mono"
            placeholder={grandTotal > 0 ? String(grandTotal) : "0"}
          />
        </div>
        {/* Real-time Dynamic Payment & Due Breakdown */}
        {grandTotal > 0 && (
          <div className="mt-1 space-y-1">
            {amountReceived.trim() !== "" && Number.parseFloat(amountReceived) < grandTotal && (
              <div className="flex items-center justify-between rounded-md bg-rose-50 border border-rose-200 px-2.5 py-1 text-xs font-bold text-rose-700">
                <span>Remaining Due (Auto):</span>
                <span className="font-mono text-sm">
                  {formatCurrency(grandTotal - (Number.parseFloat(amountReceived) || 0))}
                </span>
              </div>
            )}
            {paymentMethod === "due" && amountReceived.trim() === "" && (
              <div className="flex items-center justify-between rounded-md bg-rose-50 border border-rose-200 px-2.5 py-1 text-xs font-bold text-rose-700">
                <span>Full Due Sale (Auto):</span>
                <span className="font-mono text-sm">{formatCurrency(grandTotal)}</span>
              </div>
            )}
            {change > 0 && (
              <div className="flex items-center justify-between rounded-md bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-bold text-emerald-700">
                <span>Change Return:</span>
                <span className="font-mono text-sm">{formatCurrency(change)}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Optional Customer Info: Compact 2-column Grid */}
      <div className="mt-2.5 rounded-lg border border-slate-200/80 bg-slate-50/70 p-2">
        <p className="mb-1.5 flex items-center gap-1 text-[11px] font-bold text-slate-600">
          <User className="h-3 w-3 text-slate-400" />
          Customer Info
          <span className="ml-auto text-[10px] font-normal text-slate-400">Optional</span>
        </p>
        <div className="grid grid-cols-2 gap-2">
          <div className="relative">
            <User className="pointer-events-none absolute left-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-slate-400" />
            <input
              id="walkin-name"
              type="text"
              value={walkinName}
              onChange={(e) => onWalkinNameChange(e.target.value)}
              placeholder="Name"
              className="w-full rounded-md border border-slate-200 bg-white py-1 pl-7 pr-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-100"
            />
          </div>
          <div className="relative">
            <Phone className="pointer-events-none absolute left-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-slate-400" />
            <input
              id="walkin-phone"
              type="tel"
              value={walkinPhone}
              onChange={(e) => onWalkinPhoneChange(e.target.value)}
              placeholder="Phone"
              className="w-full rounded-md border border-slate-200 bg-white py-1 pl-7 pr-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-100"
            />
          </div>
        </div>
      </div>

      {/* Note (Optional) */}
      <div className="mt-2">
        <input
          id="sale-note"
          type="text"
          value={note}
          onChange={(event) => onNoteChange(event.target.value)}
          placeholder="Sale Note (Optional)..."
          className="w-full rounded-lg border border-slate-200 px-2.5 py-1 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-100"
        />
      </div>

      {actionMessage && (
        <div
          role={actionMessage.type === "error" ? "alert" : "status"}
          className={`mt-2 flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium ${
            actionMessage.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {actionMessage.type === "success" ? (
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" strokeWidth={2.25} />
          ) : (
            <AlertCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={2.25} />
          )}
          <span>{actionMessage.text}</span>
        </div>
      )}

      {/* Complete Sale Button */}
      <button
        type="button"
        onClick={onCompleteSale}
        disabled={cartLines.length === 0}
        className="mt-2.5 flex items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2.5 text-sm font-bold text-white shadow-sm shadow-emerald-200 transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
      >
        <LogIn className="h-4 w-4" strokeWidth={2.25} />
        Complete Sale (F2)
      </button>
    </div>
  );
}
