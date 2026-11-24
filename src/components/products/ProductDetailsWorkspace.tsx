"use client";

import { AlertCircle, CheckCircle2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import ProductAdditionalInfoCard from "@/components/products/ProductAdditionalInfoCard";
import ProductDetailsPageHeader from "@/components/products/ProductDetailsPageHeader";
import ProductDetailTabs, { type ProductDetailTab } from "@/components/products/ProductDetailTabs";
import ProductOverviewCard from "@/components/products/ProductOverviewCard";
import ProductPricingCard from "@/components/products/ProductPricingCard";
import ProductStockInfoCard from "@/components/products/ProductStockInfoCard";
import ProductStockStatusBanner from "@/components/products/ProductStockStatusBanner";
import ProductTransactionsTable from "@/components/products/ProductTransactionsTable";
import { getProductDetail, type ProductTransactionType } from "@/data/productDetails";

interface ActionMessage {
  type: "success" | "error";
  text: string;
}

const tabTitles: Record<ProductDetailTab, string> = {
  "transaction-history": "Recent Transactions",
  "stock-in": "Stock In History",
  "stock-out": "Stock Out History",
  adjustments: "Adjustment History",
  transfers: "Transfer History",
};

const tabTransactionType: Partial<Record<ProductDetailTab, ProductTransactionType>> = {
  "stock-in": "Stock In",
  "stock-out": "Stock Out",
  adjustments: "Adjustment",
};

interface ProductDetailsWorkspaceProps {
  code: string;
}

export default function ProductDetailsWorkspace({ code }: ProductDetailsWorkspaceProps) {
  const detail = getProductDetail(code)!;

  const [activeTab, setActiveTab] = useState<ProductDetailTab>("transaction-history");
  const [actionMessage, setActionMessage] = useState<ActionMessage | null>(null);

  useEffect(() => {
    if (!actionMessage) return;
    const timer = window.setTimeout(() => setActionMessage(null), 4000);
    return () => window.clearTimeout(timer);
  }, [actionMessage]);

  function showMessage(message: ActionMessage) {
    setActionMessage(message);
  }

  function handleEditClick() {
    showMessage({ type: "success", text: "Editing product details is not available in this demo." });
  }

  function handleViewHistoryClick() {
    showMessage({ type: "success", text: "Full stock history is not available in this demo." });
  }

  const visibleTransactions = useMemo(() => {
    if (activeTab === "transfers") return [];
    const type = tabTransactionType[activeTab];
    return type ? detail.transactions.filter((transaction) => transaction.type === type) : detail.transactions;
  }, [activeTab, detail.transactions]);

  return (
    <div className="flex flex-col gap-6">
      <ProductDetailsPageHeader onEditClick={handleEditClick} />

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
          <ProductOverviewCard detail={detail} />
          <ProductDetailTabs activeTab={activeTab} onTabChange={setActiveTab} />
          {activeTab === "transfers" ? (
            <div className="rounded-2xl border border-slate-100 bg-white p-10 text-center shadow-sm">
              <p className="text-sm text-slate-400">Transfer records are not available in this demo.</p>
            </div>
          ) : (
            <ProductTransactionsTable title={tabTitles[activeTab]} transactions={visibleTransactions} />
          )}
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          <ProductStockInfoCard detail={detail} onViewHistoryClick={handleViewHistoryClick} />
          <ProductStockStatusBanner product={detail.product} />
          <ProductPricingCard detail={detail} onEditClick={handleEditClick} />
          <ProductAdditionalInfoCard detail={detail} onEditClick={handleEditClick} />
        </div>
      </div>
    </div>
  );
}
