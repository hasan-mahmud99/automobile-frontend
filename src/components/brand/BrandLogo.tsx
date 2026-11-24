import Image from "next/image";

interface BrandLogoProps {
  size?: "sm" | "md" | "lg" | "xl";
  variant?: "light" | "dark";
  centered?: boolean;
}

export default function BrandLogo({
  size = "md",
  variant = "light",
  centered = false,
}: BrandLogoProps) {
  const isDark = variant === "dark";

  const iconSizes = {
    sm: "h-9 w-9",
    md: "h-12 w-12",
    lg: "h-16 w-16",
    xl: "h-20 w-20",
  };

  const pixelDimensions = {
    sm: 36,
    md: 48,
    lg: 64,
    xl: 80,
  };

  return (
    <div className={`flex items-center gap-3.5 ${centered ? "justify-center" : ""}`}>
      {/* Brand Icon */}
      <div className={`relative shrink-0 overflow-hidden rounded-2xl ${iconSizes[size]} drop-shadow-md`}>
        <Image
          src="/images/app-icon.png"
          alt="Parts Business Logo"
          width={pixelDimensions[size]}
          height={pixelDimensions[size]}
          priority
          className="h-full w-full object-contain"
        />
      </div>

      {/* Brand Text */}
      <div className="leading-tight">
        <p
          className={`font-extrabold tracking-tight ${
            isDark ? "text-white" : "text-slate-900"
          } ${
            size === "sm"
              ? "text-lg"
              : size === "lg" || size === "xl"
              ? "text-2xl sm:text-3xl"
              : "text-xl sm:text-2xl"
          }`}
        >
          Parts Business
        </p>
        <p
          className={`font-semibold ${
            isDark ? "text-slate-300" : "text-slate-600"
          } ${
            size === "sm"
              ? "text-xs"
              : size === "lg" || size === "xl"
              ? "text-base"
              : "text-sm sm:text-[15px]"
          }`}
        >
          Management Solution
        </p>
      </div>
    </div>
  );
}


