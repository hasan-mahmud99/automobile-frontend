import {
  getCustomerProfile,
  getInvoiceDetailForRecord,
  shopInfo,
  type SalesInvoice,
} from "@/data/sales";
import { formatCurrency } from "@/lib/currency";

export function printSalesInvoiceReceipt(invoice: SalesInvoice): void {
  if (typeof window === "undefined") return;

  const detail = getInvoiceDetailForRecord(invoice);
  const customer = getCustomerProfile(invoice.customer);
  const { lines, subtotal, discountAmount, vatAmount, grandTotal } = detail;

  const linesHtml = lines
    .map(
      (line, idx) => `
      <tr style="border-bottom: 1px solid #e2e8f0;">
        <td style="padding: 8px 10px; font-size: 12px; color: #64748b; font-family: monospace;">${idx + 1}</td>
        <td style="padding: 8px 10px; font-size: 13px; font-weight: 600; color: #0f172a;">
          ${line.product.name}
          <div style="font-size: 11px; color: #64748b; font-family: monospace;">SKU: ${line.product.code}</div>
        </td>
        <td style="padding: 8px 10px; font-size: 13px; font-weight: 700; text-align: center; color: #0f172a;">${line.quantity}</td>
        <td style="padding: 8px 10px; font-size: 13px; text-align: right; color: #334155;">৳${line.unitPrice.toLocaleString("en-US")}</td>
        <td style="padding: 8px 10px; font-size: 13px; font-weight: 700; text-align: right; color: #0f172a;">৳${Math.max(line.quantity * line.unitPrice - line.discount, 0).toLocaleString("en-US")}</td>
      </tr>
    `,
    )
    .join("");

  const isDue = invoice.due > 0;
  const statusColor = invoice.status === "Paid" ? "#059669" : "#e11d48";
  const statusBg = invoice.status === "Paid" ? "#ecfdf5" : "#fff1f2";

  const paymentMethodLabel =
    invoice.paymentMethod.charAt(0).toUpperCase() + invoice.paymentMethod.slice(1);

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Sales Invoice - ${invoice.invoiceNo}</title>
  <style>
    @page { size: portrait; margin: 12mm; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      margin: 0;
      padding: 24px;
      color: #0f172a;
      background: #ffffff;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 2px solid #2563eb;
      padding-bottom: 16px;
      margin-bottom: 20px;
    }
    .brand-title {
      font-size: 24px;
      font-weight: 900;
      letter-spacing: -0.5px;
      color: #1e293b;
      margin: 0 0 4px 0;
    }
    .brand-title span { color: #0284c7; }
    .brand-sub {
      font-size: 12px;
      color: #64748b;
      margin: 0;
    }
    .shop-info {
      font-size: 11px;
      color: #475569;
      margin-top: 6px;
      line-height: 1.4;
    }
    .voucher-title-box {
      text-align: right;
    }
    .voucher-tag {
      font-size: 20px;
      font-weight: 800;
      color: #1e3a8a;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin: 0 0 6px 0;
    }
    .voucher-number {
      font-family: monospace;
      font-size: 15px;
      font-weight: 700;
      color: #2563eb;
      background: #eff6ff;
      border: 1px solid #bfdbfe;
      padding: 4px 10px;
      border-radius: 6px;
      display: inline-block;
    }
    .meta-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 14px 18px;
      margin-bottom: 22px;
    }
    .meta-col p {
      margin: 3px 0;
      font-size: 12px;
      color: #475569;
    }
    .meta-col p strong {
      color: #0f172a;
      display: inline-block;
      min-width: 100px;
    }
    .badge {
      display: inline-block;
      padding: 2px 10px;
      border-radius: 9999px;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    table.data-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 20px;
    }
    table.data-table th {
      background: #f1f5f9;
      padding: 10px 12px;
      font-size: 12px;
      font-weight: 700;
      color: #334155;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      border-bottom: 2px solid #cbd5e1;
    }
    .summary-box {
      margin-left: auto;
      width: 320px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 14px 16px;
      margin-bottom: 28px;
    }
    .summary-row {
      display: flex;
      justify-content: space-between;
      font-size: 12px;
      padding: 4px 0;
      color: #475569;
    }
    .summary-row.total {
      border-top: 2px solid #cbd5e1;
      margin-top: 6px;
      padding-top: 8px;
      font-size: 15px;
      font-weight: 800;
      color: #1e3a8a;
    }
    .summary-row.due {
      font-size: 13px;
      font-weight: 700;
      color: ${isDue ? "#e11d48" : "#059669"};
      background: ${isDue ? "#fff1f2" : "#ecfdf5"};
      padding: 6px 8px;
      border-radius: 6px;
      margin-top: 4px;
    }
    .signatures {
      display: flex;
      justify-content: space-between;
      margin-top: 50px;
      padding-top: 10px;
    }
    .sig-line {
      border-top: 1px dashed #94a3b8;
      width: 200px;
      text-align: center;
      padding-top: 8px;
      font-size: 11px;
      color: #475569;
    }
    .footer {
      margin-top: 36px;
      text-align: center;
      font-size: 11px;
      color: #94a3b8;
      border-top: 1px solid #f1f5f9;
      padding-top: 12px;
    }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <h1 class="brand-title">Parts<span>Pro</span></h1>
      <p class="brand-sub">${shopInfo.tagline}</p>
      <div class="shop-info">
        ${shopInfo.address}<br>
        Phone: ${shopInfo.phone} &bull; Email: ${shopInfo.email}
      </div>
    </div>
    <div class="voucher-title-box">
      <div class="voucher-tag">Sales Invoice</div>
      <div class="voucher-number">${invoice.invoiceNo}</div>
      <div style="margin-top: 6px;">
        <span class="badge" style="background: ${statusBg}; color: ${statusColor}; border: 1px solid ${statusColor};">
          ${invoice.status}
        </span>
      </div>
    </div>
  </div>

  <div class="meta-grid">
    <div class="meta-col">
      <p><strong>Customer:</strong> ${invoice.customer || customer.name}</p>
      <p><strong>Phone:</strong> ${invoice.customerPhone || customer.phone || "Walk-in Customer"}</p>
      <p><strong>Address:</strong> ${invoice.customerAddress || customer.address || "Dhaka, Bangladesh"}</p>
      <p><strong>Customer Type:</strong> ${customer.customerType}</p>
    </div>
    <div class="meta-col">
      <p><strong>Invoice Date:</strong> ${invoice.date}</p>
      <p><strong>Invoice Time:</strong> ${invoice.time}</p>
      <p><strong>Payment Method:</strong> ${paymentMethodLabel}</p>
      <p><strong>Payment Status:</strong> <span style="font-weight: 700; color: ${statusColor};">${invoice.status}</span></p>
    </div>
  </div>

  <table class="data-table">
    <thead>
      <tr>
        <th style="text-align: left; width: 36px;">#</th>
        <th style="text-align: left;">Product Item & Code</th>
        <th style="text-align: center; width: 60px;">Qty</th>
        <th style="text-align: right; width: 110px;">Unit Price</th>
        <th style="text-align: right; width: 120px;">Total (৳)</th>
      </tr>
    </thead>
    <tbody>
      ${linesHtml}
    </tbody>
  </table>

  <div class="summary-box">
    <div class="summary-row">
      <span>Subtotal (${lines.length} items):</span>
      <span>${formatCurrency(subtotal)}</span>
    </div>
    ${
      discountAmount > 0
        ? `
    <div class="summary-row" style="color: #059669;">
      <span>Discount (-):</span>
      <span>${formatCurrency(discountAmount)}</span>
    </div>
    `
        : ""
    }
    ${
      vatAmount > 0
        ? `
    <div class="summary-row">
      <span>VAT / Tax (+):</span>
      <span>${formatCurrency(vatAmount)}</span>
    </div>
    `
        : ""
    }
    <div class="summary-row total">
      <span>Grand Total:</span>
      <span>${formatCurrency(grandTotal)}</span>
    </div>
    <div class="summary-row" style="margin-top: 4px; font-weight: 600; color: #059669;">
      <span>Amount Paid:</span>
      <span>${formatCurrency(invoice.paid)}</span>
    </div>
    <div class="summary-row due">
      <span>Amount Due:</span>
      <span>${formatCurrency(invoice.due)}</span>
    </div>
  </div>

  <div class="signatures">
    <div>
      <div class="sig-line">
        <strong>Customer Signature</strong><br>
        Received in good condition
      </div>
    </div>
    <div>
      <div class="sig-line">
        <strong>Authorized Sales Officer</strong><br>
        PartsPro ERP &bull; Billing Desk
      </div>
    </div>
  </div>

  <div class="footer">
    PartsPro ERP &bull; Thank you for your business! &bull; Generated on ${new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
  </div>
</body>
</html>`;

  let iframe = document.getElementById("__print_sales_invoice_iframe__") as HTMLIFrameElement;
  if (!iframe) {
    iframe = document.createElement("iframe");
    iframe.id = "__print_sales_invoice_iframe__";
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
        console.error("Invoice print invocation error:", err);
      }
    }, 350);
  }
}
