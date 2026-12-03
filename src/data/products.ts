import type { LucideIcon } from "lucide-react";
import {
  AlertTriangle,
  BatteryFull,
  Box,
  Cog,
  Component,
  Disc,
  Disc3,
  Droplet,
  Lightbulb,
  PackageCheck,
  PackageX,
  Settings2,
  Shield,
  ShieldAlert,
  Smartphone,
  Wind,
  Zap,
} from "lucide-react";
import type { Trend } from "@/lib/trend";
import { formatNumber } from "@/lib/currency";

export type ProductCategory =
  | "Bike Parts"
  | "Automobile Parts"
  | "Engine Parts"
  | "Electrical Parts"
  | "Body Parts"
  | "Lubricants"
  | "Accessories"
  | "Brake Parts";

export const productCategories: ProductCategory[] = [
  "Bike Parts",
  "Automobile Parts",
  "Engine Parts",
  "Electrical Parts",
  "Body Parts",
  "Lubricants",
  "Accessories",
  "Brake Parts",
];

export type ProductType = "Bike Parts" | "Automobile Parts";

export const productTypes: ProductType[] = ["Bike Parts", "Automobile Parts"];

export const productBrands = [
  "Yamaha",
  "Honda",
  "NGK",
  "Exide",
  "Mobil",
  "Denso",
  "KYB",
  "TVS",
  "Bosch",
  "Suzuki",
  "Motul",
  "Castrol",
  "Steelbird",
] as const;

export type ProductBrand = (typeof productBrands)[number];

export type ProductStatus = "Active" | "Draft" | "Inactive";

export const productStatuses: ProductStatus[] = ["Active", "Draft", "Inactive"];

export type ProductUnit = "pcs" | "set" | "Liter (L)";

export interface Product {
  id: string;
  name: string;
  code: string;
  category: ProductCategory;
  brand: ProductBrand;
  purchasePrice: number;
  sellingPrice: number;
  wholesalePrice?: number;
  dealerPrice?: number;
  minWholesaleQty?: number;
  stock: number;
  reorderLevel: number;
  unit: ProductUnit;
  status: ProductStatus;
  icon: LucideIcon;
  iconClassName: string;
  productType?: ProductType;
  barcode?: string;
  description?: string;
  tags?: string[];
  warehouse?: string;
}

export function getEffectiveWholesalePrice(product: Product): number {
  return product.wholesalePrice && product.wholesalePrice > 0
    ? product.wholesalePrice
    : Math.max(Math.round(product.sellingPrice * 0.88), product.purchasePrice);
}

export function getEffectiveDealerPrice(product: Product): number {
  return product.dealerPrice && product.dealerPrice > 0
    ? product.dealerPrice
    : Math.max(Math.round(product.sellingPrice * 0.80), product.purchasePrice);
}

export function getEffectiveMinWholesaleQty(product: Product): number {
  return product.minWholesaleQty && product.minWholesaleQty > 0 ? product.minWholesaleQty : 10;
}

export interface ResolvedPosPrice {
  unitPrice: number;
  priceSource: "contract" | "dealer" | "wholesale" | "retail";
  belowMinWholesaleQty: boolean;
  minWholesaleQty: number;
}

export function resolvePosUnitPrice(
  product: Product,
  priceTier: "retail" | "wholesale" | "dealer",
  quantity: number,
  specialContractPrices?: Record<string, number>,
  managerOverride = false
): ResolvedPosPrice {
  const minQty = getEffectiveMinWholesaleQty(product);
  const contractPrice = specialContractPrices?.[product.id];
  if (contractPrice && contractPrice > 0) {
    return {
      unitPrice: contractPrice,
      priceSource: "contract",
      belowMinWholesaleQty: false,
      minWholesaleQty: minQty,
    };
  }
  if (priceTier === "dealer") {
    return {
      unitPrice: getEffectiveDealerPrice(product),
      priceSource: "dealer",
      belowMinWholesaleQty: false,
      minWholesaleQty: minQty,
    };
  }
  if (priceTier === "wholesale") {
    const meetsMin = quantity >= minQty;
    if (meetsMin || managerOverride) {
      return {
        unitPrice: getEffectiveWholesalePrice(product),
        priceSource: "wholesale",
        belowMinWholesaleQty: !meetsMin,
        minWholesaleQty: minQty,
      };
    }
    return {
      unitPrice: product.sellingPrice,
      priceSource: "retail",
      belowMinWholesaleQty: true,
      minWholesaleQty: minQty,
    };
  }
  return {
    unitPrice: product.sellingPrice,
    priceSource: "retail",
    belowMinWholesaleQty: false,
    minWholesaleQty: minQty,
  };
}

export const initialProducts: Product[] = [
  {
    id: "bp-001",
    name: "Brake Pad (Front)",
    code: "BP-001",
    category: "Bike Parts",
    brand: "Yamaha",
    purchasePrice: 500,
    sellingPrice: 800,
    wholesalePrice: 700,
    dealerPrice: 650,
    minWholesaleQty: 10,
    stock: 25,
    reorderLevel: 10,
    unit: "pcs",
    status: "Active",
    warehouse: "Main Warehouse",
    icon: Disc,
    iconClassName: "bg-slate-100 text-slate-600",
  },
  {
    id: "of-002",
    name: "Oil Filter",
    code: "OF-002",
    category: "Bike Parts",
    brand: "Honda",
    purchasePrice: 320,
    sellingPrice: 480,
    wholesalePrice: 420,
    dealerPrice: 385,
    minWholesaleQty: 10,
    stock: 12,
    reorderLevel: 15,
    unit: "pcs",
    status: "Active",
    warehouse: "Main Warehouse",
    icon: Settings2,
    iconClassName: "bg-slate-100 text-slate-600",
  },
  {
    id: "sp-003",
    name: "Spark Plug",
    code: "SP-003",
    category: "Bike Parts",
    brand: "NGK",
    purchasePrice: 250,
    sellingPrice: 400,
    wholesalePrice: 340,
    dealerPrice: 310,
    minWholesaleQty: 12,
    stock: 8,
    reorderLevel: 10,
    unit: "pcs",
    status: "Active",
    warehouse: "Showroom Warehouse",
    icon: Zap,
    iconClassName: "bg-slate-100 text-slate-600",
  },
  {
    id: "cb-004",
    name: "Car Battery 12V",
    code: "CB-004",
    category: "Automobile Parts",
    brand: "Exide",
    purchasePrice: 4500,
    sellingPrice: 5800,
    wholesalePrice: 5250,
    dealerPrice: 4950,
    minWholesaleQty: 5,
    stock: 6,
    reorderLevel: 10,
    unit: "pcs",
    status: "Active",
    warehouse: "Main Warehouse",
    icon: BatteryFull,
    iconClassName: "bg-slate-900 text-white",
  },
  {
    id: "eo-005",
    name: "Engine Oil 1L",
    code: "EO-005",
    category: "Automobile Parts",
    brand: "Mobil",
    purchasePrice: 850,
    sellingPrice: 1200,
    wholesalePrice: 1050,
    dealerPrice: 980,
    minWholesaleQty: 10,
    stock: 30,
    reorderLevel: 10,
    unit: "Liter (L)",
    status: "Active",
    warehouse: "Showroom Warehouse",
    icon: Droplet,
    iconClassName: "bg-slate-900 text-amber-400",
  },
  {
    id: "af-006",
    name: "Air Filter",
    code: "AF-006",
    category: "Engine Parts",
    brand: "Denso",
    purchasePrice: 620,
    sellingPrice: 900,
    wholesalePrice: 790,
    dealerPrice: 730,
    minWholesaleQty: 10,
    stock: 18,
    reorderLevel: 15,
    unit: "pcs",
    status: "Active",
    warehouse: "Main Warehouse",
    icon: Wind,
    iconClassName: "bg-red-50 text-red-500",
  },
  {
    id: "sa-007",
    name: "Shock Absorber",
    code: "SA-007",
    category: "Body Parts",
    brand: "KYB",
    purchasePrice: 1800,
    sellingPrice: 2500,
    wholesalePrice: 2200,
    dealerPrice: 2050,
    minWholesaleQty: 6,
    stock: 4,
    reorderLevel: 10,
    unit: "pcs",
    status: "Active",
    warehouse: "Main Warehouse",
    icon: Cog,
    iconClassName: "bg-amber-50 text-amber-600",
  },
  {
    id: "cp-008",
    name: "Clutch Plate Set",
    code: "CP-008",
    category: "Bike Parts",
    brand: "TVS",
    purchasePrice: 950,
    sellingPrice: 1400,
    wholesalePrice: 1220,
    dealerPrice: 1120,
    minWholesaleQty: 10,
    stock: 20,
    reorderLevel: 10,
    unit: "set",
    status: "Active",
    warehouse: "Showroom Warehouse",
    icon: Disc3,
    iconClassName: "bg-slate-100 text-slate-600",
  },
  {
    id: "lh-009",
    name: "LED Headlight",
    code: "LH-009",
    category: "Electrical Parts",
    brand: "Bosch",
    purchasePrice: 1200,
    sellingPrice: 1800,
    wholesalePrice: 1550,
    dealerPrice: 1420,
    minWholesaleQty: 8,
    stock: 15,
    reorderLevel: 15,
    unit: "pcs",
    status: "Active",
    warehouse: "Main Warehouse",
    icon: Lightbulb,
    iconClassName: "bg-blue-50 text-blue-500",
  },
  {
    id: "bd-010",
    name: "Brake Disc",
    code: "BD-010",
    category: "Bike Parts",
    brand: "Yamaha",
    purchasePrice: 1600,
    sellingPrice: 2300,
    wholesalePrice: 2000,
    dealerPrice: 1850,
    minWholesaleQty: 6,
    stock: 10,
    reorderLevel: 10,
    unit: "pcs",
    status: "Active",
    warehouse: "Main Warehouse",
    icon: Disc,
    iconClassName: "bg-slate-100 text-slate-600",
  },
  {
    id: "af-011",
    name: "Air Filter Element",
    code: "AF-011",
    category: "Engine Parts",
    brand: "Suzuki",
    purchasePrice: 450,
    sellingPrice: 650,
    wholesalePrice: 570,
    dealerPrice: 520,
    minWholesaleQty: 10,
    stock: 28,
    reorderLevel: 15,
    unit: "pcs",
    status: "Active",
    warehouse: "Showroom Warehouse",
    icon: Wind,
    iconClassName: "bg-red-50 text-red-500",
  },
  {
    id: "cs-012",
    name: "Chain Sprocket",
    code: "CS-012",
    category: "Bike Parts",
    brand: "Honda",
    purchasePrice: 1500,
    sellingPrice: 1950,
    wholesalePrice: 1750,
    dealerPrice: 1650,
    minWholesaleQty: 8,
    stock: 7,
    reorderLevel: 10,
    unit: "pcs",
    status: "Active",
    warehouse: "Main Warehouse",
    icon: Component,
    iconClassName: "bg-slate-100 text-slate-600",
  },
  // --- Lubricants ---
  {
    id: "lub-001",
    name: "Motul 7100 4T 10W-40 Synthetic Oil (1L)",
    code: "MO-7100",
    category: "Lubricants",
    brand: "Motul",
    purchasePrice: 1150,
    sellingPrice: 1450,
    wholesalePrice: 1320,
    dealerPrice: 1250,
    minWholesaleQty: 12,
    stock: 45,
    reorderLevel: 15,
    unit: "Liter (L)",
    status: "Active",
    warehouse: "Main Warehouse",
    icon: Droplet,
    iconClassName: "bg-rose-50 text-rose-600",
    productType: "Bike Parts",
  },
  {
    id: "lub-002",
    name: "Castrol Power1 4T 10W-30 Engine Oil (1L)",
    code: "CP-10W30",
    category: "Lubricants",
    brand: "Castrol",
    purchasePrice: 650,
    sellingPrice: 820,
    wholesalePrice: 740,
    dealerPrice: 700,
    minWholesaleQty: 12,
    stock: 38,
    reorderLevel: 12,
    unit: "Liter (L)",
    status: "Active",
    warehouse: "Showroom Warehouse",
    icon: Droplet,
    iconClassName: "bg-emerald-50 text-emerald-600",
    productType: "Bike Parts",
  },
  {
    id: "lub-003",
    name: "Mobil Super 4T 20W-50 Engine Oil (1L)",
    code: "MOB-20W50",
    category: "Lubricants",
    brand: "Mobil",
    purchasePrice: 520,
    sellingPrice: 680,
    wholesalePrice: 600,
    dealerPrice: 565,
    minWholesaleQty: 12,
    stock: 50,
    reorderLevel: 15,
    unit: "Liter (L)",
    status: "Active",
    warehouse: "Main Warehouse",
    icon: Droplet,
    iconClassName: "bg-amber-50 text-amber-600",
    productType: "Bike Parts",
  },
  {
    id: "lub-004",
    name: "Yamalube 4T 10W-40 Premium Oil (1L)",
    code: "YL-10W40",
    category: "Lubricants",
    brand: "Yamaha",
    purchasePrice: 580,
    sellingPrice: 750,
    wholesalePrice: 670,
    dealerPrice: 630,
    minWholesaleQty: 12,
    stock: 32,
    reorderLevel: 10,
    unit: "Liter (L)",
    status: "Active",
    warehouse: "Showroom Warehouse",
    icon: Droplet,
    iconClassName: "bg-blue-50 text-blue-600",
    productType: "Bike Parts",
  },
  {
    id: "lub-005",
    name: "Motul Chain Lube Road C2 Spray (400ml)",
    code: "MO-C2LUBE",
    category: "Lubricants",
    brand: "Motul",
    purchasePrice: 720,
    sellingPrice: 950,
    wholesalePrice: 840,
    dealerPrice: 790,
    minWholesaleQty: 10,
    stock: 24,
    reorderLevel: 8,
    unit: "pcs",
    status: "Active",
    warehouse: "Showroom Warehouse",
    icon: Droplet,
    iconClassName: "bg-indigo-50 text-indigo-600",
    productType: "Bike Parts",
  },
  // --- Accessories ---
  {
    id: "acc-001",
    name: "Pro-Biker Full Finger Riding Gloves (L)",
    code: "PB-GLV-01",
    category: "Accessories",
    brand: "Yamaha",
    purchasePrice: 480,
    sellingPrice: 780,
    wholesalePrice: 650,
    dealerPrice: 580,
    minWholesaleQty: 10,
    stock: 26,
    reorderLevel: 10,
    unit: "set",
    status: "Active",
    warehouse: "Showroom Warehouse",
    icon: Shield,
    iconClassName: "bg-purple-50 text-purple-600",
    productType: "Bike Parts",
  },
  {
    id: "acc-002",
    name: "Waterproof Mobile Holder with USB Charger",
    code: "MH-USB-02",
    category: "Accessories",
    brand: "Bosch",
    purchasePrice: 550,
    sellingPrice: 890,
    wholesalePrice: 740,
    dealerPrice: 670,
    minWholesaleQty: 10,
    stock: 20,
    reorderLevel: 8,
    unit: "pcs",
    status: "Active",
    warehouse: "Showroom Warehouse",
    icon: Smartphone,
    iconClassName: "bg-indigo-50 text-indigo-600",
    productType: "Bike Parts",
  },
  {
    id: "acc-003",
    name: "Anti-Theft Disc Brake Siren Alarm Lock",
    code: "LK-ALM-03",
    category: "Accessories",
    brand: "Honda",
    purchasePrice: 680,
    sellingPrice: 1050,
    wholesalePrice: 880,
    dealerPrice: 800,
    minWholesaleQty: 10,
    stock: 18,
    reorderLevel: 6,
    unit: "pcs",
    status: "Active",
    warehouse: "Main Warehouse",
    icon: ShieldAlert,
    iconClassName: "bg-red-50 text-red-600",
    productType: "Bike Parts",
  },
  {
    id: "acc-004",
    name: "All-Weather Heavy Duty Bike Body Cover",
    code: "BC-CVR-04",
    category: "Accessories",
    brand: "Yamaha",
    purchasePrice: 380,
    sellingPrice: 620,
    wholesalePrice: 510,
    dealerPrice: 460,
    minWholesaleQty: 10,
    stock: 35,
    reorderLevel: 10,
    unit: "pcs",
    status: "Active",
    warehouse: "Main Warehouse",
    icon: Shield,
    iconClassName: "bg-slate-100 text-slate-700",
    productType: "Bike Parts",
  },
  {
    id: "acc-005",
    name: "Steelbird Full-Face Aerodynamic Helmet (L)",
    code: "SB-HLM-05",
    category: "Accessories",
    brand: "Steelbird",
    purchasePrice: 1650,
    sellingPrice: 2200,
    wholesalePrice: 1950,
    dealerPrice: 1820,
    minWholesaleQty: 6,
    stock: 14,
    reorderLevel: 5,
    unit: "pcs",
    status: "Active",
    warehouse: "Showroom Warehouse",
    icon: Shield,
    iconClassName: "bg-amber-50 text-amber-600",
    productType: "Bike Parts",
  },
  {
    id: "acc-006",
    name: "Universal LED Dual-Color Fog Light Set",
    code: "FL-LED-06",
    category: "Accessories",
    brand: "Bosch",
    purchasePrice: 1100,
    sellingPrice: 1650,
    wholesalePrice: 1420,
    dealerPrice: 1300,
    minWholesaleQty: 8,
    stock: 16,
    reorderLevel: 5,
    unit: "set",
    status: "Active",
    warehouse: "Showroom Warehouse",
    icon: Lightbulb,
    iconClassName: "bg-yellow-50 text-yellow-600",
    productType: "Bike Parts",
  },
  // --- Brake Parts ---
  {
    id: "brk-001",
    name: "Ceramic High-Performance Brake Shoes (Rear)",
    code: "BS-007",
    category: "Brake Parts",
    brand: "TVS",
    purchasePrice: 420,
    sellingPrice: 650,
    wholesalePrice: 560,
    dealerPrice: 500,
    minWholesaleQty: 10,
    stock: 22,
    reorderLevel: 8,
    unit: "set",
    status: "Active",
    warehouse: "Main Warehouse",
    icon: Disc,
    iconClassName: "bg-cyan-50 text-cyan-600",
    productType: "Bike Parts",
  },
  {
    id: "brk-002",
    name: "Hydraulic Front Brake Master Cylinder Set",
    code: "MC-008",
    category: "Brake Parts",
    brand: "Yamaha",
    purchasePrice: 1350,
    sellingPrice: 1850,
    wholesalePrice: 1620,
    dealerPrice: 1500,
    minWholesaleQty: 6,
    stock: 12,
    reorderLevel: 5,
    unit: "set",
    status: "Active",
    warehouse: "Showroom Warehouse",
    icon: Disc3,
    iconClassName: "bg-blue-50 text-blue-600",
    productType: "Bike Parts",
  },
];

export const totalProductCount = 1248;
export const productsPerPageOptions = [10, 25, 50, 100];

export type StockTone = "healthy" | "low" | "critical";

export function getStockTone(stock: number): StockTone {
  if (stock < 10) return "critical";
  if (stock < 20) return "low";
  return "healthy";
}

export interface ProductListStat {
  id: string;
  label: string;
  value: string;
  icon: LucideIcon;
  iconClassName: string;
  trend: Trend;
}

export const inStockProductCount = 982;
export const lowStockProductCount = 186;
export const outOfStockProductCount = 80;

export const productListStats: ProductListStat[] = [
  {
    id: "total-products",
    label: "Total Products",
    value: formatNumber(totalProductCount),
    icon: Box,
    iconClassName: "bg-blue-500 text-white",
    trend: { direction: "up", value: "+12%", sentiment: "good" },
  },
  {
    id: "in-stock",
    label: "In Stock",
    value: formatNumber(inStockProductCount),
    icon: PackageCheck,
    iconClassName: "bg-emerald-500 text-white",
    trend: { direction: "up", value: "+8%", sentiment: "good" },
  },
  {
    id: "low-stock",
    label: "Low Stock",
    value: formatNumber(lowStockProductCount),
    icon: AlertTriangle,
    iconClassName: "bg-orange-500 text-white",
    trend: { direction: "up", value: "+12", sentiment: "bad" },
  },
  {
    id: "out-of-stock",
    label: "Out of Stock",
    value: formatNumber(outOfStockProductCount),
    icon: PackageX,
    iconClassName: "bg-rose-500 text-white",
    trend: { direction: "up", value: "+5", sentiment: "bad" },
  },
];

export function getCategoryIcon(category: string): LucideIcon {
  switch (category) {
    case "Lubricants":
      return Droplet;
    case "Electrical Parts":
      return Zap;
    case "Brake Parts":
      return Disc;
    case "Engine Parts":
      return Settings2;
    case "Batteries":
      return BatteryFull;
    case "Body Parts":
      return Shield;
    case "Filters":
      return Wind;
    default:
      return Box;
  }
}

const PRODUCTS_STORAGE_KEY = "erp_products_store";

export function loadStoredProducts(): Product[] {
  if (typeof window === "undefined") return initialProducts;
  try {
    const raw = localStorage.getItem(PRODUCTS_STORAGE_KEY);
    if (!raw) return initialProducts;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return initialProducts;

    // Deduplicate by code and id
    const seenCodes = new Set<string>();
    const seenIds = new Set<string>();
    const deduplicated: Product[] = [];

    for (const item of parsed) {
      const codeKey = (item.code || "").trim().toLowerCase();
      if (item.id && seenIds.has(item.id)) continue;
      if (codeKey && seenCodes.has(codeKey)) continue;

      if (item.id) seenIds.add(item.id);
      if (codeKey) seenCodes.add(codeKey);

      const seedMatch = initialProducts.find(
        (sp) => sp.id === item.id || sp.code.toLowerCase() === codeKey
      );

      deduplicated.push({
        ...item,
        wholesalePrice: item.wholesalePrice ?? seedMatch?.wholesalePrice ?? getEffectiveWholesalePrice(item),
        dealerPrice: item.dealerPrice ?? seedMatch?.dealerPrice ?? getEffectiveDealerPrice(item),
        minWholesaleQty: item.minWholesaleQty ?? seedMatch?.minWholesaleQty ?? 10,
        icon: getCategoryIcon(item.category),
        iconClassName: item.iconClassName || "bg-slate-100 text-slate-600",
      });
    }

    return deduplicated;
  } catch {
    return initialProducts;
  }
}

export function saveStoredProducts(products: Product[]): void {
  if (typeof window === "undefined") return;
  try {
    const serializable = products.map(({ icon, ...rest }) => rest);
    localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(serializable));
    window.dispatchEvent(new CustomEvent("productsUpdated", { detail: products }));
  } catch (err) {
    console.error("Failed to save products:", err);
  }
}

