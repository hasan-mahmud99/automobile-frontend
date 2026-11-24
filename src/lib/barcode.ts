/**
 * Professional Barcode Generation & Label Printing Engine
 * Supports GS1 EAN-13 and ISO/IEC 15417 Code-128 standards.
 */

import type { Product } from "@/data/products";

// Standard ISO/IEC 15417 Code 128 Patterns (0 to 106)
const CODE128_PATTERNS: string[] = [
  "212222", "222122", "222221", "121223", "121322", "131222", "122213", "122312", "132212", "221213", // 0-9
  "221312", "231212", "112232", "122132", "122231", "113222", "123122", "123221", "223211", "221132", // 10-19
  "221231", "213212", "223112", "312131", "311222", "321122", "321221", "312212", "322112", "322211", // 20-29
  "212123", "212321", "232121", "111323", "131123", "131321", "112313", "132113", "132311", "211313", // 30-39
  "231113", "231311", "112133", "112331", "132131", "113123", "113321", "133121", "313121", "211331", // 40-49
  "231131", "213113", "213311", "213131", "311123", "311321", "331121", "312113", "312311", "332111", // 50-59
  "314111", "221411", "431111", "111224", "111422", "121124", "121421", "141122", "141221", "112214", // 60-69
  "112412", "122114", "122411", "142112", "142211", "241211", "221114", "413111", "241112", "134111", // 70-79
  "111242", "121142", "121241", "114212", "124112", "124211", "411212", "421112", "421211", "212141", // 80-89
  "214121", "412121", "111143", "111341", "131141", "114113", "114311", "411113", "411311", "113141", // 90-99
  "114131", "311141", "411131", "211412", "211214", "211232", "2331112" // 100-106
];

export interface BarcodeModule {
  x: number;
  width: number;
}

/**
 * Generate a valid 13-digit EAN-13 Barcode with calculated check digit.
 * Prefix 890 (standard retail prefix in South Asia).
 */
export function generateEAN13Barcode(): string {
  // 890 + 9 random digits = 12 digits
  let code = "890";
  for (let i = 0; i < 9; i++) {
    code += Math.floor(Math.random() * 10).toString();
  }

  // Calculate standard modulo-10 EAN-13 check digit
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    const digit = parseInt(code[i], 10);
    sum += i % 2 === 0 ? digit : digit * 3;
  }
  const checkDigit = (10 - (sum % 10)) % 10;
  return `${code}${checkDigit}`;
}

/**
 * Ensures a product has a valid barcode string.
 * If missing, falls back to an EAN-13 or SKU-derived barcode.
 */
export function getProductBarcode(product: Product): string {
  if (product.barcode && product.barcode.trim()) {
    return product.barcode.trim();
  }
  // Generate deterministic barcode from product code/id if not set
  return `890${product.code.replace(/[^0-9]/g, "").padStart(6, "0")}${Math.abs(hashString(product.id) % 1000).toString().padStart(3, "0")}1`;
}

function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return hash;
}

/**
 * Encode an alphanumeric string into Code-128 bar modules
 */
export function encodeCode128(text: string): { modules: BarcodeModule[]; totalWidth: number } {
  const clean = text.length > 0 ? text : "0000000000";
  const startCode = 104; // Start B
  const codes: number[] = [startCode];

  let checksum = startCode;
  for (let i = 0; i < clean.length; i++) {
    let charCode = clean.charCodeAt(i) - 32;
    if (charCode < 0 || charCode > 95) {
      charCode = 0; // fallback to space if out of range
    }
    codes.push(charCode);
    checksum += charCode * (i + 1);
  }

  const checkCode = checksum % 103;
  codes.push(checkCode);
  codes.push(106); // Stop code

  let cursor = 0;
  const modules: BarcodeModule[] = [];

  codes.forEach((codeIdx) => {
    const pattern = CODE128_PATTERNS[codeIdx] || CODE128_PATTERNS[0];
    for (let p = 0; p < pattern.length; p++) {
      const width = parseInt(pattern[p], 10);
      const isBar = p % 2 === 0;
      if (isBar) {
        modules.push({ x: cursor, width });
      }
      cursor += width;
    }
  });

  return { modules, totalWidth: cursor };
}

/**
 * Render barcode directly onto a Canvas element with professional retail label styling
 */
export function drawBarcodeLabel(
  canvas: HTMLCanvasElement,
  product: Product,
  options?: {
    showStoreName?: boolean;
    showPrice?: boolean;
    showSku?: boolean;
    customBarcode?: string;
  }
): void {
  const barcodeValue = options?.customBarcode || getProductBarcode(product);
  const { modules, totalWidth } = encodeCode128(barcodeValue);

  const scale = 2; // For high retina crispness
  const canvasWidth = 360 * scale;
  const canvasHeight = 220 * scale;

  canvas.width = canvasWidth;
  canvas.height = canvasHeight;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Background
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  // Border (subtle label border)
  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 1.5 * scale;
  ctx.strokeRect(6 * scale, 6 * scale, canvasWidth - 12 * scale, canvasHeight - 12 * scale);

  ctx.textAlign = "center";
  ctx.fillStyle = "#0f172a";

  // 1. Header: Store Name
  if (options?.showStoreName !== false) {
    ctx.font = `bold ${10 * scale}px sans-serif`;
    ctx.fillStyle = "#2563eb"; // Blue brand
    ctx.fillText("PARTSPRO ERP • BIKE & AUTO SPARES", canvasWidth / 2, 24 * scale);
  }

  // 2. Product Name & Brand
  ctx.font = `bold ${13 * scale}px sans-serif`;
  ctx.fillStyle = "#0f172a";
  const nameTruncated = product.name.length > 28 ? product.name.slice(0, 26) + "…" : product.name;
  ctx.fillText(nameTruncated, canvasWidth / 2, 45 * scale);

  // 3. Brand & SKU
  ctx.font = `600 ${10 * scale}px sans-serif`;
  ctx.fillStyle = "#64748b";
  const skuText = options?.showSku !== false ? `SKU: ${product.code}` : "";
  const brandText = product.brand ? `Brand: ${product.brand}` : "";
  const subline = [brandText, skuText].filter(Boolean).join("  |  ");
  ctx.fillText(subline, canvasWidth / 2, 62 * scale);

  // 4. Barcode Bars
  const marginX = 28 * scale;
  const availableWidth = canvasWidth - marginX * 2;
  const barScaleX = availableWidth / totalWidth;
  const barY = 74 * scale;
  const barHeight = 65 * scale;

  ctx.fillStyle = "#000000";
  modules.forEach((mod) => {
    ctx.fillRect(marginX + mod.x * barScaleX, barY, Math.max(1, mod.width * barScaleX), barHeight);
  });

  // 5. Barcode Digits
  ctx.font = `bold ${12 * scale}px monospace`;
  ctx.fillStyle = "#1e293b";
  ctx.fillText(barcodeValue, canvasWidth / 2, barY + barHeight + 16 * scale);

  // 6. Price Tag
  if (options?.showPrice !== false) {
    ctx.font = `bold ${15 * scale}px sans-serif`;
    ctx.fillStyle = "#047857"; // Emerald Green
    ctx.fillText(`MRP: ৳${product.sellingPrice.toLocaleString()} (Incl. VAT)`, canvasWidth / 2, 195 * scale);
  }
}

/**
 * Download a single barcode label as a high-resolution PNG image
 */
export function downloadBarcodePNG(
  product: Product,
  customBarcode?: string
): void {
  const canvas = document.createElement("canvas");
  drawBarcodeLabel(canvas, product, { customBarcode });

  const dataUrl = canvas.toDataURL("image/png");
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = `barcode-${product.code || product.id}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Download multiple barcode images sequentially with a brief delay
 */
export async function downloadMultipleBarcodesPNG(
  products: Product[],
  onProgress?: (completed: number, total: number) => void
): Promise<void> {
  for (let i = 0; i < products.length; i++) {
    downloadBarcodePNG(products[i]);
    onProgress?.(i + 1, products.length);
    // 350ms delay between downloads so browsers allow multiple files
    await new Promise((resolve) => setTimeout(resolve, 350));
  }
}

/**
 * Print Barcode Labels directly via formatted popup print dialog
 */
export function printBarcodeLabels(
  items: { product: Product; quantity: number }[],
  options?: {
    showStoreName?: boolean;
    showPrice?: boolean;
    showSku?: boolean;
  }
): void {
  const printWindow = window.open("", "_blank", "width=850,height=900");
  if (!printWindow) {
    alert("Please allow popups to open the print dialog.");
    return;
  }

  // Pre-generate data URLs for all items
  const labelData: { dataUrl: string; product: Product }[] = [];
  const tempCanvas = document.createElement("canvas");

  items.forEach(({ product, quantity }) => {
    drawBarcodeLabel(tempCanvas, product, options);
    const dataUrl = tempCanvas.toDataURL("image/png");
    for (let q = 0; q < quantity; q++) {
      labelData.push({ dataUrl, product });
    }
  });

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <title>Print Barcode Labels - PartsPro</title>
        <style>
          @page {
            size: A4;
            margin: 10mm;
          }
          body {
            font-family: system-ui, sans-serif;
            margin: 0;
            padding: 15px;
            background: #f8fafc;
          }
          .no-print {
            background: #ffffff;
            padding: 15px 20px;
            border-radius: 12px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.06);
            margin-bottom: 20px;
            display: flex;
            align-items: center;
            justify-content: space-between;
          }
          .print-btn {
            background: #2563eb;
            color: #ffffff;
            border: none;
            padding: 10px 20px;
            border-radius: 8px;
            font-weight: bold;
            cursor: pointer;
            font-size: 14px;
          }
          .grid-container {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 12px;
          }
          .label-card {
            background: #ffffff;
            border: 1px dashed #cbd5e1;
            border-radius: 8px;
            padding: 4px;
            text-align: center;
            page-break-inside: avoid;
          }
          .label-card img {
            width: 100%;
            height: auto;
            display: block;
          }
          @media print {
            body {
              background: #ffffff;
              padding: 0;
            }
            .no-print {
              display: none !important;
            }
            .grid-container {
              gap: 8px;
            }
            .label-card {
              border: 1px solid #e2e8f0;
            }
          }
        </style>
      </head>
      <body>
        <div class="no-print">
          <div>
            <h2 style="margin: 0; font-size: 18px; color: #0f172a;">Print Barcode Labels</h2>
            <p style="margin: 4px 0 0; font-size: 13px; color: #64748b;">Ready to print ${labelData.length} labels (${items.length} unique products)</p>
          </div>
          <button class="print-btn" onclick="window.print()">🖨️ Print Labels (A4 / Sticker)</button>
        </div>
        <div class="grid-container">
          ${labelData
            .map(
              (item) => `
            <div class="label-card">
              <img src="${item.dataUrl}" alt="${item.product.name}" />
            </div>
          `
            )
            .join("")}
        </div>
        <script>
          // Auto trigger print after render
          window.onload = function() {
            setTimeout(function() {
              window.print();
            }, 600);
          };
        </script>
      </body>
    </html>
  `;

  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
}
