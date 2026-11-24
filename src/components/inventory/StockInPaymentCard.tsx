"use client";

import { Clock, Coins, CreditCard, Wallet } from "lucide-react";
import type { AccountBalance } from "@/data/accounts";
import { formatCurrency, formatNumber } from "@/lib/currency";

interface StockInPaymentCardProps {
  totalValue: number;
  paymentMode: "full" | "partial" | "due";
  onPaymentModeChange: (mode: "full" | "partial" | "due") => void;
  amountPaid: number;
  onAmountPaidChange: (amount: number) => void;
  paymentMethod: string;
  onPaymentMethodChange: (method: string) => void;
  selectedAccountId: string;
  onSelectedAccountIdChange: (id: string) => void;
  accounts: AccountBalance[];
}

export default function StockInPaymentCard({
  totalValue,
  paymentMode,
  onPaymentModeChange,
  amountPaid,
  onAmountPaidChange,
  paymentMethod,
  onPaymentMethodChange,
  selectedAccountId,
  onSelectedAccountIdChange,
  accounts,
}: StockInPaymentCardProps) {
  const selectedAccount =
    accounts.find((a) => a.id === selectedAccountId) || accounts[0] || null;

  const effectivePaid =
    paymentMode === "full"
      ? totalValue
      : paymentMode === "due"
      ? 0
      : Math.min(totalValue, amountPaid);

  const calculatedDue = Math.max(0, totalValue - effectivePaid);

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-slate-100 mb-4">
        <div>
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <CreditCard className="h-5 w-5 text-slate-700" strokeWidth={2} />
            Payment Settlement &amp; Account Deduction
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Specify disbursement method. Paid amounts immediately deduct from your financial account balance.
          </p>
        </div>

        <div className="text-right">
          <span className="text-xs font-semibold text-slate-500">Total Shipment Value: </span>
          <strong className="text-sm font-bold text-emerald-700 font-mono">
            {formatCurrency(totalValue)}
          </strong>
        </div>
      </div>

      {/* 3 Payment Mode Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
        <button
          type="button"
          onClick={() => onPaymentModeChange("full")}
          className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition cursor-pointer ${
            paymentMode === "full"
              ? "border-emerald-500 bg-emerald-50/80 ring-2 ring-emerald-200"
              : "border-slate-200 bg-white hover:border-slate-300"
          }`}
        >
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
              paymentMode === "full"
                ? "bg-emerald-600 text-white"
                : "bg-slate-100 text-slate-500"
            }`}
          >
            <CreditCard className="h-4.5 w-4.5" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-900">Paid in Full</p>
            <p className="text-[11px] text-slate-500">Pay 100% now from account</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            onPaymentModeChange("partial");
            if (amountPaid === totalValue || amountPaid === 0) {
              onAmountPaidChange(Math.round(totalValue * 0.5));
            }
          }}
          className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition cursor-pointer ${
            paymentMode === "partial"
              ? "border-amber-500 bg-amber-50/80 ring-2 ring-amber-200"
              : "border-slate-200 bg-white hover:border-slate-300"
          }`}
        >
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
              paymentMode === "partial"
                ? "bg-amber-600 text-white"
                : "bg-slate-100 text-slate-500"
            }`}
          >
            <Coins className="h-4.5 w-4.5" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-900">Partial Payment</p>
            <p className="text-[11px] text-slate-500">Pay some now, rest as Due</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            onPaymentModeChange("due");
            onAmountPaidChange(0);
          }}
          className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition cursor-pointer ${
            paymentMode === "due"
              ? "border-rose-500 bg-rose-50/80 ring-2 ring-rose-200"
              : "border-slate-200 bg-white hover:border-slate-300"
          }`}
        >
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
              paymentMode === "due"
                ? "bg-rose-600 text-white"
                : "bg-slate-100 text-slate-500"
            }`}
          >
            <Clock className="h-4.5 w-4.5" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-900">Credit / Full Due</p>
            <p className="text-[11px] text-slate-500">Pay later (Supplier Payable)</p>
          </div>
        </button>
      </div>

      {/* Payment Details Form when paymentMode !== "due" */}
      {paymentMode !== "due" && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-4 border-t border-slate-100">
          {/* Select Disbursing Account */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Disburse From Account <span className="text-red-500">*</span>
            </label>
            <select
              value={selectedAccountId}
              onChange={(e) => onSelectedAccountIdChange(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer shadow-2xs"
            >
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name} (৳ {formatNumber(acc.balance)})
                </option>
              ))}
            </select>
            {selectedAccount && (
              <p className="mt-1 text-[11px] text-slate-500">
                Current Balance:{" "}
                <strong className="text-slate-800 font-semibold">
                  {formatCurrency(selectedAccount.balance)}
                </strong>
              </p>
            )}
          </div>

          {/* Payment Method / Channel */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Payment Channel / Method
            </label>
            <select
              value={paymentMethod}
              onChange={(e) => onPaymentMethodChange(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer shadow-2xs"
            >
              <option value="Cash">Cash (Counter Drawer)</option>
              <option value="Bank Transfer">Bank Transfer (EFT/RTGS)</option>
              <option value="Cheque">Bank Cheque</option>
              <option value="bKash">bKash Merchant</option>
              <option value="Nagad">Nagad Business</option>
            </select>
          </div>

          {/* Amount Paid Now */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Amount Paid Now (৳) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              min={1}
              max={totalValue}
              value={amountPaid}
              onChange={(e) =>
                onAmountPaidChange(
                  Math.max(0, Math.min(totalValue, Number(e.target.value) || 0))
                )
              }
              disabled={paymentMode === "full"}
              className={`w-full rounded-xl border px-3 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 ${
                paymentMode === "full"
                  ? "bg-slate-100 border-slate-200 text-slate-600"
                  : "bg-white border-amber-300 focus:border-amber-500 focus:ring-amber-100"
              }`}
            />
            <div className="mt-1 flex items-center justify-between text-[11px]">
              {calculatedDue > 0 ? (
                <span className="font-semibold text-rose-600">
                  Remaining Due: {formatCurrency(calculatedDue)}
                </span>
              ) : (
                <span className="font-semibold text-emerald-600">
                  Fully Paid (৳ 0 Due)
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Financial Outflow Summary Callout */}
      <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 rounded-xl border border-blue-100 bg-blue-50/80 p-3.5 text-xs text-blue-900">
        <div className="flex items-center gap-2.5">
          <Wallet className="h-4.5 w-4.5 text-blue-600 shrink-0" />
          <span>
            {effectivePaid > 0 ? (
              <>
                <strong>{formatCurrency(effectivePaid)}</strong> will be deducted from{" "}
                <strong className="underline decoration-blue-300 font-semibold">
                  {selectedAccount?.name || "Main Cash Drawer"}
                </strong>{" "}
                and recorded in General Ledger &amp; Cash Book.
              </>
            ) : (
              <>
                <strong>{formatCurrency(totalValue)}</strong> will be recorded as{" "}
                <strong className="text-rose-700 font-semibold">Supplier Due</strong> under Accounts Payable (৳ 0 immediate account deduction).
              </>
            )}
          </span>
        </div>
        {calculatedDue > 0 && effectivePaid > 0 && (
          <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
            Due Balance: {formatCurrency(calculatedDue)}
          </span>
        )}
      </div>
    </div>
  );
}

