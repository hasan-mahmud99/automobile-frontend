"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertCircle, AlertTriangle, Boxes, CheckCircle2, Plus } from "lucide-react";
import ExportMenu from "@/components/common/ExportMenu";
import Pagination from "@/components/common/Pagination";
import StatCard from "@/components/common/StatCard";
import AddLowStockProductModal from "@/components/inventory/AddLowStockProductModal";
import EditLowStockAlertModal from "@/components/inventory/EditLowStockAlertModal";
import LowStockAlertPageHeader from "@/components/inventory/LowStockAlertPageHeader";
import LowStockFilterBar from "@/components/inventory/LowStockFilterBar";
import LowStockItemsTable from "@/components/inventory/LowStockItemsTable";
import LowStockProductDetailsModal from "@/components/inventory/LowStockProductDetailsModal";
import QuickReorderModal from "@/components/inventory/QuickReorderModal";
import QuickRestockModal from "@/components/inventory/QuickRestockModal";
import {
  lowStockStatusOptions,
  type LowStockRow,
} from "@/data/lowStockAlert";
import {
  getStockTone,
  initialProducts,
  loadStoredProducts,
  saveStoredProducts,
  type Product,
} from "@/data/products";
import { formatCurrency, formatNumber } from "@/lib/currency";

interface ActionMessage {
  type: "success" | "error";
  text: string;
}

export default function LowStockAlertWorkspace() {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState<string>(lowStockStatusOptions[0]);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Add Product modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Quick Restock modal state
  const [isRestockOpen, setIsRestockOpen] = useState(false);
  const [selectedProductForRestock, setSelectedProductForRestock] = useState<Product | null>(null);

  // Quick Reorder modal state
  const [isReorderOpen, setIsReorderOpen] = useState(false);
  const [selectedProductForReorder, setSelectedProductForReorder] = useState<Product | null>(null);

  // View Details modal state
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedProductForDetails, setSelectedProductForDetails] = useState<Product | null>(null);

  // Edit Alert Threshold modal state
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedProductForEdit, setSelectedProductForEdit] = useState<Product | null>(null);

  const [actionMessage, setActionMessage] = useState<ActionMessage | null>(null);

  function showMessage(message: ActionMessage) {
    setActionMessage(message);
    window.setTimeout(() => setActionMessage(null), 4000);
  }

  // Hydrate products from localStorage on mount
  useEffect(() => {
    const stored = loadStoredProducts();
    if (stored && stored.length > 0) {
      setProducts(stored);
    }
  }, []);

  // Compute all low stock rows from actual products
  const lowStockRows: LowStockRow[] = useMemo(() => {
    return products
      .filter((p) => {
        const stock = p.stock ?? 0;
        const reorderLevel = p.reorderLevel ?? 10;
        return stock <= reorderLevel || stock <= 20;
      })
      .map((product) => {
        const stock = product.stock ?? 0;
        const reorderLevel = product.reorderLevel ?? 10;
        const shortage = Math.max(0, reorderLevel - stock);
        let urgency: "Out of Stock" | "Critical" | "Warning" = "Warning";
        if (stock === 0) urgency = "Out of Stock";
        else if (stock <= 5) urgency = "Critical";

        return {
          product,
          shortage,
          tone: getStockTone(stock),
          estimatedValue: stock * (product.purchasePrice || 0),
          urgency,
          leadTimeDays: product.category === "Engine Parts" ? 5 : 3,
          suggestedReorderQty: Math.max(10, reorderLevel * 2 - stock),
        };
      });
  }, [products]);

  // Compute live aggregate stats
  const totalLowStockCount = lowStockRows.length;
  const criticalItemsCount = lowStockRows.filter((r) => r.product.stock <= 5).length;
  const warningItemsCount = lowStockRows.filter(
    (r) => r.product.stock > 5 && r.product.stock <= 20
  ).length;
  const totalStockValue = lowStockRows.reduce((sum, r) => sum + r.estimatedValue, 0);

  // Live dynamic filtering
  const filteredRows = useMemo(() => {
    const query = search.trim().toLowerCase();

    return lowStockRows.filter((row) => {
      const { product } = row;
      const matchesCategory = category === "all" || product.category === category;

      let matchesStatus = true;
      if (status === "Critical (≤ 5)") {
        matchesStatus = product.stock <= 5;
      } else if (status === "Warning (6 - 20)") {
        matchesStatus = product.stock > 5 && product.stock <= 20;
      } else if (status === "Out of Stock (0)") {
        matchesStatus = product.stock === 0;
      } else {
        // "Low Stock (≤ Min)"
        matchesStatus = product.stock <= product.reorderLevel;
      }

      const matchesQuery =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.code.toLowerCase().includes(query) ||
        (product.barcode && product.barcode.toLowerCase().includes(query)) ||
        product.category.toLowerCase().includes(query) ||
        product.brand.toLowerCase().includes(query) ||
        product.stock.toString().includes(query);

      return matchesCategory && matchesStatus && matchesQuery;
    });
  }, [lowStockRows, category, status, search]);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [category, status, search]);

  // Paged items
  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const pagedRows = filteredRows.slice((safePage - 1) * pageSize, safePage * pageSize);

  function handleFilterSubmit() {
    setCurrentPage(1);
  }

  function handleReset() {
    setCategory("all");
    setStatus(lowStockStatusOptions[0]);
    setSearch("");
    setCurrentPage(1);
  }

  function handleOpenRestock(product: Product) {
    setSelectedProductForRestock(product);
    setIsRestockOpen(true);
  }

  function handleOpenReorder(product: Product) {
    setSelectedProductForReorder(product);
    setIsReorderOpen(true);
  }

  function handleOpenDetails(product: Product) {
    setSelectedProductForDetails(product);
    setIsDetailsOpen(true);
  }

  function handleOpenEdit(product: Product) {
    setSelectedProductForEdit(product);
    setIsEditOpen(true);
  }

  function handleDismiss(product: Product) {
    const confirmed = window.confirm(
      `Dismiss "${product.name}" from Low Stock Alert?\n\nThis will adjust its alert threshold (Min Stock Level) to 0 so it no longer triggers notifications.`
    );
    if (!confirmed) return;

    const allProds = loadStoredProducts();
    const updatedAll = allProds.map((p) =>
      p.id === product.id ? { ...p, reorderLevel: 0 } : p
    );
    saveStoredProducts(updatedAll);
    setProducts(updatedAll);
    showMessage({
      type: "success",
      text: `Dismissed "${product.name}" from Low Stock Alert.`,
    });
  }

  function handleRestockSuccess(updatedProduct: Product, addedQuantity: number) {
    const allProds = loadStoredProducts();
    setProducts(allProds);
    showMessage({
      type: "success",
      text: `Restocked ${addedQuantity} pcs of "${updatedProduct.name}". Current stock is now ${updatedProduct.stock} pcs.`,
    });
  }

  function handleReorderSuccess(product: Product, orderedQty: number, poNumber: string) {
    showMessage({
      type: "success",
      text: `Purchase Reorder ${poNumber} for ${orderedQty} pcs of "${product.name}" placed successfully!`,
    });
  }

  function handleEditSuccess(updatedProduct: Product) {
    const allProds = loadStoredProducts();
    setProducts(allProds);
    showMessage({
      type: "success",
      text: `Updated alert threshold for "${updatedProduct.name}" (Min: ${updatedProduct.reorderLevel} pcs, Stock: ${updatedProduct.stock} pcs).`,
    });
  }

  function getCsvRows(): (string | number)[][] {
    return [
      ["#", "Product Name", "SKU", "Current Stock", "Min. Stock Level", "Shortage", "Unit Price (BDT)", "Total Value (BDT)", "Status"],
      ...filteredRows.map((row, index) => [
        index + 1,
        row.product.name,
        row.product.code,
        row.product.stock,
        row.product.reorderLevel,
        row.shortage,
        row.product.purchasePrice,
        row.estimatedValue,
        row.tone,
      ]),
    ];
  }

  function handleExported() {
    showMessage({ type: "success", text: "Low stock alert report exported successfully." });
  }

  return (
    <div className="flex flex-col gap-6">
      <LowStockAlertPageHeader />

      {/* Top Aggregation Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={AlertTriangle}
          iconClassName="bg-rose-500 text-white"
          label="Total Low Stock Items"
          value={formatNumber(totalLowStockCount)}
          trend={{ direction: "up", value: `+${totalLowStockCount}`, sentiment: "bad" }}
          comparisonLabel="requiring replenishment"
          onClick={() => {
            setStatus("All Shortages");
            setSearch("");
            setCategory("all");
            document.getElementById("low-stock-table")?.scrollIntoView({ behavior: "smooth" });
          }}
          title="Click to view all low stock & shortage items"
        />

        <StatCard
          icon={AlertCircle}
          iconClassName="bg-red-600 text-white"
          label="Critical Items (≤ 5)"
          value={formatNumber(criticalItemsCount)}
          trend={{ direction: "up", value: `+${criticalItemsCount}`, sentiment: "bad" }}
          comparisonLabel="immediate action needed"
          onClick={() => {
            setStatus("Critical (≤ 5)");
            document.getElementById("low-stock-table")?.scrollIntoView({ behavior: "smooth" });
          }}
          title="Click to filter by Critical shortage items (≤ 5 units)"
        />

        <StatCard
          icon={Boxes}
          iconClassName="bg-amber-500 text-white"
          label="Warning Level (6-20)"
          value={formatNumber(warningItemsCount)}
          trend={{ direction: "up", value: `${warningItemsCount}`, sentiment: "bad" }}
          comparisonLabel="approaching reorder level"
          onClick={() => {
            setStatus("Low Stock (≤ Min Reorder)");
            document.getElementById("low-stock-table")?.scrollIntoView({ behavior: "smooth" });
          }}
          title="Click to filter by Warning Level items (≤ Min Reorder)"
        />

        <StatCard
          icon={Boxes}
          iconClassName="bg-emerald-500 text-white"
          label="Estimated Holding Value"
          value={formatCurrency(totalStockValue)}
          trend={{ direction: "down", value: "-8%", sentiment: "good" }}
          comparisonLabel="current low-stock valuation"
          onClick={() => {
            setStatus("All Shortages");
            document.getElementById("low-stock-table")?.scrollIntoView({ behavior: "smooth" });
          }}
          title="Click to view all low-stock valuation holdings"
        />
      </div>

      {/* Dynamic Filter Bar */}
      <LowStockFilterBar
        category={category}
        onCategoryChange={setCategory}
        status={status}
        onStatusChange={setStatus}
        search={search}
        onSearchChange={setSearch}
        onFilterSubmit={handleFilterSubmit}
        onReset={handleReset}
      />

      {/* Notification Toast */}
      {actionMessage && (
        <div
          role={actionMessage.type === "error" ? "alert" : "status"}
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium ${
            actionMessage.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {actionMessage.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
          )}
          <span>{actionMessage.text}</span>
        </div>
      )}

      {/* Table Card */}
      <div id="low-stock-table" className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <AlertTriangle className="h-5 w-5 text-rose-500" strokeWidth={2} />
              Low Stock Products
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Showing {filteredRows.length} item{filteredRows.length === 1 ? "" : "s"} requiring replenishment
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm shadow-rose-200 transition hover:bg-rose-700 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
              <span>Add Low Stock Product</span>
            </button>
            <ExportMenu filename="low-stock-alert.csv" getCsvRows={getCsvRows} onExported={handleExported} />
          </div>
        </div>

        <div className="mt-4">
          <LowStockItemsTable
            rows={pagedRows}
            onRestock={handleOpenRestock}
            onReorder={handleOpenReorder}
            onView={handleOpenDetails}
            onEdit={handleOpenEdit}
            onDismiss={handleDismiss}
          />
        </div>

        <div className="mt-4">
          <Pagination
            currentPage={safePage}
            onPageChange={setCurrentPage}
            visibleCount={pagedRows.length}
            totalCount={filteredRows.length}
            totalPages={totalPages}
            itemLabel="items"
          />
        </div>
      </div>

      {/* Quick Restock Modal */}
      <QuickRestockModal
        product={selectedProductForRestock}
        isOpen={isRestockOpen}
        onClose={() => {
          setIsRestockOpen(false);
          setSelectedProductForRestock(null);
        }}
        onSuccess={handleRestockSuccess}
      />

      {/* Quick Reorder Modal */}
      <QuickReorderModal
        product={selectedProductForReorder}
        isOpen={isReorderOpen}
        onClose={() => {
          setIsReorderOpen(false);
          setSelectedProductForReorder(null);
        }}
        onSuccess={handleReorderSuccess}
      />

      {/* Low Stock Product Details Modal */}
      <LowStockProductDetailsModal
        product={selectedProductForDetails}
        isOpen={isDetailsOpen}
        onClose={() => {
          setIsDetailsOpen(false);
          setSelectedProductForDetails(null);
        }}
        onRestock={(p) => {
          setSelectedProductForRestock(p);
          setIsRestockOpen(true);
        }}
        onReorder={(p) => {
          setSelectedProductForReorder(p);
          setIsReorderOpen(true);
        }}
        onEditThreshold={(p) => {
          setSelectedProductForEdit(p);
          setIsEditOpen(true);
        }}
      />

      {/* Edit Alert Threshold Modal */}
      <EditLowStockAlertModal
        product={selectedProductForEdit}
        isOpen={isEditOpen}
        onClose={() => {
          setIsEditOpen(false);
          setSelectedProductForEdit(null);
        }}
        onSuccess={handleEditSuccess}
      />

      {/* Add Low Stock Product Modal */}
      <AddLowStockProductModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onProductAdded={(newProduct) => {
          const allProds = loadStoredProducts();
          setProducts(allProds);
          showMessage({
            type: "success",
            text: `Product "${newProduct.name}" (${newProduct.code}) has been tracked in Low Stock Alerts!`,
          });
        }}
      />
    </div>
  );
}
