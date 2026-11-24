"use client";

import { AlertCircle, CheckCircle2, Send } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import FormActionsBar from "@/components/common/FormActionsBar";
import StockAfterTransferCard from "@/components/inventory/StockAfterTransferCard";
import StockAvailabilityCard from "@/components/inventory/StockAvailabilityCard";
import StockTransferInformationCard from "@/components/inventory/StockTransferInformationCard";
import StockTransferPageHeader from "@/components/inventory/StockTransferPageHeader";
import StockTransferProductsCard from "@/components/inventory/StockTransferProductsCard";
import TransferSummaryCard from "@/components/inventory/TransferSummaryCard";
import { toDateInputValue } from "@/data/purchase";
import {
  createStockTransferLineFromProduct,
  generateStockTransferReferenceNo,
  initialStockTransferLines,
  warehouses,
  type StockTransferLineItem,
  type TransferStatus,
  type Warehouse,
} from "@/data/stockTransfer";
import { loadStoredProducts, saveStoredProducts, type Product } from "@/data/products";
import {
  formatMovementDate,
  loadStoredMovementRecords,
  saveStoredMovementRecords,
  type InventoryMovementRecord,
} from "@/data/inventoryReports";
import { formatCurrency } from "@/lib/currency";

interface ActionMessage {
  type: "success" | "error";
  text: string;
}

const TRANSFER_DATE = new Date(2024, 10, 24);
const INITIAL_REFERENCE_SEQUENCE = 15;

export default function StockTransferWorkspace() {
  const [referenceSequence, setReferenceSequence] = useState(INITIAL_REFERENCE_SEQUENCE);
  const [referenceNo, setReferenceNo] = useState(generateStockTransferReferenceNo(INITIAL_REFERENCE_SEQUENCE));
  const [transferDate, setTransferDate] = useState(toDateInputValue(TRANSFER_DATE));
  const [status, setStatus] = useState<TransferStatus>("Draft");
  const [fromWarehouse, setFromWarehouse] = useState<Warehouse>(warehouses[0]);
  const [toWarehouse, setToWarehouse] = useState<Warehouse>(warehouses[2]);
  const [reference, setReference] = useState("");
  const [remarks, setRemarks] = useState("");
  const [lines, setLines] = useState<StockTransferLineItem[]>(initialStockTransferLines);
  const [actionMessage, setActionMessage] = useState<ActionMessage | null>(null);

  useEffect(() => {
    if (!actionMessage) return;
    const timer = window.setTimeout(() => setActionMessage(null), 4000);
    return () => window.clearTimeout(timer);
  }, [actionMessage]);

  const totalItems = lines.length;
  const totalQuantity = lines.reduce((sum, line) => sum + line.quantity, 0);
  const totalValue = lines.reduce((sum, line) => sum + line.quantity * line.unitCost, 0);

  function handlePickProduct(productId: string) {
    const existing = lines.find((line) => line.productId === productId);
    if (existing) {
      setLines((current) =>
        current.map((line) => (line.productId === productId ? { ...line, quantity: line.quantity + 1 } : line)),
      );
      return;
    }

    const line = createStockTransferLineFromProduct(productId);
    if (line) setLines((current) => [...current, line]);
  }

  function handleAddLine(newLine: StockTransferLineItem) {
    setLines((current) => {
      const existingIdx = current.findIndex(
        (l) =>
          l.productId === newLine.productId ||
          (newLine.code && l.code.toLowerCase() === newLine.code.toLowerCase())
      );
      if (existingIdx >= 0) {
        const copy = [...current];
        copy[existingIdx] = {
          ...copy[existingIdx],
          quantity: copy[existingIdx].quantity + newLine.quantity,
          unitCost: newLine.unitCost || copy[existingIdx].unitCost,
        };
        return copy;
      }
      return [newLine, ...current];
    });

    setActionMessage({
      type: "success",
      text: `Added "${newLine.name}" (${newLine.quantity} units) to transfer.`,
    });
  }

  function handleUpdateLine(updatedLine: StockTransferLineItem) {
    setLines((current) => current.map((line) => (line.id === updatedLine.id ? updatedLine : line)));
    setActionMessage({
      type: "success",
      text: `Updated "${updatedLine.name}" transfer quantity to ${updatedLine.quantity}.`,
    });
  }

  function handleQuantityChange(id: string, quantity: number) {
    setLines((current) => current.map((line) => (line.id === id ? { ...line, quantity } : line)));
  }

  function handleUnitCostChange(id: string, unitCost: number) {
    setLines((current) => current.map((line) => (line.id === id ? { ...line, unitCost } : line)));
  }

  function handleRemoveLine(id: string) {
    const target = lines.find((l) => l.id === id);
    setLines((current) => current.filter((line) => line.id !== id));
    if (target) {
      setActionMessage({
        type: "success",
        text: `Removed "${target.name}" from transfer.`,
      });
    }
  }

  function handleClearAll() {
    if (lines.length === 0) return;
    const confirmed = window.confirm("Remove all added items from this transfer?");
    if (!confirmed) return;
    setLines([]);
    setActionMessage({
      type: "success",
      text: "All items removed from transfer list.",
    });
  }

  function handleScanClick() {
    setActionMessage({
      type: "success",
      text: "Barcode scanner ready. In a production environment, scan a 1D/2D barcode to immediately add it to this transfer.",
    });
  }

  function handleSwapWarehouses() {
    setFromWarehouse(toWarehouse);
    setToWarehouse(fromWarehouse);
  }

  function handleRegenerateReferenceNo() {
    const nextSequence = referenceSequence + 1;
    setReferenceSequence(nextSequence);
    setReferenceNo(generateStockTransferReferenceNo(nextSequence));
  }

  function handleSaveAsDraft() {
    if (lines.length === 0) {
      setActionMessage({ type: "error", text: "Add at least one item before saving a draft." });
      return;
    }
    setActionMessage({
      type: "success",
      text: `Transfer ${referenceNo} saved as draft with ${lines.length} items (${formatCurrency(totalValue)}).`,
    });
  }

  function handleSubmit(event?: FormEvent) {
    if (event) event.preventDefault();

    if (lines.length === 0) {
      setActionMessage({ type: "error", text: "Add at least one product before submitting the transfer." });
      return;
    }

    if (fromWarehouse === toWarehouse) {
      setActionMessage({ type: "error", text: "Source and destination warehouses must be different." });
      return;
    }

    // Record transfer entries in inventory reports ledger
    const currentProducts = loadStoredProducts();
    const existingMovements = loadStoredMovementRecords();
    const newMovements: InventoryMovementRecord[] = lines.map((line, idx) => {
      const matched = currentProducts.find((p) => p.id === line.productId || p.code === line.code);
      return {
        id: `trf-mov-${Date.now()}-${idx}`,
        dateISO: transferDate,
        date: formatMovementDate(new Date()),
        referenceNo: `${referenceNo}-${String(idx + 1).padStart(2, "0")}`,
        type: "Transfer",
        product: matched || {
          id: line.productId,
          name: line.name,
          code: line.code,
          category: (line.category as any) || "Bike Parts",
          brand: (line.brand as any) || "Yamaha",
          purchasePrice: line.unitCost,
          sellingPrice: Math.round(line.unitCost * 1.3),
          stock: line.availableStock,
          reorderLevel: 5,
          unit: (line.unit as any) || "pcs",
          status: "Active",
          icon: line.icon,
          iconClassName: line.iconClassName,
        },
        warehouse: fromWarehouse,
        sourceWarehouse: fromWarehouse,
        destinationWarehouse: toWarehouse,
        quantity: line.quantity,
        unitPrice: line.unitCost,
        totalValue: line.quantity * line.unitCost,
        performedBy: "Transfer Officer",
        remarks: remarks || `Inter-warehouse transfer from ${fromWarehouse} to ${toWarehouse}`,
      };
    });

    saveStoredMovementRecords([...newMovements, ...existingMovements]);

    setActionMessage({
      type: "success",
      text: `Transfer ${referenceNo} submitted: ${totalQuantity} units (${formatCurrency(totalValue)}) dispatched from ${fromWarehouse} to ${toWarehouse}. Movement ledger updated.`,
    });

    setLines([]);
    setReference("");
    setRemarks("");
    handleRegenerateReferenceNo();
  }

  return (
    <div className="flex flex-col gap-6">
      <StockTransferPageHeader />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-6 xl:col-span-2">
          <StockTransferInformationCard
            referenceNo={referenceNo}
            onReferenceNoChange={setReferenceNo}
            onRegenerateReferenceNo={handleRegenerateReferenceNo}
            transferDate={transferDate}
            onTransferDateChange={setTransferDate}
            status={status}
            onStatusChange={setStatus}
            fromWarehouse={fromWarehouse}
            onFromWarehouseChange={setFromWarehouse}
            toWarehouse={toWarehouse}
            onToWarehouseChange={setToWarehouse}
            onSwapWarehouses={handleSwapWarehouses}
            reference={reference}
            onReferenceChange={setReference}
            remarks={remarks}
            onRemarksChange={setRemarks}
          />

          <StockTransferProductsCard
            lines={lines}
            onAddLine={handleAddLine}
            onUpdateLine={handleUpdateLine}
            onPickProduct={handlePickProduct}
            onQuantityChange={handleQuantityChange}
            onUnitCostChange={handleUnitCostChange}
            onRemove={handleRemoveLine}
            onClearAll={handleClearAll}
            onScanClick={handleScanClick}
            fromWarehouse={fromWarehouse}
            toWarehouse={toWarehouse}
          />
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          <TransferSummaryCard totalItems={totalItems} totalQuantity={totalQuantity} totalValue={totalValue} />
          <StockAvailabilityCard lines={lines} fromWarehouse={fromWarehouse} />
          <StockAfterTransferCard lines={lines} fromWarehouse={fromWarehouse} toWarehouse={toWarehouse} />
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
        cancelHref="/inventory"
        onSaveAsDraft={handleSaveAsDraft}
        onSubmit={handleSubmit}
        submitLabel="Submit Transfer"
        submitIcon={Send}
      />
    </div>
  );
}
