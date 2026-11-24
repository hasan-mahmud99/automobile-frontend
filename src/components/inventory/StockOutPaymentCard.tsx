"use client";

import { AlertCircle, CheckCircle2, Clock, Coins, CreditCard, Wallet } from "lucide-react";
import type { AccountBalance } from "@/data/accounts";
import { formatCurrency, formatNumber } from "@/lib/currency";

interface StockOutPaymentCardProps {
  issueType: string;
  totalValue: number;
  paymentMode: "full" | "partial" | "due" | "non_billable";
  onPaymentModeChange: (mode: "full" | "partial" | "due" | "non_billable") => void;
  amountCollected: number;
  onAmountCollectedChange: (amount: number) => void;
  paymentMethod: string;
  onPaymentMethodChange: (method: string) => void;
  selectedAccountId: string;
  onSelectedAccountIdChange: (id: string) => void;
  accounts: AccountBalance[];
}

export default function StockOutPaymentCard({
  issueType,
  totalValue,
  paymentMode,
  onPaymentModeChange,
  amountCollected,
  onAmountCollectedChange,
  paymentMethod,
  onPaymentMethodChange,
  selectedAccountId,
  onSelectedAccountIdChange,
  accounts,
}: StockOutPaymentCardProps) {
  const selectedAccount =
    accounts.find((a) => a.id === selectedAccountId) || accounts[0] || null;

  const effectiveCollected =
    paymentMode === "full"
      ? totalValue
      : paymentMode === "due" || paymentMode === "non_billable"
      ? 0
      : Math.min(totalValue, amountCollected);

  const calculatedDue =
    paymentMode === "non_billable" ? 0 : Math.max(0, totalValue - effectiveCollected);

  const isInternal = issueType === "Internal Use" || issueType === "Damaged / Return";

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-slate-100 mb-4">
        <div>
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Coins className="h-5 w-5 text-emerald-600" strokeWidth={2} />
            Payment Collection &amp; Account Deposit
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Specify collection terms. Collected revenue immediately deposits into your selected financial account.
          </p>
        </div>

        <div className="text-right">
          <span className="text-xs font-semibold text-slate-500">Total Issue Value: </span>
          <strong className="text-base font-bold text-blue-700 font-mono">
            {formatCurrency(totalValue)}
          </strong>
        </div>
      </div>

      {/* Payment Mode Selection */}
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
            <CheckCircle2 className="h-4.5 w-4.5" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-900">Paid in Full</p>
            <p className="text-[11px] text-slate-500">Collect 100% now ({formatCurrency(totalValue)})</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            onPaymentModeChange("partial");
            if (amountCollected === totalValue || amountCollected === 0) {
              onAmountCollectedChange(Math.round(totalValue * 0.5));
            }
          }}
          className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition cursor-pointer ${
            paymentMode === "partial"
              ? "border-blue-500 bg-blue-50/80 ring-2 ring-blue-200"
              : "border-slate-200 bg-white hover:border-slate-300"
          }`}
        >
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
              paymentMode === "partial"
                ? "bg-blue-600 text-white"
                : "bg-slate-100 text-slate-500"
            }`}
          >
            <CreditCard className="h-4.5 w-4.5" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-900">Partial Payment</p>
            <p className="text-[11px] text-slate-500">Part cash, remaining on credit/due</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onPaymentModeChange(isInternal ? "non_billable" : "due")}
          className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition cursor-pointer ${
            paymentMode === "due" || paymentMode === "non_billable"
              ? "border-amber-500 bg-amber-50/80 ring-2 ring-amber-200"
              : "border-slate-200 bg-white hover:border-slate-300"
          }`}
        >
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
              paymentMode === "due" || paymentMode === "non_billable"
                ? "bg-amber-600 text-white"
                : "bg-slate-100 text-slate-500"
            }`}
          >
            <Clock className="h-4.5 w-4.5" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-900">
              {isInternal ? "Internal / Non-Billable" : "Full Credit / Due"}
            </p>
            <p className="text-[11px] text-slate-500">
              {isInternal ? "Zero customer charge" : "100% recorded as Customer Due"}
            </p>
          </div>
        </button>
      </div>

      {/* Dynamic Payment & Account Form (when collecting funds) */}
      {paymentMode !== "due" && paymentMode !== "non_billable" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-xl bg-slate-50/80 border border-slate-100 mb-4">
          {paymentMode === "partial" && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Amount Collected (৳) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min={1}
                max={totalValue}
                value={amountCollected}
                onChange={(e) => onAmountCollectedChange(Math.max(0, Number(e.target.value)))}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 font-mono"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                Remaining Due: <strong className="text-amber-600 font-mono">{formatCurrency(calculatedDue)}</strong>
              </p>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Payment Method
            </label>
            <select
              value={paymentMethod}
              onChange={(e) => {
                onPaymentMethodChange(e.target.value);
                const targetName = e.target.value.toLowerCase();
                const matchedAcc = accounts.find((a) =>
                  a.name.toLowerCase().includes(targetName)
                );
                if (matchedAcc) onSelectedAccountIdChange(matchedAcc.id);
              }}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer"
            >
              <option value="Cash">Cash (Counter)</option>
              <option value="Bank">Bank Deposit / Card</option>
              <option value="bKash">bKash Merchant</option>
              <option value="Nagad">Nagad Business</option>
            </select>
          </div>

          <div className={paymentMode === "full" ? "md:col-span-2" : ""}>
            <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center justify-between">
              <span>Deposit To Account</span>
              {selectedAccount && (
                <span className="text-[11px] font-normal text-emerald-600">
                  Current Bal: {formatCurrency(selectedAccount.balance)}
                </span>
              )}
            </label>
            <select
              value={selectedAccountId}
              onChange={(e) => onSelectedAccountIdChange(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer"
            >
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name} — Balance: {formatCurrency(acc.balance)}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Summary Box */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 text-xs">
        <div className="flex items-center gap-2">
          <Wallet className="h-4 w-4 text-emerald-600" />
          <span className="text-slate-600">
            Account Impact:{" "}
            {effectiveCollected > 0 && selectedAccount ? (
              <span className="font-semibold text-emerald-700">
                +{formatCurrency(effectiveCollected)} into {selectedAccount.name}
              </span>
            ) : (
              <span className="text-slate-500">No immediate cash deposit</span>
            )}
          </span>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-slate-500">
            Received: <strong className="font-bold text-emerald-700 font-mono">{formatCurrency(effectiveCollected)}</strong>
          </span>
          <span className="text-slate-500">
            Due Balance: <strong className={`font-bold font-mono ${calculatedDue > 0 ? "text-amber-600" : "text-slate-700"}`}>{formatCurrency(calculatedDue)}</strong>
          </span>
        </div>
      </div>
    </div>
  );
}

