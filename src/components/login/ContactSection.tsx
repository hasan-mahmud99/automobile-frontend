import Image from "next/image";
import {
  ExternalLink,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  PhoneCall,
  Sparkles,
} from "lucide-react";

export default function ContactSection() {
  return (
    <section className="relative mt-8 rounded-3xl border border-blue-100/90 bg-white/95 p-6 sm:p-8 shadow-xl shadow-blue-950/5 backdrop-blur-md">
      {/* Section Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-6">
        <div className="flex items-center gap-4">
          {/* Company Logo */}
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
            <Image
              src="https://deshit-bd.com/images/logo.png"
              alt="DeshIT-BD Logo"
              fill
              className="object-contain"
              unoptimized
            />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3.5 py-1 text-xs sm:text-sm font-bold text-blue-700 ring-1 ring-blue-700/10">
                <Sparkles className="h-4 w-4 text-blue-600" />
                Design and Development by DeshIT-BD
              </span>
            </div>
            <h3 className="mt-1 text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900">
              Contact Us &amp; Technical Support
            </h3>
          </div>
        </div>

        <a
          href="https://deshit-bd.com"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 hover:bg-blue-600 px-5 py-3 text-sm sm:text-base font-bold text-white shadow-sm transition duration-150 self-start sm:self-auto cursor-pointer"
        >
          <Globe className="h-4.5 w-4.5" />
          <span>Visit DeshIT-BD</span>
          <ExternalLink className="h-4 w-4 opacity-70" />
        </a>
      </div>

      {/* Information Cards Grid (Larger font size for high visibility) */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {/* WhatsApp & Direct Call */}
        <a
          href="https://wa.me/01537570379?text=Hi!%20I%E2%80%99m%20interested%E2%80%94can%20we%20chat%3F"
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-start gap-4 rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50/60 to-white p-5 transition-all duration-150 hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md hover:shadow-emerald-500/10 cursor-pointer"
        >
          <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-emerald-500 text-white shadow-md shadow-emerald-500/20 group-hover:scale-105 transition">
            <MessageCircle className="h-6.5 w-6.5" strokeWidth={2.2} />
          </div>
          <div className="leading-snug min-w-0">
            <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-emerald-700">
              WhatsApp &amp; Direct Call
            </span>
            <p className="mt-1 text-lg sm:text-xl font-extrabold text-slate-900 group-hover:text-emerald-700 transition truncate">
              +880 1537-570379
            </p>
            <p className="mt-1 text-xs sm:text-sm text-slate-500 font-medium">
              Click to chat instantly on WhatsApp
            </p>
          </div>
        </a>

        {/* Office Address with Google Maps */}
        <a
          href="https://maps.app.goo.gl/ktrgjJXDzM8NGBdS7"
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-start gap-4 rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50/60 to-white p-5 transition-all duration-150 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md hover:shadow-blue-500/10 cursor-pointer"
        >
          <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-[#0084ff] text-white shadow-md shadow-blue-500/20 group-hover:scale-105 transition">
            <MapPin className="h-6.5 w-6.5" strokeWidth={2.2} />
          </div>
          <div className="leading-snug min-w-0">
            <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-blue-700">
              Office Location
            </span>
            <p className="mt-1 text-base sm:text-lg font-extrabold text-slate-900 group-hover:text-blue-700 transition leading-snug">
              House D/36, Block E, Lalmatia, Dhaka-1207
            </p>
            <p className="mt-1 text-xs sm:text-sm text-slate-500 font-medium">
              Click to open on Google Maps
            </p>
          </div>
        </a>

        {/* Official Email */}
        <a
          href="mailto:info@deshit-bd.com"
          className="group flex items-start gap-4 rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50/60 to-white p-5 transition-all duration-150 hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md hover:shadow-indigo-500/10 sm:col-span-2 lg:col-span-1 cursor-pointer"
        >
          <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md shadow-indigo-500/20 group-hover:scale-105 transition">
            <Mail className="h-6.5 w-6.5" strokeWidth={2.2} />
          </div>
          <div className="leading-snug min-w-0">
            <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-indigo-700">
              Official Email
            </span>
            <p className="mt-1 text-lg sm:text-xl font-extrabold text-slate-900 group-hover:text-indigo-700 transition truncate">
              info@deshit-bd.com
            </p>
            <p className="mt-1 text-xs sm:text-sm text-slate-500 font-medium">
              Click to send an email inquiry
            </p>
          </div>
        </a>
      </div>
    </section>
  );
}
