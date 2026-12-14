"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import BrickLogo from "@/components/admin/BrickLogo";
import { DEMO_ADMIN_ACCOUNTS } from "@/lib/admin-auth";
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  ShieldCheck,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  HelpCircle,
  X,
  Sparkles,
} from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("admin@brick.com");
  const [password, setPassword] = useState("BrickAdmin@2026");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotSent, setForgotSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    setLoading(true);

    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, rememberMe }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMessage(data.error || "Authentication failed. Please check your credentials.");
        setLoading(false);
        return;
      }

      setSuccessMessage(`Welcome back, ${data.user.name}. Redirecting to Executive Dashboard...`);
      setTimeout(() => {
        router.push("/admin/dashboard");
      }, 700);
    } catch {
      setErrorMessage("Network error connecting to authentication server.");
      setLoading(false);
    }
  };

  const handleQuickSelect = (accEmail: string, accPass: string) => {
    setEmail(accEmail);
    setPassword(accPass);
    setErrorMessage("");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1C1A29] via-[#20202A] to-[#161522] flex flex-col justify-between p-4 sm:p-6 lg:p-8 relative overflow-hidden text-white selection:bg-purple-200 selection:text-purple-900">
      {/* Ambient background glow auras */}
      <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-purple-600/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-coral-500/15 blur-3xl" />

      {/* Top Header Bar */}
      <div className="flex items-center justify-between mx-auto w-full max-w-6xl relative z-10">
        <BrickLogo size="md" href="/" />
        <Link
          href="/"
          className="text-xs font-bold uppercase tracking-wider text-purple-200 hover:text-white transition flex items-center gap-2 bg-white/10 border border-white/15 px-4 py-2 rounded-xl backdrop-blur-md"
        >
          <span>Exit to Public Portal</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Main Login Card Container */}
      <div className="mx-auto w-full max-w-md my-8 relative z-10">
        <div className="rounded-3xl border border-purple-200/20 bg-white/95 p-6 sm:p-9 shadow-soft-xl backdrop-blur-xl text-[#20202A]">
          {/* Card Header */}
          <div className="text-center mb-6">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-purple-600 to-coral-400 text-white font-black text-xl shadow-soft-sm mb-3">
              G
            </div>
            <h2 className="font-heading text-2xl font-extrabold tracking-tight text-[#20202A]">
              Executive Admin Portal
            </h2>
            <p className="text-xs font-medium text-slate-500 mt-1 font-sans">
              Brick Technologies Private Limited
            </p>
            <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#F0EBFF] px-3 py-1 text-[11px] font-bold text-purple-800 border border-purple-200/60">
              <ShieldCheck className="h-3.5 w-3.5 text-purple-600" />
              <span>Enterprise Single Sign-On Active</span>
            </div>
          </div>

          {/* Error & Success Alerts */}
          {errorMessage && (
            <div className="mb-4 flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-semibold text-rose-800">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="mb-4 flex items-start gap-2.5 rounded-2xl border border-purple-200 bg-[#F0EBFF] p-3.5 text-xs font-semibold text-purple-900">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-purple-700 mt-0.5" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Work Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="admin@brick.com"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 py-3 pl-10 pr-3 text-sm font-semibold text-[#20202A] placeholder:text-slate-400 focus:border-purple-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-purple-100 transition font-sans"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setForgotModalOpen(true)}
                  className="text-xs font-bold text-purple-700 hover:text-purple-900 hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Enter your security password"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 py-3 pl-10 pr-10 text-sm font-semibold text-[#20202A] placeholder:text-slate-400 focus:border-purple-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-purple-100 transition font-sans"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600 focus:outline-none"
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 text-xs font-medium text-slate-600 cursor-pointer font-sans">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-purple-600 focus:ring-purple-500"
                />
                <span>Remember session for 24h</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-purple-600 via-coral-500 to-peach-500 py-3.5 text-xs sm:text-sm font-bold uppercase tracking-wider text-white shadow-soft-lg hover:shadow-glow-purple focus:outline-none focus:ring-4 focus:ring-purple-200 disabled:opacity-60 transition"
            >
              {loading ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  <span>Verifying Credentials...</span>
                </>
              ) : (
                <>
                  <span>Authenticate & Open Portal</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Role Selector */}
          <div className="mt-6 border-t border-slate-100 pt-5">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Quick Stakeholder Logins
              </span>
              <span className="text-[10px] text-purple-600 font-bold">1-click fill</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {DEMO_ADMIN_ACCOUNTS.map((acc) => (
                <button
                  key={acc.user.id}
                  type="button"
                  onClick={() => handleQuickSelect(acc.user.email, acc.passwordHash)}
                  className="rounded-2xl border border-slate-200 bg-slate-50/70 p-2.5 text-left hover:border-purple-400 hover:bg-[#F0EBFF]/50 transition group"
                >
                  <p className="text-[11px] font-bold text-slate-800 group-hover:text-purple-900 truncate font-heading">
                    {acc.user.name.split(" ")[0]} ({acc.user.role.split("_")[0]})
                  </p>
                  <p className="text-[10px] text-slate-400 truncate font-sans">{acc.user.department}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Brand Tagline Footnote */}
        <p className="text-center text-xs text-purple-200/60 mt-6 font-medium font-sans">
          Find Your Space. Build Your Future. &bull; Brick Technologies Pvt Ltd
        </p>
      </div>

      {/* Forgot Password Modal */}
      {forgotModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-7 shadow-soft-xl text-[#20202A]">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <HelpCircle className="h-5 w-5 text-purple-600" />
                <h3 className="font-heading text-base font-bold text-[#20202A]">Reset Administrator Password</h3>
              </div>
              <button
                type="button"
                onClick={() => setForgotModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="py-4 space-y-3">
              {forgotSent ? (
                <div className="rounded-2xl bg-[#F0EBFF] border border-purple-200 p-4 text-center">
                  <CheckCircle2 className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                  <p className="font-heading text-sm font-bold text-purple-900">Recovery Instructions Dispatched</p>
                  <p className="text-xs text-purple-700 mt-1 font-sans">
                    If an administrator profile is registered with <span className="font-semibold">{forgotEmail}</span>, an encrypted recovery link has been delivered.
                  </p>
                </div>
              ) : (
                <>
                  <p className="text-xs text-slate-600 font-sans">
                    Enter your registered Brick administrative email address. A time-limited reset key will be routed to your IT security administrator.
                  </p>
                  <input
                    type="email"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="name@brick.com"
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-3 text-sm font-semibold focus:border-purple-600 focus:outline-none font-sans"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (forgotEmail) setForgotSent(true);
                    }}
                    className="w-full rounded-2xl bg-gradient-to-r from-purple-600 to-coral-500 py-3 text-xs font-bold uppercase tracking-wider text-white hover:shadow-soft-md transition"
                  >
                    Send Security Recovery Link
                  </button>
                </>
              )}
            </div>

            <div className="border-t border-slate-100 pt-3 text-right">
              <button
                type="button"
                onClick={() => {
                  setForgotModalOpen(false);
                  setForgotSent(false);
                }}
                className="text-xs font-bold text-slate-500 hover:text-slate-800"
              >
                Close Window
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer System Notice */}
      <div className="mx-auto text-center text-[11px] text-purple-200/50 font-medium font-sans">
        Secure TLS 1.3 Encryption &bull; Role-Based Authorization &bull; Brick v2.4 Enterprise
      </div>
    </div>
  );
}
