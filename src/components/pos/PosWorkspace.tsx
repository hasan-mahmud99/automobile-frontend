"use client";

import { CheckCircle2, ChevronRight, ShoppingCart, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import AddCustomerModal from "@/components/pos/AddCustomerModal";
import CartPanel, { type ActionMessage, type CartLine } from "@/components/pos/CartPanel";
import PosBarcodeModal from "@/components/pos/PosBarcodeModal";
import PosPageHeader from "@/components/pos/PosPageHeader";
import ProductCatalogPanel, { type PosSortOption } from "@/components/pos/ProductCatalogPanel";
import SaleInvoiceModal from "@/components/pos/SaleInvoiceModal";
import AddProductModal from "@/components/products/AddProductModal";
import {
  customers as initialCustomers,
  initialCartLines,
  type CategoryFilter,
  type Customer,
  type DiscountMode,
  type PaymentMethodId,
} from "@/data/pos";
import {
  addStoredCustomer,
  getCustomerPriceTier,
  getNextCustomerId,
  loadStoredCustomers,
  recordCustomerSale,
  updateStoredCustomer,
  type PriceTier,
} from "@/data/customers";
import {
  initialProducts,
  loadStoredProducts,
  resolvePosUnitPrice,
  saveStoredProducts,
  type Product,
} from "@/data/products";
import {
  addStoredSalesInvoice,
  getStoredSalesInvoices,
  type SalesInvoice,
  type SalesInvoiceLineItem,
} from "@/data/sales";
import { addStoredReceivable, loadStoredReceivables, updateStoredReceivable } from "@/data/receivables";
import { recordFinancialTransaction } from "@/data/accounts";
import { formatCurrency } from "@/lib/currency";

interface CartLineState {
  productId: string;
  quantity: number;
}

export default function PosWorkspace() {
  // Dynamically load stored products from product table / excel store
  const [products, setProducts] = useState<Product[]>(initialProducts);

  // Start with empty cart so clicking "+ Add" immediately displays the item as item #1
  const [cart, setCart] = useState<CartLineState[]>([]);
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBrand, setSelectedBrand] = useState("all");
  const [stockFilter, setStockFilter] = useState<"all" | "in-stock" | "low-stock">("all");
  const [sortBy, setSortBy] = useState<PosSortOption>("default");

  const [customers, setCustomers] = useState<Customer[]>(initialCustomers);
  const [customerId, setCustomerId] = useState("walk-in");
  const [walkinName, setWalkinName] = useState("");
  const [walkinPhone, setWalkinPhone] = useState("");
  const [isAddCustomerModalOpen, setIsAddCustomerModalOpen] = useState(false);
  const [isBarcodeModalOpen, setIsBarcodeModalOpen] = useState(false);
  const [isAddProductModalOpen, setIsAddProductModalOpen] = useState(false);
  const [newCustomerInitialName, setNewCustomerInitialName] = useState("");
  const [discountValue, setDiscountValue] = useState(0);
  const [discountMode, setDiscountMode] = useState<DiscountMode>("percent");
  const [priceTier, setPriceTier] = useState<PriceTier>("retail");
  const [managerOverride, setManagerOverride] = useState(false);
  const [specialDiscount, setSpecialDiscount] = useState(0);
  const [isManagerPinModalOpen, setIsManagerPinModalOpen] = useState(false);
  const [isClearCartModalOpen, setIsClearCartModalOpen] = useState(false);
  const [managerPinInput, setManagerPinInput] = useState("");
  const [managerPinError, setManagerPinError] = useState("");
  const [vatPercent, setVatPercent] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>("cash");
  const [useAdvanceBalance, setUseAdvanceBalance] = useState(false);
  const [amountReceived, setAmountReceived] = useState("");
  const [note, setNote] = useState("");
  const [actionMessage, setActionMessage] = useState<ActionMessage | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [completedInvoice, setCompletedInvoice] = useState<SalesInvoice | null>(null);
  const [completedLines, setCompletedLines] = useState<SalesInvoiceLineItem[]>([]);
  const [recoveredDraft, setRecoveredDraft] = useState<{
    cart: CartLineState[];
    customerId?: string;
    walkinName?: string;
    walkinPhone?: string;
    time?: string;
  } | null>(null);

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

  // Hydrate stored products on mount and sync with product table / Excel updates in real time
  useEffect(() => {
    function refreshProducts() {
      const stored = loadStoredProducts();
      if (stored && stored.length > 0) {
        setProducts(stored);
      }
    }
    refreshProducts();

    function handleProductsUpdated(e: Event) {
      const customEvent = e as CustomEvent<Product[]>;
      if (customEvent.detail && Array.isArray(customEvent.detail)) {
        setProducts(customEvent.detail);
      } else {
        refreshProducts();
      }
    }

    function handleStorage(e: StorageEvent) {
      if (e.key === "erp_products_store") {
        refreshProducts();
      }
    }

    window.addEventListener("productsUpdated", handleProductsUpdated);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener("productsUpdated", handleProductsUpdated);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  // Hydrate stored customers on mount and sync on update
  useEffect(() => {
    function refreshCustomers(list?: Customer[]) {
      const stored = list || loadStoredCustomers();
      if (stored && stored.length > 0) {
        setCustomers((prev) => {
          const walkIn = prev.find((c) => c.id === "walk-in") || {
            id: "walk-in",
            customerId: "CUS-000",
            name: "Walk-in Customer",
            phone: "",
            type: "Walk-in Customer",
          };
          const mapped: Customer[] = stored.map((c) => {
            const fallbackSeed = initialCustomers.find(
              (seed) => seed.id === c.id || seed.customerId === c.customerId
            );
            const resolvedType =
              c.type === "Regular Customer" && fallbackSeed?.type
                ? fallbackSeed.type
                : c.type;
            return {
              id: c.id,
              customerId: c.customerId,
              name: c.name,
              phone: c.phone,
              group: c.group,
              location: c.location,
              type: resolvedType,
              advanceBalance: c.advanceBalance,
              specialContractPrices: c.specialContractPrices ?? fallbackSeed?.specialContractPrices,
              wholesaleDiscountPercent: c.wholesaleDiscountPercent ?? fallbackSeed?.wholesaleDiscountPercent,
            };
          });
          return [walkIn, ...mapped.filter((m) => m.id !== "walk-in")];
        });
      }
    }

    refreshCustomers();

    function handleCustomersUpdated(e: Event) {
      const customEvt = e as CustomEvent<Customer[]>;
      refreshCustomers(customEvt.detail);
    }

    window.addEventListener("erp_customers_updated", handleCustomersUpdated);
    window.addEventListener("storage", handleCustomersUpdated);
    return () => {
      window.removeEventListener("erp_customers_updated", handleCustomersUpdated);
      window.removeEventListener("storage", handleCustomersUpdated);
    };
  }, []);

  // Power Outage / Crash Recovery: Check for autosaved cart draft on mount (Point 4)
  useEffect(() => {
    try {
      const saved = localStorage.getItem("pos_autosaved_draft");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed.cart) && parsed.cart.length > 0) {
          setRecoveredDraft(parsed);
        }
      }
    } catch (e) {
      console.error("Failed to parse autosaved draft:", e);
    }
  }, []);

  // Auto-persist active cart so power outages don't lose sales data
  useEffect(() => {
    if (cart.length > 0) {
      try {
        localStorage.setItem(
          "pos_autosaved_draft",
          JSON.stringify({
            cart,
            customerId,
            walkinName,
            walkinPhone,
            time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          })
        );
      } catch (e) {
        console.error("Failed to auto-save cart:", e);
      }
    } else {
      localStorage.removeItem("pos_autosaved_draft");
    }
  }, [cart, customerId, walkinName, walkinPhone]);

  // Fast O(1) map of product ID to quantity currently in cart
  const cartMap = useMemo(() => {
    const map: Record<string, number> = {};
    for (const line of cart) {
      map[line.productId] = line.quantity;
    }
    return map;
  }, [cart]);

  // Dynamic real-time filtered and sorted products from dynamic catalog
  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = products.filter((product) => {
      // 1. Category Filter
      const matchesCategory = activeCategory === "all" || product.category === activeCategory;

      // 2. Brand Filter
      const matchesBrand = selectedBrand === "all" || product.brand === selectedBrand;

      // 3. Stock Status Filter
      const matchesStock =
        stockFilter === "all" ||
        (stockFilter === "in-stock" && product.stock > 0) ||
        (stockFilter === "low-stock" && product.stock < 10);

      // 4. Multi-field Query Search
      const matchesQuery =
        query.length === 0 ||
        product.name.toLowerCase().includes(query) ||
        product.code.toLowerCase().includes(query) ||
        product.brand.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query) ||
        (product.barcode && product.barcode.toLowerCase().includes(query)) ||
        (product.description && product.description.toLowerCase().includes(query));

      return matchesCategory && matchesBrand && matchesStock && matchesQuery;
    });

    // 5. Dynamic Sorting
    const sorted = [...filtered];
    switch (sortBy) {
      case "price-asc":
        sorted.sort((a, b) => a.sellingPrice - b.sellingPrice);
        break;
      case "price-desc":
        sorted.sort((a, b) => b.sellingPrice - a.sellingPrice);
        break;
      case "name-asc":
        sorted.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "stock-desc":
        sorted.sort((a, b) => b.stock - a.stock);
        break;
      default:
        break;
    }

    return sorted;
  }, [products, activeCategory, selectedBrand, stockFilter, searchQuery, sortBy]);

  const activeCustomerObj = useMemo(
    () => customers.find((c) => c.id === customerId),
    [customers, customerId]
  );

  useEffect(() => {
    if (activeCustomerObj) {
      setPriceTier(getCustomerPriceTier(activeCustomerObj.type, activeCustomerObj.group));
    } else {
      setPriceTier("retail");
    }
  }, [activeCustomerObj]);

  const activeContractPrices = (activeCustomerObj as any)?.specialContractPrices as
    | Record<string, number>
    | undefined;

  const cartLines: CartLine[] = useMemo(
    () =>
      cart
        .map<CartLine | null>((line) => {
          const product =
            products.find((item) => item.id === line.productId) ||
            initialProducts.find((item) => item.id === line.productId);
          if (!product) return null;
          const resolved = resolvePosUnitPrice(
            product,
            priceTier,
            line.quantity,
            activeContractPrices,
            managerOverride
          );
          return {
            product,
            quantity: line.quantity,
            unitPrice: resolved.unitPrice,
            priceSource: resolved.priceSource,
            belowMinWholesaleQty: resolved.belowMinWholesaleQty,
            minWholesaleQty: resolved.minWholesaleQty,
          };
        })
        .filter((line): line is CartLine => line !== null),
    [cart, products, priceTier, activeContractPrices, managerOverride],
  );

  const totalCartItems = useMemo(
    () => cart.reduce((sum, line) => sum + line.quantity, 0),
    [cart],
  );

  const subtotal = cartLines.reduce(
    (sum, line) => sum + (line.unitPrice ?? line.product.sellingPrice) * line.quantity,
    0,
  );
  const discountAmount =
    discountMode === "percent"
      ? subtotal * (discountValue / 100)
      : Math.min(discountValue, subtotal);
  const appliedSpecialDiscount = managerOverride ? Math.min(specialDiscount, Math.max(subtotal - discountAmount, 0)) : 0;
  const taxableAmount = Math.max(subtotal - discountAmount - appliedSpecialDiscount, 0);
  const vatAmount = taxableAmount * (vatPercent / 100);
  const grandTotal = taxableAmount + vatAmount;
  const amountReceivedNumber = Number.parseFloat(amountReceived) || 0;
  const change = amountReceivedNumber - grandTotal;

  function showToast(msg: string) {
    setToastMessage(msg);
  }

  function handleAddProduct(productId: string) {
    const product = products.find((item) => item.id === productId);
    if (!product) return;

    if (product.stock <= 0) {
      setActionMessage({ type: "error", text: `"${product.name}" is out of stock.` });
      showToast(`⚠️ "${product.name}" is out of stock.`);
      return;
    }

    setCart((current) => {
      const existing = current.find((line) => line.productId === productId);
      if (existing) {
        if (existing.quantity >= product.stock) {
          setActionMessage({
            type: "error",
            text: `Cannot add more "${product.name}". Max stock (${product.stock}) reached.`,
          });
          showToast(`⚠️ Max stock reached for "${product.name}".`);
          return current;
        }

        const newQty = existing.quantity + 1;
        setActionMessage({
          type: "success",
          text: `"${product.name}" quantity increased to ${newQty}.`,
        });
        showToast(`✓ "${product.name}" quantity: ${newQty}`);

        return current.map((line) =>
          line.productId === productId ? { ...line, quantity: newQty } : line,
        );
      }

      setActionMessage({
        type: "success",
        text: `Added "${product.name}" (${formatCurrency(product.sellingPrice)}) to sale.`,
      });
      showToast(`✓ Added "${product.name}" to sale!`);

      return [...current, { productId, quantity: 1 }];
    });
  }

  function handleIncrease(productId: string) {
    const product = products.find((item) => item.id === productId);
    if (!product) return;

    setCart((current) => {
      const existing = current.find((line) => line.productId === productId);
      if (existing && existing.quantity >= product.stock) {
        setActionMessage({
          type: "error",
          text: `Max stock (${product.stock}) reached for "${product.name}".`,
        });
        showToast(`⚠️ Max stock reached for "${product.name}".`);
        return current;
      }

      showToast(`✓ "${product.name}" quantity increased.`);
      return current.map((line) =>
        line.productId === productId ? { ...line, quantity: line.quantity + 1 } : line,
      );
    });
  }

  function handleDecrease(productId: string) {
    setCart((current) =>
      current
        .map((line) =>
          line.productId === productId ? { ...line, quantity: line.quantity - 1 } : line,
        )
        .filter((line) => line.quantity > 0),
    );
  }

  function handleRemove(productId: string) {
    const product = products.find((item) => item.id === productId);
    setCart((current) => current.filter((line) => line.productId !== productId));
    if (product) {
      showToast(`Removed "${product.name}" from sale.`);
    }
  }

  function handleClearAll() {
    if (cart.length === 0) return;
    setIsClearCartModalOpen(true);
  }

  function confirmClearAll() {
    setCart([]);
    setDiscountValue(0);
    setSpecialDiscount(0);
    setVatPercent(0);
    setAmountReceived("");
    setNote("");
    setIsClearCartModalOpen(false);
    setActionMessage({ type: "success", text: "Cart cleared." });
    showToast("Cart cleared.");
  }

  function handleLoadDemoCart() {
    setCart(initialCartLines);
    setActionMessage({ type: "success", text: "Demo cart items loaded." });
    showToast("Loaded demo cart items.");
  }

  function handleResetFilters() {
    setActiveCategory("all");
    setSearchQuery("");
    setSelectedBrand("all");
    setStockFilter("all");
    setSortBy("default");
  }

  function handleOpenAddCustomerModal(initialName?: string) {
    setNewCustomerInitialName(initialName?.trim() ?? "");
    setIsAddCustomerModalOpen(true);
  }

  function handleQuickAddCustomer(name: string) {
    const trimmed = name.trim();
    if (!trimmed) return;
    const cid = getNextCustomerId();
    const newCustomer: Customer = {
      id: `cus-${Date.now()}`,
      customerId: cid,
      name: trimmed,
      type: "Regular Customer",
      group: "Retailer",
    };
    addStoredCustomer({
      id: newCustomer.id,
      customerId: newCustomer.customerId || cid,
      name: newCustomer.name,
      type: "Regular Customer",
      contactPerson: newCustomer.name,
      phone: "N/A",
      email: `${trimmed.toLowerCase().replace(/[^a-z0-9]/g, "")}@example.com`,
      group: "Retailer",
      location: "Dhaka",
      totalPurchase: 0,
      lastPurchaseDateISO: new Date().toISOString().split("T")[0],
      lastPurchase: "Never",
      status: "Active",
      avatarInitial: trimmed.charAt(0).toUpperCase() || "C",
      avatarClassName: "bg-blue-100 text-blue-700",
    });
    setCustomers((current) => [newCustomer, ...current]);
    setCustomerId(newCustomer.id);
    setActionMessage({
      type: "success",
      text: `Customer "${trimmed}" created and selected for sale!`,
    });
    showToast(`Customer "${trimmed}" selected.`);
  }

  function handleAddCustomer(customer: Customer) {
    const cid = customer.customerId || getNextCustomerId();
    addStoredCustomer({
      id: customer.id,
      customerId: cid,
      name: customer.name,
      type: (customer.type as any) || "Retail Customer",
      contactPerson: customer.name,
      phone: customer.phone || "N/A",
      email: `${customer.name.toLowerCase().replace(/[^a-z0-9]/g, "")}@example.com`,
      group: (customer.group as any) || "Retailer",
      location: customer.location || "Dhaka",
      totalPurchase: 0,
      lastPurchaseDateISO: new Date().toISOString().split("T")[0],
      lastPurchase: "Never",
      status: "Active",
      avatarInitial: customer.name.charAt(0).toUpperCase() || "C",
      avatarClassName: "bg-blue-100 text-blue-700",
    });
    setCustomers((current) => [customer, ...current]);
    setCustomerId(customer.id);
    setActionMessage({
      type: "success",
      text: `Customer "${customer.name}" added and selected for sale!`,
    });
    showToast(`Customer "${customer.name}" selected.`);
  }

  function handleScanClick() {
    setIsBarcodeModalOpen(true);
  }

  function handleSaveNewProduct(newProduct: Product) {
    const updated = [newProduct, ...products];
    setProducts(updated);
    saveStoredProducts(updated);

    setActionMessage({
      type: "success",
      text: `Product "${newProduct.name}" (${newProduct.code}) added to POS catalog!`,
    });
    showToast(`Added ${newProduct.name} to POS.`);
  }

  function handleSelectCustomer(newCustomerId: string) {
    setCustomerId(newCustomerId);
    const cust = customers.find((c) => c.id === newCustomerId);
    if (cust && cust.id !== "walk-in") {
      setWalkinName(cust.name);
      setWalkinPhone(cust.phone || "");
    } else {
      setWalkinName("");
      setWalkinPhone("");
    }
  }

  function handleCompleteSale() {
    if (cartLines.length === 0) {
      setActionMessage({ type: "error", text: "Cart is empty. Add products to complete sale." });
      return;
    }

    const activeCustomer = customers.find((c) => c.id === customerId);
    const finalCustomerName =
      walkinName.trim() ||
      (activeCustomer && activeCustomer.id !== "walk-in" ? activeCustomer.name : "Walk-in Customer");
    const finalCustomerPhone = walkinPhone.trim() || (activeCustomer?.phone ?? "");
    const customerLabel = finalCustomerName ? ` (${finalCustomerName})` : "";

    // 1. Deduct stock from products catalog and save
    const soldQtyMap = new Map<string, number>();
    for (const item of cartLines) {
      soldQtyMap.set(item.product.id, (soldQtyMap.get(item.product.id) || 0) + item.quantity);
    }

    const updatedCatalog = products.map((prod) => {
      const soldQty = soldQtyMap.get(prod.id);
      if (soldQty && soldQty > 0) {
        return {
          ...prod,
          stock: Math.max(0, prod.stock - soldQty),
        };
      }
      return prod;
    });

    setProducts(updatedCatalog);
    saveStoredProducts(updatedCatalog);

    // 2. Generate Next Invoice Number & Serial safely from highest existing invoice
    const storedInvoices = getStoredSalesInvoices();
    let maxInvNum = 125;
    for (const inv of storedInvoices) {
      const match = (inv.invoiceNo || "").match(/\d+/);
      const parsed = match ? parseInt(match[0], 10) : 0;
      if (parsed > maxInvNum) maxInvNum = parsed;
      if ((inv.serial || 0) > maxInvNum) maxInvNum = inv.serial;
    }
    const nextSerial = maxInvNum + 1;
    const nextInvoiceNo = `SL-${String(nextSerial).padStart(6, "0")}`;

    // 3. Create invoice line items
    const invoiceLines: SalesInvoiceLineItem[] = cartLines.map((line, idx) => ({
      id: `${nextInvoiceNo}-${idx + 1}`,
      product: line.product,
      quantity: line.quantity,
      unitPrice: line.unitPrice ?? line.product.sellingPrice,
      discount: 0,
    }));

    // 4. Determine advance deduction, paid and due
    const customerAdvance = (activeCustomer as any)?.advanceBalance || 0;
    const advanceDeducted = useAdvanceBalance ? Math.min(customerAdvance, Math.round(grandTotal)) : 0;
    const netBillToPay = Math.max(0, Math.round(grandTotal) - advanceDeducted);

    let cashPaid = 0;
    if (paymentMethod === "due") {
      const received = amountReceived.trim() !== "" ? amountReceivedNumber : 0;
      if (received > 0 && received < netBillToPay) {
        cashPaid = Math.round(received);
      } else if (received >= netBillToPay) {
        cashPaid = netBillToPay;
      }
    } else {
      if (amountReceived.trim() !== "") {
        if (amountReceivedNumber < netBillToPay) {
          cashPaid = Math.max(0, Math.round(amountReceivedNumber));
        } else {
          cashPaid = netBillToPay;
        }
      } else {
        cashPaid = netBillToPay;
      }
    }

    const finalPaid = advanceDeducted + cashPaid;
    const finalDue = Math.max(0, Math.round(grandTotal) - finalPaid);
    const orderStatus: "Paid" | "Due" = finalDue > 0 ? "Due" : "Paid";

    const now = new Date();
    const resolvedChannel =
      priceTier === "dealer" ? "Dealer" : priceTier === "wholesale" ? "Wholesale" : "Retail";
    const newInvoice: SalesInvoice = {
      id: `sl-${Date.now()}`,
      serial: nextSerial,
      invoiceNo: nextInvoiceNo,
      dateISO: now.toISOString().slice(0, 10),
      date: now.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
      time: now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true }),
      customer: finalCustomerName,
      customerPhone: finalCustomerPhone || undefined,
      customerType: activeCustomer?.type || "Retail Customer",
      salesChannel: resolvedChannel,
      salesman: "Counter Staff",
      items: totalCartItems,
      totalAmount: Math.round(grandTotal),
      paid: finalPaid,
      due: finalDue,
      discountAmount: Math.round(discountAmount),
      specialDiscount: Math.round(appliedSpecialDiscount),
      managerOverride,
      taxAmount: Math.round(vatAmount),
      paymentMethod,
      status: orderStatus,
      notes: note.trim() || undefined,
      lines: invoiceLines,
    };

    // 5. Automatically record sale into Sales Table storage
    addStoredSalesInvoice(newInvoice);

    // Deduct used advance from customer wallet
    if (advanceDeducted > 0 && activeCustomer && activeCustomer.id !== "walk-in") {
      const remainingCustAdvance = Math.max(0, customerAdvance - advanceDeducted);
      const updatedCust = {
        ...activeCustomer,
        advanceBalance: remainingCustAdvance,
      };
      updateStoredCustomer(updatedCust as any);

      const recs = loadStoredReceivables();
      const matchRec = recs.find(
        (r) =>
          r.customerCode.toLowerCase() === (activeCustomer.customerId || activeCustomer.id).toLowerCase() ||
          r.id.toLowerCase() === activeCustomer.id.toLowerCase()
      );
      if (matchRec) {
        updateStoredReceivable({
          ...matchRec,
          advanceBalance: remainingCustAdvance,
        });
      }
    }

    // Synchronize Cash Book Inflow in accounts.ts for cash/bank portions
    if (cashPaid > 0 && paymentMethod !== "due") {
      const accountName =
        paymentMethod === "cash"
          ? "Cash in Hand (Counter Drawer)"
          : paymentMethod === "bkash"
          ? "bKash Merchant (01712-345678)"
          : paymentMethod === "nagad"
          ? "Nagad Business (01812-987654)"
          : "City Bank (A/C: 1102938475)";

      recordFinancialTransaction({
        type: "Inflow",
        category: "Sales Revenue",
        accountName,
        description: `Counter POS sale ${nextInvoiceNo} (${finalCustomerName})${
          advanceDeducted > 0 ? ` [৳${advanceDeducted} from Advance]` : ""
        }`,
        amount: cashPaid,
        referenceNo: nextInvoiceNo,
        dateISO: now.toISOString().slice(0, 10),
      });
    }

    // 6. Automatically record/update customer in Customer Management table (/customers)
    if (finalCustomerName) {
      recordCustomerSale(finalCustomerName, finalCustomerPhone, grandTotal);
    }

    // 7. If there is a due amount → upsert into Receivables table
    if (finalDue > 0) {
      const todayISO = now.toISOString().slice(0, 10);
      const todayLabel = now.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

      const customerNameToTrack = finalCustomerName;
      const customerPhoneToTrack = finalCustomerPhone || "N/A";

      // Find existing receivable for this customer (to accumulate totals)
      const existingRecs = loadStoredReceivables();
      const existingRec = existingRecs.find(
        (r) => r.customerName.toLowerCase() === customerNameToTrack.toLowerCase()
      );

      const prevTotalSales  = existingRec?.totalSales  ?? 0;
      const prevPaid        = existingRec?.paidAmount   ?? 0;
      const prevDue         = existingRec?.dueAmount    ?? 0;
      const prevInvoices    = existingRec?.totalInvoices ?? 0;

      const newTotalSales = prevTotalSales + Math.round(grandTotal);
      const newPaid       = prevPaid + finalPaid;
      const newDue        = prevDue + finalDue;

      // Aging: days since this invoice's due (start from today since it's new)
      const agingDays = 0;
      const status: "Current" | "Due Soon" | "Overdue" | "Critical" =
        agingDays === 0   ? "Current"
        : agingDays <= 14 ? "Due Soon"
        : agingDays <= 30 ? "Overdue"
        : "Critical";

      const receivableId = existingRec?.id ?? `rec-pos-${Date.now()}`;
      const customerCode =
        existingRec?.customerCode ??
        (activeCustomer && activeCustomer.id !== "walk-in"
          ? (activeCustomer.customerId || activeCustomer.id)
          : `CUS-${Date.now().toString().slice(-4)}`);

      addStoredReceivable({
        id: receivableId,
        customerCode,
        customerName: customerNameToTrack,
        contactPerson: customerNameToTrack,
        phone: customerPhoneToTrack,
        totalSales: newTotalSales,
        paidAmount: newPaid,
        dueAmount: newDue,
        agingDays,
        lastPaymentDateISO: finalPaid > 0 ? todayISO : (existingRec?.lastPaymentDateISO ?? todayISO),
        lastPaymentDate:   finalPaid > 0 ? todayLabel : (existingRec?.lastPaymentDate ?? todayLabel),
        status,
        totalInvoices: prevInvoices + 1,
      });
    }

    // 6. Auto-show the invoice modal immediately after sale
    setCompletedInvoice(newInvoice);
    setCompletedLines(invoiceLines);

    setActionMessage({
      type: "success",
      text: `Sale completed! Invoice ${nextInvoiceNo} (${formatCurrency(grandTotal)}) saved to Sales List table${customerLabel}.`,
    });

    localStorage.removeItem("pos_autosaved_draft");
    setRecoveredDraft(null);

    setCart([]);
    setDiscountValue(0);
    setVatPercent(0);
    setAmountReceived("");
    setNote("");
    setWalkinName("");
    setWalkinPhone("");
    setCustomerId("walk-in");
    setUseAdvanceBalance(false);
  }

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "F2") {
        event.preventDefault();
        handleCompleteSale();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cartLines, paymentMethod, amountReceivedNumber, grandTotal, walkinName, walkinPhone, customerId]);

  const selectedCustomer = customers.find((c) => c.id === customerId);
  const selectedCustomerAdvance = selectedCustomer ? ((selectedCustomer as any).advanceBalance || 0) : 0;
  const currentAdvanceDeduction = useAdvanceBalance ? Math.min(selectedCustomerAdvance, Math.round(grandTotal)) : 0;

  function scrollToCart() {
    const el = document.getElementById("pos-cart-panel");
    el?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <div className="relative flex flex-col gap-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-2xl bg-slate-900/95 px-5 py-3 text-sm font-semibold text-white shadow-2xl backdrop-blur transition animate-in fade-in slide-in-from-bottom-5">
          <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" strokeWidth={2.5} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* POS Header with Customer Picker */}
      <PosPageHeader
        customers={customers}
        customerId={customerId}
        onSelectCustomer={handleSelectCustomer}
        onAddNewCustomerClick={handleOpenAddCustomerModal}
        onQuickAddCustomer={handleQuickAddCustomer}
        priceTier={priceTier}
        onPriceTierChange={setPriceTier}
        managerOverride={managerOverride}
        onRequestManagerUnlock={() => {
          if (managerOverride) {
            setManagerOverride(false);
            setSpecialDiscount(0);
            showToast("Manager Override disabled.");
          } else {
            setManagerPinInput("");
            setManagerPinError("");
            setIsManagerPinModalOpen(true);
          }
        }}
      />

      {/* Power Outage / Crash Recovery Alert Banner (Challenge 4) */}
      {recoveredDraft && cart.length === 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/90 p-3.5 px-4 shadow-sm backdrop-blur">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white shadow-sm font-bold text-base">
              ⚡
            </span>
            <div>
              <p className="text-sm font-bold text-amber-950">
                Unfinished Sale Detected (Crash / Outage Recovery)
              </p>
              <p className="text-xs text-amber-700">
                Found {recoveredDraft.cart.length} item(s) saved from your previous session at {recoveredDraft.time || "recent session"}.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setCart(recoveredDraft.cart);
                if (recoveredDraft.customerId) setCustomerId(recoveredDraft.customerId);
                if (recoveredDraft.walkinName) setWalkinName(recoveredDraft.walkinName);
                if (recoveredDraft.walkinPhone) setWalkinPhone(recoveredDraft.walkinPhone);
                setRecoveredDraft(null);
                showToast("✓ Unfinished sale cart restored!");
              }}
              className="rounded-xl bg-amber-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-amber-700 transition cursor-pointer"
            >
              Restore Cart
            </button>
            <button
              type="button"
              onClick={() => {
                localStorage.removeItem("pos_autosaved_draft");
                setRecoveredDraft(null);
                showToast("Unfinished draft discarded.");
              }}
              className="rounded-xl border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 transition cursor-pointer"
            >
              Discard
            </button>
          </div>
        </div>
      )}

      {/* Main Grid: Responsive lg:grid-cols-12 keeps Cart side-by-side on all desktop/laptop screens */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-7 xl:col-span-8">
          <ProductCatalogPanel
            products={filteredProducts}
            totalProductsCount={products.length}
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedBrand={selectedBrand}
            onBrandChange={setSelectedBrand}
            stockFilter={stockFilter}
            onStockFilterChange={setStockFilter}
            sortBy={sortBy}
            onSortByChange={setSortBy}
            onResetFilters={handleResetFilters}
            onScanClick={handleScanClick}
            onAddNewProductClick={() => setIsAddProductModalOpen(true)}
            onAddProduct={handleAddProduct}
            onIncreaseProduct={handleIncrease}
            onDecreaseProduct={handleDecrease}
            cartMap={cartMap}
            getProductDisplayPrice={(product) => {
              const qty = cartMap[product.id] || 0;
              const resolved = resolvePosUnitPrice(
                product,
                priceTier,
                qty > 0 ? qty : priceTier === "wholesale" ? (product.minWholesaleQty || 10) : 1,
                activeContractPrices,
                managerOverride
              );
              const badge =
                resolved.priceSource === "contract"
                  ? "Contract"
                  : resolved.priceSource === "dealer"
                  ? "Dealer"
                  : resolved.priceSource === "wholesale"
                  ? "Wholesale"
                  : undefined;
              return { price: resolved.unitPrice, badge };
            }}
          />
        </div>

        <div className="lg:sticky lg:top-4 lg:col-span-5 xl:col-span-4">
          <CartPanel
            cartLines={cartLines}
            customerName={selectedCustomer?.name}
            onIncrease={handleIncrease}
            onDecrease={handleDecrease}
            onRemove={handleRemove}
            onClearAll={handleClearAll}
            onLoadDemoItems={handleLoadDemoCart}
            discountValue={discountValue}
            discountMode={discountMode}
            onDiscountValueChange={setDiscountValue}
            onToggleDiscountMode={() =>
              setDiscountMode((current) => (current === "percent" ? "flat" : "percent"))
            }
            vatPercent={vatPercent}
            onVatPercentChange={setVatPercent}
            paymentMethod={paymentMethod}
            onPaymentMethodChange={setPaymentMethod}
            amountReceived={amountReceived}
            onAmountReceivedChange={setAmountReceived}
            note={note}
            onNoteChange={setNote}
            walkinName={walkinName}
            walkinPhone={walkinPhone}
            onWalkinNameChange={setWalkinName}
            onWalkinPhoneChange={setWalkinPhone}
            onCompleteSale={handleCompleteSale}
            actionMessage={actionMessage}
            subtotal={subtotal}
            discountAmount={discountAmount}
            vatAmount={vatAmount}
            grandTotal={grandTotal}
            change={change}
            customerAdvanceBalance={selectedCustomerAdvance}
            useAdvanceBalance={useAdvanceBalance}
            onToggleUseAdvanceBalance={() => setUseAdvanceBalance((v) => !v)}
            advanceDeduction={currentAdvanceDeduction}
            priceTier={priceTier}
            specialDiscount={specialDiscount}
            onSpecialDiscountChange={setSpecialDiscount}
            managerOverride={managerOverride}
            onRequestManagerUnlock={() => {
              setManagerPinInput("");
              setManagerPinError("");
              setIsManagerPinModalOpen(true);
            }}
          />
        </div>
      </div>

      {/* Floating Bottom Cart Bar for Small Screens (< 1024px) */}
      {totalCartItems > 0 && (
        <div className="fixed bottom-4 left-4 right-4 z-40 lg:hidden">
          <button
            type="button"
            onClick={scrollToCart}
            className="flex w-full items-center justify-between rounded-2xl bg-slate-900 px-4 py-3.5 text-white shadow-2xl transition active:scale-[0.99]"
          >
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-600 text-white font-bold text-xs">
                {totalCartItems}
              </span>
              <span className="text-sm font-semibold">Items in Cart</span>
            </div>
            <div className="flex items-center gap-1.5 text-sm font-bold text-emerald-400">
              <span>{formatCurrency(grandTotal)}</span>
              <span className="text-xs text-slate-300 font-normal">· View Cart</span>
              <ChevronRight className="h-4 w-4 text-slate-400" />
            </div>
          </button>
        </div>
      )}

      {/* Barcode Scanner Modal */}
      <PosBarcodeModal
        isOpen={isBarcodeModalOpen}
        onClose={() => setIsBarcodeModalOpen(false)}
        onScanAdd={(productId) => {
          handleAddProduct(productId);
        }}
      />

      {/* Add Customer Modal */}
      <AddCustomerModal
        isOpen={isAddCustomerModalOpen}
        onClose={() => setIsAddCustomerModalOpen(false)}
        onAdd={handleAddCustomer}
        initialName={newCustomerInitialName}
      />

      {/* Add Product Modal — directly adds new parts to POS and database */}
      <AddProductModal
        isOpen={isAddProductModalOpen}
        onClose={() => setIsAddProductModalOpen(false)}
        onSaveProduct={handleSaveNewProduct}
      />

      {/* Auto Invoice Modal — appears immediately after every completed sale */}
      <SaleInvoiceModal
        isOpen={completedInvoice !== null}
        invoice={completedInvoice}
        lines={completedLines}
        onClose={() => {
          setCompletedInvoice(null);
          setCompletedLines([]);
        }}
      />

      {/* Clear Cart Confirmation Modal */}
      {isClearCartModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          onClick={() => setIsClearCartModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="clear-cart-title"
            className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3.5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
                <Trash2 className="h-5 w-5" strokeWidth={2} />
              </span>
              <div>
                <h3 id="clear-cart-title" className="text-base font-bold text-slate-900">
                  Clear Current Sale?
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  This will remove all <span className="font-semibold text-slate-700">{totalCartItems}</span> item(s) and reset discounts from your active cart.
                </p>
              </div>
            </div>
            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setIsClearCartModalOpen(false)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmClearAll}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-rose-700 cursor-pointer"
              >
                Clear All Items
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Manager Override / Special Discount PIN Modal */}
      {isManagerPinModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900">Manager Authorization</h3>
            <p className="mt-1 text-xs text-slate-500">
              Enter Manager PIN (default: <span className="font-mono font-bold text-slate-700">1234</span>) to unlock wholesale min-qty override &amp; special discount.
            </p>
            <input
              type="password"
              value={managerPinInput}
              onChange={(e) => {
                setManagerPinInput(e.target.value);
                setManagerPinError("");
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  if (managerPinInput.trim() === "1234") {
                    setManagerOverride(true);
                    setIsManagerPinModalOpen(false);
                    showToast("Manager Override & Special Discount unlocked!");
                  } else {
                    setManagerPinError("Invalid PIN. Try 1234.");
                  }
                }
              }}
              placeholder="Enter PIN (1234)"
              autoFocus
              className="mt-3 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-mono text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
            {managerPinError && <p className="mt-1 text-xs font-medium text-rose-600">{managerPinError}</p>}
            <div className="mt-4 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsManagerPinModalOpen(false)}
                className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (managerPinInput.trim() === "1234") {
                    setManagerOverride(true);
                    setIsManagerPinModalOpen(false);
                    showToast("Manager Override & Special Discount unlocked!");
                  } else {
                    setManagerPinError("Invalid PIN. Try 1234.");
                  }
                }}
                className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-bold text-white hover:bg-amber-700 cursor-pointer"
              >
                Unlock
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
