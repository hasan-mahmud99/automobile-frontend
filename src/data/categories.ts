export interface ProductCategory {
  id: string;
  name: string;
  type: "Bike Parts" | "Automobile Parts" | "Universal / Fluids";
  code: string;
  totalProducts: number;
  stockValue: number;
  status: "Active" | "Inactive";
  description: string;
}

export interface ProductBrand {
  id: string;
  name: string;
  origin: string;
  categoryFocus: string;
  totalProducts: number;
  status: "Active" | "Inactive";
}

export const initialCategories: ProductCategory[] = [
  {
    id: "cat-01",
    name: "Engine & Transmission Parts",
    type: "Bike Parts",
    code: "CAT-ENG",
    totalProducts: 42,
    stockValue: 385000,
    status: "Active",
    description: "Pistons, cylinder blocks, clutch plates, valves, crankshafts",
  },
  {
    id: "cat-02",
    name: "Brake System & Cables",
    type: "Bike Parts",
    code: "CAT-BRK",
    totalProducts: 28,
    stockValue: 142000,
    status: "Active",
    description: "Brake shoes, disc pads, master cylinders, brake oil, levers",
  },
  {
    id: "cat-03",
    name: "Electrical & Lighting",
    type: "Bike Parts",
    code: "CAT-ELE",
    totalProducts: 35,
    stockValue: 198000,
    status: "Active",
    description: "Headlight assemblies, LED bulbs, CDI units, wiring harness, spark plugs",
  },
  {
    id: "cat-04",
    name: "Suspension & Steering",
    type: "Bike Parts",
    code: "CAT-SUS",
    totalProducts: 19,
    stockValue: 165000,
    status: "Active",
    description: "Front fork oil seals, rear shock absorbers, ball racer sets",
  },
  {
    id: "cat-05",
    name: "Automobile Filters & Belts",
    type: "Automobile Parts",
    code: "CAT-AUTO-FLT",
    totalProducts: 31,
    stockValue: 245000,
    status: "Active",
    description: "Car air filters, AC cabin filters, timing belts, fan belts",
  },
  {
    id: "cat-06",
    name: "Automobile Brake & Suspension",
    type: "Automobile Parts",
    code: "CAT-AUTO-BRK",
    totalProducts: 24,
    stockValue: 310000,
    status: "Active",
    description: "Toyota/Nissan brake pads, rotors, tie rod ends, control arms",
  },
  {
    id: "cat-07",
    name: "Engine Oils & Lubricants",
    type: "Universal / Fluids",
    code: "CAT-LUB",
    totalProducts: 16,
    stockValue: 420000,
    status: "Active",
    description: "Mineral, semi-synthetic, fully synthetic 4T/4W engine oils, gear oils",
  },
];

export const initialBrands: ProductBrand[] = [
  {
    id: "br-01",
    name: "Bajaj Genuine Parts",
    origin: "India",
    categoryFocus: "Pulsar, Discover, Platina Bike Spares",
    totalProducts: 48,
    status: "Active",
  },
  {
    id: "br-02",
    name: "Yamaha Genuine Parts (YGP)",
    origin: "Japan / India",
    categoryFocus: "R15, FZ, Fazer, Saluto Spares",
    totalProducts: 36,
    status: "Active",
  },
  {
    id: "br-03",
    name: "Honda Genuine Spares",
    origin: "Japan / India",
    categoryFocus: "CB Shine, Hornet, X-Blade, Dio",
    totalProducts: 29,
    status: "Active",
  },
  {
    id: "br-04",
    name: "TVS Genuine",
    origin: "India",
    categoryFocus: "Apache RTR, Metro, Stryker",
    totalProducts: 22,
    status: "Active",
  },
  {
    id: "br-05",
    name: "Toyota Genuine Parts",
    origin: "Japan",
    categoryFocus: "Corolla, Premio, Allion, Probox",
    totalProducts: 26,
    status: "Active",
  },
  {
    id: "br-06",
    name: "Motul Lubricants",
    origin: "France",
    categoryFocus: "High Performance Motorcycle Oils",
    totalProducts: 14,
    status: "Active",
  },
  {
    id: "br-07",
    name: "NGK Spark Plugs",
    origin: "Japan",
    categoryFocus: "Standard & Iridium Plugs",
    totalProducts: 12,
    status: "Active",
  },
];

const CATEGORIES_STORAGE_KEY = "erp_categories_store";
const BRANDS_STORAGE_KEY = "erp_brands_store";

export function loadStoredCategories(): ProductCategory[] {
  if (typeof window === "undefined") return initialCategories;
  try {
    const raw = localStorage.getItem(CATEGORIES_STORAGE_KEY);
    if (!raw) return initialCategories;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return initialCategories;
    return parsed;
  } catch {
    return initialCategories;
  }
}

export function saveStoredCategories(categories: ProductCategory[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(categories));
  } catch (err) {
    console.error("Failed to save categories:", err);
  }
}

export function loadStoredBrands(): ProductBrand[] {
  if (typeof window === "undefined") return initialBrands;
  try {
    const raw = localStorage.getItem(BRANDS_STORAGE_KEY);
    if (!raw) return initialBrands;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return initialBrands;
    return parsed;
  } catch {
    return initialBrands;
  }
}

export function saveStoredBrands(brands: ProductBrand[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(BRANDS_STORAGE_KEY, JSON.stringify(brands));
  } catch (err) {
    console.error("Failed to save brands:", err);
  }
}

