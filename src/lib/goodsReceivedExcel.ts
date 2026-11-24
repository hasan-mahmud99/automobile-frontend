import * as XLSX from "xlsx";
import { initialProducts, loadStoredProducts, type Product } from "@/data/products";
import { initialSuppliers } from "@/data/suppliers";
import { warehouses, type Warehouse } from "@/data/stockMovement";
import type { GoodsReceivedItem, GoodsReceivedRecord, GrnStatus } from "@/data/goodsReceived";
import { formatCurrency } from "@/lib/currency";

export interface ParsedGoodsReceivedRow {
  rowNumber: number;
  grnNo: string;
  poNo: string;
  date: string;
  supplierName: string;
  warehouse: string;
  status: GrnStatus;
  sku: string;
  productName: string;
  quantity: number;
  unitCost: number;
  isValid: boolean;
  validationError?: string;
}

export interface ParsedGrnGroup {
  grnNo: string;
  poNo: string;
  date: string;
  dateISO: string;
  supplierId: string;
  supplierName: string;
  warehouse: Warehouse;
  status: GrnStatus;
  items: GoodsReceivedItem[];
  itemsCount: number;
  totalQuantity: number;
  totalValue: number;
  isExisting: boolean;
  existingId?: string;
  updatedItemCount?: number;
  addedItemCount?: number;
}

export interface GrnImportResult {
  fileName: string;
  totalRows: number;
  validRowsCount: number;
  invalidRows: ParsedGoodsReceivedRow[];
  parsedGrns: ParsedGrnGroup[];
  newGrnCount: number;
  updateGrnCount: number;
  recordsToImport: GoodsReceivedRecord[];
}

/**
 * Downloads a pre-formatted, professional sample Excel workbook for Goods Received import
 */
export function downloadSampleGoodsReceivedExcel(): void {
  if (typeof window === "undefined") return;

  const sampleRows = [
    [
      "GRN Number *",
      "PO Number *",
      "Received Date *",
      "Supplier Name *",
      "Warehouse *",
      "Status",
      "SKU / Part Code *",
      "Product Name",
      "Received Quantity *",
      "Unit Cost (৳)",
    ],
    // GRN-2024-0042 (existing in table: demonstrates increasing quantity in-place!)
    [
      "GRN-2024-0042",
      "PO-2024-0016",
      "2024-11-24",
      "RFL Auto Parts",
      "Main Warehouse",
      "Received",
      "EO-005",
      "Engine Oil 1L",
      15,
      850,
    ],
    [
      "GRN-2024-0042",
      "PO-2024-0016",
      "2024-11-24",
      "RFL Auto Parts",
      "Main Warehouse",
      "Received",
      "BP-001",
      "Brake Pad (Front)",
      10,
      500,
    ],
    // GRN-2024-0041 (existing in table: demonstrates updating items)
    [
      "GRN-2024-0041",
      "PO-2024-0015",
      "2024-11-22",
      "Jamuna Auto Spares",
      "Main Warehouse",
      "Received",
      "AF-006",
      "Air Filter",
      20,
      620,
    ],
    // GRN-2024-0040 (existing in table: Partial GRN)
    [
      "GRN-2024-0040",
      "PO-2024-0014",
      "2024-11-20",
      "Navana Motors Parts",
      "Dhanmondi Outlet",
      "Partial",
      "SP-003",
      "Spark Plug",
      15,
      250,
    ],
    // GRN-2024-0043 (Brand new GRN record)
    [
      "GRN-2024-0043",
      "PO-2024-0043",
      "2024-11-26",
      "Apex Automobile",
      "Mirpur Depot",
      "Received",
      "CB-004",
      "Car Battery 12V",
      8,
      4500,
    ],
    [
      "GRN-2024-0043",
      "PO-2024-0043",
      "2024-11-26",
      "Apex Automobile",
      "Mirpur Depot",
      "Received",
      "DR-003",
      "Drive Chain 428H",
      12,
      750,
    ],
  ];

  const guideRows = [
    ["Goods Received (GRN) Excel Import Instructions & Rules"],
    [""],
    ["Column Name", "Required?", "Accepted Values / Examples", "Description"],
    ["GRN Number", "Yes", "GRN-2024-0042, GRN-2024-0043", "If GRN exists in table, quantities will be increased in-place!"],
    ["PO Number", "Yes", "PO-2024-0016, PO-2024-0043", "Associated purchase order reference"],
    ["Received Date", "Yes", "YYYY-MM-DD (e.g. 2024-11-24) or DD/MM/YYYY", "Date shipment was verified and stocked"],
    ["Supplier Name", "Yes", "RFL Auto Parts, Apex Automobile", "Matches existing suppliers by name or code"],
    ["Warehouse", "Optional", "Main Warehouse, Dhanmondi Outlet", "Defaults to Main Warehouse if empty"],
    ["Status", "Optional", "Received, Partial, Pending, Cancelled", "Defaults to Received"],
    ["SKU / Part Code", "Yes", "EO-005, BP-001, SP-003", "Exact product code or SKU to match catalog item"],
    ["Product Name", "Optional", "Engine Oil 1L, Brake Pad", "Helps matching if SKU differs slightly"],
    ["Received Quantity", "Yes", "Positive integers (e.g. 15, 20)", "If product already in GRN, this quantity is added to existing!"],
    ["Unit Cost (৳)", "Optional", "850, 500, 250", "Cost rate per unit in BDT (৳)"],
    [""],
    ["MERGE & QUANTITY UPDATE RULE:"],
    ["- If an imported product is already in the table, the system will ONLY INCREASE the quantity without duplicate rows."],
    ["- Example: If GRN-2024-0042 has EO-005 with 20 units in table, importing 15 units results in 35 units total."],
  ];

  const wb = XLSX.utils.book_new();
  const wsData = XLSX.utils.aoa_to_sheet(sampleRows);
  const wsGuide = XLSX.utils.aoa_to_sheet(guideRows);

  wsData["!cols"] = [
    { wch: 16 }, // GRN Number
    { wch: 15 }, // PO Number
    { wch: 14 }, // Received Date
    { wch: 22 }, // Supplier Name
    { wch: 18 }, // Warehouse
    { wch: 12 }, // Status
    { wch: 16 }, // SKU
    { wch: 24 }, // Product Name
    { wch: 18 }, // Received Qty
    { wch: 14 }, // Unit Cost
  ];

  wsGuide["!cols"] = [{ wch: 24 }, { wch: 12 }, { wch: 32 }, { wch: 60 }];

  XLSX.utils.book_append_sheet(wb, wsData, "Goods Received");
  XLSX.utils.book_append_sheet(wb, wsGuide, "Import Guidelines");

  XLSX.writeFile(wb, "sample_goods_received_import.xlsx");
}

function normalizeDate(raw: any): { displayDate: string; dateISO: string } {
  if (!raw) {
    const now = new Date();
    return {
      displayDate: now.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
      dateISO: now.toISOString().split("T")[0],
    };
  }

  if (typeof raw === "number") {
    // Excel serial date
    const dateObj = new Date(Math.round((raw - 25569) * 86400 * 1000));
    if (!isNaN(dateObj.getTime())) {
      return {
        displayDate: dateObj.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
        dateISO: dateObj.toISOString().split("T")[0],
      };
    }
  }

  const str = String(raw).trim();
  const dateObj = new Date(str);
  if (!isNaN(dateObj.getTime())) {
    return {
      displayDate: dateObj.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
      dateISO: dateObj.toISOString().split("T")[0],
    };
  }

  return { displayDate: str, dateISO: new Date().toISOString().split("T")[0] };
}

function resolveWarehouse(raw: string): Warehouse {
  const norm = (raw || "").trim().toLowerCase();
  const matched = warehouses.find(
    (w) => w.toLowerCase().includes(norm) || norm.includes(w.toLowerCase())
  );
  return matched || warehouses[0];
}

function resolveSupplier(rawName: string): { supplierId: string; supplierName: string } {
  const norm = (rawName || "").trim().toLowerCase();
  const matched = initialSuppliers.find(
    (s) =>
      s.name.toLowerCase().includes(norm) ||
      norm.includes(s.name.toLowerCase()) ||
      (s.code && s.code.toLowerCase() === norm)
  );
  if (matched) {
    return { supplierId: matched.id, supplierName: matched.name };
  }
  return {
    supplierId: `sup-${norm.replace(/[^a-z0-9]/g, "-") || "custom"}`,
    supplierName: rawName || "General Supplier",
  };
}

/**
 * Parses uploaded Excel / CSV file into GRN records.
 * If the record or product already exists in the table, ONLY INCREASES the quantity!
 */
export async function parseGoodsReceivedFile(
  file: File,
  existingRecords: GoodsReceivedRecord[]
): Promise<GrnImportResult> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "array" });
  const firstSheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[firstSheetName];

  const rawRows: any[][] = XLSX.utils.sheet_to_json(worksheet, {
    header: 1,
    defval: "",
    blankrows: false,
  });

  if (rawRows.length < 2) {
    throw new Error("The uploaded spreadsheet is empty or missing data rows.");
  }

  // Header detection
  let headerIndex = 0;
  for (let i = 0; i < Math.min(5, rawRows.length); i++) {
    const rowStr = rawRows[i].join(" ").toLowerCase();
    if (
      rowStr.includes("grn") ||
      rowStr.includes("sku") ||
      rowStr.includes("product") ||
      rowStr.includes("quantity") ||
      rowStr.includes("qty")
    ) {
      headerIndex = i;
      break;
    }
  }

  const headerRow: string[] = rawRows[headerIndex].map((h: any) => String(h || "").trim().toLowerCase());
  const dataRows = rawRows.slice(headerIndex + 1);

  let colGrn = -1;
  let colPo = -1;
  let colDate = -1;
  let colSupplier = -1;
  let colWarehouse = -1;
  let colStatus = -1;
  let colSku = -1;
  let colProductName = -1;
  let colQty = -1;
  let colCost = -1;

  headerRow.forEach((h, idx) => {
    if (h.includes("grn") || h.includes("receipt no")) colGrn = idx;
    else if (h.includes("po") || h.includes("order no")) colPo = idx;
    else if (h.includes("date") || h.includes("received date")) colDate = idx;
    else if (h.includes("supplier") || h.includes("vendor")) colSupplier = idx;
    else if (h.includes("warehouse") || h.includes("location") || h.includes("depot")) colWarehouse = idx;
    else if (h.includes("status")) colStatus = idx;
    else if (h.includes("sku") || h.includes("code") || h.includes("part")) colSku = idx;
    else if (h.includes("product") || h.includes("item") || h.includes("name") || h.includes("description"))
      colProductName = idx;
    else if (h.includes("qty") || h.includes("quantity") || h.includes("received qty") || h.includes("count"))
      colQty = idx;
    else if (h.includes("cost") || h.includes("price") || h.includes("rate") || h.includes("unit cost"))
      colCost = idx;
  });

  // Fallbacks if not detected by keywords
  if (colGrn === -1) colGrn = 0;
  if (colPo === -1) colPo = 1;
  if (colDate === -1) colDate = 2;
  if (colSupplier === -1) colSupplier = 3;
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

  const existingGrnMap = new Map<string, GoodsReceivedRecord>();
  for (const grn of existingRecords) {
    if (grn.grnNo) existingGrnMap.set(grn.grnNo.trim().toLowerCase(), grn);
  }

  const validParsedRows: ParsedGoodsReceivedRow[] = [];
  const invalidRows: ParsedGoodsReceivedRow[] = [];

  dataRows.forEach((row, i) => {
    const rowNumber = headerIndex + 2 + i;
    const grnVal = String(row[colGrn] || "").trim();
    const poVal = String(row[colPo] || "").trim();
    const dateVal = row[colDate];
    const supplierVal = String(row[colSupplier] || "").trim();
    const warehouseVal = String(row[colWarehouse] || "").trim();
    const statusVal = String(row[colStatus] || "").trim();
    const skuVal = String(row[colSku] || "").trim();
    const prodNameVal = String(row[colProductName] || "").trim();
    const qtyVal = row[colQty];
    const costVal = row[colCost];

    // Completely empty row
    if (!grnVal && !poVal && !prodNameVal && !skuVal) return;

    const numQty = Number(qtyVal);
    if (!skuVal && !prodNameVal) {
      invalidRows.push({
        rowNumber,
        grnNo: grnVal || "N/A",
        poNo: poVal || "N/A",
        date: String(dateVal || ""),
        supplierName: supplierVal,
        warehouse: warehouseVal,
        status: "Received",
        sku: skuVal,
        productName: prodNameVal,
        quantity: numQty || 0,
        unitCost: Number(costVal) || 0,
        isValid: false,
        validationError: "Missing SKU / Part Code or Product Name",
      });
      return;
    }

    if (isNaN(numQty) || numQty <= 0) {
      invalidRows.push({
        rowNumber,
        grnNo: grnVal || "N/A",
        poNo: poVal || "N/A",
        date: String(dateVal || ""),
        supplierName: supplierVal,
        warehouse: warehouseVal,
        status: "Received",
        sku: skuVal,
        productName: prodNameVal,
        quantity: numQty || 0,
        unitCost: Number(costVal) || 0,
        isValid: false,
        validationError: "Received Quantity must be a positive number",
      });
      return;
    }

    validParsedRows.push({
      rowNumber,
      grnNo: grnVal || `GRN-IMPORT-${i + 1}`,
      poNo: poVal || `PO-2024-00${(i % 10) + 1}`,
      date: String(dateVal || ""),
      supplierName: supplierVal,
      warehouse: warehouseVal,
      status: (statusVal as GrnStatus) || "Received",
      sku: skuVal,
      productName: prodNameVal,
      quantity: Math.max(1, Math.round(numQty)),
      unitCost: Number(costVal) || 0,
      isValid: true,
    });
  });

  // Group rows by GRN Number
  const groupedGrnMap = new Map<string, ParsedGrnGroup>();

  for (const r of validParsedRows) {
    const grnKey = r.grnNo.trim().toLowerCase();
    const existingGrn = existingGrnMap.get(grnKey);

    // Resolve product in catalog
    const matchedProduct =
      (r.sku ? productByCode.get(r.sku.trim().toLowerCase()) : undefined) ||
      (r.productName ? productByName.get(r.productName.trim().toLowerCase()) : undefined);

    const name = matchedProduct?.name || r.productName || `Product ${r.sku}`;
    const code = matchedProduct?.code || r.sku || "SKU-PARTS";
    const unitCost = r.unitCost > 0 ? r.unitCost : matchedProduct?.purchasePrice || 450;

    const newItem: GoodsReceivedItem = {
      id: `grn-item-${Date.now()}-${r.rowNumber}`,
      productId: matchedProduct?.id || `p-${code.toLowerCase().replace(/[^a-z0-9]/g, "-")}`,
      name,
      icon: matchedProduct?.icon || initialProducts[0].icon,
      iconClassName: matchedProduct?.iconClassName || "bg-blue-100 text-blue-700",
      quantity: r.quantity,
      unitCost,
    };

    if (!groupedGrnMap.has(grnKey)) {
      const { supplierId, supplierName } = resolveSupplier(r.supplierName);
      const { displayDate, dateISO } = normalizeDate(r.date);
      const warehouse = resolveWarehouse(r.warehouse);

      // Start with a clone of existing items if updating existing GRN
      const initialItems: GoodsReceivedItem[] = existingGrn
        ? existingGrn.items.map((it) => ({ ...it }))
        : [];

      // Check if product already exists in this GRN
      const pCode = code.trim().toLowerCase();
      const pName = name.trim().toLowerCase();
      const pId = newItem.productId.trim().toLowerCase();

      const existingItemIdx = initialItems.findIndex((it) => {
        const itName = (it.name || "").trim().toLowerCase();
        const itPid = (it.productId || "").trim().toLowerCase();
        return (
          (pId && itPid && pId === itPid) ||
          (pName && itName && pName === itName)
        );
      });

      let updatedItemCount = 0;
      let addedItemCount = 0;

      if (existingItemIdx !== -1) {
        // ONLY INCREASE THE QUANTITY!
        initialItems[existingItemIdx] = {
          ...initialItems[existingItemIdx],
          quantity: initialItems[existingItemIdx].quantity + newItem.quantity,
          unitCost: newItem.unitCost > 0 ? newItem.unitCost : initialItems[existingItemIdx].unitCost,
        };
        updatedItemCount++;
      } else {
        initialItems.push(newItem);
        addedItemCount++;
      }

      const totalVal = initialItems.reduce((sum, item) => sum + item.quantity * item.unitCost, 0);
      const totalQty = initialItems.reduce((sum, item) => sum + item.quantity, 0);

      groupedGrnMap.set(grnKey, {
        grnNo: existingGrn ? existingGrn.grnNo : r.grnNo,
        poNo: existingGrn ? existingGrn.poNo : r.poNo,
        date: existingGrn ? existingGrn.date : displayDate,
        dateISO: existingGrn ? existingGrn.dateISO : dateISO,
        supplierId: existingGrn ? existingGrn.supplierId : supplierId,
        supplierName: existingGrn ? existingGrn.supplierName : supplierName,
        warehouse: existingGrn ? existingGrn.warehouse : warehouse,
        status: existingGrn ? existingGrn.status : r.status,
        items: initialItems,
        itemsCount: initialItems.length,
        totalQuantity: totalQty,
        totalValue: totalVal,
        isExisting: !!existingGrn,
        existingId: existingGrn?.id,
        updatedItemCount,
        addedItemCount,
      });
    } else {
      const current = groupedGrnMap.get(grnKey)!;
      const pName = name.trim().toLowerCase();
      const pId = newItem.productId.trim().toLowerCase();

      const existingItem = current.items.find((it) => {
        const itName = (it.name || "").trim().toLowerCase();
        const itPid = (it.productId || "").trim().toLowerCase();
        return (
          (pId && itPid && pId === itPid) ||
          (pName && itName && pName === itName)
        );
      });

      if (existingItem) {
        // ONLY INCREASE THE QUANTITY!
        existingItem.quantity += newItem.quantity;
        if (newItem.unitCost > 0) existingItem.unitCost = newItem.unitCost;
        current.updatedItemCount = (current.updatedItemCount || 0) + 1;
      } else {
        current.items.push(newItem);
        current.addedItemCount = (current.addedItemCount || 0) + 1;
      }

      current.itemsCount = current.items.length;
      current.totalQuantity = current.items.reduce((sum, item) => sum + item.quantity, 0);
      current.totalValue = current.items.reduce((sum, item) => sum + item.quantity * item.unitCost, 0);
    }
  }

  const parsedGrns = Array.from(groupedGrnMap.values());
  const updateGrnCount = parsedGrns.filter((g) => g.isExisting).length;
  const newGrnCount = parsedGrns.filter((g) => !g.isExisting).length;

  const recordsToImport: GoodsReceivedRecord[] = parsedGrns.map((g) => {
    return {
      id: g.existingId || `grn-imp-${Date.now()}-${g.grnNo.toLowerCase().replace(/[^a-z0-9]/g, "")}`,
      grnNo: g.grnNo,
      poNo: g.poNo,
      dateISO: g.dateISO,
      date: g.date,
      supplierId: g.supplierId,
      supplierName: g.supplierName,
      itemsCount: g.itemsCount,
      totalValue: g.totalValue,
      status: g.status,
      warehouse: g.warehouse,
      receivedBy: "Store Manager",
      items: g.items,
    };
  });

  return {
    fileName: file.name,
    totalRows: validParsedRows.length + invalidRows.length,
    validRowsCount: validParsedRows.length,
    invalidRows,
    parsedGrns,
    newGrnCount,
    updateGrnCount,
    recordsToImport,
  };
}

/**
 * Printable executive-grade PDF report for the Goods Received table
 */
export function printGoodsReceivedTablePdf(records: GoodsReceivedRecord[]): void {
  if (typeof window === "undefined" || !records || records.length === 0) return;

  const totalGrns = records.length;
  const receivedCount = records.filter((r) => r.status === "Received").length;
  const partialCount = records.filter((r) => r.status === "Partial").length;
  const totalValue = records.reduce((sum, r) => sum + r.totalValue, 0);
  const totalUnits = records.reduce(
    (sum, r) => sum + r.items.reduce((iSum, it) => iSum + it.quantity, 0),
    0
  );

  const rowsHtml = records
    .map((grn, idx) => {
      const statusColor =
        grn.status === "Received"
          ? "#059669"
          : grn.status === "Partial"
          ? "#d97706"
          : grn.status === "Pending"
          ? "#2563eb"
          : "#dc2626";

      const statusBg =
        grn.status === "Received"
          ? "#ecfdf5"
          : grn.status === "Partial"
          ? "#fffbeb"
          : grn.status === "Pending"
          ? "#eff6ff"
          : "#fef2f2";

      const grnUnits = grn.items.reduce((sum, it) => sum + it.quantity, 0);

      return `
        <tr style="border-bottom: 1px solid #e2e8f0; background: ${idx % 2 === 0 ? "#ffffff" : "#f8fafc"};">
          <td style="padding: 10px 12px; font-family: monospace; color: #64748b; font-size: 11px;">${idx + 1}</td>
          <td style="padding: 10px 12px; font-family: monospace; font-weight: 700; color: #2563eb;">${grn.grnNo}</td>
          <td style="padding: 10px 12px; font-family: monospace; color: #334155;">${grn.poNo}</td>
          <td style="padding: 10px 12px; color: #475569; white-space: nowrap;">${grn.date}</td>
          <td style="padding: 10px 12px; font-weight: 600; color: #0f172a;">${grn.supplierName}</td>
          <td style="padding: 10px 12px; color: #475569;">${grn.warehouse || "Main Warehouse"}</td>
          <td style="padding: 10px 12px; color: #334155; font-weight: 500;">
            ${grn.itemsCount} items (${grnUnits})
          </td>
          <td style="padding: 10px 12px; text-align: right; font-weight: 700; color: #0f172a;">
            ${formatCurrency(grn.totalValue)}
          </td>
          <td style="padding: 10px 12px; text-align: center;">
            <span style="display: inline-block; padding: 3px 8px; border-radius: 6px; font-size: 10px; font-weight: 700; color: ${statusColor}; background: ${statusBg};">
              ${grn.status}
            </span>
          </td>
        </tr>
      `;
    })
    .join("");

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Goods Received (GRN) Registry Report</title>
  <style>
    @page { size: landscape; margin: 12mm; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; margin: 0; padding: 24px; color: #0f172a; }
    .brand-bar { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #2563eb; padding-bottom: 16px; margin-bottom: 20px; }
    .company-title { font-size: 24px; font-weight: 900; color: #0f172a; margin: 0; }
    .company-sub { font-size: 12px; color: #64748b; margin-top: 4px; }
    .report-meta { text-align: right; font-size: 12px; color: #475569; }
    .kpi-container { display: flex; gap: 14px; margin-bottom: 20px; }
    .kpi-box { flex: 1; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px 14px; }
    .kpi-label { font-size: 11px; font-weight: 600; color: #64748b; text-transform: uppercase; }
    .kpi-val { font-size: 18px; font-weight: 800; color: #0f172a; margin-top: 4px; }
    table { width: 100%; border-collapse: collapse; font-size: 11px; }
    th { background: #f1f5f9; color: #475569; font-weight: 700; text-align: left; padding: 9px 12px; border-bottom: 2px solid #cbd5e1; }
    .footer { margin-top: 24px; padding-top: 12px; border-top: 1px solid #e2e8f0; text-align: center; font-size: 11px; color: #94a3b8; }
  </style>
</head>
<body>
  <div class="brand-bar">
    <div>
      <h1 class="company-title">PartsPro ERP</h1>
      <p class="company-sub">Automobile & Bike Parts &bull; Goods Received (GRN) Registry</p>
    </div>
    <div class="report-meta">
      <div><strong>Report Generated:</strong> ${new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}</div>
      <div><strong>Total Records:</strong> ${totalGrns}</div>
    </div>
  </div>

  <div class="kpi-container">
    <div class="kpi-box">
      <div class="kpi-label">Total GRNs</div>
      <div class="kpi-val">${totalGrns}</div>
    </div>
    <div class="kpi-box">
      <div class="kpi-label">Fully Received</div>
      <div class="kpi-val" style="color: #059669;">${receivedCount}</div>
    </div>
    <div class="kpi-box">
      <div class="kpi-label">Partially Received</div>
      <div class="kpi-val" style="color: #d97706;">${partialCount}</div>
    </div>
    <div class="kpi-box">
      <div class="kpi-label">Total Units Received</div>
      <div class="kpi-val">${totalUnits}</div>
    </div>
    <div class="kpi-box">
      <div class="kpi-label">Total Inventory Value</div>
      <div class="kpi-val" style="color: #2563eb;">${formatCurrency(totalValue)}</div>
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th style="width: 35px;">#</th>
        <th>GRN No.</th>
        <th>PO No.</th>
        <th>Received Date</th>
        <th>Supplier</th>
        <th>Warehouse</th>
        <th>Items Received</th>
        <th style="text-align: right;">Total Value</th>
        <th style="text-align: center;">Status</th>
      </tr>
    </thead>
    <tbody>
      ${rowsHtml}
    </tbody>
  </table>

  <div class="footer">
    PartsPro ERP &bull; Official Goods Receipt Voucher Registry &bull; Verified Inventory
  </div>
</body>
</html>`;

  let iframe = document.getElementById("__print_grn_table_pdf_iframe__") as HTMLIFrameElement;
  if (!iframe) {
    iframe = document.createElement("iframe");
    iframe.id = "__print_grn_table_pdf_iframe__";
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
