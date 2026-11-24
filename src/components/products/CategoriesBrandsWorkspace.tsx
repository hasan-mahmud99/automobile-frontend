"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Award,
  CheckCircle2,
  DollarSign,
  ExternalLink,
  Layers,
  Package,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import Link from "next/link";
import Breadcrumb from "@/components/common/Breadcrumb";
import ExportMenu from "@/components/common/ExportMenu";
import StatCard from "@/components/common/StatCard";
import {
  initialBrands,
  initialCategories,
  loadStoredBrands,
  loadStoredCategories,
  saveStoredBrands,
  saveStoredCategories,
  type ProductBrand,
  type ProductCategory,
} from "@/data/categories";
import AddBrandModal from "@/components/products/AddBrandModal";
import AddCategoryModal from "@/components/products/AddCategoryModal";
import BrandProductsModal from "@/components/products/BrandProductsModal";
import CategoryProductsModal from "@/components/products/CategoryProductsModal";
import { formatCurrency } from "@/lib/currency";

interface CategoriesBrandsWorkspaceProps {
  initialTab?: "categories" | "brands";
}

export default function CategoriesBrandsWorkspace({
  initialTab = "categories",
}: CategoriesBrandsWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<"categories" | "brands">(initialTab);
  const [categories, setCategories] = useState<ProductCategory[]>(initialCategories);
  const [brands, setBrands] = useState<ProductBrand[]>(initialBrands);
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "Active" | "Inactive">("all");

  // Modals state
  const [isAddCatOpen, setIsAddCatOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<ProductCategory | null>(null);
  const [selectedCategoryForProducts, setSelectedCategoryForProducts] = useState<ProductCategory | null>(null);

  const [isAddBrandOpen, setIsAddBrandOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState<ProductBrand | null>(null);
  const [selectedBrandForProducts, setSelectedBrandForProducts] = useState<ProductBrand | null>(null);

  const [notification, setNotification] = useState<string | null>(null);

  // Hydrate from localStorage on client mount
  useEffect(() => {
    const storedCats = loadStoredCategories();
    if (storedCats && storedCats.length > 0) {
      setCategories(storedCats);
    }
    const storedBr = loadStoredBrands();
    if (storedBr && storedBr.length > 0) {
      setBrands(storedBr);
    }
  }, []);

  // Multi-dimensional dynamic category search & filter
  const filteredCategories = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const cleanQ = q.replace(/[,৳tk\s]/g, "");

    return categories.filter((c) => {
      const name = c.name.toLowerCase();
      const code = c.code.toLowerCase();
      const type = c.type.toLowerCase();
      const status = c.status.toLowerCase();
      const desc = (c.description || "").toLowerCase();
      const prods = c.totalProducts.toString();
      const valStr = c.stockValue.toString();
      const formattedVal = formatCurrency(c.stockValue).toLowerCase().replace(/[,৳\s]/g, "");

      const matchesSearch =
        !q ||
        name.includes(q) ||
        code.includes(q) ||
        type.includes(q) ||
        status.includes(q) ||
        desc.includes(q) ||
        prods.includes(q) ||
        valStr.includes(q) ||
        (cleanQ && (valStr.includes(cleanQ) || formattedVal.includes(cleanQ) || prods.includes(cleanQ)));

      const matchesType = typeFilter === "all" || c.type === typeFilter;
      const matchesStatus = statusFilter === "all" || c.status === statusFilter;

      return matchesSearch && matchesType && matchesStatus;
    });
  }, [categories, searchTerm, typeFilter, statusFilter]);

  // Multi-dimensional dynamic brand search & filter
  const filteredBrands = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return brands.filter((b) => {
      const matchesSearch =
        !q ||
        b.name.toLowerCase().includes(q) ||
        b.origin.toLowerCase().includes(q) ||
        b.categoryFocus.toLowerCase().includes(q) ||
        b.status.toLowerCase().includes(q) ||
        b.totalProducts.toString().includes(q);

      const matchesStatus = statusFilter === "all" || b.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [brands, searchTerm, statusFilter]);

  function handleResetFilters() {
    setSearchTerm("");
    setTypeFilter("all");
    setStatusFilter("all");
  }

  function handleOpenAddCategory() {
    setEditingCategory(null);
    setIsAddCatOpen(true);
  }

  function handleEditCategory(cat: ProductCategory) {
    setEditingCategory(cat);
    setIsAddCatOpen(true);
  }

  function handleSaveCategory(savedCat: ProductCategory) {
    let updated: ProductCategory[];
    const exists = categories.some((c) => c.id === savedCat.id);

    if (exists) {
      updated = categories.map((c) => (c.id === savedCat.id ? savedCat : c));
      setNotification(`Category "${savedCat.name}" updated successfully!`);
    } else {
      updated = [savedCat, ...categories];
      setNotification(
        `Category "${savedCat.name}" created with ${savedCat.totalProducts} products and ${formatCurrency(savedCat.stockValue)} valuation!`
      );
    }

    setCategories(updated);
    saveStoredCategories(updated);
    setTimeout(() => setNotification(null), 5000);
  }

  function handleDeleteCategory(cat: ProductCategory) {
    const confirmed = window.confirm(`Remove category "${cat.name}"?`);
    if (!confirmed) return;

    const updated = categories.filter((c) => c.id !== cat.id);
    setCategories(updated);
    saveStoredCategories(updated);
    setNotification(`Category "${cat.name}" was removed.`);
    setTimeout(() => setNotification(null), 4000);
  }

  function handleToggleCategoryStatus(cat: ProductCategory) {
    const nextStatus: "Active" | "Inactive" =
      cat.status === "Active" ? "Inactive" : "Active";
    const updated = categories.map((c) =>
      c.id === cat.id ? { ...c, status: nextStatus } : c
    );
    setCategories(updated);
    saveStoredCategories(updated);
    setNotification(`Category "${cat.name}" marked as ${nextStatus.toLowerCase()}.`);
    setTimeout(() => setNotification(null), 4000);
  }

  function handleOpenAddBrand() {
    setEditingBrand(null);
    setIsAddBrandOpen(true);
  }

  function handleEditBrand(brand: ProductBrand) {
    setEditingBrand(brand);
    setIsAddBrandOpen(true);
  }

  function handleSaveBrand(savedBrand: ProductBrand) {
    let updated: ProductBrand[];
    const exists = brands.some((b) => b.id === savedBrand.id);

    if (exists) {
      updated = brands.map((b) => (b.id === savedBrand.id ? savedBrand : b));
      setNotification(`Brand "${savedBrand.name}" updated successfully!`);
    } else {
      updated = [savedBrand, ...brands];
      setNotification(`Brand "${savedBrand.name}" registered successfully!`);
    }

    setBrands(updated);
    saveStoredBrands(updated);
    setTimeout(() => setNotification(null), 5000);
  }

  function handleDeleteBrand(brand: ProductBrand) {
    const confirmed = window.confirm(`Remove brand "${brand.name}"?`);
    if (!confirmed) return;

    const updated = brands.filter((b) => b.id !== brand.id);
    setBrands(updated);
    saveStoredBrands(updated);
    setNotification(`Brand "${brand.name}" removed.`);
    setTimeout(() => setNotification(null), 4000);
  }

  function handleToggleBrandStatus(brand: ProductBrand) {
    const nextStatus: "Active" | "Inactive" =
      brand.status === "Active" ? "Inactive" : "Active";
    const updated = brands.map((b) =>
      b.id === brand.id ? { ...b, status: nextStatus } : b
    );
    setBrands(updated);
    saveStoredBrands(updated);
    setNotification(`Brand "${brand.name}" marked as ${nextStatus.toLowerCase()}.`);
    setTimeout(() => setNotification(null), 4000);
  }

  // Aggregate stats
  const totalStockValuation = categories.reduce(
    (acc, c) => acc + (c.stockValue || 0),
    0
  );
  const totalCategoryProducts = categories.reduce(
    (acc, c) => acc + (c.totalProducts || 0),
    0
  );
  const totalBrandProducts = brands.reduce(
    (acc, b) => acc + (b.totalProducts || 0),
    0
  );

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Tag className="h-5 w-5" strokeWidth={2.25} />
            </span>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Categories & Brands</h1>
              <p className="mt-0.5 text-sm text-slate-500">
                Organize bike and automobile inventory taxonomy, OEM manufacturers, and parts brands.
              </p>
            </div>
          </div>

          <div className="flex flex-col items-start gap-3 lg:items-end">
            <Breadcrumb
              items={[
                { label: "Dashboard", href: "/dashboard" },
                { label: "Products", href: "/products" },
                { label: activeTab === "categories" ? "Categories" : "Brands" },
              ]}
            />
            {activeTab === "categories" ? (
              <button
                type="button"
                onClick={handleOpenAddCategory}
                className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-200 transition hover:bg-blue-700 cursor-pointer"
              >
                <Plus className="h-4 w-4" strokeWidth={2.5} />
                Add Category
              </button>
            ) : (
              <button
                type="button"
                onClick={handleOpenAddBrand}
                className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-200 transition hover:bg-blue-700 cursor-pointer"
              >
                <Plus className="h-4 w-4" strokeWidth={2.5} />
                Add Brand
              </button>
            )}
          </div>
        </div>

        {/* Tab switcher */}
        <div className="flex items-center gap-2 border-b border-slate-200">
          <button
            type="button"
            onClick={() => {
              setActiveTab("categories");
              setSearchTerm("");
              setStatusFilter("all");
            }}
            className={`border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
              activeTab === "categories"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            Product Categories ({categories.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab("brands");
              setSearchTerm("");
              setStatusFilter("all");
            }}
            className={`border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
              activeTab === "brands"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            Parts Brands ({brands.length})
          </button>
        </div>
      </div>

      {notification && (
        <div className="flex items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 shadow-xs animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
            <span>{notification}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotification(null)}
            className="text-emerald-700 hover:text-emerald-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Stats Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={Tag}
          iconClassName="bg-blue-500 text-white"
          label="Total Categories"
          value={`${categories.length} groups`}
          caption="Active classification branches"
        />
        <StatCard
          icon={Award}
          iconClassName="bg-violet-500 text-white"
          label="Registered Brands"
          value={`${brands.length} brands`}
          caption="OEM & aftermarket vendors"
        />
        <StatCard
          icon={Package}
          iconClassName="bg-emerald-500 text-white"
          label={activeTab === "brands" ? "Total SKUs in Brands" : "Total Products in Groups"}
          value={`${activeTab === "brands" ? totalBrandProducts : totalCategoryProducts} SKUs`}
          caption={activeTab === "brands" ? "Catalogued under vendors" : "Catalogued across categories"}
        />
        <StatCard
          icon={Layers}
          iconClassName="bg-amber-500 text-white"
          label="Categorized Inventory"
          value={formatCurrency(totalStockValuation)}
          caption="Total stock valuation in catalog"
        />
      </div>

      {/* Main Content Area */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        {/* Dynamic Search & Filter Controls */}
        <div className="mb-5 flex flex-col gap-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            {/* Search Input with Clear Button */}
            <div className="flex flex-1 flex-wrap items-center gap-3">
              <div className="relative min-w-[260px] flex-1 sm:max-w-sm">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder={
                    activeTab === "categories"
                      ? "Search name, code, type, valuation, products..."
                      : "Search brand, origin, focus, products..."
                  }
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-10 pr-9 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
                    title="Clear search"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Vehicle Type Filter (for Categories) */}
              {activeTab === "categories" && (
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
                >
                  <option value="all">All Vehicle Types</option>
                  <option value="Bike Parts">Bike Parts</option>
                  <option value="Automobile Parts">Automobile Parts</option>
                  <option value="Universal / Fluids">Universal / Fluids</option>
                </select>
              )}

              {/* Status Pills */}
              <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs">
                <button
                  type="button"
                  onClick={() => setStatusFilter("all")}
                  className={`rounded-lg px-2.5 py-1 font-medium transition ${
                    statusFilter === "all"
                      ? "bg-white text-blue-600 shadow-xs font-semibold"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  All
                </button>
                <button
                  type="button"
                  onClick={() => setStatusFilter("Active")}
                  className={`rounded-lg px-2.5 py-1 font-medium transition ${
                    statusFilter === "Active"
                      ? "bg-white text-emerald-600 shadow-xs font-semibold"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Active
                </button>
                <button
                  type="button"
                  onClick={() => setStatusFilter("Inactive")}
                  className={`rounded-lg px-2.5 py-1 font-medium transition ${
                    statusFilter === "Inactive"
                      ? "bg-white text-rose-600 shadow-xs font-semibold"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Inactive
                </button>
              </div>
            </div>

            {/* Export and Add Shortcut */}
            <div className="flex items-center gap-2">
              <ExportMenu
                filename={activeTab === "categories" ? "product-categories.csv" : "product-brands.csv"}
                title={activeTab === "categories" ? "Product Categories" : "Product Brands"}
                getCsvRows={() =>
                  activeTab === "categories"
                    ? [
                        ["Category Name", "Code", "Type", "Total Products", "Stock Value (BDT)", "Status"],
                        ...filteredCategories.map((c) => [
                          c.name,
                          c.code,
                          c.type,
                          c.totalProducts,
                          c.stockValue,
                          c.status,
                        ]),
                      ]
                    : [
                        ["Brand", "Origin", "Category Focus", "Total SKUs", "Status"],
                        ...filteredBrands.map((b) => [
                          b.name,
                          b.origin,
                          b.categoryFocus,
                          b.totalProducts,
                          b.status,
                        ]),
                      ]
                }
              />
            </div>
          </div>

          {/* Result Count Status Bar */}
          <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <span>
                Showing{" "}
                <strong className="text-slate-900 font-semibold">
                  {activeTab === "categories" ? filteredCategories.length : filteredBrands.length}
                </strong>{" "}
                of {activeTab === "categories" ? categories.length : brands.length}{" "}
                {activeTab === "categories" ? "categories" : "brands"}
              </span>

              {(searchTerm || typeFilter !== "all" || statusFilter !== "all") && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center gap-1 font-semibold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer ml-1"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset Filters
                </button>
              )}
            </div>

            <div className="text-[11px] text-slate-500">
              {activeTab === "categories" ? (
                <span>
                  💡 Click <strong>&ldquo;Edit&rdquo; (✏️)</strong> to enter valuation manually, or click <strong>&ldquo;Products (SKUs)&rdquo;</strong> / <strong>&ldquo;+&rdquo;</strong> to add products & auto-calculate valuation.
                </span>
              ) : (
                <span>
                  💡 Click <strong>&ldquo;Edit&rdquo; (✏️)</strong> to modify brand attributes, or click <strong>&ldquo;Catalogued SKUs&rdquo;</strong> / <strong>&ldquo;+&rdquo;</strong> to view and register products under this brand.
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Tab 1: Categories Table */}
        {activeTab === "categories" ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[840px] border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-left text-xs font-semibold text-slate-400">
                  <th className="py-3 px-4">Category Name</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Code</th>
                  <th className="py-3 px-4 text-center">Products (SKUs)</th>
                  <th className="py-3 px-4 text-right">Stock Valuation</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredCategories.length > 0 ? (
                  filteredCategories.map((cat) => (
                    <tr key={cat.id} className="transition hover:bg-slate-50/80">
                      {/* Name & Description */}
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900">{cat.name}</div>
                        <p className="text-xs text-slate-400 line-clamp-1">{cat.description}</p>
                      </td>

                      {/* Type Badge */}
                      <td className="whitespace-nowrap py-3 px-4">
                        <span
                          className={`inline-flex rounded-lg px-2.5 py-0.5 text-xs font-semibold ${
                            cat.type === "Bike Parts"
                              ? "bg-blue-50 text-blue-700"
                              : cat.type === "Automobile Parts"
                              ? "bg-violet-50 text-violet-700"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {cat.type}
                        </span>
                      </td>

                      {/* Code */}
                      <td className="whitespace-nowrap py-3 px-4 font-mono text-xs text-slate-500 font-semibold">
                        <span className="bg-slate-100 px-2 py-0.5 rounded-md text-slate-700">
                          {cat.code}
                        </span>
                      </td>

                      {/* Products (Interactive link to view and add products for this category) */}
                      <td className="whitespace-nowrap py-3 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => setSelectedCategoryForProducts(cat)}
                          title="Click to view & add products in this category (auto-calculates stock valuation)"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700 hover:bg-blue-100 hover:ring-2 hover:ring-blue-300 transition cursor-pointer group"
                        >
                          <Package className="h-3.5 w-3.5 text-blue-500 group-hover:text-blue-700" />
                          <span>{cat.totalProducts}</span>
                          <span className="text-[10px] font-normal text-blue-500">SKUs</span>
                        </button>
                      </td>

                      {/* Stock Valuation */}
                      <td className="whitespace-nowrap py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleEditCategory(cat)}
                          title="Click to set or edit Stock Valuation & SKUs count"
                          className="group inline-flex items-center gap-1.5 font-bold text-slate-900 cursor-pointer hover:underline"
                        >
                          <span className="text-emerald-700 font-bold">
                            {formatCurrency(cat.stockValue)}
                          </span>
                          <Pencil className="h-2.5 w-2.5 text-slate-400 opacity-0 group-hover:opacity-100 transition" />
                        </button>
                      </td>

                      {/* Status Toggle */}
                      <td className="whitespace-nowrap py-3 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => handleToggleCategoryStatus(cat)}
                          title="Click to toggle status"
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold cursor-pointer transition ${
                            cat.status === "Active"
                              ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                              : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                          }`}
                        >
                          {cat.status}
                        </button>
                      </td>

                      {/* ACTION COLUMN */}
                      <td className="whitespace-nowrap py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Manage Products & Auto-calculate Stock Valuation */}
                          <button
                            type="button"
                            onClick={() => setSelectedCategoryForProducts(cat)}
                            title="Manage products in this category & auto-calculate stock valuation"
                            className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-2xs hover:bg-blue-50 hover:border-blue-300 hover:text-blue-600 cursor-pointer"
                          >
                            <Package className="h-3.5 w-3.5" />
                          </button>

                          {/* Edit Category (opens modal with Products & Valuation manual fields) */}
                          <button
                            type="button"
                            onClick={() => handleEditCategory(cat)}
                            title="Edit Category, Products count & Stock Valuation"
                            className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-2xs hover:bg-blue-50 hover:border-blue-300 hover:text-blue-600 cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>

                          {/* Quick Add Product for this category */}
                          <button
                            type="button"
                            onClick={() => setSelectedCategoryForProducts(cat)}
                            title="Add Product to this category"
                            className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-2xs hover:bg-emerald-50 hover:border-emerald-300 hover:text-emerald-600 cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>

                          {/* Delete Category */}
                          <button
                            type="button"
                            onClick={() => handleDeleteCategory(cat)}
                            title="Delete Category"
                            className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400 shadow-2xs hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-xs text-slate-400">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <Search className="h-6 w-6 text-slate-300" />
                        <p className="font-semibold text-slate-700">No categories found</p>
                        <p className="text-slate-400 max-w-sm">
                          No category matches &ldquo;{searchTerm}&rdquo; or the active filters.
                        </p>
                        <button
                          type="button"
                          onClick={handleResetFilters}
                          className="mt-1 inline-flex items-center gap-1 font-semibold text-blue-600 hover:underline"
                        >
                          <RotateCcw className="h-3 w-3" />
                          Clear Search & Filters
                        </button>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        ) : (
          /* Tab 2: Brands Table */
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-left text-xs font-semibold text-slate-400">
                  <th className="py-3 px-4">Brand / Manufacturer</th>
                  <th className="py-3 px-4">Country of Origin</th>
                  <th className="py-3 px-4">Category Focus</th>
                  <th className="py-3 px-4 text-center">Catalogued SKUs</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredBrands.length > 0 ? (
                  filteredBrands.map((brand) => (
                    <tr key={brand.id} className="transition hover:bg-slate-50/80">
                      <td className="whitespace-nowrap py-3 px-4 font-bold text-slate-900">
                        {brand.name}
                      </td>
                      <td className="whitespace-nowrap py-3 px-4 text-xs text-slate-600">
                        {brand.origin}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-700">
                        {brand.categoryFocus}
                      </td>
                      {/* Interactive Catalogued SKUs */}
                      <td className="whitespace-nowrap py-3 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => setSelectedBrandForProducts(brand)}
                          title="Click to view & add products for this brand"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700 hover:bg-blue-100 hover:ring-2 hover:ring-blue-300 transition cursor-pointer group"
                        >
                          <Package className="h-3.5 w-3.5 text-blue-500 group-hover:text-blue-700" />
                          <span>{brand.totalProducts}</span>
                          <span className="text-[10px] font-normal text-blue-500">SKUs</span>
                        </button>
                      </td>

                      {/* Status Toggle */}
                      <td className="whitespace-nowrap py-3 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => handleToggleBrandStatus(brand)}
                          title="Click to toggle status"
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold cursor-pointer transition ${
                            brand.status === "Active"
                              ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                              : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                          }`}
                        >
                          {brand.status}
                        </button>
                      </td>

                      {/* Action Column */}
                      <td className="whitespace-nowrap py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Manage Products for this Brand */}
                          <button
                            type="button"
                            onClick={() => setSelectedBrandForProducts(brand)}
                            title="Manage products under this brand"
                            className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-2xs hover:bg-violet-50 hover:border-violet-300 hover:text-violet-600 cursor-pointer"
                          >
                            <Package className="h-3.5 w-3.5" />
                          </button>

                          {/* Edit Brand */}
                          <button
                            type="button"
                            onClick={() => handleEditBrand(brand)}
                            title="Edit Brand details & SKUs count"
                            className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-2xs hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>

                          {/* Quick Add Product to Brand */}
                          <button
                            type="button"
                            onClick={() => setSelectedBrandForProducts(brand)}
                            title="Add Product to this brand"
                            className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-2xs hover:bg-emerald-50 hover:border-emerald-300 hover:text-emerald-600 cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>

                          {/* Delete Brand */}
                          <button
                            type="button"
                            onClick={() => handleDeleteBrand(brand)}
                            title="Delete Brand"
                            className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400 shadow-2xs hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-xs text-slate-400">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <Search className="h-6 w-6 text-slate-300" />
                        <p className="font-semibold text-slate-700">No brands found</p>
                        <p className="text-slate-400 max-w-sm">
                          No brand matches &ldquo;{searchTerm}&rdquo; or the active filters.
                        </p>
                        <button
                          type="button"
                          onClick={handleResetFilters}
                          className="mt-1 inline-flex items-center gap-1 font-semibold text-blue-600 hover:underline"
                        >
                          <RotateCcw className="h-3 w-3" />
                          Clear Search & Filters
                        </button>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AddCategoryModal
        isOpen={isAddCatOpen}
        onClose={() => {
          setIsAddCatOpen(false);
          setEditingCategory(null);
        }}
        onSubmit={handleSaveCategory}
        editingCategory={editingCategory}
      />

      <AddBrandModal
        isOpen={isAddBrandOpen}
        onClose={() => {
          setIsAddBrandOpen(false);
          setEditingBrand(null);
        }}
        onSubmit={handleSaveBrand}
        editingBrand={editingBrand}
      />

      <CategoryProductsModal
        category={selectedCategoryForProducts}
        isOpen={!!selectedCategoryForProducts}
        onClose={() => setSelectedCategoryForProducts(null)}
        onUpdateCategory={(updatedCat) => {
          handleSaveCategory(updatedCat);
          setSelectedCategoryForProducts(updatedCat);
        }}
      />

      <BrandProductsModal
        brand={selectedBrandForProducts}
        isOpen={!!selectedBrandForProducts}
        onClose={() => setSelectedBrandForProducts(null)}
        onUpdateBrand={(updatedBrand) => {
          handleSaveBrand(updatedBrand);
          setSelectedBrandForProducts(updatedBrand);
        }}
      />
    </div>
  );
}
