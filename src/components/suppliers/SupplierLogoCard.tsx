"use client";

import { Camera, Upload } from "lucide-react";
import Image from "next/image";
import { useRef } from "react";

interface SupplierLogoCardProps {
  monogram: string;
  logoDataUrl: string | null;
  onLogoChange: (dataUrl: string | null) => void;
}

export default function SupplierLogoCard({ monogram, logoDataUrl, onLogoChange }: SupplierLogoCardProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleFileSelected(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") onLogoChange(reader.result);
    };
    reader.readAsDataURL(file);
  }

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center gap-2.5">
        <Camera className="h-5 w-5 text-slate-700" strokeWidth={2} />
        <h2 className="text-base font-bold text-slate-900">Supplier Logo</h2>
      </div>

      <div className="mt-4 flex flex-col items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50/60 px-6 py-8 text-center">
        <span className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-red-500 bg-white text-lg font-bold text-red-600">
          {logoDataUrl ? (
            <Image src={logoDataUrl} alt="Supplier logo preview" width={96} height={96} className="h-24 w-24 object-cover" unoptimized />
          ) : (
            monogram
          )}
        </span>
        <span>
          <span className="block text-sm font-semibold text-slate-700">Upload Supplier Logo</span>
          <span className="mt-0.5 block text-xs text-slate-400">JPG, PNG (Max 2 MB)</span>
        </span>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
        >
          <Upload className="h-4 w-4" strokeWidth={2} />
          Choose File
        </button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png"
        className="hidden"
        onChange={handleFileSelected}
        aria-label="Upload supplier logo"
      />
    </div>
  );
}
