import { initialProducts, loadStoredProducts, type Product } from "@/data/products";
import { lastUpdatedByProductId } from "@/data/inventory";

interface CreatedAtEntry {
  date: string;
  time: string;
}

const createdAtByProductId: Record<string, CreatedAtEntry> = {
  "bp-001": { date: "05 Oct 2024", time: "09:15 AM" },
  "of-002": { date: "08 Oct 2024", time: "11:40 AM" },
  "sp-003": { date: "12 Oct 2024", time: "02:20 PM" },
  "cb-004": { date: "15 Oct 2024", time: "10:05 AM" },
  "eo-005": { date: "12 Nov 2024", time: "10:30 AM" },
  "af-006": { date: "18 Oct 2024", time: "03:50 PM" },
  "sa-007": { date: "22 Oct 2024", time: "01:10 PM" },
  "cp-008": { date: "25 Oct 2024", time: "09:45 AM" },
  "lh-009": { date: "29 Oct 2024", time: "04:30 PM" },
  "bd-010": { date: "02 Nov 2024", time: "11:00 AM" },
  "af-011": { date: "06 Nov 2024", time: "02:15 PM" },
  "cs-012": { date: "09 Nov 2024", time: "10:50 AM" },
};

const descriptionByProductId: Record<string, string> = {
  "eo-005": "High performance 4T engine oil for bikes. Provides excellent protection, engine cleanliness and long engine life.",
};

const tagsByProductId: Record<string, string[]> = {
  "eo-005": ["Engine Oil", "4T", "Bike", "Castrol"],
};

const barcodeByProductId: Record<string, string> = {
  "eo-005": "8901234567890",
};

const hsnCodeByProductId: Record<string, string> = {
  "eo-005": "2710.19",
};

function fallbackHsnCode(index: number): string {
  return `87${String(8 + index).padStart(2, "0")}.${String(10 + index * 3).padStart(2, "0")}`;
}

export const supplierByProductId: Record<string, string> = {
  "bp-001": "Valeo Auto Parts",
  "of-002": "Sakura Filters",
  "sp-003": "NGK Spark Plug",
  "cb-004": "Exide Batteries",
  "eo-005": "Castrol Lubricants",
  "af-006": "Sakura Filters",
  "sa-007": "Toyo Motors Ltd.",
  "cp-008": "Mitsuba Parts",
  "lh-009": "Bosch Automotive",
  "bd-010": "Valeo Auto Parts",
  "af-011": "Sakura Filters",
  "cs-012": "Aisin Seiki",
  "lub-001": "Motul Lubricants",
  "lub-002": "Castrol Lubricants",
  "lub-003": "Apex Lubricants & Parts",
  "lub-004": "Yamaha Genuine Parts",
  "lub-005": "Motul Lubricants",
  "acc-001": "Yamaha Genuine Parts",
  "acc-002": "Bosch Automotive",
  "acc-003": "Honda Genuine Spares",
  "acc-004": "Yamaha Genuine Parts",
  "acc-005": "Steelbird Spares",
  "acc-006": "Bosch Automotive",
  "brk-001": "TVS Genuine",
  "brk-002": "Valeo Auto Parts",
};

const warrantyByProductId: Record<string, string> = {
  "cb-004": "12 Months",
  "lh-009": "6 Months",
  "sa-007": "6 Months",
};

const weightKgByProductId: Record<string, number> = {
  "bp-001": 0.6,
  "of-002": 0.3,
  "sp-003": 0.1,
  "cb-004": 9.5,
  "eo-005": 1.0,
  "af-006": 0.4,
  "sa-007": 2.2,
  "cp-008": 0.9,
  "lh-009": 0.3,
  "bd-010": 1.8,
  "af-011": 0.3,
  "cs-012": 0.7,
};

const dimensionsByProductId: Record<string, string> = {
  "bp-001": "12 x 8 x 2 cm",
  "of-002": "8 x 8 x 10 cm",
  "sp-003": "3 x 3 x 6 cm",
  "cb-004": "20 x 13 x 17 cm",
  "eo-005": "10 x 6 x 24 cm",
  "af-006": "15 x 15 x 6 cm",
  "sa-007": "8 x 8 x 35 cm",
  "cp-008": "18 x 18 x 5 cm",
  "lh-009": "9 x 9 x 10 cm",
  "bd-010": "25 x 25 x 3 cm",
  "af-011": "14 x 14 x 5 cm",
  "cs-012": "16 x 16 x 2 cm",
};

function fallbackDescription(product: Product): string {
  return `${product.brand} ${product.name} — genuine quality ${product.category.toLowerCase()} for bikes and automobiles.`;
}

function fallbackTags(product: Product): string[] {
  return [product.category, product.brand, product.unit];
}

function fallbackBarcode(product: Product, index: number): string {
  return `890${String(1000000 + index * 11111).padStart(10, "0")}`;
}

const monthLabels = ["Apr", "May", "Jun", "Jul", "Aug", "Sep"];
const monthlyTrendWeights = [0.55, 0.68, 0.52, 0.78, 0.9, 1];

export interface MonthlySalesPoint {
  month: string;
  units: number;
}

function buildMonthlySales(product: Product): MonthlySalesPoint[] {
  const baseUnits = Math.max(60, product.stock * 4);

  return monthLabels.map((month, index) => ({
    month,
    units: Math.round((baseUnits * monthlyTrendWeights[index]) / 5) * 5,
  }));
}

export type ProductTransactionType = "Stock In" | "Stock Out" | "Adjustment";

export interface ProductTransaction {
  id: string;
  date: string;
  type: ProductTransactionType;
  referenceNo: string;
  quantity: number;
  unitPrice: number;
  user: string;
}

const transactionsByProductId: Record<string, ProductTransaction[]> = {
  "eo-005": [
    { id: "eo-005-tx-1", date: "24 Nov 2024", type: "Stock In", referenceNo: "SI-2024-0018", quantity: 50, unitPrice: 850, user: "Admin" },
    { id: "eo-005-tx-2", date: "20 Nov 2024", type: "Stock Out", referenceNo: "SO-2024-00056", quantity: -10, unitPrice: 850, user: "Admin" },
    { id: "eo-005-tx-3", date: "15 Nov 2024", type: "Adjustment", referenceNo: "ADJ-2024-00012", quantity: 5, unitPrice: 850, user: "Admin" },
    { id: "eo-005-tx-4", date: "10 Nov 2024", type: "Stock In", referenceNo: "SI-2024-0015", quantity: 30, unitPrice: 820, user: "Store Manager" },
    { id: "eo-005-tx-5", date: "05 Nov 2024", type: "Stock Out", referenceNo: "SO-2024-00049", quantity: -8, unitPrice: 820, user: "Sales Executive" },
  ],
};

const transactionUsers = ["Admin", "Store Manager", "Sales Executive"];
const transactionTypeCycle: ProductTransactionType[] = ["Stock In", "Stock Out", "Adjustment", "Stock In"];

function buildTransactions(product: Product, index: number): ProductTransaction[] {
  return transactionTypeCycle.map((type, position) => {
    const quantity =
      type === "Stock Out" ? -(5 + position * 3) : type === "Adjustment" ? 2 + position : 10 + position * 5;
    const date = new Date(2024, 10, 24 - (index + position * 5));
    const prefix = type === "Stock In" ? "SI" : type === "Stock Out" ? "SO" : "ADJ";

    return {
      id: `${product.id}-tx-${position + 1}`,
      date: date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
      type,
      referenceNo: `${prefix}-2024-${String(100 + index * 4 + position).padStart(5, "0")}`,
      quantity,
      unitPrice: product.purchasePrice,
      user: transactionUsers[(index + position) % transactionUsers.length],
    };
  });
}

export interface ProductDetail {
  product: Product;
  barcode: string;
  hsnCode: string;
  description: string;
  tags: string[];
  reservedStock: number;
  availableStock: number;
  maximumStock: number;
  mrp: number;
  weightKg: number;
  dimensions: string;
  location: string;
  supplier: string;
  warranty: string;
  createdAt: CreatedAtEntry;
  updatedAt: CreatedAtEntry;
  monthlySales: MonthlySalesPoint[];
  totalSold: number;
  totalRevenue: number;
  profitPerUnit: number;
  profitMargin: number;
  transactions: ProductTransaction[];
}

export function getProductDetail(code: string): ProductDetail | null {
  const allProducts = typeof window !== "undefined" ? loadStoredProducts() : initialProducts;
  let index = allProducts.findIndex((item) => item.code.toLowerCase() === code.toLowerCase());
  let product = index !== -1 ? allProducts[index] : null;

  if (!product) {
    index = initialProducts.findIndex((item) => item.code.toLowerCase() === code.toLowerCase());
    if (index === -1) return null;
    product = initialProducts[index];
  }
  const reservedStock = Math.min(product.stock, Math.max(0, Math.round(product.stock * 0.08)));
  const availableStock = product.stock - reservedStock;
  const maximumStock = Math.max(product.stock * 3, product.reorderLevel * 20);
  const monthlySales = buildMonthlySales(product);
  const totalSold = monthlySales.reduce((sum, point) => sum + point.units, 0);
  const totalRevenue = totalSold * product.sellingPrice;
  const profitPerUnit = product.sellingPrice - product.purchasePrice;
  const profitMargin = product.sellingPrice > 0 ? (profitPerUnit / product.sellingPrice) * 100 : 0;
  const mrp = Math.round((product.sellingPrice * 1.06) / 5) * 5;

  return {
    product,
    barcode: product.barcode ?? barcodeByProductId[product.id] ?? fallbackBarcode(product, index),
    hsnCode: hsnCodeByProductId[product.id] ?? fallbackHsnCode(index),
    description: product.description ?? descriptionByProductId[product.id] ?? fallbackDescription(product),
    tags: product.tags ?? tagsByProductId[product.id] ?? fallbackTags(product),
    reservedStock,
    availableStock,
    maximumStock,
    mrp,
    weightKg: weightKgByProductId[product.id] ?? 0.5,
    dimensions: dimensionsByProductId[product.id] ?? "10 x 10 x 10 cm",
    location: `Aisle ${1 + (index % 4)}, Shelf ${1 + (index % 3)}`,
    supplier: supplierByProductId[product.id] ?? "RFL Auto Parts",
    warranty: warrantyByProductId[product.id] ?? "N/A",
    createdAt: createdAtByProductId[product.id] ?? { date: "01 Oct 2024", time: "09:00 AM" },
    updatedAt: lastUpdatedByProductId[product.id] ?? { dateISO: "", date: "19 Nov 2024", time: "12:00 PM" },
    monthlySales,
    totalSold,
    totalRevenue,
    profitPerUnit,
    profitMargin,
    transactions: transactionsByProductId[product.id] ?? buildTransactions(product, index),
  };
}
