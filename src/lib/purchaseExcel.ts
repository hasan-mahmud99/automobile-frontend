import * as XLSX from "xlsx";
import { initialProducts, loadStoredProducts, type Product } from "@/data/products";
import { initialSuppliers } from "@/data/suppliers";
import { warehouses, type Warehouse } from "@/data/stockMovement";
import {
  computePoItemCount,
  computePoTotal,
  computePoTotalQty,
  type PurchaseOrderLine,
  type PurchaseOrderRecord,
  type PurchaseOrderStatus,
} from "@/data/purchaseOrders";
import { formatCurrency } from "@/lib/currency";

export interface ParsedPurchaseRow {
  rowNumber: number;
  poNo: string;
  supplierName: string;
  poDate: string;
  expectedDelivery: string;
  warehouse: Warehouse;
  status: PurchaseOrderStatus;
  productCode: string;
  productName: string;
  orderedQty: number;
  unitCost: number;
  isValid: boolean;
  validationError?: string;
}

export interface ParsedPurchaseOrderGroup {
  poNo: string;
  supplierName: string;
  supplierId: string;
  poDate: string;
  poDateISO: string;
  expectedDelivery: string;
  expectedDeliveryISO: string;
  warehouse: Warehouse;
  status: PurchaseOrderStatus;
  lines: PurchaseOrderLine[];
  isExisting: boolean;
  existingId?: string;
  totalQty: number;
  totalAmount: number;
  itemCount: number;
}

export interface ParsedPurchaseImport {
  fileName: string;
  totalRows: number;
  validRowsCount: number;
  invalidRows: ParsedPurchaseRow[];
  parsedOrders: ParsedPurchaseOrderGroup[];
  newOrdersCount: number;
  updateOrdersCount: number;
  ordersToImport: PurchaseOrderRecord[];
}

/**
 * Standard headers for the sample Purchase Orders Excel template
 */
export const SAMPLE_PURCHASE_EXCEL_HEADERS = [
  "PO Number",
  "Supplier Name",
  "Order Date",
  "Expected Delivery",
  "Warehouse",
  "Status",
  "Product SKU / Code",
  "Product Name",
  "Ordered Quantity",
  "Unit Cost (৳)",
];

/**
 * Realistic sample bike and automobile parts purchase orders
 */
export const SAMPLE_PURCHASE_ORDERS_DATA = [
  // Order 1: Yamaha Genuine Parts Ltd
  [
    "PO-2024-0022",
    "Yamaha Genuine Parts Ltd",
    "2024-11-25",
    "2024-12-05",
    "Main Warehouse",
    "Approved",
    "BP-001",
    "Brake Pad (Front) Ceramic",
    40,
    350,
  ],
  [
    "PO-2024-0022",
    "Yamaha Genuine Parts Ltd",
    "2024-11-25",
    "2024-12-05",
    "Main Warehouse",
    "Approved",
    "OF-002",
    "Oil Filter Premium",
    60,
    220,
  ],
  [
    "PO-2024-0022",
    "Yamaha Genuine Parts Ltd",
    "2024-11-25",
    "2024-12-05",
    "Main Warehouse",
    "Approved",
    "CL-008",
    "Clutch Plate Set (Heavy Duty)",
    25,
    1450,
  ],

  // Order 2: Mobil Lubricants Bangladesh
  [
    "PO-2024-0023",
    "Mobil Lubricants Bangladesh",
    "2024-11-26",
    "2024-12-02",
    "Main Warehouse",
    "Approved",
    "LUB-001",
    "Engine Oil 20W-40 4T (1L)",
    120,
    520,
  ],
  [
    "PO-2024-0023",
    "Mobil Lubricants Bangladesh",
    "2024-11-26",
    "2024-12-02",
    "Main Warehouse",
    "Approved",
    "GO-009",
    "Gear Oil 80W-90 (500ml)",
    50,
    280,
  ],

  // Order 3: NGK Spark Plugs Co.
  [
    "PO-2024-0024",
    "NGK Spark Plugs Co.",
    "2024-11-26",
    "2024-12-08",
    "Secondary Warehouse",
    "Pending",
    "SP-003",
    "Spark Plug Laser Iridium",
    80,
    240,
  ],
  [
    "PO-2024-0024",
    "NGK Spark Plugs Co.",
    "2024-11-26",
    "2024-12-08",
    "Secondary Warehouse",
    "Pending",
    "IC-011",
    "Ignition Coil High Output",
    30,
    850,
  ],

  // Order 4: Bosch Auto Parts BD
  [
    "PO-2024-0025",
    "Bosch Auto Parts BD",
    "2024-11-27",
    "2024-12-10",
    "Main Warehouse",
    "Approved",
    "AF-006",
    "Air Filter High Flow",
    50,
    420,
  ],
  [
    "PO-2024-0025",
    "Bosch Auto Parts BD",
    "2024-11-27",
    "2024-12-10",
    "Main Warehouse",
    "Approved",
    "HL-007",
    "LED Headlight Bulb H4 12V",
    40,
    750,
  ],

  // Order 5: Exide Batteries BD
  [
    "PO-2024-0026",
    "Exide Batteries BD",
    "2024-11-28",
    "2024-12-06",
    "Main Warehouse",
    "Pending",
    "CB-004",
    "Motorcycle Maintenance Free Battery 12V 5Ah",
    35,
    2100,
  ],

  // Order 6: Honda Motor Parts Ltd
  [
    "PO-2024-0027",
    "Honda Motor Parts Ltd",
    "2024-11-28",
    "2024-12-12",
    "Showroom Warehouse",
    "Approved",
    "CS-010",
    "Drive Chain & Sprocket Kit 428H",
    20,
    1850,
  ],
  [
    "PO-2024-0027",
    "Honda Motor Parts Ltd",
    "2024-11-28",
    "2024-12-12",
    "Showroom Warehouse",
    "Approved",
    "BS-012",
    "Brake Shoe Rear Assembly",
    45,
    320,
  ],
];

/**
 * Instructions guidelines sheet content
 */
export const SAMPLE_PURCHASE_INSTRUCTIONS_DATA = [
  ["PartsPro ERP - Purchase Orders Import Guide", ""],
  ["", ""],
  ["Field Name", "Format & Guidelines"],
  ["PO Number", "Required. Unique purchase order code, e.g. PO-2024-0022. Multiple rows sharing the same PO number will be grouped into one order with multiple line items."],
  ["Supplier Name", "Required. Supplier or vendor name, e.g. Yamaha Genuine Parts Ltd, Mobil Lubricants Bangladesh, etc."],
  ["Order Date", "Date format: YYYY-MM-DD or DD/MM/YYYY (e.g. 2024-11-25 or 25/11/2024)."],
  ["Expected Delivery", "Date format: YYYY-MM-DD or DD/MM/YYYY (e.g. 2024-12-05)."],
  ["Warehouse", "Allowed: Main Warehouse, Secondary Warehouse, Showroom Warehouse, Central Hub. Defaults to Main Warehouse."],
  ["Status", "Allowed: Approved, Pending, Partially Received, Completed, Cancelled. Defaults to Approved."],
  ["Product SKU / Code", "Product code or SKU (e.g. BP-001, LUB-001, SP-003). If exists in catalog, product icon and details are linked."],
  ["Product Name", "Required. Description or name of the spare part being purchased."],
  ["Ordered Quantity", "Positive integer representing pieces or units ordered."],
  ["Unit Cost (৳)", "Purchase price per unit in Bangladeshi Taka (BDT)."],
  ["", ""],
  ["Merge & Update Logic", "If a PO Number already exists in the table, its details and items will be updated in-place without creating duplicate rows."],
];

/**
 * Builds the SheetJS workbook containing the sample purchase orders template
 */
export function buildSamplePurchaseOrdersWorkbook(): XLSX.WorkBook {
  const wb = XLSX.utils.book_new();

  // Sheet 1: Orders
  const ordersAoA = [SAMPLE_PURCHASE_EXCEL_HEADERS, ...SAMPLE_PURCHASE_ORDERS_DATA];
  const wsOrders = XLSX.utils.aoa_to_sheet(ordersAoA);
  wsOrders["!cols"] = [
    { wch: 16 }, // PO Number
    { wch: 28 }, // Supplier Name
    { wch: 14 }, // Order Date
    { wch: 16 }, // Expected Delivery
    { wch: 20 }, // Warehouse
    { wch: 14 }, // Status
    { wch: 18 }, // Product SKU
    { wch: 32 }, // Product Name
    { wch: 16 }, // Ordered Qty
    { wch: 14 }, // Unit Cost
  ];
  XLSX.utils.book_append_sheet(wb, wsOrders, "Purchase Orders");

  // Sheet 2: Guide
  const wsGuide = XLSX.utils.aoa_to_sheet(SAMPLE_PURCHASE_INSTRUCTIONS_DATA);
  wsGuide["!cols"] = [{ wch: 24 }, { wch: 80 }];
  XLSX.utils.book_append_sheet(wb, wsGuide, "Guide & Instructions");

  return wb;
}

/**
 * Downloads the sample Purchase Orders Excel template (.xlsx)
 */
export function downloadSamplePurchaseOrdersExcel(): void {
  const wb = buildSamplePurchaseOrdersWorkbook();
  const buffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "sample_purchase_orders_import.xlsx";
  document.body.appendChild(a);
  a.click();

  setTimeout(() => {
    if (document.body.contains(a)) document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 1000);
}

/**
 * Downloads the sample Purchase Orders template as CSV (.csv)
 */
export function downloadSamplePurchaseOrdersCsv(): void {
  const rows = [SAMPLE_PURCHASE_EXCEL_HEADERS, ...SAMPLE_PURCHASE_ORDERS_DATA];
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
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "sample_purchase_orders_import.csv";
  document.body.appendChild(a);
  a.click();

  setTimeout(() => {
    if (document.body.contains(a)) document.body.removeChild(a);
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

function normalizeHeader(h: string): string {
  return h.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function parseExcelDate(val: any): { dateISO: string; displayDate: string } {
  if (!val) {
    const today = new Date();
    return {
      dateISO: today.toISOString().slice(0, 10),
      displayDate: today.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
    };
  }

  // Handle Excel Serial Number (e.g. 45620)
  if (typeof val === "number") {
    const jsDate = new Date(Math.round((val - 25569) * 86400 * 1000));
    if (!isNaN(jsDate.getTime())) {
      return {
        dateISO: jsDate.toISOString().slice(0, 10),
        displayDate: jsDate.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
      };
    }
  }

  const str = String(val).trim();

  // YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    const parts = str.split("-");
    const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    return {
      dateISO: str,
      displayDate: d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
    };
  }

  // DD/MM/YYYY or DD-MM-YYYY
  if (/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.test(str)) {
    const match = str.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
    if (match) {
      const day = Number(match[1]);
      const month = Number(match[2]);
      const year = Number(match[3]);
      const iso = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      const d = new Date(year, month - 1, day);
      return {
        dateISO: iso,
        displayDate: d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
      };
    }
  }

  // General Date parse
  const parsed = new Date(str);
  if (!isNaN(parsed.getTime())) {
    return {
      dateISO: parsed.toISOString().slice(0, 10),
      displayDate: parsed.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
    };
  }

  const fallback = new Date();
  return {
    dateISO: fallback.toISOString().slice(0, 10),
    displayDate: fallback.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
  };
}

function resolveWarehouse(val: any): Warehouse {
  const str = String(val || "").trim().toLowerCase();
  for (const w of warehouses) {
    if (w.toLowerCase() === str || w.toLowerCase().includes(str)) return w;
  }
  return warehouses[0];
}

function resolveStatus(val: any): PurchaseOrderStatus {
  const str = String(val || "").trim().toLowerCase();
  if (str.includes("part")) return "Partially Received";
  if (str.includes("pend")) return "Pending";
  if (str.includes("comp")) return "Completed";
  if (str.includes("canc")) return "Cancelled";
  return "Approved";
}

function resolveSupplier(name: string): { supplierId: string; supplierName: string } {
  const clean = (name || "").trim().toLowerCase();
  for (const s of initialSuppliers) {
    if (s.name.toLowerCase() === clean || s.name.toLowerCase().includes(clean)) {
      return { supplierId: s.id, supplierName: s.name };
    }
  }
  return {
    supplierId: `sup-${Date.now()}`,
    supplierName: name || "General Auto Supplier",
  };
}

/**
 * Parses uploaded Excel / CSV file into PurchaseOrderRecord objects
 */
export async function parsePurchaseOrdersFile(
  file: File,
  existingOrders: PurchaseOrderRecord[]
): Promise<ParsedPurchaseImport> {
  const data = await file.arrayBuffer();
  const workbook = XLSX.read(data, { type: "array" });

  const firstSheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[firstSheetName];
  if (!worksheet) {
    throw new Error("Spreadsheet contains no sheets or is empty.");
  }

  const rawRows: any[][] = XLSX.utils.sheet_to_json(worksheet, {
    header: 1,
    defval: "",
    blankrows: false,
  });

  if (rawRows.length < 2) {
    throw new Error("File contains no data rows. Header row and at least one data row are required.");
  }

  // Find header row
  let headerIndex = -1;
  for (let i = 0; i < Math.min(rawRows.length, 5); i++) {
    const row = rawRows[i];
    const joined = row.map((cell) => normalizeHeader(String(cell))).join(" ");
    if (
      joined.includes("po") ||
      joined.includes("order") ||
      joined.includes("supplier") ||
      joined.includes("product")
    ) {
      headerIndex = i;
      break;
    }
  }

  if (headerIndex === -1) {
    headerIndex = 0;
  }

  const headerRow = rawRows[headerIndex].map((cell) => normalizeHeader(String(cell)));
  const dataRows = rawRows.slice(headerIndex + 1);

  // Map header column indices
  let colPo = -1;
  let colSupplier = -1;
  let colOrderDate = -1;
  let colDeliveryDate = -1;
  let colWarehouse = -1;
  let colStatus = -1;
  let colSku = -1;
  let colProductName = -1;
  let colQty = -1;
  let colCost = -1;

  headerRow.forEach((col, idx) => {
    if (col.includes("pono") || col.includes("order#") || col.includes("ordercode") || col === "po") colPo = idx;
    else if (col.includes("supplier") || col.includes("vendor")) colSupplier = idx;
    else if (col.includes("orderdate") || col.includes("podate") || col === "date") colOrderDate = idx;
    else if (col.includes("delivery") || col.includes("expected") || col.includes("duedate")) colDeliveryDate = idx;
    else if (col.includes("warehouse") || col.includes("location")) colWarehouse = idx;
    else if (col.includes("status")) colStatus = idx;
    else if (col.includes("sku") || col.includes("code") || col.includes("partnumber") || col.includes("barcode")) colSku = idx;
    else if (col.includes("product") || col.includes("item") || col.includes("description") || col.includes("name")) colProductName = idx;
    else if (col.includes("qty") || col.includes("quantity") || col.includes("ordered") || col.includes("count")) colQty = idx;
    else if (col.includes("cost") || col.includes("price") || col.includes("rate") || col.includes("unitcost")) colCost = idx;
  });

  // Fallbacks if not detected by keywords
  if (colPo === -1) colPo = 0;
  if (colSupplier === -1) colSupplier = 1;
  if (colOrderDate === -1) colOrderDate = 2;
  if (colDeliveryDate === -1) colDeliveryDate = 3;
  if (colWarehouse === -1) colWarehouse = 4;
  if (colStatus === -1) colStatus = 5;
  if (colSku === -1) colSku = 6;
  if (colProductName === -1) colProductName = 7;
  if (colQty === -1) colQty = 8;
  if (colCost === -1) colCost = 9;

  const storedProducts = typeof window !== "undefined" ? loadStoredProducts() : initialProducts;
  const productByCode = new Map<string, Product>();
  const productByName = new Map<string, Product>();

  for (const p of storedProducts) {
    if (p.code) productByCode.set(p.code.trim().toLowerCase(), p);
    productByName.set(p.name.trim().toLowerCase(), p);
  }

  const existingOrdersByPoNo = new Map<string, PurchaseOrderRecord>();
  for (const po of existingOrders) {
    if (po.poNo) existingOrdersByPoNo.set(po.poNo.trim().toLowerCase(), po);
  }

  const validParsedRows: ParsedPurchaseRow[] = [];
  const invalidRows: ParsedPurchaseRow[] = [];

  // Parse each row
  dataRows.forEach((row, i) => {
    const rowNumber = headerIndex + 2 + i;
    const poVal = String(row[colPo] || "").trim();
    const supplierVal = String(row[colSupplier] || "").trim();
    const orderDateVal = row[colOrderDate];
    const deliveryDateVal = row[colDeliveryDate];
    const warehouseVal = row[colWarehouse];
    const statusVal = row[colStatus];
    const skuVal = String(row[colSku] || "").trim();
    const prodNameVal = String(row[colProductName] || "").trim();
    const qtyVal = row[colQty];
    const costVal = row[colCost];

    // If completely empty row, ignore
    if (!poVal && !supplierVal && !prodNameVal && !skuVal) {
      return;
    }

    const poNo = poVal || `PO-IMP-${String(100 + i)}`;
    const supplierName = supplierVal || "General Supplier";
    const { dateISO: poDateISO, displayDate: poDate } = parseExcelDate(orderDateVal);
    const { dateISO: expDateISO, displayDate: expectedDelivery } = parseExcelDate(deliveryDateVal);
    const warehouse = resolveWarehouse(warehouseVal);
    const status = resolveStatus(statusVal);

    const productCode = skuVal || `SKU-${1000 + i}`;
    const productName = prodNameVal || `Product ${productCode}`;

    const numQty = Math.max(1, Math.round(Number(qtyVal) || 1));
    const numCost = Math.max(0, Math.round(Number(costVal) || 0));

    validParsedRows.push({
      rowNumber,
      poNo,
      supplierName,
      poDate,
      expectedDelivery,
      warehouse,
      status,
      productCode,
      productName,
      orderedQty: numQty,
      unitCost: numCost,
      isValid: true,
    });
  });

  // Group valid rows by PO Number
  const groupedOrdersMap = new Map<string, ParsedPurchaseOrderGroup>();

  for (const r of validParsedRows) {
    const poKey = r.poNo.trim().toLowerCase();
    const existingPo = existingOrdersByPoNo.get(poKey);

    // Resolve matching catalog product
    const matchedProduct =
      productByCode.get(r.productCode.toLowerCase()) ||
      productByName.get(r.productName.toLowerCase());

    const lineCost = r.unitCost > 0 ? r.unitCost : matchedProduct?.purchasePrice || 350;

    const lineItem: PurchaseOrderLine = {
      productId: matchedProduct?.id || `p-${r.productCode.toLowerCase().replace(/[^a-z0-9]/g, "-")}`,
      name: matchedProduct?.name || r.productName,
      code: matchedProduct?.code || r.productCode,
      icon: matchedProduct?.icon || initialProducts[0].icon,
      iconClassName: matchedProduct?.iconClassName || "bg-blue-100 text-blue-700",
      orderedQty: r.orderedQty,
      alreadyReceivedQty: 0,
      unitCost: lineCost,
    };

    if (!groupedOrdersMap.has(poKey)) {
      const { supplierId, supplierName } = resolveSupplier(r.supplierName);
      const parsedPoDate = parseExcelDate(r.poDate);
      const parsedExpDate = parseExcelDate(r.expectedDelivery);

      // If this PO already exists in the table, start with its existing product lines
      const initialLines: PurchaseOrderLine[] = existingPo
        ? existingPo.lines.map((l) => ({ ...l }))
        : [];

      // Check if product already exists in this PO's lines
      const lineCode = (lineItem.code || "").trim().toLowerCase();
      const lineName = (lineItem.name || "").trim().toLowerCase();
      const linePid = (lineItem.productId || "").trim().toLowerCase();

      const matchedIdx = initialLines.findIndex((l) => {
        const exCode = (l.code || "").trim().toLowerCase();
        const exName = (l.name || "").trim().toLowerCase();
        const exPid = (l.productId || "").trim().toLowerCase();
        return (
          (lineCode && exCode && lineCode === exCode) ||
          (lineName && exName && lineName === exName) ||
          (linePid && exPid && linePid === exPid)
        );
      });

      if (matchedIdx !== -1) {
        // ONLY UPDATE THIS PRODUCT VALUE!
        initialLines[matchedIdx] = {
          ...initialLines[matchedIdx],
          orderedQty: initialLines[matchedIdx].orderedQty + lineItem.orderedQty,
          unitCost: lineItem.unitCost > 0 ? lineItem.unitCost : initialLines[matchedIdx].unitCost,
        };
      } else {
        initialLines.push(lineItem);
      }

      groupedOrdersMap.set(poKey, {
        poNo: r.poNo,
        supplierName: existingPo ? existingPo.supplierName : supplierName,
        supplierId: existingPo ? existingPo.supplierId : supplierId,
        poDate: existingPo ? existingPo.poDate : parsedPoDate.displayDate,
        poDateISO: existingPo ? existingPo.poDateISO : parsedPoDate.dateISO,
        expectedDelivery: existingPo ? existingPo.expectedDelivery : parsedExpDate.displayDate,
        expectedDeliveryISO: existingPo ? existingPo.expectedDeliveryISO : parsedExpDate.dateISO,
        warehouse: existingPo ? existingPo.warehouse : r.warehouse,
        status: existingPo ? existingPo.status : r.status,
        lines: initialLines,
        isExisting: !!existingPo,
        existingId: existingPo?.id,
        totalQty: computePoTotalQty(initialLines),
        totalAmount: computePoTotal(initialLines),
        itemCount: initialLines.length,
      });
    } else {
      const current = groupedOrdersMap.get(poKey)!;
      // Check if product already in lines, if so only update this product value
      const lineCode = (lineItem.code || "").trim().toLowerCase();
      const lineName = (lineItem.name || "").trim().toLowerCase();
      const linePid = (lineItem.productId || "").trim().toLowerCase();

      const existingLine = current.lines.find((l) => {
        const exCode = (l.code || "").trim().toLowerCase();
        const exName = (l.name || "").trim().toLowerCase();
        const exPid = (l.productId || "").trim().toLowerCase();
        return (
          (lineCode && exCode && lineCode === exCode) ||
          (lineName && exName && lineName === exName) ||
          (linePid && exPid && linePid === exPid)
        );
      });

      if (existingLine) {
        // ONLY UPDATE THIS PRODUCT VALUE!
        existingLine.orderedQty += lineItem.orderedQty;
        if (lineItem.unitCost > 0) existingLine.unitCost = lineItem.unitCost;
      } else {
        current.lines.push(lineItem);
      }
      current.totalQty = computePoTotalQty(current.lines);
      current.totalAmount = computePoTotal(current.lines);
      current.itemCount = current.lines.length;
    }
  }

  const parsedOrders = Array.from(groupedOrdersMap.values());
  const updateOrdersCount = parsedOrders.filter((o) => o.isExisting).length;
  const newOrdersCount = parsedOrders.filter((o) => !o.isExisting).length;

  // Convert to full PurchaseOrderRecord array
  const ordersToImport: PurchaseOrderRecord[] = parsedOrders.map((o) => {
    return {
      id: o.existingId || `po-imp-${Date.now()}-${o.poNo.toLowerCase().replace(/[^a-z0-9]/g, "")}`,
      poNo: o.poNo,
      supplierId: o.supplierId,
      supplierName: o.supplierName,
      status: o.status,
      poDateISO: o.poDateISO,
      poDate: o.poDate,
      expectedDeliveryISO: o.expectedDeliveryISO,
      expectedDelivery: o.expectedDelivery,
      warehouse: o.warehouse,
      lines: o.lines,
    };
  });

  return {
    fileName: file.name,
    totalRows: validParsedRows.length + invalidRows.length,
    validRowsCount: validParsedRows.length,
    invalidRows,
    parsedOrders,
    newOrdersCount,
    updateOrdersCount,
    ordersToImport,
  };
}

/**
 * Generates an executive-grade printable PDF report for the Purchase Orders table
 */
export function printPurchaseOrdersTablePdf(
  orders: PurchaseOrderRecord[],
  title = "Purchase Orders Report"
): void {
  if (typeof window === "undefined" || !orders || orders.length === 0) return;

  const totalOrders = orders.length;
  const approvedCount = orders.filter((o) => o.status === "Approved").length;
  const pendingCount = orders.filter((o) => o.status === "Pending").length;
  const partiallyReceivedCount = orders.filter((o) => o.status === "Partially Received").length;
  const totalValue = orders.reduce((sum, o) => sum + computePoTotal(o.lines), 0);
  const totalUnits = orders.reduce((sum, o) => sum + computePoTotalQty(o.lines), 0);

  const rowsHtml = orders
    .map((po, idx) => {
      const orderTotal = computePoTotal(po.lines);
      const itemCount = computePoItemCount(po.lines);
      const totalQty = computePoTotalQty(po.lines);

      const statusColor =
        po.status === "Approved"
          ? "#059669"
          : po.status === "Pending"
          ? "#d97706"
          : po.status === "Partially Received"
          ? "#2563eb"
          : po.status === "Completed"
          ? "#7c3aed"
          : "#dc2626";

      const statusBg =
        po.status === "Approved"
          ? "#ecfdf5"
          : po.status === "Pending"
          ? "#fffbeb"
          : po.status === "Partially Received"
          ? "#eff6ff"
          : po.status === "Completed"
          ? "#f5f3ff"
          : "#fef2f2";

      return `
        <tr style="border-bottom: 1px solid #e2e8f0; background-color: ${idx % 2 === 0 ? "#ffffff" : "#f8fafc"};">
          <td style="padding: 8px 10px; font-size: 11px; color: #64748b; font-weight: 600; text-align: center;">${idx + 1}</td>
          <td style="padding: 8px 10px; font-size: 12px; font-weight: 700; font-family: monospace; color: #1e293b;">
            ${escapeHtml(po.poNo)}
          </td>
          <td style="padding: 8px 10px; font-size: 12px; font-weight: 600; color: #0f172a;">
            ${escapeHtml(po.supplierName)}
          </td>
          <td style="padding: 8px 10px; font-size: 11px; color: #334155;">${escapeHtml(po.poDate)}</td>
          <td style="padding: 8px 10px; font-size: 11px; color: #334155;">${escapeHtml(po.expectedDelivery)}</td>
          <td style="padding: 8px 10px; font-size: 11px; color: #475569;">${escapeHtml(po.warehouse)}</td>
          <td style="padding: 8px 10px; font-size: 11px; color: #334155; text-align: center;">
            <span style="font-weight: 600;">${itemCount}</span> items (${totalQty} units)
          </td>
          <td style="padding: 8px 10px; font-size: 12px; text-align: right; color: #0f172a; font-weight: 800;">
            ${formatCurrency(orderTotal)}
          </td>
          <td style="padding: 8px 10px; text-align: center;">
            <span style="display: inline-block; padding: 2px 8px; border-radius: 9999px; font-size: 10px; font-weight: 700; background: ${statusBg}; color: ${statusColor}; border: 1px solid ${statusColor}33;">
              ${escapeHtml(po.status)}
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
  <title>${escapeHtml(title)} - PartsPro ERP</title>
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
      grid-template-columns: repeat(5, 1fr);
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
      background: #f1f5f9;
      color: #334155;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      padding: 8px 10px;
      border-bottom: 2px solid #cbd5e1;
    }
    .footer {
      margin-top: 20px;
      padding-top: 10px;
      border-top: 1px solid #e2e8f0;
      font-size: 10px;
      color: #94a3b8;
      text-align: center;
    }
  </style>
</head>
<body>
  <div class="header-bar">
    <div>
      <div class="brand-title">PartsPro &bull; Automobile &amp; Bike Parts ERP</div>
      <div class="report-title">${escapeHtml(title)}</div>
    </div>
    <div class="meta-box">
      <div><strong>Generated On:</strong> ${currentDate}</div>
      <div><strong>Total Orders:</strong> ${totalOrders} | <strong>Total Units:</strong> ${totalUnits.toLocaleString()}</div>
    </div>
  </div>

  <div class="kpi-row">
    <div class="kpi-card">
      <div class="kpi-label">Total Orders</div>
      <div class="kpi-value">${totalOrders}</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Approved POs</div>
      <div class="kpi-value" style="color: #059669;">${approvedCount}</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Pending Approval</div>
      <div class="kpi-value" style="color: #d97706;">${pendingCount}</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Partially Received</div>
      <div class="kpi-value" style="color: #2563eb;">${partiallyReceivedCount}</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Total Order Value</div>
      <div class="kpi-value" style="color: #2563eb;">${formatCurrency(totalValue)}</div>
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th style="width: 36px; text-align: center;">#</th>
        <th style="text-align: left;">PO Number</th>
        <th style="text-align: left;">Supplier</th>
        <th style="text-align: left;">Order Date</th>
        <th style="text-align: left;">Delivery Date</th>
        <th style="text-align: left;">Warehouse</th>
        <th style="text-align: center;">Items / Qty</th>
        <th style="text-align: right;">Total Amount</th>
        <th style="text-align: center;">Status</th>
      </tr>
    </thead>
    <tbody>
      ${rowsHtml}
    </tbody>
  </table>

  <div class="footer">
    PartsPro ERP &bull; Official Purchase Orders Summary &bull; Confidential
  </div>
</body>
</html>`;

  let iframe = document.getElementById("__print_purchase_iframe__") as HTMLIFrameElement;
  if (!iframe) {
    iframe = document.createElement("iframe");
    iframe.id = "__print_purchase_iframe__";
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

/**
 * Sample headers for Purchase Items (Order Lines)
 */
export const SAMPLE_PURCHASE_ITEMS_HEADERS = [
  "Product SKU / Code",
  "Product Name",
  "Category",
  "Quantity",
  "Unit Cost (৳)",
];

export const SAMPLE_PURCHASE_ITEMS_DATA = [
  ["BP-001", "Brake Pad (Front) Ceramic", "Bike Parts", 30, 350],
  ["OF-002", "Oil Filter Premium", "Bike Parts", 45, 220],
  ["LUB-001", "Engine Oil 20W-40 4T", "Lubricants", 100, 520],
  ["SP-003", "Spark Plug Laser Iridium", "Bike Parts", 60, 240],
  ["CB-004", "Motorcycle Battery 12V 5Ah", "Automobile Parts", 20, 2100],
  ["AF-006", "Air Filter High Flow", "Bike Parts", 40, 420],
  ["CL-008", "Clutch Plate Set (Heavy Duty)", "Bike Parts", 15, 1450],
];

export function downloadSamplePurchaseItemsExcel(): void {
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet([SAMPLE_PURCHASE_ITEMS_HEADERS, ...SAMPLE_PURCHASE_ITEMS_DATA]);
  ws["!cols"] = [{ wch: 18 }, { wch: 35 }, { wch: 18 }, { wch: 12 }, { wch: 14 }];
  XLSX.utils.book_append_sheet(wb, ws, "Purchase Items");
  const buffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "sample_purchase_items_import.xlsx";
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    if (document.body.contains(a)) document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 1000);
}

export async function parsePurchaseItemsFile(file: File): Promise<any[]> {
  const data = await file.arrayBuffer();
  const workbook = XLSX.read(data, { type: "array" });
  const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
  if (!firstSheet) return [];

  const rawRows: any[][] = XLSX.utils.sheet_to_json(firstSheet, {
    header: 1,
    defval: "",
    blankrows: false,
  });

  if (rawRows.length < 2) return [];

  const storedProducts = typeof window !== "undefined" ? loadStoredProducts() : initialProducts;
  const productByCode = new Map<string, Product>();
  const productByName = new Map<string, Product>();
  for (const p of storedProducts) {
    if (p.code) productByCode.set(p.code.trim().toLowerCase(), p);
    productByName.set(p.name.trim().toLowerCase(), p);
  }

  const itemsMap = new Map<string, any>();
  const dataRows = rawRows.slice(1);

  dataRows.forEach((row, i) => {
    const rawSku = String(row[0] || "").trim();
    const rawName = String(row[1] || "").trim();
    const rawCategory = String(row[2] || "").trim();
    const rawQty = Number(row[3]) || 1;
    const rawCost = Number(row[4]) || 0;

    if (!rawSku && !rawName) return;

    const matched =
      (rawSku ? productByCode.get(rawSku.toLowerCase()) : undefined) ||
      (rawName ? productByName.get(rawName.toLowerCase()) : undefined);

    const name = matched?.name || rawName || `Product ${rawSku}`;
    const code = matched?.code || rawSku || `SKU-${i + 1}`;
    const category = matched?.category || rawCategory || "Bike Parts";
    const currentStock = matched?.stock || 0;
    const quantity = Math.max(1, Math.round(rawQty));
    const unitPrice = rawCost > 0 ? rawCost : matched?.purchasePrice || 350;

    const key = (code || name).trim().toLowerCase();
    if (itemsMap.has(key)) {
      const existing = itemsMap.get(key)!;
      existing.quantity += quantity;
      if (unitPrice > 0) existing.unitPrice = unitPrice;
    } else {
      itemsMap.set(key, {
        id: `po-imp-line-${Date.now()}-${i}`,
        productId: matched?.id || `p-${code.toLowerCase().replace(/[^a-z0-9]/g, "-")}`,
        name,
        code,
        category,
        icon: matched?.icon || initialProducts[0].icon,
        iconClassName: matched?.iconClassName || "bg-blue-100 text-blue-700",
        currentStock,
        quantity,
        unitPrice,
      });
    }
  });

  return Array.from(itemsMap.values());
}
