import Image from "next/image";

export default function HeroIllustration() {
  return (
    <div className="relative w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
      <div className="relative aspect-[16/9] w-full">
        <Image
          src="/images/hero-vehicles-parts.jpg"
          alt="Bike and Automobile Parts Showcase"
          fill
          priority
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 600px"
          className="object-cover object-center"
        />
        {/* Subtle overlay gradient at the bottom for smooth depth */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-900/10 via-transparent to-transparent" />
      </div>
    </div>
  );
}

