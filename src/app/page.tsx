import ContactSection from "@/components/login/ContactSection";
import HeroPanel from "@/components/login/HeroPanel";
import LoginCard from "@/components/login/LoginCard";

export default function LoginPage() {
  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-gradient-to-br from-[#eaf4ff] via-[#f4f8fd] to-[#e6f1fd]">
      {/* Decorative ambient swirls */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-32 -top-32 hidden h-[40rem] w-[40rem] rounded-full bg-blue-200/50 blur-3xl lg:block"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute right-1/4 bottom-0 hidden h-[30rem] w-[30rem] rounded-full bg-sky-200/40 blur-3xl lg:block"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-32 top-1/3 hidden h-[36rem] w-[36rem] rounded-full bg-indigo-100/50 blur-3xl lg:block"
      />

      <div className="relative mx-auto flex min-h-screen max-w-7xl flex-col justify-between px-6 py-8 sm:px-10 lg:px-12 lg:py-10">
        {/* Main Hero and Login Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10 items-center my-auto">
          {/* Left Column: Hero & Features */}
          <div className="lg:col-span-6 xl:col-span-6 pr-0 lg:pr-4">
            <HeroPanel />
          </div>

          {/* Right Column: Top Subtitle & Login Card */}
          <div className="lg:col-span-6 xl:col-span-6 flex flex-col items-center lg:items-end justify-center">
            {/* Top Right Subtitle */}
            <div className="mb-4 hidden items-center gap-2.5 text-sm sm:text-base font-semibold text-slate-600 sm:flex self-center lg:self-end pr-2">
              <span className="h-0.5 w-6 bg-[#0084ff] rounded-full inline-block" />
              <span>Reliable Parts. Smarter Business.</span>
            </div>

            {/* Login Card Container */}
            <div className="w-full flex items-center justify-center lg:justify-end">
              <LoginCard />
            </div>
          </div>
        </div>

        {/* Contact Us & DeshIT-BD Developer Section */}
        <div className="w-full pt-6">
          <ContactSection />
        </div>
      </div>
    </main>
  );
}



