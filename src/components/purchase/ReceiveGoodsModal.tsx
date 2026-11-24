"use client";

import {
  AlertCircle,
  AlertTriangle,
  Building2,
  Calendar,
  Clock,
  Coins,
  CreditCard,
  Wallet,
  Check,
  CheckCircle2,
  ExternalLink,
  Package,
  PackageCheck,
  RefreshCw,
  ShoppingBag,
  Truck,
  Warehouse as WarehouseIcon,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  computePoTotal,
  formatPoDate,
  saveStoredPurchaseOrders,
  type PurchaseOrderRecord,
  type PurchaseOrderStatus,
} from "@/data/purchaseOrders";
import {
  loadStoredGrnRecords,
  saveStoredGrnRecords,
  type GoodsReceivedItem,
  type GoodsReceivedRecord,
} from "@/data/goodsReceived";
import { warehouses, type Warehouse } from "@/data/stockMovement";
import { toDateInputValue } from "@/data/purchase";
import {
  loadStoredAccountBalances,
  recordFinancialTransaction,
  type AccountBalance,
} from "@/data/accounts";
import {
  loadStoredSupplierBills,
  saveStoredSupplierBills,
  type SupplierBill,
} from "@/data/supplierBills";
import { formatNumber } from "@/lib/currency";
import { formatCurrency } from "@/lib/currency";

interface ReceiveGoodsModalProps {
  isOpen: boolean;
  onClose: () => void;
  orders: PurchaseOrderRecord[];
  initialSelectedPoId?: string | null;
  onReceiveSuccess: (poNo: string, newStatus: PurchaseOrderStatus, updatedOrders: PurchaseOrderRecord[]) => void;
}

export default function ReceiveGoodsModal({
  isOpen,
  onClose,
  orders,
  initialSelectedPoId,
  onReceiveSuccess,
}: ReceiveGoodsModalProps) {
  const [selectedPoId, setSelectedPoId] = useState<string>("");
  const [grnNo, setGrnNo] = useState(() => `GRN-2024-${Math.floor(1000 + Math.random() * 9000)}`);
  const [receivedDate, setReceivedDate] = useState(() => toDateInputValue(new Date()));
  const [warehouse, setWarehouse] = useState<Warehouse>(warehouses[0]);
  const [remarks, setRemarks] = useState("");
  const [receivingQuantities, setReceivingQuantities] = useState<Record<string, number>>({});
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Payment Settlement state
  const [paymentMode, setPaymentMode] = useState<"full" | "partial" | "due">("full");
  const [amountPaid, setAmountPaid] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [selectedAccountId, setSelectedAccountId] = useState<string>("");
  const [accounts, setAccounts] = useState<AccountBalance[]>([]);

  // Hydrate active accounts
  useEffect(() => {
    if (isOpen) {
      const loadedAccounts = loadStoredAccountBalances();
      setAccounts(loadedAccounts);
      if (loadedAccounts.length > 0) {
        setSelectedAccountId(loadedAccounts[0].id);
      }
    }
  }, [isOpen]);

  // Candidate orders that can be received (prioritize partially received and pending orders)
  const receivableOrders = useMemo(() => {
    return orders
      .filter((o) => o.status !== "Cancelled")
      .sort((a, b) => {
        const aPending = a.status === "Partially Received" || a.status === "Pending" ? 0 : 1;
        const bPending = b.status === "Partially Received" || b.status === "Pending" ? 0 : 1;
        return aPending - bPending;
      });
  }, [orders]);

  const prevIsOpenRef = useRef(false);
  const handledInitialPoRef = useRef<string | null | undefined>(undefined);

  // Sync selected order ONLY when modal opens or initialSelectedPoId prop changes
  useEffect(() => {
    if (isOpen) {
      const isJustOpened = !prevIsOpenRef.current;
      const initialPoChanged = initialSelectedPoId !== handledInitialPoRef.current;

      if (isJustOpened || (initialSelectedPoId && initialPoChanged)) {
        handledInitialPoRef.current = initialSelectedPoId;
        const defaultId =
          initialSelectedPoId && orders.some((o) => o.id === initialSelectedPoId)
            ? initialSelectedPoId
            : receivableOrders[0]?.id || orders[0]?.id || "";

        setSelectedPoId(defaultId);
        setGrnNo(`GRN-2024-${Math.floor(1000 + Math.random() * 9000)}`);
        setErrorMessage(null);
      }
    } else {
      handledInitialPoRef.current = undefined;
    }
    prevIsOpenRef.current = isOpen;
  }, [isOpen, initialSelectedPoId, receivableOrders, orders]);

  const selectedPo = useMemo(() => {
    return orders.find((o) => o.id === selectedPoId) || null;
  }, [orders, selectedPoId]);

  // When selected PO changes, reset receiving quantities to remaining quantities
  useEffect(() => {
    if (!selectedPo) return;

    setWarehouse(selectedPo.warehouse || warehouses[0]);
    const initQtys: Record<string, number> = {};
    selectedPo.lines.forEach((line) => {
      const remaining = Math.max(0, line.orderedQty - line.alreadyReceivedQty);
      initQtys[line.productId] = remaining;
    });
    setReceivingQuantities(initQtys);
  }, [selectedPo]);


  function handleAutoGenerateGrn() {
    setGrnNo(`GRN-2024-${Math.floor(1000 + Math.random() * 9000)}`);
  }

  function handleQtyChange(productId: string, val: number, max: number) {
    const clamped = Math.max(0, Math.min(val, max));
    setReceivingQuantities((prev) => ({ ...prev, [productId]: clamped }));
    setErrorMessage(null);
  }

  function handleReceiveAll() {
    if (!selectedPo) return;
    const fullQtys: Record<string, number> = {};
    selectedPo.lines.forEach((line) => {
      fullQtys[line.productId] = Math.max(0, line.orderedQty - line.alreadyReceivedQty);
    });
    setReceivingQuantities(fullQtys);
  }

  function handleClearAll() {
    if (!selectedPo) return;
    const zeroQtys: Record<string, number> = {};
    selectedPo.lines.forEach((line) => {
      zeroQtys[line.productId] = 0;
    });
    setReceivingQuantities(zeroQtys);
  }

  // Calculate totals for receiving now
  const totalReceivingUnits = Object.values(receivingQuantities).reduce((sum, q) => sum + q, 0);
  const totalReceivingLinesCount = Object.values(receivingQuantities).filter((q) => q > 0).length;

  const totalReceivingValue = selectedPo
    ? selectedPo.lines.reduce((sum, line) => {
        const qty = receivingQuantities[line.productId] || 0;
        return sum + qty * line.unitCost;
      }, 0)
    : 0;

  // Calculate missing/remaining shortfall units across the order
  const totalMissingUnits = selectedPo
    ? selectedPo.lines.reduce((sum, line) => {
        const receiving = receivingQuantities[line.productId] || 0;
        const already = line.alreadyReceivedQty || 0;
        return sum + Math.max(0, line.orderedQty - (already + receiving));
      }, 0)
    : 0;

  const totalOrderedUnits = selectedPo
    ? selectedPo.lines.reduce((sum, line) => sum + line.orderedQty, 0)
    : 0;

  const totalPrevReceivedUnits = selectedPo
    ? selectedPo.lines.reduce((sum, line) => sum + (line.alreadyReceivedQty || 0), 0)
    : 0;

  // Auto-sync amountPaid with paymentMode and totalReceivingValue
  useEffect(() => {
    if (paymentMode === "full") {
      setAmountPaid(totalReceivingValue);
    } else if (paymentMode === "due") {
      setAmountPaid(0);
    } else if (amountPaid > totalReceivingValue) {
      setAmountPaid(totalReceivingValue);
    }
  }, [totalReceivingValue, paymentMode]);

  const selectedAccount = useMemo(() => {
    return accounts.find((a) => a.id === selectedAccountId) || accounts[0] || null;
  }, [accounts, selectedAccountId]);

  const effectivePaid = paymentMode === "due" ? 0 : amountPaid;
  const calculatedDue = Math.max(0, totalReceivingValue - effectivePaid);

  // Predict new status of purchase order
  const willBeFullyCompleted = selectedPo
    ? selectedPo.lines.every((line) => {
        const receiving = receivingQuantities[line.productId] || 0;
        return line.alreadyReceivedQty + receiving >= line.orderedQty;
      })
    : false;

  const predictedStatus: PurchaseOrderStatus = willBeFullyCompleted
    ? "Completed"
    : totalReceivingUnits > 0
    ? "Partially Received"
    : selectedPo?.status || "Pending";

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!selectedPo) {
      setErrorMessage("Please select a purchase order.");
      return;
    }

    if (totalReceivingUnits <= 0) {
      setErrorMessage("Please enter at least 1 unit to receive into inventory.");
      return;
    }

    const newStatus: PurchaseOrderStatus = willBeFullyCompleted ? "Completed" : "Partially Received";

    // 1. Update purchase orders list
    const updatedOrders = orders.map((po) => {
      if (po.id !== selectedPo.id) return po;

      const updatedLines = po.lines.map((line) => {
        const addedQty = receivingQuantities[line.productId] || 0;
        return {
          ...line,
          alreadyReceivedQty: Math.min(line.orderedQty, line.alreadyReceivedQty + addedQty),
        };
      });

      return {
        ...po,
        status: newStatus,
        warehouse: warehouse,
        lines: updatedLines,
      };
    });

    saveStoredPurchaseOrders(updatedOrders);

    // 2. Create Goods Received Note (GRN) with full missing & ordered quantities breakdown
    const dateObj = new Date(receivedDate);
    const grnItems: GoodsReceivedItem[] = selectedPo.lines
      .map((line) => {
        const receiving = receivingQuantities[line.productId] || 0;
        const already = line.alreadyReceivedQty || 0;
        const missingAfterReceipt = Math.max(0, line.orderedQty - (already + receiving));
        return {
          id: `grn-item-${line.productId}`,
          productId: line.productId,
          name: line.name,
          icon: line.icon,
          iconClassName: line.iconClassName,
          quantity: receiving,
          orderedQty: line.orderedQty,
          prevReceivedQty: already,
          missingQty: missingAfterReceipt,
          unitCost: line.unitCost,
        };
      })
      .filter((item) => item.quantity > 0 || (item.missingQty || 0) > 0);

    const finalGrnNo = grnNo.trim() || `GRN-2024-${Math.floor(1000 + Math.random() * 9000)}`;

    const newGrnRecord: GoodsReceivedRecord = {
      id: `grn-${Date.now()}`,
      grnNo: finalGrnNo,
      poNo: selectedPo.poNo,
      dateISO: receivedDate,
      date: formatPoDate(isNaN(dateObj.getTime()) ? new Date() : dateObj),
      supplierId: selectedPo.supplierId,
      supplierName: selectedPo.supplierName,
      itemsCount: grnItems.filter((i) => i.quantity > 0).length,
      totalValue: totalReceivingValue,
      status: willBeFullyCompleted ? "Received" : "Partial",
      warehouse: warehouse,
      receivedBy: "Warehouse Supervisor",
      items: grnItems,
      totalOrderedUnits: totalOrderedUnits,
      totalMissingUnits: totalMissingUnits,
      paymentStatus: calculatedDue === 0 ? "Paid" : effectivePaid > 0 ? "Partial" : "Due",
      paidAmount: effectivePaid,
      dueAmount: calculatedDue,
      paymentMethod: paymentMode === "due" ? "Credit / Due" : paymentMethod,
      paymentAccount: paymentMode === "due" ? "N/A" : selectedAccount?.name || "Main Cash Drawer",
    };

    const currentGrns = loadStoredGrnRecords();
    saveStoredGrnRecords([newGrnRecord, ...currentGrns]);

    // 3. Accounting & Financial Outflow Transaction (if any amount paid)
    if (effectivePaid > 0 && selectedAccount) {
      recordFinancialTransaction({
        type: "Outflow",
        category: "Supplier Payment",
        accountName: selectedAccount.name,
        amount: effectivePaid,
        referenceNo: finalGrnNo,
        dateISO: receivedDate,
        description: `Goods Receipt payment to ${selectedPo.supplierName} for ${finalGrnNo} (PO: ${selectedPo.poNo})`,
      });
    }

    // 4. Log or Update Supplier Bill (Accounts Payable / Supplier Dues)
    const currentBills = loadStoredSupplierBills();
    const newBill: SupplierBill = {
      id: `sb-${Date.now()}`,
      billNo: `BILL-${finalGrnNo.replace("GRN-", "")}`,
      poNo: selectedPo.poNo,
      supplierId: selectedPo.supplierId,
      supplierName: selectedPo.supplierName,
      supplierCode: selectedPo.supplierId.toUpperCase(),
      billDate: formatPoDate(isNaN(dateObj.getTime()) ? new Date() : dateObj),
      dueDate: formatPoDate(new Date(Date.now() + 15 * 86400000)),
      totalAmount: totalReceivingValue,
      paidAmount: effectivePaid,
      balanceDue: calculatedDue,
      status: calculatedDue === 0 ? "Paid" : effectivePaid > 0 ? "Partially Paid" : "Due",
      agingDays: 0,
      notes: `Generated from ${finalGrnNo} for PO ${selectedPo.poNo}`,
    };
    saveStoredSupplierBills([newBill, ...currentBills]);

    onReceiveSuccess(selectedPo.poNo, newStatus, updatedOrders);
    onClose();
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="flex h-[92vh] w-full max-w-4xl flex-col rounded-2xl border border-slate-100 bg-white shadow-2xl animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 shadow-inner">
              <Truck className="h-6 w-6" strokeWidth={2} />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-slate-900">Receive Goods (GRN)</h3>
                <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">
                  Goods Receipt
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Receive incoming stock shipments against purchase orders into the warehouse
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" strokeWidth={2} />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
            {errorMessage && (
              <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Step 1: PO & Receipt Details */}
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4">
              <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                1. Shipment & Order Information
              </h4>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {/* Select Purchase Order */}
                <div className="sm:col-span-2 lg:col-span-1">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Purchase Order <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={selectedPoId}
                    onChange={(e) => setSelectedPoId(e.target.value)}
                    required
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 cursor-pointer"
                  >
                    {receivableOrders.map((po) => {
                      const totalOrdered = po.lines.reduce((s, l) => s + l.orderedQty, 0);
                      const totalPrevReceived = po.lines.reduce((s, l) => s + (l.alreadyReceivedQty || 0), 0);
                      const totalRemaining = Math.max(0, totalOrdered - totalPrevReceived);

                      return (
                        <option key={po.id} value={po.id}>
                          {po.poNo} — {po.supplierName} ({po.status} • {totalRemaining > 0 ? `${totalRemaining} items remaining` : "Completed"})
                        </option>
                      );
                    })}
                  </select>
                </div>

                {/* GRN Number */}
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    GRN Number <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={grnNo}
                      onChange={(e) => setGrnNo(e.target.value)}
                      required
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-800 pr-9 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                    />
                    <button
                      type="button"
                      onClick={handleAutoGenerateGrn}
                      title="Generate new GRN sequence"
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-emerald-600"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Destination Warehouse */}
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Destination Warehouse
                  </label>
                  <select
                    value={warehouse}
                    onChange={(e) => setWarehouse(e.target.value as Warehouse)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 cursor-pointer"
                  >
                    {warehouses.map((w) => (
                      <option key={w} value={w}>
                        {w}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Received Date */}
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Received Date
                  </label>
                  <input
                    type="date"
                    value={receivedDate}
                    onChange={(e) => setReceivedDate(e.target.value)}
                    required
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                  />
                </div>

                {/* Remarks / Delivery Note */}
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Delivery Note / Remarks (Optional)
                  </label>
                  <input
                    type="text"
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="e.g. Delivery Chalan #CH-99401, verified in good condition"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                  />
                </div>
              </div>
            </div>

            {/* Step 2: Line Items Verification */}
            <div className="rounded-xl border border-slate-200/80 bg-white p-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 mb-3">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    2. Verify Quantities Being Received
                  </h4>
                  {selectedPo && (
                    <p className="text-xs text-slate-500 mt-0.5">
                      Supplier: <strong className="text-slate-800">{selectedPo.supplierName}</strong> · Ordered on {selectedPo.poDate}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleReceiveAll}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    Receive All Remaining
                  </button>
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    Clear All
                  </button>
                </div>
              </div>

              {!selectedPo || selectedPo.lines.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 py-8 text-center">
                  <Package className="mx-auto h-7 w-7 text-slate-300" />
                  <p className="mt-2 text-xs font-semibold text-slate-600">No items in this purchase order</p>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-slate-100">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-100 bg-slate-50 text-[11px] font-semibold text-slate-500">
                      <tr>
                        <th className="py-2.5 pl-3 pr-2">Product</th>
                        <th className="py-2.5 px-2 text-center w-20">Ordered</th>
                        <th className="py-2.5 px-2 text-center w-20">Prev Recv</th>
                        <th className="py-2.5 px-2 text-center w-20">Pending</th>
                        <th className="py-2.5 px-2 text-center w-36 bg-emerald-50/60 text-emerald-800">
                          Receiving Now
                        </th>
                        <th className="py-2.5 px-2 text-center w-32">Missing / Shortfall</th>
                        <th className="py-2.5 px-2 text-right w-28">Line Value</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {selectedPo.lines.map((line) => {
                        const Icon = line.icon;
                        const remaining = Math.max(0, line.orderedQty - line.alreadyReceivedQty);
                        const receivingNow = receivingQuantities[line.productId] || 0;
                        const stillMissing = Math.max(0, remaining - receivingNow);
                        const lineValue = receivingNow * line.unitCost;

                        return (
                          <tr key={line.productId} className="hover:bg-slate-50/70 transition">
                            <td className="py-2.5 pl-3 pr-2">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${line.iconClassName}`}
                                >
                                  <Icon className="h-4 w-4" />
                                </span>
                                <div>
                                  <p className="font-semibold text-slate-800">{line.name}</p>
                                  <p className="text-[10px] font-mono text-slate-400">{line.code}</p>
                                </div>
                              </div>
                            </td>
                            <td className="py-2.5 px-2 text-center font-semibold text-slate-700">
                              {line.orderedQty}
                            </td>
                            <td className="py-2.5 px-2 text-center text-slate-500">
                              {line.alreadyReceivedQty}
                            </td>
                            <td className="py-2.5 px-2 text-center font-semibold text-amber-600">
                              {remaining}
                            </td>
                            <td className="py-2.5 px-2 text-center bg-emerald-50/30">
                              <div className="flex items-center justify-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleQtyChange(line.productId, receivingNow - 1, remaining)
                                  }
                                  disabled={receivingNow <= 0}
                                  className="h-6 w-6 rounded border border-slate-200 bg-white text-xs font-bold text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                                >
                                  -
                                </button>
                                <input
                                  type="number"
                                  min={0}
                                  max={remaining}
                                  value={receivingNow}
                                  onChange={(e) =>
                                    handleQtyChange(
                                      line.productId,
                                      parseInt(e.target.value) || 0,
                                      remaining,
                                    )
                                  }
                                  className="w-16 rounded-lg border border-emerald-300 bg-white px-2 py-1 text-center text-xs font-bold text-emerald-800 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleQtyChange(line.productId, receivingNow + 1, remaining)
                                  }
                                  disabled={receivingNow >= remaining}
                                  className="h-6 w-6 rounded border border-slate-200 bg-white text-xs font-bold text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                                >
                                  +
                                </button>
                              </div>
                            </td>
                            <td className="py-2.5 px-2 text-center">
                              {stillMissing > 0 ? (
                                <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-700 border border-amber-200">
                                  <AlertTriangle className="h-3 w-3 text-amber-500" />
                                  {stillMissing} missing
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700 border border-emerald-200">
                                  <Check className="h-3 w-3 text-emerald-600" />
                                  Fulfilled
                                </span>
                              )}
                            </td>
                            <td className="py-2.5 px-2 text-right font-bold text-slate-800">
                              {formatCurrency(lineValue)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Status & Shortfall Summary Banner */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 px-4 py-2.5 text-xs text-slate-600 border border-slate-200/60">
                <div className="flex items-center gap-4 flex-wrap">
                  <span>
                    Receiving Now: <strong className="text-slate-900 font-bold">{totalReceivingUnits} units</strong> ({totalReceivingLinesCount} items)
                  </span>
                  {totalMissingUnits > 0 ? (
                    <span className="flex items-center gap-1 text-amber-700 font-semibold bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                      <AlertTriangle className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                      Order Shortfall: <strong>{totalMissingUnits} units</strong> will remain missing
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                      Complete Fulfillment (0 items missing)
                    </span>
                  )}
                  <span>
                    Value: <strong className="text-slate-900 font-bold">{formatCurrency(totalReceivingValue)}</strong>
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span>Resulting PO Status:</span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                      predictedStatus === "Completed"
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                        : "border-amber-200 bg-amber-50 text-amber-700"
                    }`}
                  >
                    {predictedStatus}
                  </span>
                </div>
              </div>
            {/* Step 3: Payment Settlement & Financial Impact */}
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 mb-3">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    3. Payment Settlement &amp; Financial Impact
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Specify how this shipment is settled. Paid amounts immediately reflect in your Cash Book and deduct from your accounts.
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-semibold text-slate-600">Total Shipment Value: </span>
                  <strong className="text-sm font-bold text-emerald-700 font-mono">
                    {formatCurrency(totalReceivingValue)}
                  </strong>
                </div>
              </div>

              {/* 3 Payment Mode Toggle Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-3.5">
                <button
                  type="button"
                  onClick={() => setPaymentMode("full")}
                  className={`flex items-center gap-2.5 rounded-xl border p-3 text-left transition cursor-pointer ${
                    paymentMode === "full"
                      ? "border-emerald-500 bg-emerald-50/80 ring-2 ring-emerald-200"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                    paymentMode === "full" ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-500"
                  }`}>
                    <CreditCard className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">Paid in Full</p>
                    <p className="text-[11px] text-slate-500">Pay 100% now from account</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPaymentMode("partial");
                    if (amountPaid === totalReceivingValue || amountPaid === 0) {
                      setAmountPaid(Math.round(totalReceivingValue * 0.5));
                    }
                  }}
                  className={`flex items-center gap-2.5 rounded-xl border p-3 text-left transition cursor-pointer ${
                    paymentMode === "partial"
                      ? "border-amber-500 bg-amber-50/80 ring-2 ring-amber-200"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                    paymentMode === "partial" ? "bg-amber-600 text-white" : "bg-slate-100 text-slate-500"
                  }`}>
                    <Coins className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">Partial Payment</p>
                    <p className="text-[11px] text-slate-500">Pay some now, rest as Due</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPaymentMode("due");
                    setAmountPaid(0);
                  }}
                  className={`flex items-center gap-2.5 rounded-xl border p-3 text-left transition cursor-pointer ${
                    paymentMode === "due"
                      ? "border-rose-500 bg-rose-50/80 ring-2 ring-rose-200"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                    paymentMode === "due" ? "bg-rose-600 text-white" : "bg-slate-100 text-slate-500"
                  }`}>
                    <Clock className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">Credit / Full Due</p>
                    <p className="text-[11px] text-slate-500">Pay later (Supplier Payable)</p>
                  </div>
                </button>
              </div>

              {/* Payment Details Form when paymentMode !== "due" */}
              {paymentMode !== "due" && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-200/60">
                  {/* Select Account */}
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Disburse From Account <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={selectedAccountId}
                      onChange={(e) => setSelectedAccountId(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer"
                    >
                      {accounts.map((acc) => (
                        <option key={acc.id} value={acc.id}>
                          {acc.name} (৳ {formatNumber(acc.balance)})
                        </option>
                      ))}
                    </select>
                    {selectedAccount && (
                      <p className="mt-1 text-[11px] text-slate-500">
                        Current Balance: <strong className="text-slate-800">{formatCurrency(selectedAccount.balance)}</strong>
                      </p>
                    )}
                  </div>

                  {/* Payment Method */}
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Payment Channel / Method
                    </label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer"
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
                      max={totalReceivingValue}
                      value={amountPaid}
                      onChange={(e) =>
                        setAmountPaid(
                          Math.max(0, Math.min(totalReceivingValue, Number(e.target.value) || 0))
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
              <div className="mt-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 rounded-xl border border-blue-100 bg-blue-50/70 p-3 text-xs text-blue-900">
                <div className="flex items-center gap-2">
                  <Wallet className="h-4 w-4 text-blue-600 shrink-0" />
                  <span>
                    {effectivePaid > 0 ? (
                      <>
                        <strong>{formatCurrency(effectivePaid)}</strong> will be deducted from{" "}
                        <strong className="underline decoration-blue-300">{selectedAccount?.name}</strong> and logged in Cash Book &amp; General Ledger.
                      </>
                    ) : (
                      <>
                        No immediate cash outflow. <strong>{formatCurrency(totalReceivingValue)}</strong> will be recorded as Supplier Due in Accounts Payable.
                      </>
                    )}
                  </span>
                </div>
                {calculatedDue > 0 && (
                  <span className="shrink-0 rounded-md bg-rose-100/80 px-2 py-0.5 text-[11px] font-bold text-rose-800">
                    Supplier Payable Due: {formatCurrency(calculatedDue)}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

          {/* Modal Footer */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/50 px-6 py-4">
            <Link
              href="/purchase/goods-received"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 transition hover:text-emerald-800 hover:underline"
            >
              <span>View full Goods Received records history (GRN)</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>

            <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white shadow-sm shadow-emerald-200 transition hover:bg-emerald-700 active:scale-95"
              >
                <PackageCheck className="h-4 w-4" strokeWidth={2.5} />
                <span>Confirm & Receive Goods</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
