"use client";

import { Camera, User } from "lucide-react";
import Image from "next/image";
import { useRef } from "react";

interface ProfilePhotoCardProps {
  photoDataUrl: string | null;
  onPhotoChange: (dataUrl: string | null) => void;
}

export default function ProfilePhotoCard({ photoDataUrl, onPhotoChange }: ProfilePhotoCardProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleFileSelected(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") onPhotoChange(reader.result);
    };
    reader.readAsDataURL(file);
  }

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center gap-2.5">
        <Camera className="h-5 w-5 text-slate-700" strokeWidth={2} />
        <h2 className="text-base font-bold text-slate-900">Profile Photo</h2>
      </div>

      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        className="mt-4 flex w-full flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-slate-200 px-6 py-10 text-center transition hover:border-blue-300 hover:bg-blue-50/40"
      >
        <span className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-blue-50 text-blue-400">
          {photoDataUrl ? (
            <Image src={photoDataUrl} alt="Customer photo preview" width={64} height={64} className="h-16 w-16 object-cover" unoptimized />
          ) : (
            <User className="h-8 w-8" strokeWidth={1.75} />
          )}
        </span>
        <span>
          <span className="block text-sm font-semibold text-slate-700">Upload Customer Photo</span>
          <span className="mt-0.5 block text-xs text-slate-400">JPG, PNG (Max 2 MB)</span>
        </span>
      </button>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png"
        className="hidden"
        onChange={handleFileSelected}
        aria-label="Upload customer photo"
      />
    </div>
  );
}
