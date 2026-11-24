"use client";

import BrandLogo from "@/components/brand/BrandLogo";
import LoginForm from "@/components/login/LoginForm";

export default function LoginCard() {
  const currentYear = new Date().getFullYear();

  return (
    <div className="w-full max-w-[580px]">
      {/* Main White Card */}
      <div className="rounded-[32px] bg-white p-8 sm:p-10 shadow-2xl shadow-blue-950/10 border border-slate-200/70">
        {/* Brand Logo Centered */}
        <div className="flex justify-center pt-1 pb-3">
          <BrandLogo size="lg" centered />
        </div>

        {/* Heading & Subtitle */}
        <div className="mt-5 mb-6 text-left">
          <h2 className="text-3xl sm:text-[32px] font-extrabold text-slate-900 tracking-tight">
            Welcome Back
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-500 leading-relaxed font-normal">
            Sign in to access your account and manage your parts business efficiently.
          </p>
        </div>

        {/* Form */}
        <LoginForm />
      </div>

      {/* Footer Below Card (Dynamic Year 2022 to Current Year) */}
      <div className="mt-5 flex items-center justify-between px-2 text-xs sm:text-sm text-slate-400 font-medium">
        <span>© 2022-{currentYear} Parts Business Management Solution. All rights reserved.</span>
        <span>v1.0.0</span>
      </div>
    </div>
  );
}


