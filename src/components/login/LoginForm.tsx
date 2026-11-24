"use client";

import {
  AlertCircle,
  BarChart3,
  Briefcase,
  Check,
  CheckCircle2,
  Crown,
  Eye,
  EyeOff,
  Headphones,
  Lock,
  LogIn,
  Mail,
  ShoppingCart,
  Sparkles,
  Zap,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import {
  getRememberedEmail,
  loginUser,
  setRememberedEmail,
  getDefaultLandingPage,
} from "@/lib/auth";

type AuthStatus = "idle" | "checking" | "success" | "error";

const quickRoles = [
  {
    label: "Admin",
    icon: Crown,
    email: "admin@partsbiz.com",
    pass: "admin",
    theme: "purple",
    desc: "Full Access",
  },
  {
    label: "Salesman",
    icon: ShoppingCart,
    email: "karim@partsbiz.com",
    pass: "pass1234",
    theme: "amber",
    desc: "POS & Sales",
  },
  {
    label: "Store Manager",
    icon: Briefcase,
    email: "rahim@partsbiz.com",
    pass: "pass1234",
    theme: "blue",
    desc: "Operations",
  },
  {
    label: "Accountant",
    icon: BarChart3,
    email: "hasan@partsbiz.com",
    pass: "pass1234",
    theme: "emerald",
    desc: "Accounts",
  },
];

const roleStyles: Record<string, { card: string; icon: string; title: string }> = {
  purple: {
    card: "hover:border-purple-300 hover:bg-purple-50/50",
    icon: "bg-purple-100 text-purple-700",
    title: "text-purple-950",
  },
  amber: {
    card: "hover:border-amber-300 hover:bg-amber-50/50",
    icon: "bg-amber-100 text-amber-700",
    title: "text-amber-950",
  },
  blue: {
    card: "hover:border-blue-300 hover:bg-blue-50/50",
    icon: "bg-blue-100 text-blue-700",
    title: "text-blue-950",
  },
  emerald: {
    card: "hover:border-emerald-300 hover:bg-emerald-50/50",
    icon: "bg-emerald-100 text-emerald-700",
    title: "text-emerald-950",
  },
};

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@partsbiz.com");
  const [password, setPassword] = useState("admin");
  const [selectedRole, setSelectedRole] = useState<string>("Admin");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [status, setStatus] = useState<AuthStatus>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const isSubmitting = status === "checking";

  useEffect(() => {
    const remembered = getRememberedEmail();
    if (remembered) {
      setEmail(remembered);
      setRememberMe(true);
      const matched = quickRoles.find((r) => r.email === remembered);
      if (matched) {
        setSelectedRole(matched.label);
      }
    }
  }, []);

  function handleRoleSelect(role: (typeof quickRoles)[0]) {
    setSelectedRole(role.label);
    setEmail(role.email);
    setPassword(role.pass);
    if (status !== "checking") {
      setStatus("idle");
      setErrorMessage("");
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setStatus("checking");

    window.setTimeout(() => {
      const result = loginUser(email, password);
      if (result.success && result.user) {
        setRememberedEmail(email, rememberMe);
        setStatus("success");
        const landingPage = getDefaultLandingPage(result.user);
        window.setTimeout(() => router.push(landingPage), 500);
      } else {
        setStatus("error");
        setErrorMessage(result.error || "Invalid email or password. Please try again.");
      }
    }, 500);
  }

  function handleInputChange() {
    if (status !== "checking") {
      setStatus("idle");
      setErrorMessage("");
    }
  }

  return (
    <form className="flex flex-col gap-5 sm:gap-6" onSubmit={handleSubmit} noValidate>
      {/* Quick Roles Checkbox / Card Selector */}
      <div className="rounded-2xl border border-blue-100/90 bg-gradient-to-b from-[#f8fbff] to-[#f2f7ff] p-4 sm:p-5 shadow-2xs">
        <div className="flex items-center justify-between mb-3.5">
          <span className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wide text-slate-800">
            <Zap className="h-4 w-4 text-[#0084ff] fill-[#0084ff]" />
            Quick Demo Login
          </span>
          <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-[#0084ff] shadow-2xs">
            1-Click Fill
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {quickRoles.map((role) => {
            const Icon = role.icon;
            const style = roleStyles[role.theme];
            const isSelected = selectedRole === role.label && email === role.email;

            return (
              <button
                key={role.label}
                type="button"
                onClick={() => handleRoleSelect(role)}
                className={`group relative flex flex-col justify-between rounded-2xl border p-3 sm:p-3.5 text-left transition-all duration-150 cursor-pointer min-h-[90px] ${
                  isSelected
                    ? "border-[#0084ff] bg-white ring-2 ring-blue-500/25 shadow-md shadow-blue-500/10"
                    : `border-slate-200/90 bg-white/95 hover:border-slate-300 hover:shadow-sm ${style.card}`
                }`}
              >
                {/* Header: Icon + Checkbox indicator */}
                <div className="flex items-center justify-between w-full">
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-xl ${style.icon} transition-transform duration-150 group-hover:scale-105`}
                  >
                    <Icon className="h-4.5 w-4.5" strokeWidth={2.2} />
                  </div>
                  <div
                    className={`flex h-5 w-5 items-center justify-center rounded-md border transition-colors ${
                      isSelected
                        ? "border-[#0084ff] bg-[#0084ff] text-white shadow-2xs"
                        : "border-slate-300 bg-slate-50 group-hover:border-slate-400"
                    }`}
                  >
                    {isSelected && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                  </div>
                </div>

                {/* Role Titles */}
                <div className="mt-2 w-full">
                  <p className={`text-sm font-extrabold leading-tight ${style.title}`}>
                    {role.label}
                  </p>
                  <p className="text-xs text-slate-500 font-medium leading-tight mt-0.5">
                    {role.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        <p className="mt-3.5 flex items-center gap-2 text-xs sm:text-[13px] text-slate-600 font-medium">
          <Sparkles className="h-4 w-4 shrink-0 text-[#0084ff]" />
          Click any role above to automatically fill email and password.
        </p>
      </div>

      {/* Email Field */}
      <div className="flex flex-col gap-2 text-left">
        <label
          htmlFor="login-email"
          className="text-sm sm:text-base font-bold text-slate-800"
        >
          Email Address
        </label>
        <div className="relative">
          <Mail
            className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
            strokeWidth={1.75}
          />
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="you@company.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setSelectedRole("");
              handleInputChange();
            }}
            className="w-full rounded-2xl border border-slate-200/90 bg-white py-3.5 pl-12 pr-4 text-base text-slate-900 placeholder:text-slate-400 shadow-2xs transition focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 font-medium"
          />
        </div>
      </div>

      {/* Password Field */}
      <div className="flex flex-col gap-2 text-left">
        <label
          htmlFor="login-password"
          className="text-sm sm:text-base font-bold text-slate-800"
        >
          Password
        </label>
        <div className="relative">
          <Lock
            className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
            strokeWidth={1.75}
          />
          <input
            id="login-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            placeholder="Enter your password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              handleInputChange();
            }}
            className="w-full rounded-2xl border border-slate-200/90 bg-white py-3.5 pl-12 pr-12 text-base text-slate-900 placeholder:text-slate-400 shadow-2xs transition focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 font-medium"
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            className="absolute right-4 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:text-slate-600 transition cursor-pointer"
          >
            {showPassword ? (
              <EyeOff className="h-5 w-5" strokeWidth={1.75} />
            ) : (
              <Eye className="h-5 w-5" strokeWidth={1.75} />
            )}
          </button>
        </div>
      </div>

      {/* Remember Me + Forgot Password */}
      <div className="flex items-center justify-between pt-0.5">
        <label className="flex cursor-pointer items-center gap-2.5 text-sm sm:text-base text-slate-700 select-none font-semibold">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="h-5 w-5 rounded border-slate-300 text-[#0084ff] focus:ring-2 focus:ring-blue-200 cursor-pointer accent-[#0084ff]"
          />
          Remember Me
        </label>
        <a
          href="#"
          className="text-sm sm:text-base font-bold text-[#0084ff] hover:text-blue-700 hover:underline transition"
        >
          Forgot Password?
        </a>
      </div>

      {/* Status Messages */}
      {status === "success" && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm sm:text-base font-semibold text-emerald-800 animate-in fade-in duration-200"
        >
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" strokeWidth={2.25} />
          Signed in successfully. Redirecting…
        </div>
      )}

      {status === "error" && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm sm:text-base font-semibold text-red-800 animate-in fade-in duration-200"
        >
          <AlertCircle className="h-5 w-5 shrink-0 text-red-600" strokeWidth={2.25} />
          {errorMessage || "Invalid email or password. Please try again."}
        </div>
      )}

      {/* Sign In Button */}
      <button
        type="submit"
        disabled={isSubmitting}
        className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-[#0084ff] hover:bg-[#0073e6] py-4 text-base sm:text-lg font-extrabold text-white shadow-lg shadow-blue-500/25 transition duration-150 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70 cursor-pointer"
      >
        {isSubmitting ? (
          <>
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            Signing In…
          </>
        ) : (
          <>
            <LogIn className="h-5 w-5" strokeWidth={2.5} />
            Sign In
          </>
        )}
      </button>

      {/* OR Divider */}
      <div className="relative my-0.5 flex items-center justify-center">
        <div className="w-full border-t border-slate-200" />
        <span className="absolute bg-white px-3.5 text-xs font-bold uppercase tracking-wider text-slate-400">
          OR
        </span>
      </div>

      {/* Need Help / Contact Admin Banner */}
      <div className="flex items-center justify-center gap-2.5 rounded-2xl border border-blue-100 bg-[#f0f7ff] py-3.5 px-4 text-sm sm:text-base text-slate-700 font-medium">
        <Headphones className="h-5 w-5 text-[#0084ff] shrink-0" strokeWidth={2.2} />
        <span>
          Need help?{" "}
          <a
            href="mailto:support@partsbiz.com"
            className="font-bold text-[#0084ff] hover:underline"
          >
            Contact admin
          </a>
        </span>
      </div>
    </form>
  );
}



