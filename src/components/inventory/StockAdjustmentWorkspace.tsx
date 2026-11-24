"use client";

import { AlertCircle, CheckCircle2, CheckCheck } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import FormActionsBar from "@/components/common/FormActionsBar";
import StatCard from "@/components/common/StatCard";
import StockAdjustmentInformationCard from "@/components/inventory/StockAdjustmentInformationCard";
import StockAdjustmentPageHeader from "@/components/inventory/StockAdjustmentPageHeader";
import StockAdjustmentProductsCard from "@/components/inventory/StockAdjustmentProductsCard";
import { toDateInputValue } from "@/data/purchase";
import {
  createStockAdjustmentLineFromProduct,
  generateStockAdjustmentReferenceNo,
  initialStockAdjustmentLines,
  stockAdjustmentStats,
  warehouses,
  type AdjustmentReason,
  type AdjustmentType,
  type StockAdjustmentLineItem,
  type Warehouse,
} from "@/data/stockAdjustment";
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

const ADJUSTMENT_DATE = new Date(2024, 10, 24);
const INITIAL_REFERENCE_SEQUENCE = 12;

export default function StockAdjustmentWorkspace() {
  const [referenceSequence, setReferenceSequence] = useState(INITIAL_REFERENCE_SEQUENCE);
  const [referenceNo, setReferenceNo] = useState(generateStockAdjustmentReferenceNo(INITIAL_REFERENCE_SEQUENCE));
  const [adjustmentDate, setAdjustmentDate] = useState(toDateInputValue(ADJUSTMENT_DATE));
  const [warehouse, setWarehouse] = useState<Warehouse>(warehouses[0]);
  const [adjustmentType, setAdjustmentType] = useState<AdjustmentType | "">("");
  const [reason, setReason] = useState<AdjustmentReason | "">("");
  const [remarks, setRemarks] = useState("");
  const [lines, setLines] = useState<StockAdjustmentLineItem[]>(initialStockAdjustmentLines);
  const [actionMessage, setActionMessage] = useState<ActionMessage | null>(null);

  useEffect(() => {
    if (!actionMessage) return;
    const timer = window.setTimeout(() => setActionMessage(null), 4000);
    return () => window.clearTimeout(timer);
  }, [actionMessage]);

  const totalIncrease = lines
    .filter((line) => line.adjustmentQty > 0)
    .reduce((sum, line) => sum + line.adjustmentQty, 0);
  const totalDecrease = lines
    .filter((line) => line.adjustmentQty < 0)
    .reduce((sum, line) => sum + Math.abs(line.adjustmentQty), 0);
  const netChange = totalIncrease - totalDecrease;
  const totalValue = lines.reduce((sum, line) => sum + Math.abs(line.adjustmentQty) * line.unitCost, 0);

  function handlePickProduct(productId: string) {
    const existing = lines.find((line) => line.productId === productId);
    if (existing) {
      setLines((current) =>
        current.map((line) =>
          line.productId === productId ? { ...line, adjustmentQty: line.adjustmentQty + 1 } : line,
        ),
      );
      return;
    }

    const line = createStockAdjustmentLineFromProduct(productId);
    if (line) setLines((current) => [...current, line]);
  }

  function handleAddLine(newLine: StockAdjustmentLineItem) {
    setLines((current) => {
      const existingIndex = current.findIndex(
        (l) =>
          l.productId === newLine.productId ||
          (newLine.code && l.code.toLowerCase() === newLine.code.toLowerCase())
      );
      if (existingIndex >= 0) {
        const copy = [...current];
        copy[existingIndex] = {
          ...copy[existingIndex],
          adjustmentQty: copy[existingIndex].adjustmentQty + newLine.adjustmentQty,
          unitCost: newLine.unitCost || copy[existingIndex].unitCost,
          reason: newLine.reason || copy[existingIndex].reason,
        };
        return copy;
      }
      return [newLine, ...current];
    });

    setActionMessage({
      type: "success",
      text: `Added "${newLine.name}" (${newLine.adjustmentQty > 0 ? `+${newLine.adjustmentQty}` : newLine.adjustmentQty}) to adjustment.`,
    });
  }

  function handleUpdateLine(updatedLine: StockAdjustmentLineItem) {
    setLines((current) => current.map((line) => (line.id === updatedLine.id ? updatedLine : line)));
    setActionMessage({
      type: "success",
      text: `Updated "${updatedLine.name}" adjustment details.`,
    });
  }

  function handleAdjustmentQtyChange(id: string, adjustmentQty: number) {
    setLines((current) => current.map((line) => (line.id === id ? { ...line, adjustmentQty } : line)));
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
        text: `Removed "${target.name}" from adjustment.`,
      });
    }
  }

  function handleClearAll() {
    if (lines.length === 0) return;
    const confirmed = window.confirm("Remove all added items from adjustment?");
    if (!confirmed) return;
    setLines([]);
    setActionMessage({
      type: "success",
      text: "All items removed from adjustment list.",
    });
  }

  function handleScanClick() {
    setActionMessage({
      type: "success",
      text: "Barcode scanner ready. In a production environment, scan a 1D/2D barcode to immediately adjust its stock.",
    });
  }

  function handleSaveAsDraft() {
    if (lines.length === 0) {
      setActionMessage({ type: "error", text: "Add at least one item before saving a draft." });
      return;
    }
    setActionMessage({
      type: "success",
      text: `Adjustment ${referenceNo} saved as draft with ${lines.length} items (${formatCurrency(totalValue)}).`,
    });
  }

  function handleSubmit(event?: FormEvent) {
    if (event) event.preventDefault();

    if (!adjustmentType || !reason) {
      setActionMessage({ type: "error", text: "Select an adjustment type and reason before submitting." });
      return;
    }

    if (lines.length === 0) {
      setActionMessage({ type: "error", text: "Add at least one product before submitting the adjustment." });
      return;
    }

    // 1. Update real product stocks in localStorage
    const currentProducts = loadStoredProducts();
    const updatedProducts: Product[] = currentProducts.map((p) => {
      const match = lines.find(
        (l) => l.productId === p.id || l.code.toLowerCase() === p.code.toLowerCase()
      );
      if (match) {
        const newStock = Math.max(0, p.stock + match.adjustmentQty);
        return {
          ...p,
          stock: newStock,
          status: newStock <= 0 ? "Inactive" : "Active",
        };
      }
      return p;
    });
    saveStoredProducts(updatedProducts);

    // 2. Record movement entries in inventory reports ledger
    const existingMovements = loadStoredMovementRecords();
    const newMovements: InventoryMovementRecord[] = lines.map((line, idx) => {
      const matched = updatedProducts.find((p) => p.id === line.productId || p.code === line.code);
      const isPositive = line.adjustmentQty > 0;
      return {
        id: `adj-mov-${Date.now()}-${idx}`,
        dateISO: adjustmentDate,
        date: formatMovementDate(new Date()),
        referenceNo: `${referenceNo}-${String(idx + 1).padStart(2, "0")}`,
        type: "Adjustment",
        product: matched || {
          id: line.productId,
          name: line.name,
          code: line.code,
          category: (line.category as any) || "Bike Parts",
          brand: (line.brand as any) || "Yamaha",
          purchasePrice: line.unitCost,
          sellingPrice: Math.round(line.unitCost * 1.3),
          stock: Math.max(0, line.currentStock + line.adjustmentQty),
          reorderLevel: 5,
          unit: line.unit,
          status: "Active",
          icon: line.icon,
          iconClassName: line.iconClassName,
        },
        warehouse: warehouse,
        quantity: Math.abs(line.adjustmentQty),
        sourceWarehouse: isPositive ? undefined : warehouse,
        destinationWarehouse: isPositive ? warehouse : undefined,
        unitPrice: line.unitCost,
        totalValue: Math.abs(line.adjustmentQty) * line.unitCost,
        performedBy: "Inventory Team",
        remarks: line.reason || remarks || `Stock Adjustment (${referenceNo})`,
      };
    });

    saveStoredMovementRecords([...newMovements, ...existingMovements]);

    setActionMessage({
      type: "success",
      text: `Stock adjustment ${referenceNo} successfully posted! Net inventory impact: ${
        netChange > 0 ? `+${netChange}` : netChange
      } units (${formatCurrency(totalValue)}). Ledger and catalog stocks updated.`,
    });

    setLines([]);
    setRemarks("");
    const nextSequence = referenceSequence + 1;
    setReferenceSequence(nextSequence);
    setReferenceNo(generateStockAdjustmentReferenceNo(nextSequence));
  }

  return (
    <div className="flex flex-col gap-6">
      <StockAdjustmentPageHeader />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stockAdjustmentStats.map((stat) => (
          <StatCard
            key={stat.id}
            icon={stat.icon}
            iconClassName={stat.iconClassName}
            label={stat.label}
            value={stat.value}
            trend={stat.trend}
            comparisonLabel="from last month"
          />
        ))}
      </div>

      <StockAdjustmentInformationCard
        adjustmentType={adjustmentType}
        onAdjustmentTypeChange={setAdjustmentType}
        adjustmentDate={adjustmentDate}
        onAdjustmentDateChange={setAdjustmentDate}
        referenceNo={referenceNo}
        onReferenceNoChange={setReferenceNo}
        reason={reason}
        onReasonChange={setReason}
        warehouse={warehouse}
        onWarehouseChange={setWarehouse}
        remarks={remarks}
        onRemarksChange={setRemarks}
      />

      <StockAdjustmentProductsCard
        lines={lines}
        onAddLine={handleAddLine}
        onUpdateLine={handleUpdateLine}
        onPickProduct={handlePickProduct}
        onAdjustmentQtyChange={handleAdjustmentQtyChange}
        onUnitCostChange={handleUnitCostChange}
        onRemove={handleRemoveLine}
        onClearAll={handleClearAll}
        onScanClick={handleScanClick}
      />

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
        submitLabel="Submit Adjustment"
        submitIcon={CheckCheck}
      />
    </div>
  );
}
