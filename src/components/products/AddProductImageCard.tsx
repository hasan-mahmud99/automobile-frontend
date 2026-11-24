"use client";

import { Camera, ChevronLeft, ChevronRight, Package, Upload } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";

const MAX_IMAGES = 4;

interface AddProductImageCardProps {
  images: string[];
  onImagesChange: (images: string[]) => void;
}

export default function AddProductImageCard({ images, onImagesChange }: AddProductImageCardProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleFileSelected(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") return;
      const next = [...images, reader.result];
      onImagesChange(next);
      setActiveIndex(next.length - 1);
    };
    reader.readAsDataURL(file);
  }

  function goToPrevious() {
    if (images.length === 0) return;
    setActiveIndex((current) => (current === 0 ? images.length - 1 : current - 1));
  }

  function goToNext() {
    if (images.length === 0) return;
    setActiveIndex((current) => (current === images.length - 1 ? 0 : current + 1));
  }

  const activeImage = images[activeIndex];

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center gap-2.5">
        <Camera className="h-5 w-5 text-slate-700" strokeWidth={2} />
        <h2 className="text-base font-bold text-slate-900">Product Image</h2>
      </div>

      <div className="relative mt-4 flex aspect-square items-center justify-center rounded-2xl bg-slate-50">
        {activeImage ? (
          <Image
            src={activeImage}
            alt="Product preview"
            fill
            className="rounded-2xl object-cover"
            unoptimized
          />
        ) : (
          <Package className="h-16 w-16 text-slate-300" strokeWidth={1.5} />
        )}

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={goToPrevious}
              aria-label="Previous image"
              className="absolute left-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white text-slate-500 shadow-md transition hover:text-slate-700"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={2} />
            </button>
            <button
              type="button"
              onClick={goToNext}
              aria-label="Next image"
              className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white text-slate-500 shadow-md transition hover:text-slate-700"
            >
              <ChevronRight className="h-4 w-4" strokeWidth={2} />
            </button>
          </>
        )}
      </div>

      <div className="mt-3 flex flex-col items-center gap-2 text-center">
        <p className="text-sm font-semibold text-slate-700">Upload Product Image</p>
        <p className="text-xs text-slate-400">JPG, PNG (Max 2 MB)</p>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="mt-1 flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
        >
          <Upload className="h-4 w-4" strokeWidth={2} />
          Choose File
        </button>
      </div>

      <div className="mt-4 grid grid-cols-4 gap-2">
        {images.map((image, index) => (
          <button
            key={image.slice(0, 32) + index}
            type="button"
            onClick={() => setActiveIndex(index)}
            aria-label={`View image ${index + 1}`}
            aria-current={activeIndex === index}
            className={`relative aspect-square overflow-hidden rounded-xl border-2 bg-slate-50 ${
              activeIndex === index ? "border-blue-500" : "border-transparent"
            }`}
          >
            <Image src={image} alt="" fill className="object-cover" unoptimized />
          </button>
        ))}
        {images.length < MAX_IMAGES && (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            aria-label="Upload another image"
            className="flex aspect-square items-center justify-center rounded-xl border-2 border-dashed border-slate-200 text-slate-400 transition hover:border-blue-300 hover:text-blue-500"
          >
            <Upload className="h-4 w-4" strokeWidth={2} />
          </button>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png"
        className="hidden"
        onChange={handleFileSelected}
        aria-label="Upload product image"
      />
    </div>
  );
}
