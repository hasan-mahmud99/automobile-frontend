"use client";

import { AlertCircle, CheckCircle2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import BillingAddressCard from "@/components/customers/BillingAddressCard";
import CustomerDetailsPageHeader from "@/components/customers/CustomerDetailsPageHeader";
import CustomerDetailTabs, { type CustomerDetailTab } from "@/components/customers/CustomerDetailTabs";
import CustomerInfoCard from "@/components/customers/CustomerInfoCard";
import CustomerProfileCard from "@/components/customers/CustomerProfileCard";
import PurchaseSummaryCard from "@/components/customers/PurchaseSummaryCard";
import RecentPurchaseHistoryCard from "@/components/customers/RecentPurchaseHistoryCard";
import { deleteStoredCustomer, getCustomerDetail, type Customer, type CustomerDetail } from "@/data/customers";
import AddCustomerModal from "@/components/customers/AddCustomerModal";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

interface ActionMessage {
  type: "success" | "error";
  text: string;
}

const tabPlaceholders: Record<Exclude<CustomerDetailTab, "overview">, string> = {
  "purchase-history": "Full purchase history is not available in this demo.",
  "due-invoices": "Due invoices view is not available in this demo.",
  payments: "Payment records are not available in this demo.",
  notes: "Customer notes are not available in this demo.",
};

interface CustomerDetailsWorkspaceProps {
  customerId: string;
}

export default function CustomerDetailsWorkspace({ customerId }: CustomerDetailsWorkspaceProps) {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [detail, setDetail] = useState<CustomerDetail | null>(() => getCustomerDetail(customerId));
  const [activeTab, setActiveTab] = useState<CustomerDetailTab>("overview");
  const [actionMessage, setActionMessage] = useState<ActionMessage | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
    const loaded = getCustomerDetail(customerId);
    setDetail(loaded);
  }, [customerId]);

  useEffect(() => {
    if (!actionMessage) return;
    const timer = window.setTimeout(() => setActionMessage(null), 4000);
    return () => window.clearTimeout(timer);
  }, [actionMessage]);

  function showMessage(message: ActionMessage) {
    setActionMessage(message);
  }

  function handleEditClick() {
    setIsEditModalOpen(true);
  }

  function handleSaveCustomer(updated: Customer) {
    setDetail(getCustomerDetail(updated.customerId || customerId));
    showMessage({ type: "success", text: `Customer "${updated.name}" details updated successfully.` });
  }

  function handleDeleteClick() {
    if (!detail) return;
    const confirmed = window.confirm(`Delete "${detail.customer.name}" permanently? This cannot be undone.`);
    if (!confirmed) return;
    deleteStoredCustomer(detail.customer.id);
    router.push("/customers");
  }

  if (!mounted) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-20 text-center">
        <div className="h-8 w-8 animate-spin rounded-full border-3 border-blue-600 border-t-transparent" />
        <p className="text-sm font-medium text-slate-500">Loading customer profile...</p>
      </div>
    );
  }

  if (!detail) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20 text-center">
        <h2 className="text-xl font-bold text-slate-800">Customer Not Found</h2>
        <p className="text-sm text-slate-500">The customer with ID &quot;{customerId}&quot; does not exist or was deleted.</p>
        <Link
          href="/customers"
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Customers
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <CustomerDetailsPageHeader onEditClick={handleEditClick} onDeleteClick={handleDeleteClick} />

      <CustomerProfileCard
        customer={detail.customer}
        billingLine1={detail.billingLine1}
        customerSince={detail.customerSince}
      />

      <CustomerDetailTabs activeTab={activeTab} onTabChange={setActiveTab} />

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

      {activeTab === "overview" ? (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <div className="flex min-w-0 flex-col gap-6 xl:col-span-1">
            <CustomerInfoCard
              customer={detail.customer}
              billingLine1={detail.billingLine1}
              customerSince={detail.customerSince}
              onEditClick={handleEditClick}
            />
            <BillingAddressCard billingLine1={detail.billingLine1} onEditClick={handleEditClick} />
          </div>

          <div className="flex min-w-0 flex-col gap-6 xl:col-span-2">
            <PurchaseSummaryCard
              totalPurchases={detail.customer.totalPurchase}
              totalOrders={detail.totalOrders}
              dueAmount={detail.dueAmount}
              paidAmount={detail.paidAmount}
            />
            <RecentPurchaseHistoryCard purchases={detail.recentPurchases} />
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-100 bg-white p-10 text-center shadow-sm">
          <p className="text-sm text-slate-400">{tabPlaceholders[activeTab]}</p>
        </div>
      )}

      <AddCustomerModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSave={handleSaveCustomer}
        editingCustomer={detail.customer}
      />
    </div>
  );
}
