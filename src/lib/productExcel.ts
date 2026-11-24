import * as XLSX from "xlsx";
import {
  type Product,
  type ProductCategory,
  type ProductBrand,
  type ProductStatus,
  type ProductUnit,
  productCategories,
  productBrands,
  productStatuses,
  getCategoryIcon,
} from "@/data/products";
import { formatCurrency } from "@/lib/currency";

export interface ParsedProductRow {
  rowNumber: number;
  id: string;
  name: string;
  code: string;
  category: ProductCategory;
  brand: ProductBrand;
  purchasePrice: number;
  sellingPrice: number;
  stock: number;
  importedQty?: number;
  reorderLevel: number;
  unit: ProductUnit;
  status: ProductStatus;
  barcode: string;
  description: string;
  warehouse: string;
  isExisting: boolean;
  isValid: boolean;
  validationError?: string;
  existingProduct?: Product;
}

export interface ParsedProductImport {
  fileName: string;
  totalRows: number;
  validRows: ParsedProductRow[];
  invalidRows: ParsedProductRow[];
  newCount: number;
  updateCount: number;
  productsToImport: Product[];
}

/**
 * Standard column headers for the Excel template
 */
export const SAMPLE_EXCEL_HEADERS = [
  "Product Name",
  "SKU / Code",
  "Category",
  "Brand",
  "Purchase Price (৳)",
  "Selling Price (৳)",
  "Stock Quantity",
  "Reorder Level",
  "Unit",
  "Barcode",
  "Status",
  "Description",
  "Warehouse / Location",
];

/**
 * Realistic sample rows for bike & automotive spare parts
 */
export const SAMPLE_PRODUCTS_DATA = [
  [
    "Brake Pad (Front) Ceramic",
    "BP-001",
    "Bike Parts",
    "Yamaha",
    350,
    480,
    45,
    10,
    "pcs",
    "8901234560012",
    "Active",
    "High-friction ceramic front brake pad set for Yamaha FZ/R15",
    "Main Warehouse (Rack A-1)",
  ],
  [
    "Engine Oil 20W-40 4T 1L",
    "LUB-001",
    "Lubricants",
    "Mobil",
    520,
    650,
    80,
    15,
    "Liter (L)",
    "8901234560029",
    "Active",
    "Premium 4-stroke synthetic engine lubricant",
    "Main Warehouse (Shelf C-2)",
  ],
  [
    "Spark Plug Resistor Standard",
    "SP-001",
    "Electrical Parts",
    "NGK",
    140,
    220,
    120,
    20,
    "pcs",
    "8901234560036",
    "Active",
    "Nickel alloy electrode spark plug for smooth ignition",
    "Main Warehouse (Bin E-4)",
  ],
  [
    "Drive Chain & Sprocket Set",
    "CS-001",
    "Engine Parts",
    "Honda",
    1450,
    1950,
    25,
    5,
    "set",
    "8901234560043",
    "Active",
    "Heavy duty 428-132L O-ring gold drive chain and sprocket kit",
    "Main Warehouse (Rack B-3)",
  ],
  [
    "LED Headlight Bulb H4 White",
    "LED-001",
    "Electrical Parts",
    "Bosch",
    480,
    750,
    35,
    8,
    "pcs",
    "8901234560050",
    "Active",
    "6000K crisp white beam, low power consumption",
    "Service Desk",
  ],
  [
    "Tubeless Tyre 100/90-17 55P",
    "TYR-001",
    "Accessories",
    "TVS",
    2400,
    3100,
    18,
    4,
    "pcs",
    "8901234560067",
    "Active",
    "All-weather anti-skid tubeless rear motorcycle tyre",
    "Branch Store",
  ],
  [
    "Disc Brake Rotor 240mm Front",
    "DB-001",
    "Brake Parts",
    "Yamaha",
    950,
    1350,
    22,
    6,
    "pcs",
    "8901234560074",
    "Active",
    "Precision-ground stainless steel ventilated brake disc",
    "Main Warehouse (Rack A-3)",
  ],
  [
    "Maintenance Free Battery 12V 5Ah",
    "BAT-001",
    "Electrical Parts",
    "Exide",
    1850,
    2400,
    30,
    8,
    "pcs",
    "8901234560081",
    "Active",
    "High cranking amp VRLA sealed maintenance-free battery",
    "Main Warehouse (Rack D-1)",
  ],
];

/**
 * Downloads a pre-formatted Excel template (.xlsx) with instructions
 */
export function downloadSampleProductExcel(): void {
  if (typeof window === "undefined") return;

  const wb = XLSX.utils.book_new();

  // 1. Data Sheet
  const sheetData = [SAMPLE_EXCEL_HEADERS, ...SAMPLE_PRODUCTS_DATA];
  const wsData = XLSX.utils.aoa_to_sheet(sheetData);

  // Set friendly column widths
  wsData["!cols"] = [
    { wch: 32 }, // Product Name
    { wch: 15 }, // SKU / Code
    { wch: 20 }, // Category
    { wch: 16 }, // Brand
    { wch: 20 }, // Purchase Price
    { wch: 20 }, // Selling Price
    { wch: 16 }, // Stock Quantity
    { wch: 15 }, // Reorder Level
    { wch: 14 }, // Unit
    { wch: 18 }, // Barcode
    { wch: 14 }, // Status
    { wch: 38 }, // Description
    { wch: 28 }, // Warehouse
  ];

  XLSX.utils.book_append_sheet(wb, wsData, "Products Template");

  // 2. Instructions Sheet
  const instructionsData = [
    ["Automobile Parts ERP - Product Import Guide & Allowed Values"],
    [""],
    ["Column", "Required?", "Accepted Values / Examples", "Notes"],
    [
      "Product Name",
      "YES",
      "e.g. Brake Pad (Front), Engine Oil 20W40",
      "Cannot be empty. Must clearly identify the item.",
    ],
    [
      "SKU / Code",
      "YES (Recommended)",
      "e.g. BP-001, LUB-001, SP-001",
      "Unique item code. If it matches an existing product in the system, that product will be updated.",
    ],
    [
      "Category",
      "YES",
      productCategories.join(", "),
      "Must match one of the system categories, or defaults to 'Bike Parts'.",
    ],
    [
      "Brand",
      "YES",
      productBrands.join(", "),
      "Standard manufacturer or aftermarket brand.",
    ],
    [
      "Purchase Price (৳)",
      "YES",
      "e.g. 350, 520, 1450",
      "Cost / purchase price per unit. Numbers only (symbols stripped).",
    ],
    [
      "Selling Price (৳)",
      "YES",
      "e.g. 480, 650, 1950",
      "Retail / counter selling price. Numbers only.",
    ],
    [
      "Stock Quantity",
      "YES",
      "e.g. 45, 80, 120",
      "Initial available units in inventory.",
    ],
    [
      "Reorder Level",
      "Optional",
      "e.g. 10, 15, 20 (Default: 10)",
      "System triggers low stock warning when inventory reaches this number.",
    ],
    [
      "Unit",
      "Optional",
      "pcs, set, Liter (L)",
      "Unit of measurement. Defaults to 'pcs'.",
    ],
    [
      "Barcode",
      "Optional",
      "e.g. 8901234560012",
      "12 or 13 digit EAN barcode for POS barcode scanner. Generated automatically if blank.",
    ],
    [
      "Status",
      "Optional",
      "Active, Draft, Inactive (Default: Active)",
      "Inactive products won't show in standard POS checkout.",
    ],
    [
      "Description",
      "Optional",
      "Short specification or compatibility notes",
      "Visible in product details dialog.",
    ],
    [
      "Warehouse / Location",
      "Optional",
      "e.g. Main Warehouse, Rack A-1",
      "Storage location for quick stock picking.",
    ],
  ];

  const wsInstructions = XLSX.utils.aoa_to_sheet(instructionsData);
  wsInstructions["!cols"] = [{ wch: 22 }, { wch: 18 }, { wch: 45 }, { wch: 55 }];
  XLSX.utils.book_append_sheet(wb, wsInstructions, "Instructions & Values");

  // Write and trigger download
  const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
  const blob = new Blob([excelBuffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  triggerFileDownload(blob, "product_sample_template.xlsx");
}

/**
 * Downloads a sample CSV file
 */
export function downloadSampleProductCsv(): void {
  if (typeof window === "undefined") return;

  const rows = [SAMPLE_EXCEL_HEADERS, ...SAMPLE_PRODUCTS_DATA];
  const csvContent =
    "\uFEFF" +
    rows
      .map((row) =>
        row
          .map((cell) => {
            const val = cell === null || cell === undefined ? "" : String(cell);
            return `"${val.replace(/"/g, '""')}"`;
          })
          .join(",")
      )
      .join("\r\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  triggerFileDownload(blob, "product_sample_template.csv");
}

/**
 * Exports products list to an Excel (.xlsx) spreadsheet
 */
export function exportProductsToExcel(products: Product[], filename = "products_catalog.xlsx"): void {
  if (typeof window === "undefined" || !products || products.length === 0) return;

  const headers = [
    "#",
    "Product Name",
    "SKU / Code",
    "Category",
    "Brand",
    "Stock Qty",
    "Unit",
    "Purchase Price (৳)",
    "Selling Price (৳)",
    "Total Stock Value (৳)",
    "Reorder Level",
    "Barcode",
    "Status",
    "Warehouse",
  ];

  const rows = products.map((p, idx) => [
    idx + 1,
    p.name,
    p.code,
    p.category,
    p.brand,
    p.stock,
    p.unit || "pcs",
    p.purchasePrice,
    p.sellingPrice,
    p.stock * p.purchasePrice,
    p.reorderLevel,
    p.barcode || "",
    p.status,
    p.warehouse || "Main Warehouse",
  ]);

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet([headers, ...rows]);

  ws["!cols"] = [
    { wch: 6 },
    { wch: 32 },
    { wch: 15 },
    { wch: 18 },
    { wch: 16 },
    { wch: 12 },
    { wch: 10 },
    { wch: 18 },
    { wch: 18 },
    { wch: 20 },
    { wch: 14 },
    { wch: 18 },
    { wch: 12 },
    { wch: 20 },
  ];

  XLSX.utils.book_append_sheet(wb, ws, "Product Catalog");
  const buffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  triggerFileDownload(blob, filename.endsWith(".xlsx") ? filename : `${filename}.xlsx`);
}

/**
 * Parses uploaded Excel (.xlsx, .xls) or CSV file
 */
export async function parseProductFile(
  file: File,
  existingProducts: Product[]
): Promise<ParsedProductImport> {
  const arrayBuffer = await file.arrayBuffer();
  const wb = XLSX.read(arrayBuffer, { type: "array" });

  if (!wb.SheetNames || wb.SheetNames.length === 0) {
    throw new Error("The uploaded Excel workbook contains no sheets.");
  }

  // Use the first sheet
  const firstSheetName = wb.SheetNames[0];
  const worksheet = wb.Sheets[firstSheetName];

  // Convert to array of arrays to inspect headers and rows
  const rawRows: any[][] = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: "" });

  if (rawRows.length < 2) {
    throw new Error("File must contain a header row and at least one data row.");
  }

  const rawHeaders = rawRows[0].map((h) => String(h || "").trim());
  const headerMap = mapHeadersToFields(rawHeaders);

  const existingByCode = new Map<string, Product>();
  const existingByName = new Map<string, Product>();

  existingProducts.forEach((p) => {
    if (p.code) existingByCode.set(p.code.toLowerCase().trim(), p);
    if (p.name) existingByName.set(p.name.toLowerCase().trim(), p);
  });

  const validRows: ParsedProductRow[] = [];
  const invalidRows: ParsedProductRow[] = [];

  for (let i = 1; i < rawRows.length; i++) {
    const row = rawRows[i];
    // Skip empty lines
    if (!row || row.every((c: any) => c === null || c === undefined || String(c).trim() === "")) {
      continue;
    }

    const rowNumber = i + 1;
    const nameVal = getCellValue(row, headerMap.name);
    const codeVal = getCellValue(row, headerMap.code);
    const categoryVal = getCellValue(row, headerMap.category);
    const brandVal = getCellValue(row, headerMap.brand);
    const purchaseVal = getCellValue(row, headerMap.purchasePrice);
    const sellingVal = getCellValue(row, headerMap.sellingPrice);
    const stockVal = getCellValue(row, headerMap.stock);
    const reorderVal = getCellValue(row, headerMap.reorderLevel);
    const unitVal = getCellValue(row, headerMap.unit);
    const barcodeVal = getCellValue(row, headerMap.barcode);
    const statusVal = getCellValue(row, headerMap.status);
    const descVal = getCellValue(row, headerMap.description);
    const warehouseVal = getCellValue(row, headerMap.warehouse);

    // Validation
    const name = String(nameVal || "").trim();
    if (!name) {
      invalidRows.push({
        rowNumber,
        id: `row-${rowNumber}`,
        name: "(Empty Name)",
        code: String(codeVal || "").trim(),
        category: "Bike Parts",
        brand: "Yamaha",
        purchasePrice: 0,
        sellingPrice: 0,
        stock: 0,
        reorderLevel: 10,
        unit: "pcs",
        status: "Active",
        barcode: "",
        description: "",
        warehouse: "Main Warehouse",
        isExisting: false,
        isValid: false,
        validationError: "Product name is required.",
      });
      continue;
    }

    const rawCode = String(codeVal || "").trim();
    const code = rawCode || generateFallbackSku(name, rowNumber);

    // Check existing
    const existing =
      (rawCode && existingByCode.get(rawCode.toLowerCase())) ||
      existingByName.get(name.toLowerCase());

    const id = existing ? existing.id : `prod_imp_${Date.now()}_${i}`;

    const purchasePrice = cleanNumber(purchaseVal, existing?.purchasePrice ?? 0);
    const sellingPrice = cleanNumber(sellingVal, existing?.sellingPrice ?? purchasePrice * 1.3);
    const importedQty = cleanNumber(stockVal, 0);
    const finalStock = existing ? (existing.stock || 0) + importedQty : importedQty;
    const reorderLevel = cleanNumber(reorderVal, existing?.reorderLevel ?? 10);

    const category = normalizeCategory(categoryVal, existing?.category);
    const brand = normalizeBrand(brandVal, existing?.brand);
    const unit = normalizeUnit(unitVal, existing?.unit);
    const status = normalizeStatus(statusVal, existing?.status);
    const barcode = String(barcodeVal || "").trim() || existing?.barcode || generateFallbackBarcode(code, rowNumber);
    const description = String(descVal || "").trim() || existing?.description || "";
    const warehouse = String(warehouseVal || "").trim() || existing?.warehouse || "Main Warehouse";

    // Register this parsed row into maps so subsequent rows in the same spreadsheet accumulate stock
    const accumulatedItem = { id, code, name, stock: finalStock, purchasePrice, sellingPrice };
    if (code) existingByCode.set(code.toLowerCase().trim(), accumulatedItem as any);
    if (name) existingByName.set(name.toLowerCase().trim(), accumulatedItem as any);

    validRows.push({
      rowNumber,
      id,
      name,
      code,
      category,
      brand,
      purchasePrice,
      sellingPrice,
      stock: finalStock,
      importedQty,
      reorderLevel,
      unit,
      status,
      barcode,
      description,
      warehouse,
      isExisting: !!existing,
      isValid: true,
      existingProduct: existing,
    });
  }

  // Deduplicate productsToImport by unique SKU / code (or name)
  const uniqueProductsMap = new Map<string, Product>();
  for (const r of validRows) {
    const key = (r.code || "").trim().toLowerCase() || r.name.trim().toLowerCase();
    uniqueProductsMap.set(key, {
      id: r.id,
      name: r.name,
      code: r.code,
      category: r.category,
      brand: r.brand,
      purchasePrice: r.purchasePrice,
      sellingPrice: r.sellingPrice,
      stock: r.stock,
      reorderLevel: r.reorderLevel,
      unit: r.unit,
      status: r.status,
      barcode: r.barcode,
      description: r.description,
      warehouse: r.warehouse,
      icon: getCategoryIcon(r.category),
      iconClassName: r.existingProduct?.iconClassName || "bg-slate-100 text-slate-700",
    });
  }

  const productsToImport: Product[] = Array.from(uniqueProductsMap.values());
  const updateCount = validRows.filter((r) => r.isExisting).length;
  const newCount = validRows.filter((r) => !r.isExisting).length;

  return {
    fileName: file.name,
    totalRows: validRows.length + invalidRows.length,
    validRows,
    invalidRows,
    newCount,
    updateCount,
    productsToImport,
  };
}

/**
 * Prints or saves a formatted PDF of the product catalog
 */
export function printProductsTablePdf(products: Product[], title = "Product Inventory Report"): void {
  if (typeof window === "undefined" || !products || products.length === 0) return;

  const totalStockUnits = products.reduce((acc, p) => acc + (p.stock || 0), 0);
  const totalPurchaseValue = products.reduce((acc, p) => acc + (p.stock || 0) * (p.purchasePrice || 0), 0);
  const totalRetailValue = products.reduce((acc, p) => acc + (p.stock || 0) * (p.sellingPrice || 0), 0);
  const inStockCount = products.filter((p) => p.stock > 0).length;
  const outOfStockCount = products.filter((p) => p.stock === 0).length;

  const rowsHtml = products
    .map((product, idx) => {
      const isOutOfStock = product.stock === 0;
      const isLowStock = product.stock > 0 && product.stock <= product.reorderLevel;
      const stockBadgeColor = isOutOfStock ? "#ef4444" : isLowStock ? "#f97316" : "#10b981";
      const stockBadgeBg = isOutOfStock ? "#fef2f2" : isLowStock ? "#fff7ed" : "#ecfdf5";

      const statusBadgeBg =
        product.status === "Active" ? "#ecfdf5" : product.status === "Draft" ? "#fef3c7" : "#f1f5f9";
      const statusTextColor =
        product.status === "Active" ? "#065f46" : product.status === "Draft" ? "#92400e" : "#475569";

      return `
        <tr style="border-bottom: 1px solid #e2e8f0; background-color: ${idx % 2 === 0 ? "#ffffff" : "#f8fafc"};">
          <td style="padding: 7px 10px; font-size: 11px; color: #64748b; font-weight: 600; text-align: center;">${idx + 1}</td>
          <td style="padding: 7px 10px; font-size: 12px; font-weight: 700; color: #0f172a;">
            ${escapeHtml(product.name)}
            ${product.description ? `<div style="font-size: 10px; font-weight: 400; color: #64748b; margin-top: 2px;">${escapeHtml(product.description)}</div>` : ""}
          </td>
          <td style="padding: 7px 10px; font-size: 11px; font-family: monospace; font-weight: 600; color: #1e293b;">
            ${escapeHtml(product.code)}
          </td>
          <td style="padding: 7px 10px; font-size: 11px; color: #334155;">${escapeHtml(product.category)}</td>
          <td style="padding: 7px 10px; font-size: 11px; color: #334155; font-weight: 600;">${escapeHtml(product.brand)}</td>
          <td style="padding: 7px 10px; text-align: center;">
            <span style="display: inline-block; padding: 2px 8px; border-radius: 9999px; font-size: 11px; font-weight: 700; background: ${stockBadgeBg}; color: ${stockBadgeColor};">
              ${product.stock} ${escapeHtml(product.unit || "pcs")}
            </span>
          </td>
          <td style="padding: 7px 10px; font-size: 12px; text-align: right; color: #334155; font-weight: 500;">
            ${formatCurrency(product.purchasePrice)}
          </td>
          <td style="padding: 7px 10px; font-size: 12px; text-align: right; color: #0f172a; font-weight: 700;">
            ${formatCurrency(product.sellingPrice)}
          </td>
          <td style="padding: 7px 10px; font-size: 12px; text-align: right; color: #2563eb; font-weight: 700;">
            ${formatCurrency(product.stock * product.purchasePrice)}
          </td>
          <td style="padding: 7px 10px; text-align: center;">
            <span style="display: inline-block; padding: 2px 8px; border-radius: 9999px; font-size: 10px; font-weight: 700; background: ${statusBadgeBg}; color: ${statusTextColor};">
              ${escapeHtml(product.status)}
            </span>
          </td>
        </tr>
      `;
    })
    .join("");

  const currentDate = new Date().toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${escapeHtml(title)} - Automobile Parts ERP</title>
  <style>
    @page { size: landscape; margin: 10mm; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      margin: 0;
      padding: 16px;
      color: #0f172a;
      background: #ffffff;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .header-bar {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      border-bottom: 2px solid #2563eb;
      padding-bottom: 12px;
      margin-bottom: 14px;
    }
    .brand-title { font-size: 20px; font-weight: 800; color: #0f172a; }
    .report-title { font-size: 13px; color: #475569; margin-top: 2px; }
    .meta-box { font-size: 11px; color: #475569; text-align: right; line-height: 1.5; }
    .kpi-row {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 12px;
      margin-bottom: 16px;
    }
    .kpi-card {
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 10px 12px;
      background: #f8fafc;
    }
    .kpi-label { font-size: 10px; font-weight: 700; color: #64748b; text-transform: uppercase; }
    .kpi-value { font-size: 16px; font-weight: 800; color: #0f172a; margin-top: 4px; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; }
    th {
      border: 1px solid #cbd5e1;
      padding: 8px 10px;
      background-color: #f1f5f9;
      text-align: left;
      font-size: 11px;
      font-weight: 700;
      color: #334155;
      text-transform: uppercase;
      letter-spacing: 0.03em;
    }
    .footer {
      margin-top: 20px;
      font-size: 10px;
      color: #94a3b8;
      text-align: center;
      border-top: 1px solid #e2e8f0;
      padding-top: 10px;
      display: flex;
      justify-content: space-between;
    }
    @media print {
      body { padding: 0; }
      .no-print { display: none; }
    }
  </style>
</head>
<body>
  <div class="header-bar">
    <div>
      <div class="brand-title">Automobile Parts ERP</div>
      <div class="report-title">${escapeHtml(title)}</div>
    </div>
    <div class="meta-box">
      <div><strong>Export Date:</strong> ${currentDate}</div>
      <div><strong>Total Products:</strong> ${products.length} Items</div>
    </div>
  </div>

  <div class="kpi-row">
    <div class="kpi-card">
      <div class="kpi-label">Total Catalog Items</div>
      <div class="kpi-value">${products.length} Products</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Stock Units</div>
      <div class="kpi-value" style="color: #10b981;">${totalStockUnits.toLocaleString()} Pcs (${inStockCount} active / ${outOfStockCount} out)</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Inventory Valuation (Cost)</div>
      <div class="kpi-value" style="color: #2563eb;">${formatCurrency(totalPurchaseValue)}</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Potential Valuation (Retail)</div>
      <div class="kpi-value" style="color: #7c3aed;">${formatCurrency(totalRetailValue)}</div>
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th style="width: 40px; text-align: center;">#</th>
        <th>Product Name</th>
        <th style="width: 90px;">SKU</th>
        <th style="width: 120px;">Category</th>
        <th style="width: 100px;">Brand</th>
        <th style="width: 90px; text-align: center;">Stock</th>
        <th style="width: 95px; text-align: right;">Cost Price</th>
        <th style="width: 95px; text-align: right;">Sell Price</th>
        <th style="width: 110px; text-align: right;">Total Value</th>
        <th style="width: 80px; text-align: center;">Status</th>
      </tr>
    </thead>
    <tbody>
      ${rowsHtml}
    </tbody>
  </table>

  <div class="footer">
    <div>Automobile Parts ERP &bull; Official Product Catalog &bull; Confidential</div>
    <div>Page 1 of 1</div>
  </div>
</body>
</html>`;

  let iframe = document.getElementById("__print_export_iframe__") as HTMLIFrameElement;
  if (!iframe) {
    iframe = document.createElement("iframe");
    iframe.id = "__print_export_iframe__";
    iframe.style.position = "fixed";
    iframe.style.top = "-9999px";
    iframe.style.left = "-9999px";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "none";
    document.body.appendChild(iframe);
  }

  const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
  if (iframeDoc && iframe.contentWindow) {
    iframeDoc.open();
    iframeDoc.write(html);
    iframeDoc.close();

    setTimeout(() => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    }, 400);
  }
}

// ================= Helpers =================

function triggerFileDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  setTimeout(() => {
    if (document.body.contains(link)) document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, 1000);
}

function escapeHtml(str: string): string {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function cleanNumber(val: any, fallback = 0): number {
  if (val === null || val === undefined || val === "") return fallback;
  if (typeof val === "number") return isNaN(val) ? fallback : Math.max(0, val);
  const str = String(val).replace(/[^\d.-]/g, "");
  const num = parseFloat(str);
  return isNaN(num) ? fallback : Math.max(0, num);
}

interface HeaderMapping {
  name: number;
  code: number;
  category: number;
  brand: number;
  purchasePrice: number;
  sellingPrice: number;
  stock: number;
  reorderLevel: number;
  unit: number;
  barcode: number;
  status: number;
  description: number;
  warehouse: number;
}

function mapHeadersToFields(headers: string[]): HeaderMapping {
  const map: HeaderMapping = {
    name: -1,
    code: -1,
    category: -1,
    brand: -1,
    purchasePrice: -1,
    sellingPrice: -1,
    stock: -1,
    reorderLevel: -1,
    unit: -1,
    barcode: -1,
    status: -1,
    description: -1,
    warehouse: -1,
  };

  headers.forEach((h, idx) => {
    const norm = h.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (norm.includes("productname") || norm === "name" || norm === "itemname" || norm === "title") {
      if (map.name === -1) map.name = idx;
    } else if (norm.includes("sku") || norm.includes("code") || norm.includes("itemcode")) {
      if (map.code === -1) map.code = idx;
    } else if (norm.includes("category") || norm.includes("cat")) {
      if (map.category === -1) map.category = idx;
    } else if (norm.includes("brand") || norm.includes("manufacturer") || norm.includes("make")) {
      if (map.brand === -1) map.brand = idx;
    } else if (
      norm.includes("purchaseprice") ||
      norm.includes("costprice") ||
      norm.includes("buyprice") ||
      norm.includes("cost") ||
      norm.includes("buyingprice")
    ) {
      if (map.purchasePrice === -1) map.purchasePrice = idx;
    } else if (
      norm.includes("sellingprice") ||
      norm.includes("saleprice") ||
      norm.includes("retailprice") ||
      norm.includes("mrp") ||
      norm === "price"
    ) {
      if (map.sellingPrice === -1) map.sellingPrice = idx;
    } else if (norm.includes("stock") || norm.includes("qty") || norm.includes("quantity")) {
      if (map.stock === -1) map.stock = idx;
    } else if (norm.includes("reorder") || norm.includes("minstock") || norm.includes("alertlevel")) {
      if (map.reorderLevel === -1) map.reorderLevel = idx;
    } else if (norm.includes("unit") || norm.includes("uom")) {
      if (map.unit === -1) map.unit = idx;
    } else if (norm.includes("barcode") || norm.includes("upc") || norm.includes("ean")) {
      if (map.barcode === -1) map.barcode = idx;
    } else if (norm.includes("status")) {
      if (map.status === -1) map.status = idx;
    } else if (norm.includes("desc") || norm.includes("detail") || norm.includes("note")) {
      if (map.description === -1) map.description = idx;
    } else if (norm.includes("warehouse") || norm.includes("rack") || norm.includes("location")) {
      if (map.warehouse === -1) map.warehouse = idx;
    }
  });

  return map;
}

function getCellValue(row: any[], index: number): any {
  if (index === -1 || index >= row.length) return "";
  return row[index];
}

function normalizeCategory(val: any, fallback?: ProductCategory): ProductCategory {
  if (!val && fallback) return fallback;
  const str = String(val || "").trim().toLowerCase();
  for (const cat of productCategories) {
    if (cat.toLowerCase() === str || str.includes(cat.toLowerCase())) return cat;
  }
  if (str.includes("brake")) return "Brake Parts";
  if (str.includes("engine")) return "Engine Parts";
  if (str.includes("electric") || str.includes("battery") || str.includes("light")) return "Electrical Parts";
  if (str.includes("oil") || str.includes("lube") || str.includes("lubricant")) return "Lubricants";
  if (str.includes("body")) return "Body Parts";
  if (str.includes("auto")) return "Automobile Parts";
  return fallback || "Bike Parts";
}

function normalizeBrand(val: any, fallback?: ProductBrand): ProductBrand {
  if (!val && fallback) return fallback;
  const str = String(val || "").trim().toLowerCase();
  for (const b of productBrands) {
    if (b.toLowerCase() === str || str.includes(b.toLowerCase())) return b;
  }
  return fallback || "Yamaha";
}

function normalizeUnit(val: any, fallback?: ProductUnit): ProductUnit {
  if (!val && fallback) return fallback;
  const str = String(val || "").trim().toLowerCase();
  if (str.includes("liter") || str.includes("litre") || str === "l") return "Liter (L)";
  if (str.includes("set") || str.includes("pair")) return "set";
  return "pcs";
}

function normalizeStatus(val: any, fallback?: ProductStatus): ProductStatus {
  if (!val && fallback) return fallback;
  const str = String(val || "").trim().toLowerCase();
  for (const s of productStatuses) {
    if (s.toLowerCase() === str) return s;
  }
  return fallback || "Active";
}

function generateFallbackSku(name: string, rowIdx: number): string {
  const words = name
    .replace(/[^a-zA-Z0-9\s]/g, "")
    .split(/\s+/)
    .filter(Boolean);
  const prefix = words
    .slice(0, 2)
    .map((w) => w.substring(0, 2).toUpperCase())
    .join("");
  return `${prefix || "PRD"}-${String(rowIdx).padStart(3, "0")}`;
}

function generateFallbackBarcode(code: string, rowIdx: number): string {
  const hash = Math.abs(
    code.split("").reduce((acc, char) => (acc << 5) - acc + char.charCodeAt(0), 0)
  );
  const base = `890${String(hash).padStart(9, "0").slice(0, 9)}`;
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    sum += parseInt(base[i], 10) * (i % 2 === 0 ? 1 : 3);
  }
  const checkDigit = (10 - (sum % 10)) % 10;
  return `${base}${checkDigit}`;
}
