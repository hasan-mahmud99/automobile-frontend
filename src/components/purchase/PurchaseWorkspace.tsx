"use client";

import { AlertCircle, CheckCircle2, Send } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import FormActionsBar from "@/components/common/FormActionsBar";
import PosBarcodeModal from "@/components/pos/PosBarcodeModal";
import AddProductsCard from "@/components/purchase/AddProductsCard";
import PurchasePageHeader from "@/components/purchase/PurchasePageHeader";
import PurchaseSummaryCard from "@/components/purchase/PurchaseSummaryCard";
import {
  createLineFromProduct,
  generatePoNumber,
  initialPurchaseLines,
  toDateInputValue,
  type PurchaseLineItem,
} from "@/data/purchase";
import {
  formatPoDate,
  loadStoredPurchaseOrders,
  saveStoredPurchaseOrders,
  type PurchaseOrderRecord,
} from "@/data/purchaseOrders";
import { initialSuppliers } from "@/data/suppliers";
import { warehouses, type Warehouse } from "@/data/stockMovement";
import { formatCurrency } from "@/lib/currency";

interface ActionMessage {
  type: "success" | "error";
  text: string;
}

const PO_DATE = new Date(2024, 10, 24);
const INITIAL_PO_SEQUENCE = 42;

function computeSubtotal(lines: PurchaseLineItem[]): number {
  return lines.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0);
}

export default function PurchaseWorkspace() {
  const router = useRouter();
  const [poSequence, setPoSequence] = useState(INITIAL_PO_SEQUENCE);
  const [poNumber, setPoNumber] = useState(generatePoNumber(INITIAL_PO_SEQUENCE));
  const [poDate, setPoDate] = useState(() => toDateInputValue(new Date()));
  const [expectedDeliveryDate, setExpectedDeliveryDate] = useState(() =>
    toDateInputValue(new Date(Date.now() + 7 * 86400000)),
  );
  const [supplierId, setSupplierId] = useState(() => initialSuppliers[0]?.id || "");
  const [reference, setReference] = useState("");
  const [paymentTerms, setPaymentTerms] = useState("Net 30 Days");
  const [warehouse, setWarehouse] = useState<Warehouse>(warehouses[0]);
  const [remarks, setRemarks] = useState("");
  const [lines, setLines] = useState<PurchaseLineItem[]>(initialPurchaseLines);
  const [discount, setDiscount] = useState("0");
  const [discountMode, setDiscountMode] = useState<"percent" | "flat">("percent");
  const [vat, setVat] = useState("0");
  const [vatMode, setVatMode] = useState<"percent" | "flat">("percent");
  const [actionMessage, setActionMessage] = useState<ActionMessage | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isBarcodeModalOpen, setIsBarcodeModalOpen] = useState(false);

  useEffect(() => {
    if (!actionMessage) return;
    const timer = window.setTimeout(() => setActionMessage(null), 4000);
    return () => window.clearTimeout(timer);
  }, [actionMessage]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2500);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  function showToast(text: string) {
    setToastMessage(text);
  }

  const totalItems = lines.length;
  const totalQuantity = lines.reduce((sum, line) => sum + line.quantity, 0);
  const subtotal = computeSubtotal(lines);
  const discountInput = Number.parseFloat(discount) || 0;
  const discountAmount =
    discountMode === "percent"
      ? subtotal * (discountInput / 100)
      : Math.min(discountInput, subtotal);
  const taxableAmount = Math.max(subtotal - discountAmount, 0);
  const vatInput = Number.parseFloat(vat) || 0;
  const vatAmount =
    vatMode === "percent" ? taxableAmount * (vatInput / 100) : vatInput;
  const grandTotal = taxableAmount + vatAmount;

  function handlePickProduct(productId: string) {
    const existing = lines.find((line) => line.productId === productId);
    if (existing) {
      const newQty = existing.quantity + 1;
      setLines((current) =>
        current.map((line) => (line.productId === productId ? { ...line, quantity: newQty } : line)),
      );
      showToast(`Updated "${existing.name}" quantity to ${newQty}`);
      return;
    }

    const line = createLineFromProduct(productId);
    if (line) {
      setLines((current) => [...current, line]);
      showToast(`Added "${line.name}" to purchase order`);
    }
  }

  function handleQuantityChange(id: string, quantity: number) {
    setLines((current) => current.map((line) => (line.id === id ? { ...line, quantity } : line)));
  }

  function handleUnitPriceChange(id: string, unitPrice: number) {
    setLines((current) => current.map((line) => (line.id === id ? { ...line, unitPrice } : line)));
  }

  function handleRemoveLine(id: string) {
    const target = lines.find((l) => l.id === id);
    setLines((current) => current.filter((line) => line.id !== id));
    if (target) {
      showToast(`Removed "${target.name}" from order.`);
    }
  }

  function handleClearAll() {
    if (lines.length === 0) return;
    const confirmed = window.confirm("Remove all added products?");
    if (!confirmed) return;
    setLines([]);
    showToast("Cleared all products.");
  }

  function handleScanClick() {
    setIsBarcodeModalOpen(true);
  }

  function handleAutoGenerate() {
    const nextSequence = poSequence + 1;
    setPoSequence(nextSequence);
    setPoNumber(generatePoNumber(nextSequence));
    showToast(`Generated PO sequence ${poNumber}`);
  }

  function handleSaveAsDraft() {
    if (lines.length === 0) {
      setActionMessage({ type: "error", text: "Add at least one product before saving a draft." });
      return;
    }

    const supplier = initialSuppliers.find((s) => s.id === supplierId);
    const dateObj = new Date(poDate);
    const expDateObj = new Date(expectedDeliveryDate);

    const newRecord: PurchaseOrderRecord = {
      id: `po-${Date.now()}`,
      poNo: poNumber,
      supplierId: supplierId,
      supplierName: supplier ? supplier.name : "Supplier",
      supplierCountryFlag: supplier?.country?.flag,
      status: "Pending",
      poDateISO: poDate,
      poDate: formatPoDate(isNaN(dateObj.getTime()) ? new Date() : dateObj),
      expectedDeliveryISO: expectedDeliveryDate,
      expectedDelivery: formatPoDate(isNaN(expDateObj.getTime()) ? new Date() : expDateObj),
      warehouse: warehouse,
      lines: lines.map((l) => ({
        productId: l.productId,
        name: l.name,
        code: l.code,
        icon: l.icon,
        iconClassName: l.iconClassName,
        orderedQty: l.quantity,
        alreadyReceivedQty: 0,
        unitCost: l.unitPrice,
      })),
    };

    const currentOrders = loadStoredPurchaseOrders();
    saveStoredPurchaseOrders([newRecord, ...currentOrders]);

    setActionMessage({
      type: "success",
      text: `Purchase order ${poNumber} saved as draft and added to Purchase Orders.`,
    });
    showToast(`Saved ${poNumber} as draft`);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!supplierId) {
      setActionMessage({ type: "error", text: "Select a supplier before submitting the purchase order." });
      return;
    }

    if (lines.length === 0) {
      setActionMessage({ type: "error", text: "Add at least one product before submitting the purchase order." });
      return;
    }

    const supplier = initialSuppliers.find((s) => s.id === supplierId);
    const dateObj = new Date(poDate);
    const expDateObj = new Date(expectedDeliveryDate);

    const newRecord: PurchaseOrderRecord = {
      id: `po-${Date.now()}`,
      poNo: poNumber,
      supplierId: supplierId,
      supplierName: supplier ? supplier.name : "Supplier",
      supplierCountryFlag: supplier?.country?.flag,
      status: "Approved",
      poDateISO: poDate,
      poDate: formatPoDate(isNaN(dateObj.getTime()) ? new Date() : dateObj),
      expectedDeliveryISO: expectedDeliveryDate,
      expectedDelivery: formatPoDate(isNaN(expDateObj.getTime()) ? new Date() : expDateObj),
      warehouse: warehouse,
      lines: lines.map((l) => ({
        productId: l.productId,
        name: l.name,
        code: l.code,
        icon: l.icon,
        iconClassName: l.iconClassName,
        orderedQty: l.quantity,
        alreadyReceivedQty: 0,
        unitCost: l.unitPrice,
      })),
    };

    const currentOrders = loadStoredPurchaseOrders();
    saveStoredPurchaseOrders([newRecord, ...currentOrders]);

    setActionMessage({
      type: "success",
      text: `Purchase order ${poNumber} submitted successfully for ${formatCurrency(grandTotal)}! Redirecting to Purchase Orders...`,
    });
    showToast(`🎉 PO ${poNumber} submitted successfully!`);
    setLines([]);
    setDiscount("0");
    setVat("0");
    setReference("");
    setRemarks("");
    handleAutoGenerate();

    setTimeout(() => {
      router.push("/purchase/orders");
    }, 1000);
  }

  function handleImportLines(newLines: PurchaseLineItem[]) {
    let updatedCount = 0;
    let addedCount = 0;

    setLines((current) => {
      const updated = current.map((l) => ({ ...l }));
      for (const item of newLines) {
        const itemCode = (item.code || "").trim().toLowerCase();
        const itemName = (item.name || "").trim().toLowerCase();
        const itemPid = (item.productId || "").trim().toLowerCase();

        const existingIdx = updated.findIndex((l) => {
          const lCode = (l.code || "").trim().toLowerCase();
          const lName = (l.name || "").trim().toLowerCase();
          const lPid = (l.productId || "").trim().toLowerCase();
          return (
            (itemCode && lCode && lCode === itemCode) ||
            (itemName && lName && lName === itemName) ||
            (itemPid && lPid && lPid === itemPid)
          );
        });

        if (existingIdx !== -1) {
          // SAME PRODUCT ALREADY IN TABLE: ONLY UPDATE THIS PRODUCT VALUE!
          const existing = updated[existingIdx];
          updated[existingIdx] = {
            ...existing,
            quantity: existing.quantity + item.quantity,
            unitPrice: item.unitPrice > 0 ? item.unitPrice : existing.unitPrice,
            currentStock: item.currentStock > 0 ? item.currentStock : existing.currentStock,
          };
          updatedCount++;
        } else {
          updated.push(item);
          addedCount++;
        }
      }
      return updated;
    });

    if (updatedCount > 0 && addedCount > 0) {
      showToast(`🎉 Imported Excel: updated ${updatedCount} existing products, added ${addedCount} new products!`);
    } else if (updatedCount > 0) {
      showToast(`🎉 Imported Excel: updated ${updatedCount} existing product values in table!`);
    } else {
      showToast(`🎉 Imported ${addedCount} products from Excel!`);
    }
  }

  return (
    <form className="relative flex flex-col gap-6" onSubmit={handleSubmit}>
      {/* Floating Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-2xl bg-slate-900/95 px-5 py-3 text-sm font-semibold text-white shadow-2xl backdrop-blur transition animate-in fade-in slide-in-from-bottom-5">
          <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" strokeWidth={2.5} />
          <span>{toastMessage}</span>
        </div>
      )}

      <PurchasePageHeader />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3 items-start">
        <div className="flex min-w-0 flex-col gap-6 xl:col-span-2">
          <AddProductsCard
            lines={lines}
            onPickProduct={handlePickProduct}
            onQuantityChange={handleQuantityChange}
            onUnitPriceChange={handleUnitPriceChange}
            onRemove={handleRemoveLine}
            onClearAll={handleClearAll}
            onScanClick={handleScanClick}
            onImportLines={handleImportLines}
          />
        </div>

        <div className="xl:col-span-1">
          <PurchaseSummaryCard
            totalItems={totalItems}
            totalQuantity={totalQuantity}
            subtotal={subtotal}
            discount={discount}
            discountMode={discountMode}
            onDiscountChange={setDiscount}
            onDiscountModeToggle={() =>
              setDiscountMode((prev) => (prev === "percent" ? "flat" : "percent"))
            }
            discountAmount={discountAmount}
            vat={vat}
            vatMode={vatMode}
            onVatChange={setVat}
            onVatModeToggle={() =>
              setVatMode((prev) => (prev === "percent" ? "flat" : "percent"))
            }
            vatAmount={vatAmount}
            grandTotal={grandTotal}
            paymentTerms={paymentTerms}
            supplierName={initialSuppliers.find((s) => s.id === supplierId)?.name}
            poNumber={poNumber}
            onAutoGeneratePoNumber={handleAutoGenerate}
            suppliers={initialSuppliers}
            supplierId={supplierId}
            onSupplierChange={setSupplierId}
            onSaveAsDraft={handleSaveAsDraft}
          />
        </div>
      </div>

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

      <FormActionsBar
        cancelHref="/purchase"
        onSaveAsDraft={handleSaveAsDraft}
        submitLabel="Submit Purchase Order"
        submitIcon={Send}
      />

      {/* Barcode Scanner Modal */}
      <PosBarcodeModal
        isOpen={isBarcodeModalOpen}
        onClose={() => setIsBarcodeModalOpen(false)}
        onScanAdd={(productId) => {
          handlePickProduct(productId);
        }}
      />
    </form>
  );
}
