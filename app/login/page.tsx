"use client";

import React, { useState } from "react";
import Link from "next/link";
import Header from "../../components/layout/Header";
import Footer from "../../components/layout/Footer";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  Box,
  Fingerprint,
  Terminal,
} from "lucide-react";

export default function LoginPage() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const [loading, setLoading] = useState(false);
  const [demoLoggedIn, setDemoLoggedIn] = useState(false);
  const [forgotPasswordOpen, setForgotPasswordOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetSent, setResetSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    setTimeout(() => {
      setLoading(false);
      setDemoLoggedIn(true);
    }, 700);
  };

  const handleResetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setResetSent(true);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#EDE6D6] text-[#2A2725] font-sans">
      <Header />

      <main className="flex-1 flex items-center justify-center px-4 pt-28 pb-16 sm:px-8 md:px-10">
        <div className="w-full max-w-5xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 rounded-[28px] overflow-hidden border border-[#2A2725]/20 shadow-xl">
            {/* BRANDING SIDE PANEL */}
            <div className="lg:col-span-5 bg-[#2A2725] p-8 sm:p-12 text-[#EDE6D6] flex flex-col justify-between">
              <div>
                <Link href="/" className="inline-block text-lg font-semibold tracking-[-0.02em] uppercase text-white">
                  BRICK / HOMES
                </Link>

                <div className="mt-12 space-y-4">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#EDE6D6]/60">
                    PRIVATE CLIENT PORTAL
                  </p>
                  <h1 className="font-serif text-3xl sm:text-4xl font-normal leading-[1.02] text-white">
                    {isSignUp
                      ? "Create your private profile."
                      : "Welcome back to Brick."}
                  </h1>
                  <p className="text-xs sm:text-sm text-[#EDE6D6]/75 leading-relaxed">
                    Access saved 3D property models, yield matrices, and schedule private inspections directly with verified asset advisors.
                  </p>
                </div>
              </div>

              <div className="mt-12 pt-6 border-t border-white/15 text-xs text-[#EDE6D6]/70 space-y-3">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="h-4 w-4 text-[#EDE6D6] shrink-0" />
                  <span>256-bit encrypted credential management</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Fingerprint className="h-4 w-4 text-[#EDE6D6] shrink-0" />
                  <span>Verified buyer, owner &amp; institutional profiles</span>
                </div>
              </div>
            </div>

            {/* FORM SIDE */}
            <div className="lg:col-span-7 p-8 sm:p-12 bg-[#F5F1E8]">
              {demoLoggedIn ? (
                <div className="py-10 text-center space-y-4">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#2A2725] text-[#EDE6D6]">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <h3 className="font-serif text-3xl font-normal text-[#2A2725]">
                    {isSignUp ? "Account Profile Created" : "Session Authenticated"}
                  </h3>
                  <p className="text-sm text-[#2A2725]/80">
                    Signed in as <strong className="font-semibold text-[#2A2725]">{identifier || "client@brick.com"}</strong>.
                  </p>
                  <div className="rounded-xl border border-[#2A2725]/15 bg-white/70 p-4 text-xs text-[#2A2725]/80">
                    RERA compliance certificates &amp; 3D architectural dockets unlocked.
                  </div>
                  <div className="pt-4 flex flex-col sm:flex-row gap-3 justify-center">
                    <Link
                      href="/properties/buy"
                      className="rounded-full bg-[#2A2725] px-7 py-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#EDE6D6] hover:bg-[#1C398E] hover:text-white transition"
                    >
                      Browse Residences &rarr;
                    </Link>
                    <button
                      type="button"
                      onClick={() => setDemoLoggedIn(false)}
                      className="rounded-full border border-[#2A2725]/30 px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2A2725] hover:bg-[#2A2725] hover:text-[#EDE6D6] transition cursor-pointer"
                    >
                      Sign Out
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2A2725]/15 pb-5">
                    <h2 className="font-serif text-3xl font-normal text-[#2A2725]">
                      {isSignUp ? "Create Account" : "Account Sign In"}
                    </h2>
                    <button
                      type="button"
                      onClick={() => setIsSignUp(!isSignUp)}
                      className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#2A2725]/75 hover:text-[#2A2725] underline underline-offset-4 cursor-pointer"
                    >
                      {isSignUp ? "Have an account? Sign In" : "New user? Create Account"}
                    </button>
                  </div>

                  <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                    {isSignUp && (
                      <div>
                        <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#2A2725]/75 mb-1.5">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Rahul Sharma"
                          className="w-full rounded-xl border border-[#2A2725]/20 bg-white/80 py-3 px-4 text-sm text-[#2A2725] placeholder-[#2A2725]/40 outline-none transition focus:border-[#2A2725] focus:bg-white"
                        />
                      </div>
                    )}

                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#2A2725]/75 mb-1.5">
                        Email Address or Mobile Number *
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-[#2A2725]/45" />
                        <input
                          type="text"
                          required
                          value={identifier}
                          onChange={(e) => setIdentifier(e.target.value)}
                          placeholder="name@domain.com or +91 98765..."
                          className="w-full rounded-xl border border-[#2A2725]/20 bg-white/80 py-3 pl-10 pr-4 text-sm text-[#2A2725] placeholder-[#2A2725]/40 outline-none transition focus:border-[#2A2725] focus:bg-white"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#2A2725]/75">
                          Password *
                        </label>
                        {!isSignUp && (
                          <button
                            type="button"
                            onClick={() => setForgotPasswordOpen(true)}
                            className="text-[11px] font-medium text-[#2A2725]/75 hover:text-[#2A2725] underline underline-offset-4 cursor-pointer"
                          >
                            Forgot Password?
                          </button>
                        )}
                      </div>

                      <div className="relative">
                        <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-[#2A2725]/45" />
                        <input
                          type={showPassword ? "text" : "password"}
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••••••••"
                          className="w-full rounded-xl border border-[#2A2725]/20 bg-white/80 py-3 pl-10 pr-11 text-sm text-[#2A2725] placeholder-[#2A2725]/40 outline-none transition focus:border-[#2A2725] focus:bg-white"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3.5 top-3.5 text-[#2A2725]/50 hover:text-[#2A2725] cursor-pointer"
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1 text-xs">
                      <label className="flex items-center gap-2 cursor-pointer text-[#2A2725]/75">
                        <input
                          type="checkbox"
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                          className="h-4 w-4 rounded border-[#2A2725]/30 text-[#2A2725]"
                        />
                        <span>Remember me on this device</span>
                      </label>
                    </div>

                    <div className="pt-2">
                      <button
                        type="submit"
                        disabled={loading}
                        className="flex w-full items-center justify-center gap-2 rounded-full bg-[#2A2725] py-3.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#EDE6D6] hover:bg-[#1C398E] hover:text-white transition disabled:opacity-60 cursor-pointer"
                      >
                        <span>{loading ? "Signing in..." : isSignUp ? "Create Free Account" : "Sign In to Portal"}</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>

                    <p className="text-center text-[11px] text-[#2A2725]/60 pt-2">
                      Demo portal: enter any email and password to preview the authenticated client state.
                    </p>

                    <div className="pt-4 border-t border-[#2A2725]/15 text-center">
                      <p className="text-xs text-[#2A2725]/75">
                        Brick Operations Team?{" "}
                        <Link href="/admin/login" className="font-semibold text-[#2A2725] underline underline-offset-4 hover:opacity-70">
                          Go to Admin Portal &rarr;
                        </Link>
                      </p>
                    </div>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* FORGOT PASSWORD MODAL */}
      {forgotPasswordOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A2725]/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-[24px] bg-[#EDE6D6] p-7 shadow-2xl border border-[#2A2725]/20 text-[#2A2725]">
            <h3 className="font-serif text-2xl font-normal text-[#2A2725]">Reset Password</h3>
            <p className="mt-1 text-xs text-[#2A2725]/75">
              Enter your registered email address and we will send password reset instructions.
            </p>

            {resetSent ? (
              <div className="mt-4 rounded-xl bg-[#F5F1E8] p-4 text-xs text-[#2A2725] border border-[#2A2725]/15">
                A password reset demo link has been sent to {resetEmail}.
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setResetSent(false);
                      setForgotPasswordOpen(false);
                    }}
                    className="rounded-full bg-[#2A2725] px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#EDE6D6] cursor-pointer"
                  >
                    Return to Login
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleResetSubmit} className="mt-4 space-y-4">
                <input
                  type="email"
                  required
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="Enter your registered email"
                  className="w-full rounded-xl border border-[#2A2725]/20 bg-[#F5F1E8] py-3 px-4 text-sm text-[#2A2725] outline-none focus:border-[#2A2725]"
                />

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setForgotPasswordOpen(false)}
                    className="rounded-full border border-[#2A2725]/25 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#2A2725] hover:bg-[#2A2725]/10 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-full bg-[#2A2725] px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#EDE6D6] hover:bg-[#1C398E] hover:text-white cursor-pointer"
                  >
                    Send Instructions
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
