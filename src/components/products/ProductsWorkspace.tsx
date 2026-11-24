"use client";

import {
  AlertCircle,
  Barcode,
  CheckCircle2,
  ChevronDown,
  Eye,
  PanelRightClose,
  PanelRightOpen,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import Pagination from "@/components/common/Pagination";
import StatCard from "@/components/common/StatCard";
import ProductDetailsPanel from "@/components/products/ProductDetailsPanel";
import ProductsFilterBar, { type ProductSortBy } from "@/components/products/ProductsFilterBar";
import ProductsPageHeader from "@/components/products/ProductsPageHeader";
import ProductsTable from "@/components/products/ProductsTable";
import AddProductModal from "@/components/products/AddProductModal";
import BarcodeViewModal from "@/components/products/BarcodeViewModal";
import BulkBarcodeModal from "@/components/products/BulkBarcodeModal";
import ImportProductsModal, { type ImportMode } from "@/components/products/ImportProductsModal";
import { getInventoryStatus } from "@/data/inventory";
import {
  getCategoryIcon,
  initialProducts,
  loadStoredProducts,
  saveStoredProducts,
  productListStats,
  type Product,
  type ProductStatus,
} from "@/data/products";
import { formatNumber } from "@/lib/currency";

interface ActionMessage {
  type: "success" | "error";
  text: string;
}

export default function ProductsWorkspace() {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [category, setCategory] = useState("all");
  const [brand, setBrand] = useState("all");
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<ProductSortBy>("newest");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [selectedId, setSelectedId] = useState<string | null>(initialProducts[0]?.id ?? null);
  const [actionMessage, setActionMessage] = useState<ActionMessage | null>(null);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Details panel open/close
  const [isPanelOpen, setIsPanelOpen] = useState(true);

  // Add / Edit Modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Import Modal state
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  // Barcode modals state
  const [barcodeProduct, setBarcodeProduct] = useState<Product | null>(null);
  const [isBulkBarcodeOpen, setIsBulkBarcodeOpen] = useState(false);

  // Hydrate from localStorage on client mount
  useEffect(() => {
    const stored = loadStoredProducts();
    if (stored && stored.length > 0) {
      setProducts(stored);
      if (!selectedId || !stored.some((p) => p.id === selectedId)) {
        setSelectedId(stored[0].id);
      }
    }
  }, []);

  // Reset pagination to page 1 on filter or search change
  useEffect(() => {
    setCurrentPage(1);
  }, [category, brand, status, search, sortBy, pageSize]);

  const isFiltered =
    category !== "all" || brand !== "all" || status !== "all" || search.trim().length > 0;

  // Dynamic KPI Stats based on products list
  const computedStats = useMemo(() => {
    const inStock = products.filter((p) => p.stock > p.reorderLevel).length;
    const lowStock = products.filter((p) => p.stock > 0 && p.stock <= p.reorderLevel).length;
    const outOfStock = products.filter((p) => p.stock === 0).length;

    return [
      {
        ...productListStats[0],
        value: formatNumber(products.length),
      },
      {
        ...productListStats[1],
        value: formatNumber(inStock),
      },
      {
        ...productListStats[2],
        value: formatNumber(lowStock),
      },
      {
        ...productListStats[3],
        value: formatNumber(outOfStock),
      },
    ];
  }, [products]);

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    const filtered = products.filter((product) => {
      const matchesCategory = category === "all" || product.category === category;
      const matchesBrand = brand === "all" || product.brand === brand;
      const matchesStatus =
        status === "all" || getInventoryStatus(product.stock, product.reorderLevel) === status;
      const matchesQuery =
        query.length === 0 ||
        product.name.toLowerCase().includes(query) ||
        product.code.toLowerCase().includes(query) ||
        product.brand.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query) ||
        (product.barcode && product.barcode.toLowerCase().includes(query));

      return matchesCategory && matchesBrand && matchesStatus && matchesQuery;
    });

    const sorted = [...filtered];
    switch (sortBy) {
      case "newest":
        break;
      case "name-asc":
        sorted.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "price-desc":
        sorted.sort((a, b) => b.sellingPrice - a.sellingPrice);
        break;
      case "stock-asc":
        sorted.sort((a, b) => a.stock - b.stock);
        break;
    }

    return sorted;
  }, [products, category, brand, status, search, sortBy]);

  // Pagination calculation
  const totalCount = filteredProducts.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const validCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (validCurrentPage - 1) * pageSize;
  const visibleProducts = filteredProducts.slice(startIndex, startIndex + pageSize);

  const selectedProduct = products.find((product) => product.id === selectedId) ?? null;

  function showMessage(message: ActionMessage) {
    setActionMessage(message);
    window.setTimeout(() => setActionMessage(null), 4000);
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
    const allVisibleSelected =
      visibleProducts.length > 0 &&
      visibleProducts.every((product) => selectedIds.has(product.id));

    setSelectedIds((current) => {
      const next = new Set(current);
      if (allVisibleSelected) {
        visibleProducts.forEach((product) => next.delete(product.id));
      } else {
        visibleProducts.forEach((product) => next.add(product.id));
      }
      return next;
    });
  }

  function handleSelect(product: Product) {
    setSelectedId(product.id);
    setIsPanelOpen(true);
  }

  function handleOpenAddProduct() {
    setEditingProduct(null);
    setIsAddModalOpen(true);
  }

  function handleEdit(product: Product) {
    setEditingProduct(product);
    setIsAddModalOpen(true);
  }

  async function handleSaveProduct(savedProduct: Product) {
    let updated: Product[];
    const exists = products.some((p) => p.id === savedProduct.id);

    if (exists) {
      updated = products.map((p) => (p.id === savedProduct.id ? savedProduct : p));
    } else {
      updated = [savedProduct, ...products];
    }

    setProducts(updated);
    saveStoredProducts(updated);
    setSelectedId(savedProduct.id);
    setIsPanelOpen(true);

    // Save directly to MySQL database table
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(savedProduct),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showMessage({
          type: "success",
          text: `Product "${savedProduct.name}" (${savedProduct.code}) saved to database table!`,
        });
      } else {
        showMessage({
          type: "success",
          text: `Product "${savedProduct.name}" saved locally (${data.error || "DB sync pending"}).`,
        });
      }
    } catch {
      showMessage({
        type: "success",
        text: `Product "${savedProduct.name}" saved to local storage.`,
      });
    }
  }

  async function handleToggleStatus(product: Product) {
    const nextStatus: ProductStatus = product.status === "Active" ? "Inactive" : "Active";
    const updated = products.map((item) =>
      item.id === product.id ? { ...item, status: nextStatus } : item
    );
    setProducts(updated);
    saveStoredProducts(updated);

    try {
      await fetch(`/api/products/${product.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
    } catch {
      // offline fallback
    }

    showMessage({ type: "success", text: `"${product.name}" marked as ${nextStatus.toLowerCase()} in database.` });
  }

  async function handleDelete(product: Product) {
    const confirmed = window.confirm(`Remove "${product.name}" from the product list and database?`);
    if (!confirmed) return;

    const updated = products.filter((item) => item.id !== product.id);
    setProducts(updated);
    saveStoredProducts(updated);
    setSelectedIds((current) => {
      const next = new Set(current);
      next.delete(product.id);
      return next;
    });
    if (selectedId === product.id) {
      setSelectedId(updated[0]?.id ?? null);
    }

    try {
      await fetch(`/api/products/${product.id}`, { method: "DELETE" });
      showMessage({ type: "success", text: `"${product.name}" removed from database table.` });
    } catch {
      showMessage({ type: "success", text: `"${product.name}" was removed.` });
    }
  }

  // Barcode Handlers
  function handleOpenBarcode(product: Product) {
    setBarcodeProduct(product);
  }

  async function handleUpdateBarcode(targetProduct: Product, newBarcode: string) {
    const updated = products.map((p) =>
      p.id === targetProduct.id ? { ...p, barcode: newBarcode } : p
    );
    setProducts(updated);
    saveStoredProducts(updated);

    try {
      await fetch(`/api/products/${targetProduct.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ barcode: newBarcode }),
      });
    } catch {
      // offline fallback
    }

    showMessage({
      type: "success",
      text: `Barcode for "${targetProduct.name}" updated to ${newBarcode} in database.`,
    });
  }

  async function handleUpdateBulkProducts(updatedList: Product[]) {
    const updatedMap = new Map(updatedList.map((p) => [p.id, p]));
    const nextList = products.map((p) => updatedMap.get(p.id) || p);
    setProducts(nextList);
    saveStoredProducts(nextList);

    try {
      await fetch("/api/products/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ products: updatedList }),
      });
    } catch {
      // offline fallback
    }
  }

  // Bulk Actions Handlers
  async function handleBulkDelete() {
    const count = selectedIds.size;
    if (count === 0) return;
    const confirmed = window.confirm(`Permanently remove ${count} selected products from database?`);
    if (!confirmed) return;

    const idsToDelete = Array.from(selectedIds);
    const updated = products.filter((p) => !selectedIds.has(p.id));
    setProducts(updated);
    saveStoredProducts(updated);
    setSelectedIds(new Set());
    if (selectedId && selectedIds.has(selectedId)) {
      setSelectedId(updated[0]?.id ?? null);
    }

    try {
      await Promise.all(idsToDelete.map((id) => fetch(`/api/products/${id}`, { method: "DELETE" })));
      showMessage({ type: "success", text: `Removed ${count} selected products from database table.` });
    } catch {
      showMessage({ type: "success", text: `Removed ${count} selected products.` });
    }
  }

  async function handleBulkSetStatus(newStatus: ProductStatus) {
    const count = selectedIds.size;
    if (count === 0) return;

    const idsToUpdate = Array.from(selectedIds);
    const updated = products.map((p) =>
      selectedIds.has(p.id) ? { ...p, status: newStatus } : p
    );
    setProducts(updated);
    saveStoredProducts(updated);

    try {
      await Promise.all(
        idsToUpdate.map((id) =>
          fetch(`/api/products/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: newStatus }),
          })
        )
      );
      showMessage({
        type: "success",
        text: `Marked ${count} product(s) as ${newStatus.toLowerCase()} in database table.`,
      });
    } catch {
      showMessage({
        type: "success",
        text: `Marked ${count} product(s) as ${newStatus.toLowerCase()}.`,
      });
    }
  }

  function handleOpenImportModal() {
    setIsImportModalOpen(true);
  }

  function handleImportProducts(
    importedList: Product[],
    mode: ImportMode,
    stats: { total: number; added: number; updated: number }
  ) {
    // 1. Deduplicate current products list first to remove any pre-existing duplicate rows
    const deduplicatedExisting: Product[] = [];
    const seenCodes = new Set<string>();
    const seenNames = new Set<string>();

    for (const p of products) {
      const codeKey = (p.code || "").trim().toLowerCase();
      const nameKey = p.name.trim().toLowerCase();

      if (codeKey && seenCodes.has(codeKey)) continue;
      if (nameKey && seenNames.has(nameKey)) continue;

      if (codeKey) seenCodes.add(codeKey);
      seenNames.add(nameKey);
      deduplicatedExisting.push(p);
    }

    // 2. Build index maps to quickly find existing product indices
    const updatedCatalog = [...deduplicatedExisting];
    const codeToIndex = new Map<string, number>();
    const nameToIndex = new Map<string, number>();

    updatedCatalog.forEach((p, idx) => {
      if (p.code) codeToIndex.set(p.code.trim().toLowerCase(), idx);
      nameToIndex.set(p.name.trim().toLowerCase(), idx);
    });

    const newItemsToAppend: Product[] = [];
    let updatedCount = 0;
    let addedCount = 0;

    // 3. Process each imported item: Update in-place if exists, otherwise add once
    for (const item of importedList) {
      const codeKey = (item.code || "").trim().toLowerCase();
      const nameKey = item.name.trim().toLowerCase();

      let matchedIndex: number | undefined = undefined;
      if (codeKey && codeToIndex.has(codeKey)) {
        matchedIndex = codeToIndex.get(codeKey);
      } else if (nameToIndex.has(nameKey)) {
        matchedIndex = nameToIndex.get(nameKey);
      }

      if (matchedIndex !== undefined) {
        // MATCH FOUND: ONLY update the existing product row, NEVER create a second row!
        const existing = updatedCatalog[matchedIndex];
        updatedCatalog[matchedIndex] = {
          ...existing,
          ...item,
          id: existing.id, // Preserve original product ID
          icon: existing.icon || item.icon,
          iconClassName: existing.iconClassName || item.iconClassName,
        };
        updatedCount++;
      } else {
        // Check if not already queued in newItemsToAppend
        const alreadyQueued = newItemsToAppend.some(
          (queued) =>
            (codeKey && (queued.code || "").trim().toLowerCase() === codeKey) ||
            queued.name.trim().toLowerCase() === nameKey
        );

        if (!alreadyQueued) {
          newItemsToAppend.push(item);
          // Register in index maps so subsequent items in the file can update it
          const newIndex = updatedCatalog.length + newItemsToAppend.length - 1;
          if (codeKey) codeToIndex.set(codeKey, newIndex);
          nameToIndex.set(nameKey, newIndex);
          addedCount++;
        }
      }
    }

    // New items at the top, updated items preserved in their catalog positions
    const combinedProducts = [...newItemsToAppend, ...updatedCatalog];

    // Final safety deduplication
    const finalProducts: Product[] = [];
    const finalSeenCodes = new Set<string>();
    const finalSeenNames = new Set<string>();

    for (const p of combinedProducts) {
      const codeKey = (p.code || "").trim().toLowerCase();
      const nameKey = p.name.trim().toLowerCase();

      if (codeKey && finalSeenCodes.has(codeKey)) continue;
      if (nameKey && finalSeenNames.has(nameKey)) continue;

      if (codeKey) finalSeenCodes.add(codeKey);
      finalSeenNames.add(nameKey);
      finalProducts.push(p);
    }

    setProducts(finalProducts);
    saveStoredProducts(finalProducts);

    // Persist imported items to MySQL Database table in bulk
    fetch("/api/products/bulk", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ products: finalProducts }),
    }).catch((err) => console.warn("Bulk import DB sync error:", err));

    if (finalProducts.length > 0 && (!selectedId || !finalProducts.some((p) => p.id === selectedId))) {
      setSelectedId(finalProducts[0].id);
    }

    showMessage({
      type: "success",
      text: `Excel import complete! ${updatedCount} existing product(s) updated in-place, ${addedCount} new product(s) added. Total unique products: ${finalProducts.length}.`,
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <ProductsPageHeader
        onAddProductClick={handleOpenAddProduct}
        onImportClick={handleOpenImportModal}
        products={filteredProducts}
        onExported={(format) =>
          showMessage({
            type: "success",
            text: `Exported ${filteredProducts.length} products as ${format}.`,
          })
        }
      />

      {/* KPI Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {computedStats.map((stat) => {
          let onClick: (() => void) | undefined;
          let title: string | undefined;

          if (stat.id === "total-products") {
            onClick = () => {
              setStatus("all");
              setCategory("all");
              setBrand("all");
              setSearch("");
              document.getElementById("products-table")?.scrollIntoView({ behavior: "smooth" });
            };
            title = "Click to view all products";
          } else if (stat.id === "active-products") {
            onClick = () => {
              setStatus("In Stock");
              document.getElementById("products-table")?.scrollIntoView({ behavior: "smooth" });
            };
            title = "Click to filter by In Stock products";
          } else if (stat.id === "low-stock-alert") {
            onClick = () => {
              setStatus("Low Stock");
              document.getElementById("products-table")?.scrollIntoView({ behavior: "smooth" });
            };
            title = "Click to filter by Low Stock products";
          } else if (stat.id === "out-of-stock") {
            onClick = () => {
              setStatus("Out of Stock");
              document.getElementById("products-table")?.scrollIntoView({ behavior: "smooth" });
            };
            title = "Click to filter by Out of Stock products";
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
              title={title}
            />
          );
        })}
      </div>

      {/* Single-Line Filter Bar */}
      <ProductsFilterBar
        search={search}
        onSearchChange={setSearch}
        category={category}
        onCategoryChange={setCategory}
        brand={brand}
        onBrandChange={setBrand}
        status={status}
        onStatusChange={setStatus}
        sortBy={sortBy}
        onSortByChange={setSortBy}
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

      {/* Bulk Selection Bar */}
      {selectedIds.size > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-200 bg-blue-50/90 px-4 py-3 text-xs font-semibold text-blue-900 shadow-xs animate-in fade-in">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-white font-bold text-[11px]">
              {selectedIds.size}
            </span>
            <span>products selected</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleBulkSetStatus("Active")}
              className="rounded-xl border border-blue-300 bg-white px-3 py-1.5 text-xs text-slate-700 shadow-2xs hover:bg-slate-50 cursor-pointer"
            >
              Mark Active
            </button>
            <button
              type="button"
              onClick={() => handleBulkSetStatus("Inactive")}
              className="rounded-xl border border-blue-300 bg-white px-3 py-1.5 text-xs text-slate-700 shadow-2xs hover:bg-slate-50 cursor-pointer"
            >
              Mark Inactive
            </button>
            <button
              type="button"
              onClick={() => setIsBulkBarcodeOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-blue-300 bg-white px-3 py-1.5 text-xs font-semibold text-blue-700 shadow-2xs hover:bg-blue-50 transition cursor-pointer"
            >
              <Barcode className="h-3.5 w-3.5" />
              <span>Download / Print Barcodes ({selectedIds.size})</span>
            </button>
            <button
              type="button"
              onClick={handleBulkDelete}
              className="inline-flex items-center gap-1 rounded-xl bg-rose-600 px-3 py-1.5 text-xs text-white shadow-xs hover:bg-rose-700 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete Selected
            </button>
            <button
              type="button"
              onClick={() => setSelectedIds(new Set())}
              className="text-slate-500 hover:text-slate-800 p-1"
              title="Deselect all"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Table + Side Panel Grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Table Card */}
        <div
          id="products-table"
          className={`rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6 transition-all ${
            isPanelOpen ? "xl:col-span-2" : "xl:col-span-3"
          }`}
        >
          {/* Table Header Controls */}
          <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-900">Inventory Items</h3>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
                {totalCount} total
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              {/* Barcode Center Button */}
              <button
                type="button"
                onClick={() => setIsBulkBarcodeOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50/70 px-2.5 py-1 text-xs font-semibold text-blue-700 shadow-2xs hover:bg-blue-100 transition cursor-pointer"
                title="Open Barcode Center to view and download barcodes for multiple products"
              >
                <Barcode className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Barcode Center</span>
                <span className="sm:hidden">Barcodes</span>
              </button>

              {/* Page Size Select */}
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <span>Per page:</span>
                <select
                  value={pageSize}
                  onChange={(e) => setPageSize(Number(e.target.value))}
                  className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 focus:outline-none"
                >
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                </select>
              </div>

              {/* Toggle Side Panel Button */}
              <button
                type="button"
                onClick={() => setIsPanelOpen((v) => !v)}
                className="hidden xl:inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 shadow-2xs hover:bg-slate-50 cursor-pointer"
                title={isPanelOpen ? "Collapse Side Panel" : "Open Side Panel"}
              >
                {isPanelOpen ? (
                  <>
                    <PanelRightClose className="h-3.5 w-3.5 text-slate-500" />
                    <span>Expand Table</span>
                  </>
                ) : (
                  <>
                    <PanelRightOpen className="h-3.5 w-3.5 text-slate-500" />
                    <span>Show Details</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Table Component */}
          <ProductsTable
            products={visibleProducts}
            selectedId={selectedId}
            selectedIds={selectedIds}
            onToggleSelect={handleToggleSelect}
            onToggleSelectAll={handleToggleSelectAll}
            onSelect={handleSelect}
            onEdit={handleEdit}
            onToggleStatus={handleToggleStatus}
            onDelete={handleDelete}
            onAddProduct={handleOpenAddProduct}
            onViewBarcode={handleOpenBarcode}
            startIndex={startIndex + 1}
          />

          {/* Working Dynamic Pagination */}
          <div className="mt-4">
            <Pagination
              currentPage={validCurrentPage}
              onPageChange={setCurrentPage}
              visibleCount={visibleProducts.length}
              totalCount={totalCount}
              totalPages={totalPages}
              startIndex={totalCount > 0 ? startIndex + 1 : 0}
              itemLabel="products"
            />
          </div>
        </div>

        {/* Collapsible Product Details Panel */}
        {isPanelOpen && (
          <div className="xl:col-span-1">
            <ProductDetailsPanel
              product={selectedProduct}
              onEditClick={() => {
                if (selectedProduct) handleEdit(selectedProduct);
              }}
              onClose={() => setIsPanelOpen(false)}
              onViewBarcode={handleOpenBarcode}
            />
          </div>
        )}
      </div>

      {/* Add / Edit Product Modal */}
      <AddProductModal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingProduct(null);
        }}
        onSaveProduct={handleSaveProduct}
        editingProduct={editingProduct}
      />

      {/* Single Product Barcode Modal */}
      <BarcodeViewModal
        isOpen={Boolean(barcodeProduct)}
        onClose={() => setBarcodeProduct(null)}
        product={barcodeProduct}
        onUpdateBarcode={handleUpdateBarcode}
      />

      {/* Multiple / Bulk Barcode Center Modal */}
      <BulkBarcodeModal
        isOpen={isBulkBarcodeOpen}
        onClose={() => setIsBulkBarcodeOpen(false)}
        products={products}
        selectedIds={selectedIds}
        onUpdateProducts={handleUpdateBulkProducts}
      />

      {/* Excel & CSV Product Import Modal */}
      <ImportProductsModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        existingProducts={products}
        onImportProducts={handleImportProducts}
      />
    </div>
  );
}
