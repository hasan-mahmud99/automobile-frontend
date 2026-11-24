"use client";

import { Check, Plus, ScanLine, X, Zap } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { initialProducts, type Product } from "@/data/products";
import { formatCurrency } from "@/lib/currency";

interface PosBarcodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScanAdd: (productId: string) => void;
}

function playScannerBeep() {
  try {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(1200, ctx.currentTime);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.12);
  } catch {
    // AudioContext not allowed or not supported in environment
  }
}

export default function PosBarcodeModal({
  isOpen,
  onClose,
  onScanAdd,
}: PosBarcodeModalProps) {
  const [barcodeInput, setBarcodeInput] = useState("");
  const [lastScanned, setLastScanned] = useState<Product | null>(null);
  const [errorText, setErrorText] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setBarcodeInput("");
      setLastScanned(null);
      setErrorText("");
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  function handleScan(codeOrId: string) {
    const query = codeOrId.trim().toLowerCase();
    if (!query) return;

    const matched = initialProducts.find(
      (p) =>
        p.code.toLowerCase() === query ||
        p.id.toLowerCase() === query ||
        p.name.toLowerCase().includes(query) ||
        (p.barcode && p.barcode.toLowerCase() === query),
    );

    if (matched) {
      playScannerBeep();
      onScanAdd(matched.id);
      setLastScanned(matched);
      setErrorText("");
      setBarcodeInput("");
      inputRef.current?.focus();
    } else {
      setErrorText(`No product found matching "${codeOrId}".`);
      setLastScanned(null);
    }
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    handleScan(barcodeInput);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-lg rounded-2xl border border-slate-100 bg-white p-6 shadow-2xl animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <ScanLine className="h-5 w-5" strokeWidth={2} />
            </span>
            <div>
              <h3 className="text-base font-bold text-slate-900">Barcode Scanner</h3>
              <p className="text-xs text-slate-500">Scan or type SKU / Barcode to add directly</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" strokeWidth={2} />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <label htmlFor="barcode-input" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Enter SKU, Product Code or Barcode:
            </label>
            <div className="flex gap-2">
              <input
                ref={inputRef}
                id="barcode-input"
                type="text"
                value={barcodeInput}
                onChange={(e) => setBarcodeInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleScan(barcodeInput);
                  }
                }}
                placeholder="e.g. BP-001, OF-002, CB-004..."
                className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-mono text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
              />
              <button
                type="button"
                onClick={() => handleScan(barcodeInput)}
                className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                <Plus className="h-4 w-4" strokeWidth={2.5} />
                Scan &amp; Add
              </button>
            </div>
          </div>

          {errorText && (
            <p className="rounded-xl border border-red-200 bg-red-50 p-2.5 text-xs font-medium text-red-600">
              {errorText}
            </p>
          )}

          {lastScanned && (
            <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-200 text-emerald-800">
                <Check className="h-4 w-4" strokeWidth={3} />
              </span>
              <div className="flex-1">
                <p className="font-bold text-slate-900">{lastScanned.name}</p>
                <p className="text-slate-600">
                  {lastScanned.code} · {formatCurrency(lastScanned.sellingPrice)} · Added to current sale!
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="mt-5 border-t border-slate-100 pt-4">
          <p className="mb-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Quick Click Demo Barcodes:
          </p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 max-h-48 overflow-y-auto pr-1">
            {initialProducts.map((p) => {
              const Icon = p.icon;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleScan(p.code)}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 p-2 text-left transition hover:border-blue-300 hover:bg-blue-50/50"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                    <Icon className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-slate-800">{p.code}</p>
                    <p className="truncate text-[10px] text-slate-500">{p.name}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
