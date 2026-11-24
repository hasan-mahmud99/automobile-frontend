"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertCircle, CheckCircle2, FilterX, Plus } from "lucide-react";
import ExportMenu from "@/components/common/ExportMenu";
import Pagination from "@/components/common/Pagination";
import StatCard from "@/components/common/StatCard";
import InventoryDetailsModal from "@/components/inventory/InventoryDetailsModal";
import EditStockItemModal from "@/components/inventory/EditStockItemModal";
import AddStockItemModal from "@/components/inventory/AddStockItemModal";
import InventoryFilterBar from "@/components/inventory/InventoryFilterBar";
import InventoryPageHeader from "@/components/inventory/InventoryPageHeader";
import InventoryTable from "@/components/inventory/InventoryTable";
import {
  computeDynamicInventoryStats,
  getInventoryStatus,
  lastUpdatedByProductId,
  type InventoryItem,
} from "@/data/inventory";
import {
  initialProducts,
  loadStoredProducts,
  saveStoredProducts,
  type Product,
  type ProductStatus,
} from "@/data/products";

interface ActionMessage {
  type: "success" | "error";
  text: string;
}

export default function InventoryWorkspace() {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [warehouse, setWarehouse] = useState("all");
  const [category, setCategory] = useState("all");
  const [brand, setBrand] = useState("all");
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Modals state
  const [viewingItem, setViewingItem] = useState<InventoryItem | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [actionMessage, setActionMessage] = useState<ActionMessage | null>(null);

  // Hydrate stored products on load
  useEffect(() => {
    const stored = loadStoredProducts();
    if (stored && stored.length > 0) {
      setProducts(stored);
    }
  }, []);

  function showMessage(message: ActionMessage) {
    setActionMessage(message);
    window.setTimeout(() => setActionMessage(null), 4000);
  }

  // Generate dynamic inventory items
  const items: InventoryItem[] = useMemo(
    () =>
      products.map((product) => ({
        product,
        status: getInventoryStatus(product.stock, product.reorderLevel),
        lastUpdated:
          lastUpdatedByProductId[product.id] ?? { dateISO: "", date: "24 Nov 2024", time: "12:00 PM" },
      })),
    [products],
  );

  // Dynamic inventory stats
  const dynamicStats = useMemo(() => computeDynamicInventoryStats(products), [products]);

  const isFiltered =
    warehouse !== "all" ||
    category !== "all" ||
    brand !== "all" ||
    status !== "all" ||
    search.trim().length > 0;

  // Live dynamic filtering
  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();

    return items.filter((item) => {
      const { product } = item;
      const matchesWarehouse =
        warehouse === "all" ||
        (product.warehouse && product.warehouse.toLowerCase() === warehouse.toLowerCase());
      const matchesCategory =
        category === "all" || product.category.toLowerCase() === category.toLowerCase();
      const matchesBrand =
        brand === "all" || product.brand.toLowerCase() === brand.toLowerCase();
      const matchesStatus =
        status === "all" || item.status.toLowerCase() === status.toLowerCase();

      if (!matchesWarehouse || !matchesCategory || !matchesBrand || !matchesStatus) return false;

      if (query.length === 0) return true;

      const nameMatch = product.name.toLowerCase().includes(query);
      const codeMatch = product.code.toLowerCase().includes(query);
      const brandMatch = product.brand.toLowerCase().includes(query);
      const catMatch = product.category.toLowerCase().includes(query);
      const warehouseMatch = (product.warehouse || "").toLowerCase().includes(query);
      const barcodeMatch = (product.barcode || "").toLowerCase().includes(query);
      const statusMatch = item.status.toLowerCase().includes(query);

      return (
        nameMatch ||
        codeMatch ||
        brandMatch ||
        catMatch ||
        warehouseMatch ||
        barcodeMatch ||
        statusMatch
      );
    });
  }, [items, warehouse, category, brand, status, search]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / pageSize));
  const startIndex = (currentPage - 1) * pageSize;
  const visibleItems = filteredItems.slice(startIndex, startIndex + pageSize);

  function handleSearchChange(val: string) {
    setSearch(val);
    setCurrentPage(1);
  }

  function handleClearSearch() {
    setSearch("");
    setCurrentPage(1);
  }

  function handleResetFilters() {
    setSearch("");
    setWarehouse("all");
    setCategory("all");
    setBrand("all");
    setStatus("all");
    setCurrentPage(1);
    showMessage({ type: "success", text: "All filters reset." });
  }

  function handleToggleSelect(id: string) {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function handleToggleSelectAll() {
    const allVisibleSelected = visibleItems.every((item) => selectedIds.has(item.product.id));
    setSelectedIds((current) => {
      const next = new Set(current);
      if (allVisibleSelected) {
        visibleItems.forEach((item) => next.delete(item.product.id));
      } else {
        visibleItems.forEach((item) => next.add(item.product.id));
      }
      return next;
    });
  }

  function handleEdit(item: InventoryItem) {
    setEditingProduct(item.product);
  }

  function handleEditSuccess(updatedProduct: Product) {
    const nextProducts = products.map((p) =>
      p.id === updatedProduct.id ? updatedProduct : p
    );
    setProducts(nextProducts);
    saveStoredProducts(nextProducts);
    showMessage({
      type: "success",
      text: `Stock item "${updatedProduct.name}" updated successfully!`,
    });
  }

  function handleAddSuccess(newProduct: Product) {
    const nextProducts = [newProduct, ...products];
    setProducts(nextProducts);
    saveStoredProducts(nextProducts);
    setCurrentPage(1);
    showMessage({
      type: "success",
      text: `New stock item "${newProduct.name}" (${newProduct.code}) added successfully!`,
    });
  }

  function handleToggleStatus(item: InventoryItem) {
    const nextStatus: ProductStatus = item.product.status === "Active" ? "Inactive" : "Active";
    const nextProducts: Product[] = products.map((product) =>
      product.id === item.product.id ? { ...product, status: nextStatus } : product
    );
    setProducts(nextProducts);
    saveStoredProducts(nextProducts);
    showMessage({
      type: "success",
      text: `"${item.product.name}" marked as ${nextStatus.toLowerCase()}.`,
    });
  }

  function handleDelete(item: InventoryItem) {
    const confirmed = window.confirm(`Remove "${item.product.name}" from inventory?`);
    if (!confirmed) return;

    const nextProducts = products.filter((product) => product.id !== item.product.id);
    setProducts(nextProducts);
    saveStoredProducts(nextProducts);

    setSelectedIds((current) => {
      const next = new Set(current);
      next.delete(item.product.id);
      return next;
    });
    showMessage({ type: "success", text: `"${item.product.name}" removed from stock list.` });
  }


  function getCsvRows(): (string | number)[][] {
    return [
      ["#", "Product Name", "SKU", "Category", "Brand", "Warehouse", "Current Stock", "Min. Stock", "Status"],
      ...filteredItems.map((item, index) => [
        index + 1,
        item.product.name,
        item.product.code,
        item.product.category,
        item.product.brand,
        item.product.warehouse ?? "Main Warehouse",
        item.product.stock,
        item.product.reorderLevel,
        item.status,
      ]),
    ];
  }

  function handleExported(format: "CSV" | "PDF") {
    showMessage({ type: "success", text: `Exported ${filteredItems.length} stock items as ${format}.` });
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header without Import Stock and with Add Stock Item */}
      <InventoryPageHeader
        onAddStockItemClick={() => setIsAddModalOpen(true)}
        getCsvRows={getCsvRows}
        onExported={handleExported}
      />

      {/* Dynamic Inventory Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {dynamicStats.map((stat) => {
          let onClick: (() => void) | undefined;
          let href: string | undefined;
          let title: string | undefined;

          if (stat.id === "total-stock-items") {
            onClick = () => {
              setStatus("all");
              setSearch("");
              setWarehouse("all");
              setCategory("all");
              setBrand("all");
              document.getElementById("inventory-stock-table")?.scrollIntoView({ behavior: "smooth" });
            };
            title = "Click to view all stock items";
          } else if (stat.id === "total-stock-value") {
            href = "/inventory/reports";
            title = "Click to view Inventory Valuation & Stock Report";
          } else if (stat.id === "low-stock-items") {
            onClick = () => {
              setStatus("Low Stock");
              document.getElementById("inventory-stock-table")?.scrollIntoView({ behavior: "smooth" });
            };
            title = "Click to filter by Low Stock items";
          } else if (stat.id === "out-of-stock") {
            onClick = () => {
              setStatus("Out of Stock");
              document.getElementById("inventory-stock-table")?.scrollIntoView({ behavior: "smooth" });
            };
            title = "Click to filter by Out of Stock items";
          }

          return (
            <StatCard
              key={stat.id}
              icon={stat.icon}
              iconClassName={stat.iconClassName}
              label={stat.label}
              value={stat.value}
              trend={stat.trend}
              onClick={onClick}
              href={href}
              title={title}
            />
          );
        })}
      </div>

      {/* Dynamic Filter Bar */}
      <InventoryFilterBar
        warehouse={warehouse}
        onWarehouseChange={(val) => {
          setWarehouse(val);
          setCurrentPage(1);
        }}
        category={category}
        onCategoryChange={(val) => {
          setCategory(val);
          setCurrentPage(1);
        }}
        brand={brand}
        onBrandChange={(val) => {
          setBrand(val);
          setCurrentPage(1);
        }}
        status={status}
        onStatusChange={(val) => {
          setStatus(val);
          setCurrentPage(1);
        }}
        search={search}
        onSearchChange={handleSearchChange}
        onClearSearch={handleClearSearch}
        onSearchSubmit={() => setCurrentPage(1)}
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
          <span>{actionMessage.text}</span>
        </div>
      )}

      {/* Table Card */}
      <div id="inventory-stock-table" className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Stock Items ({filteredItems.length})
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Current warehouse levels, reorder thresholds, and active part statuses
            </p>
          </div>
        </div>

        {/* Filter Feedback Chip */}
        {isFiltered && (
          <div className="mt-3 flex items-center justify-between rounded-xl bg-blue-50/70 border border-blue-100 px-3.5 py-2 text-xs text-blue-800">
            <div className="flex items-center gap-2">
              <span className="font-semibold">
                Found {filteredItems.length} {filteredItems.length === 1 ? "item" : "items"}
              </span>
              {search && (
                <span>
                  matching &ldquo;<strong className="text-blue-900">{search}</strong>&rdquo;
                </span>
              )}
              {warehouse !== "all" && (
                <span>
                  in warehouse &ldquo;<strong className="text-blue-900">{warehouse}</strong>&rdquo;
                </span>
              )}
              {category !== "all" && (
                <span>
                  category &ldquo;<strong className="text-blue-900">{category}</strong>&rdquo;
                </span>
              )}
              {brand !== "all" && (
                <span>
                  brand &ldquo;<strong className="text-blue-900">{brand}</strong>&rdquo;
                </span>
              )}
              {status !== "all" && (
                <span>
                  status &ldquo;<strong className="text-blue-900">{status}</strong>&rdquo;
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 hover:text-blue-900 cursor-pointer"
            >
              <FilterX className="h-3.5 w-3.5" />
              <span>Reset Filters</span>
            </button>
          </div>
        )}

        <div className="mt-4">
          <InventoryTable
            items={visibleItems}
            selectedIds={selectedIds}
            onToggleSelect={handleToggleSelect}
            onToggleSelectAll={handleToggleSelectAll}
            onView={setViewingItem}
            onEdit={handleEdit}
            onToggleStatus={handleToggleStatus}
            onDelete={handleDelete}
            startIndex={startIndex}
          />
        </div>

        <div className="mt-4">
          <Pagination
            currentPage={currentPage}
            onPageChange={setCurrentPage}
            visibleCount={visibleItems.length}
            totalCount={filteredItems.length}
            totalPages={totalPages}
            itemLabel="items"
            startIndex={filteredItems.length > 0 ? startIndex + 1 : 0}
          />
        </div>
      </div>

      {/* View Item Details Modal */}
      <InventoryDetailsModal item={viewingItem} onClose={() => setViewingItem(null)} />

      {/* Edit Stock Item Modal */}
      <EditStockItemModal
        product={editingProduct}
        isOpen={Boolean(editingProduct)}
        onClose={() => setEditingProduct(null)}
        onSuccess={handleEditSuccess}
      />

      {/* Add Stock Item Modal */}
      <AddStockItemModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={handleAddSuccess}
      />
    </div>
  );
}
