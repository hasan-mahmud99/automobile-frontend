import type { FeatureHighlight } from "@/data/login-features";

export default function FeatureCard({ feature }: { feature: FeatureHighlight }) {
  const Icon = feature.icon;

  return (
    <div
      className={`group flex items-start gap-3 rounded-2xl border border-slate-200/90 bg-white/95 p-3 sm:p-3.5 shadow-2xs transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md hover:bg-white ${
        feature.borderColor || "hover:border-blue-300"
      }`}
    >
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-150 group-hover:scale-105 ${feature.iconBgColor} ${feature.iconColor}`}
      >
        <Icon className="h-5 w-5" strokeWidth={2.2} />
      </div>
      <div className="min-w-0 flex-1">
        <h4 className="text-sm font-extrabold text-slate-900 group-hover:text-blue-600 transition truncate">
          {feature.title}
        </h4>
        <p className="mt-0.5 text-xs text-slate-500 font-normal leading-relaxed line-clamp-2">
          {feature.description}
        </p>
      </div>
    </div>
  );
}



