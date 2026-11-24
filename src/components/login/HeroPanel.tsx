import BrandLogo from "@/components/brand/BrandLogo";
import FeatureCard from "@/components/login/FeatureCard";
import HeroIllustration from "@/components/login/HeroIllustration";
import TrustBadges from "@/components/login/TrustBadges";
import { erpModules } from "@/data/login-features";
import { Layers } from "lucide-react";

export default function HeroPanel() {
  return (
    <div className="flex h-full flex-col justify-between gap-8 py-2">
      {/* Top Brand Logo */}
      <BrandLogo size="md" />

      <div className="flex flex-col gap-6 my-auto">
        {/* Main Headings */}
        <div>
          <h1 className="text-3xl sm:text-4xl lg:text-[46px] font-extrabold leading-[1.15] tracking-tight">
            <span className="text-slate-900 block">Parts Business</span>
            <span className="text-[#0084ff] block">Management Solution</span>
          </h1>
          <p className="mt-3.5 text-base sm:text-lg text-slate-600 leading-relaxed font-medium">
            Bike Parts, Automobile Parts, POS, Sales, Purchase, Accounts &amp; Expenses
          </p>
        </div>

        {/* 12 ERP Modules Grid */}
        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700">
              <Layers className="h-4 w-4 text-[#0084ff]" />
              Core Modules Included
            </span>
            <span className="text-xs font-semibold text-slate-500 bg-blue-50 px-2.5 py-0.5 rounded-full ring-1 ring-blue-500/10">
              12 Active Modules
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-2.5 sm:gap-3">
            {erpModules.map((module) => (
              <FeatureCard key={module.id} feature={module} />
            ))}
          </div>
        </div>

        {/* Vehicle & Spare Parts Hero Showcase (2nd Image Preserved) */}
        <div className="pt-2">
          <HeroIllustration />
        </div>
      </div>

      {/* Bottom Trust Badges */}
      <div className="pt-2">
        <TrustBadges />
      </div>
    </div>
  );
}



