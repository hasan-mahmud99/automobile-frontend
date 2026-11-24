import { ShieldCheck, TrendingUp, Users } from "lucide-react";

const badges = [
  { id: "trusted", label: "Trusted by Parts Businesses", icon: ShieldCheck },
  { id: "efficiency", label: "Increase Efficiency", icon: Users },
  { id: "growth", label: "Grow Your Business", icon: TrendingUp },
];

export default function TrustBadges() {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5 text-sm sm:text-[15px] font-semibold text-slate-700">
      {badges.map((badge, index) => {
        const Icon = badge.icon;
        return (
          <div key={badge.id} className="flex items-center gap-4">
            {index > 0 && <span className="text-slate-300 font-normal">|</span>}
            <span className="flex items-center gap-2">
              <Icon className="h-5 w-5 text-[#0084ff]" strokeWidth={2.2} />
              {badge.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

