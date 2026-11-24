import type { GoodsReceivedRecord } from "@/data/goodsReceived";
import { formatCurrency } from "@/lib/currency";

export function printGrnSlip(record: GoodsReceivedRecord): void {
  if (typeof window === "undefined") return;

  const itemsHtml = record.items
    .map(
      (item, idx) => {
        const itemOrdered = item.orderedQty ?? (item.quantity + (item.missingQty || 0));
        const itemMissing = item.missingQty ?? Math.max(0, itemOrdered - item.quantity);
        return `
      <tr style="border-bottom: 1px solid #e2e8f0;">
        <td style="padding: 10px 12px; font-size: 12px; color: #64748b; font-family: monospace;">${idx + 1}</td>
        <td style="padding: 10px 12px; font-size: 13px; font-weight: 600; color: #0f172a;">${item.name}</td>
        <td style="padding: 10px 12px; font-size: 12px; color: #64748b; font-family: monospace;">${item.productId.toUpperCase()}</td>
        <td style="padding: 10px 12px; font-size: 13px; font-weight: 600; text-align: center; color: #475569;">${itemOrdered}</td>
        <td style="padding: 10px 12px; font-size: 13px; font-weight: 700; text-align: center; color: #059669;">${item.quantity}</td>
        <td style="padding: 10px 12px; font-size: 13px; font-weight: 700; text-align: center; color: ${itemMissing > 0 ? "#d97706" : "#64748b"};">${itemMissing > 0 ? `${itemMissing} missing` : "0 (Fulfilled)"}</td>
        <td style="padding: 10px 12px; font-size: 13px; text-align: right; color: #334155;">৳${item.unitCost.toLocaleString("en-US")}</td>
        <td style="padding: 10px 12px; font-size: 13px; font-weight: 700; text-align: right; color: #0f172a;">৳${(item.quantity * item.unitCost).toLocaleString("en-US")}</td>
      </tr>
    `;
      },
    )
    .join("");

  const statusColor =
    record.status === "Received"
      ? "#059669"
      : record.status === "Partial"
      ? "#d97706"
      : record.status === "Cancelled"
      ? "#e11d48"
      : "#4f46e5";

  const statusBg =
    record.status === "Received"
      ? "#ecfdf5"
      : record.status === "Partial"
      ? "#fffbeb"
      : record.status === "Cancelled"
      ? "#fff1f2"
      : "#eef2ff";

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>GRN - ${record.grnNo}</title>
  <style>
    @page { size: portrait; margin: 12mm; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      margin: 0;
      padding: 24px;
      color: #0f172a;
      background: #ffffff;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 2px solid #2563eb;
      padding-bottom: 16px;
      margin-bottom: 20px;
    }
    .company-title {
      font-size: 22px;
      font-weight: 800;
      color: #1e3a8a;
      letter-spacing: -0.5px;
    }
    .doc-type {
      font-size: 13px;
      font-weight: 700;
      color: #2563eb;
      text-transform: uppercase;
      letter-spacing: 1px;
      margin-top: 2px;
    }
    .company-meta {
      font-size: 11px;
      color: #64748b;
      margin-top: 4px;
      line-height: 1.4;
    }
    .grn-badge {
      text-align: right;
    }
    .grn-no {
      font-size: 18px;
      font-weight: 800;
      font-family: monospace;
      color: #0f172a;
    }
    .status-tag {
      display: inline-block;
      margin-top: 6px;
      padding: 4px 10px;
      border-radius: 9999px;
      font-size: 11px;
      font-weight: 700;
      color: ${statusColor};
      background: ${statusBg};
      border: 1px solid ${statusColor}40;
    }
    .info-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 16px;
      margin-bottom: 24px;
    }
    .info-item {
      font-size: 12px;
      display: flex;
      justify-content: space-between;
      padding: 4px 0;
      border-bottom: 1px dashed #e2e8f0;
    }
    .info-label {
      color: #64748b;
      font-weight: 600;
    }
    .info-value {
      font-weight: 700;
      color: #0f172a;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 12px;
    }
    th {
      background: #f1f5f9;
      color: #475569;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      padding: 10px 12px;
      border-bottom: 2px solid #cbd5e1;
      text-align: left;
    }
    .total-box {
      margin-top: 20px;
      display: flex;
      justify-content: flex-end;
    }
    .total-card {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 14px 20px;
      width: 260px;
      text-align: right;
    }
    .total-label {
      font-size: 12px;
      font-weight: 600;
      color: #64748b;
    }
    .total-val {
      font-size: 20px;
      font-weight: 800;
      color: #059669;
      margin-top: 4px;
    }
    .signatures {
      margin-top: 60px;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 60px;
    }
    .sig-line {
      border-top: 1px solid #94a3b8;
      padding-top: 8px;
      text-align: center;
      font-size: 11px;
      font-weight: 600;
      color: #475569;
    }
    .footer {
      margin-top: 40px;
      border-top: 1px solid #e2e8f0;
      padding-top: 12px;
      text-align: center;
      font-size: 10px;
      color: #94a3b8;
    }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="company-title">PartsPro Automotive ERP</div>
      <div class="doc-type">Goods Receipt Note (GRN) Voucher</div>
      <div class="company-meta">
        Central Warehouse & Distribution Hub &bull; Tejgaon I/A, Dhaka-1208<br>
        Phone: +880 1700-000000 &bull; Email: inventory@partspro.com.bd
      </div>
    </div>
    <div class="grn-badge">
      <div class="grn-no">${record.grnNo}</div>
      <div class="status-tag">${record.status.toUpperCase()}</div>
      <div style="font-size: 11px; color: #64748b; margin-top: 6px;">Date: <strong>${record.date}</strong></div>
    </div>
  </div>

  <div class="info-grid">
    <div>
      <div class="info-item">
        <span class="info-label">Purchase Order (PO):</span>
        <span class="info-value" style="color: #2563eb;">${record.poNo}</span>
      </div>
      <div class="info-item">
        <span class="info-label">Supplier Name:</span>
        <span class="info-value">${record.supplierName}</span>
      </div>
      <div class="info-item">
        <span class="info-label">Supplier ID:</span>
        <span class="info-value">${record.supplierId}</span>
      </div>
    </div>
    <div>
      <div class="info-item">
        <span class="info-label">Receiving Warehouse:</span>
        <span class="info-value">${record.warehouse}</span>
      </div>
      <div class="info-item">
        <span class="info-label">Received By:</span>
        <span class="info-value">${record.receivedBy}</span>
      </div>
      <div class="info-item">
        <span class="info-label">Total Line Items:</span>
        <span class="info-value">${record.items.length} items (${record.items.reduce((s, i) => s + i.quantity, 0)} units)</span>
      </div>
    </div>
  </div>

  <h3 style="font-size: 13px; font-weight: 700; color: #1e293b; margin-bottom: 8px; text-transform: uppercase; letter-spacing: 0.5px;">
    Received Products Specification
  </h3>

  <table>
    <thead>
      <tr>
        <th style="width: 35px;">#</th>
        <th>Product Description</th>
        <th style="width: 85px;">SKU / Code</th>
        <th style="width: 70px; text-align: center;">Ordered</th>
        <th style="width: 70px; text-align: center;">Qty Recv</th>
        <th style="width: 100px; text-align: center;">Missing</th>
        <th style="width: 90px; text-align: right;">Unit Cost</th>
        <th style="width: 100px; text-align: right;">Total Amount</th>
      </tr>
    </thead>
    <tbody>
      ${itemsHtml}
    </tbody>
  </table>

  <div class="total-box">
    <div class="total-card">
      <div class="total-label">Total Verified Value</div>
      <div class="total-val">${formatCurrency(record.totalValue)}</div>
    </div>
  </div>

  <div class="signatures">
    <div>
      <div class="sig-line">
        <strong>${record.receivedBy}</strong><br>
        Store Keeper / Receiving Officer
      </div>
    </div>
    <div>
      <div class="sig-line">
        <strong>Warehouse Supervisor / QA Manager</strong><br>
        Verified & Stock Added to Inventory
      </div>
    </div>
  </div>

  <div class="footer">
    PartsPro ERP &bull; Official Inventory Receipt Document &bull; Generated on ${new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
  </div>
</body>
</html>`;

  let iframe = document.getElementById("__print_grn_iframe__") as HTMLIFrameElement;
  if (!iframe) {
    iframe = document.createElement("iframe");
    iframe.id = "__print_grn_iframe__";
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "1px";
    iframe.style.height = "1px";
    iframe.style.opacity = "0.01";
    iframe.style.pointerEvents = "none";
    iframe.style.border = "none";
    iframe.style.zIndex = "-1";
    document.body.appendChild(iframe);
  }

  const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
  if (iframeDoc && iframe.contentWindow) {
    iframeDoc.open();
    iframeDoc.write(html);
    iframeDoc.close();

    setTimeout(() => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } catch (err) {
        console.error("Print invocation error:", err);
      }
    }, 350);
  }
}
