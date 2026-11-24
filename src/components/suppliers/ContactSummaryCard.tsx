import { Globe, Mail, MapPin, Phone, User } from "lucide-react";
import type { SupplierCountry } from "@/data/suppliers";

interface ContactSummaryCardProps {
  phone: string;
  email: string;
  website: string;
  billingAddress: string;
  country: SupplierCountry;
}

export default function ContactSummaryCard({ phone, email, website, billingAddress, country }: ContactSummaryCardProps) {
  return (
    <div className="rounded-2xl border border-blue-100 bg-blue-50/60 p-5 shadow-sm sm:p-6">
      <div className="flex items-center gap-2.5">
        <User className="h-5 w-5 text-blue-600" strokeWidth={2} />
        <h2 className="text-base font-bold text-slate-900">Contact Summary</h2>
      </div>

      <div className="mt-3 space-y-2.5 text-sm text-slate-600">
        <div className="flex items-center gap-2.5">
          <Phone className="h-4 w-4 shrink-0 text-slate-400" strokeWidth={2} />
          <span>{phone || "N/A"}</span>
        </div>
        <div className="flex items-center gap-2.5">
          <Mail className="h-4 w-4 shrink-0 text-slate-400" strokeWidth={2} />
          <span>{email || "N/A"}</span>
        </div>
        <div className="flex items-center gap-2.5">
          <Globe className="h-4 w-4 shrink-0 text-slate-400" strokeWidth={2} />
          <span>{website || "N/A"}</span>
        </div>
        <div className="flex items-start gap-2.5">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" strokeWidth={2} />
          <span className="whitespace-pre-line">{billingAddress || "N/A"}</span>
        </div>
        <div className="flex items-center gap-2.5 pt-1 font-semibold text-slate-900">
          <span aria-hidden="true">{country.flag}</span>
          {country.name}
        </div>
      </div>
    </div>
  );
}
