"use client";

import { ChevronDown, Download, FileSpreadsheet, FileText, Table } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import * as XLSX from "xlsx";

function downloadCsv(rows: (string | number)[][], filename: string) {
  if (!rows || rows.length === 0) return;

  // Add UTF-8 BOM so Excel and spreadsheet applications decode UTF-8 characters properly
  const csvContent =
    "\uFEFF" +
    rows
      .map((row) =>
        row
          .map((cell) => {
            const val = cell === null || cell === undefined ? "" : String(cell);
            return `"${val.replace(/"/g, '""')}"`;
          })
          .join(","),
      )
      .join("\r\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename.endsWith(".csv") ? filename : `${filename}.csv`);
  document.body.appendChild(link);
  link.click();

  // Safely clean up object URL after download has initiated
  setTimeout(() => {
    if (document.body.contains(link)) {
      document.body.removeChild(link);
    }
    URL.revokeObjectURL(url);
  }, 1000);
}

function downloadXlsx(rows: (string | number)[][], filename: string) {
  if (!rows || rows.length === 0) return;

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(rows);
  XLSX.utils.book_append_sheet(wb, ws, "Export");

  const buffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  const cleanName = filename.replace(/\.(csv|xlsx)$/i, "");
  link.setAttribute("download", `${cleanName}.xlsx`);
  document.body.appendChild(link);
  link.click();

  setTimeout(() => {
    if (document.body.contains(link)) {
      document.body.removeChild(link);
    }
    URL.revokeObjectURL(url);
  }, 1000);
}

function printTableAsPdf(rows: (string | number)[][], title: string) {
  if (typeof window === "undefined" || !rows || rows.length === 0) return;

  const [header, ...dataRows] = rows;
  const thHtml = header
    .map(
      (h) =>
        `<th style="border: 1px solid #cbd5e1; padding: 8px 10px; background-color: #f1f5f9; text-align: left; font-size: 11px; font-weight: 700; color: #334155; text-transform: uppercase;">${h}</th>`,
    )
    .join("");

  const trHtml = dataRows
    .map(
      (row, idx) =>
        `<tr style="background-color: ${idx % 2 === 0 ? "#ffffff" : "#f8fafc"};">${row
          .map(
            (c) =>
              `<td style="border: 1px solid #e2e8f0; padding: 7px 10px; font-size: 12px; color: #1e293b;">${c === null || c === undefined ? "" : c}</td>`,
          )
          .join("")}</tr>`,
    )
    .join("");

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${title}</title>
  <style>
    @page { size: landscape; margin: 12mm; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; margin: 0; padding: 20px; color: #0f172a; }
    .header-bar { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid #2563eb; padding-bottom: 12px; margin-bottom: 16px; }
    .title { font-size: 20px; font-weight: 800; color: #0f172a; }
    .subtitle { font-size: 12px; color: #64748b; margin-top: 3px; }
    .meta { font-size: 11px; color: #475569; text-align: right; }
    table { width: 100%; border-collapse: collapse; margin-top: 10px; }
    .footer { margin-top: 20px; font-size: 10px; color: #94a3b8; text-align: center; border-top: 1px solid #e2e8f0; padding-top: 10px; }
  </style>
</head>
<body>
  <div class="header-bar">
    <div>
      <div class="title">Automobile Parts ERP</div>
      <div class="subtitle">${title}</div>
    </div>
    <div class="meta">
      <div><strong>Export Date:</strong> ${new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}</div>
      <div><strong>Total Records:</strong> ${dataRows.length}</div>
    </div>
  </div>
  <table>
    <thead><tr>${thHtml}</tr></thead>
    <tbody>${trHtml}</tbody>
  </table>
  <div class="footer">
    Automobile Parts ERP &bull; System Export &bull; Confidential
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

interface ExportMenuProps {
  getCsvRows: () => (string | number)[][];
  filename: string;
  title?: string;
  onExported?: (format: "CSV" | "PDF") => void;
  className?: string;
}

export default function ExportMenu({ getCsvRows, filename, title, onExported, className }: ExportMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const reportTitle =
    title ||
    filename
      .replace(/\.csv$/i, "")
      .replace(/[-_]/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <div ref={containerRef} className="relative z-30">
      <button
        type="button"
        onClick={() => setIsOpen((value) => !value)}
        aria-expanded={isOpen}
        className={
          className ||
          "flex h-[40px] items-center gap-1.5 sm:gap-2 rounded-xl border border-slate-200 bg-white px-3 sm:px-3.5 text-xs sm:text-sm font-semibold text-slate-600 transition hover:bg-slate-50 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 shadow-2xs cursor-pointer"
        }
      >
        <Download className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={2} />
        Export
        <ChevronDown className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={2} />
      </button>

      {isOpen && (
        <div className="absolute right-0 z-50 mt-2 w-52 overflow-hidden rounded-2xl border border-slate-200 bg-white py-1.5 shadow-xl animate-in fade-in zoom-in-95 duration-150">
          <button
            type="button"
            onClick={() => {
              downloadXlsx(getCsvRows(), filename);
              onExported?.("CSV");
              setIsOpen(false);
            }}
            className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-900 transition cursor-pointer"
          >
            <FileSpreadsheet className="h-4 w-4 text-emerald-600 shrink-0" strokeWidth={2} />
            Export as Excel (.xlsx)
          </button>
          <button
            type="button"
            onClick={() => {
              downloadCsv(getCsvRows(), filename);
              onExported?.("CSV");
              setIsOpen(false);
            }}
            className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition cursor-pointer"
          >
            <Table className="h-4 w-4 text-blue-500 shrink-0" strokeWidth={2} />
            Export as CSV (.csv)
          </button>
          <button
            type="button"
            onClick={() => {
              printTableAsPdf(getCsvRows(), reportTitle);
              onExported?.("PDF");
              setIsOpen(false);
            }}
            className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-xs font-semibold text-slate-700 hover:bg-rose-50 hover:text-rose-900 transition cursor-pointer"
          >
            <FileText className="h-4 w-4 text-rose-500 shrink-0" strokeWidth={2} />
            Export as PDF (.pdf)
          </button>
        </div>
      )}
    </div>
  );
}
