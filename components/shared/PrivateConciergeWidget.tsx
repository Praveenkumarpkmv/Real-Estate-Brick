"use client";

import React, { useState } from "react";
import {
  Sparkles,
  X,
  Phone,
  MessageSquare,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  Send,
  Building,
  User,
} from "lucide-react";

export default function PrivateConciergeWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"chat" | "tour" | "dossier">("chat");
  const [submitted, setSubmitted] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    service: "In-Person Site Visit",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setIsOpen(false);
      setFormData({ name: "", phone: "", service: "In-Person Site Visit" });
    }, 3000);
  };

  return (
    <>
      {/* FLOATING TRIGGER BUTTON */}
      <div className="fixed bottom-6 right-6 z-40">
        {!isOpen && (
          <button
            onClick={() => setIsOpen(true)}
            className="group relative flex items-center gap-3 rounded-2xl border border-slate-200 bg-white py-3 pl-4 pr-5 shadow-xl transition-all duration-300 hover:scale-105 hover:border-slate-300 hover:shadow-2xl"
            aria-label="Open Property Assistant"
          >
            {/* Live Indicator Pulse */}
            <span className="relative flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-500"></span>
            </span>

            <div className="flex flex-col text-left font-sans">
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
                Property Concierge
              </span>
              <span className="font-heading text-xs font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                Instant Assistance
              </span>
            </div>

            <div className="ml-1 flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all">
              <Sparkles className="h-3.5 w-3.5" />
            </div>
          </button>
        )}
      </div>

      {/* EXPANDED ASSISTANT DRAWER */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-[92vw] max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl transition-all duration-300">
          {/* Header Bar */}
          <div className="relative border-b border-slate-100 bg-slate-900 text-white p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
                  <Building className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-heading text-base font-bold tracking-tight text-white">
                    Brick Advisory Desk
                  </h3>
                  <div className="flex items-center gap-2 text-[11px] text-slate-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                    <span>Online · Typical response &lt;5 mins</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setIsOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
                aria-label="Close Assistant"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Quick Mode Navigation */}
            <div className="mt-4 flex rounded-xl border border-slate-800 bg-slate-800/80 p-1 text-xs font-medium">
              <button
                onClick={() => setActiveTab("chat")}
                className={`flex-1 py-1.5 transition-all ${
                  activeTab === "chat"
                    ? "rounded-lg bg-white font-bold text-slate-900 shadow-xs"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                WhatsApp &amp; Call
              </button>
              <button
                onClick={() => setActiveTab("tour")}
                className={`flex-1 py-1.5 transition-all ${
                  activeTab === "tour"
                    ? "rounded-lg bg-white font-bold text-slate-900 shadow-xs"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                Book Site Visit
              </button>
              <button
                onClick={() => setActiveTab("dossier")}
                className={`flex-1 py-1.5 transition-all ${
                  activeTab === "dossier"
                    ? "rounded-lg bg-white font-bold text-slate-900 shadow-xs"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                Legal Docs
              </button>
            </div>
          </div>

          {/* Drawer Body */}
          <div className="p-5 max-h-[460px] overflow-y-auto">
            {submitted ? (
              <div className="py-12 text-center space-y-3">
                <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600 animate-bounce" />
                <h4 className="font-heading text-xl font-bold text-slate-900">
                  Request Received
                </h4>
                <p className="text-xs text-slate-600 max-w-xs mx-auto">
                  Our dedicated property advisor will call you shortly to assist with your requirements.
                </p>
              </div>
            ) : (
              <>
                {/* TAB 1: WHATSAPP & CALL */}
                {activeTab === "chat" && (
                  <div className="space-y-4">
                    <p className="text-xs text-slate-600 leading-relaxed font-sans">
                      Connect instantly with our property specialists for verified listings, 3D walkthrough links, and developer negotiations.
                    </p>

                    <a
                      href="https://wa.me/919876543210?text=Hello%20Brick,%20I%20am%20exploring%20verified%20properties."
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 transition-all hover:bg-emerald-100/60"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 text-white font-bold">
                          <MessageSquare className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-slate-900">Chat on WhatsApp</p>
                          <p className="text-[11px] text-emerald-700">Quick answers &amp; brochure PDFs</p>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-emerald-700">Open &rarr;</span>
                    </a>

                    <form onSubmit={handleSubmit} className="space-y-3 pt-2">
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Or Request a Fast Callback
                      </p>
                      <input
                        type="text"
                        placeholder="Your Full Name"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
                      />
                      <input
                        type="tel"
                        placeholder="Phone Number (e.g. +91 98765 43210)"
                        required
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="w-full rounded-xl bg-slate-900 hover:bg-blue-600 py-2.5 text-xs font-semibold text-white transition-all shadow-md"
                      >
                        Request Callback Now
                      </button>
                    </form>
                  </div>
                )}

                {/* TAB 2: BOOK SITE VISIT */}
                {activeTab === "tour" && (
                  <form onSubmit={handleSubmit} className="space-y-3">
                    <p className="text-xs text-slate-600 font-sans">
                      Schedule a private in-person or live video walkthrough guided by our senior advisors.
                    </p>

                    <div>
                      <label className="text-xs font-semibold text-slate-600 block mb-1">
                        Select Visit Format
                      </label>
                      <select
                        value={formData.service}
                        onChange={(e) => setFormData({ ...formData, service: e.target.value })}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                      >
                        <option value="In-Person Site Visit">Free Pick-up &amp; In-Person Site Visit</option>
                        <option value="Weekend Property Tour">Weekend Property Walkthrough</option>
                        <option value="Live Video Tour">Live WhatsApp Video Walkthrough</option>
                      </select>
                    </div>

                    <input
                      type="text"
                      placeholder="Your Name"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
                    />
                    <input
                      type="tel"
                      placeholder="Phone Number"
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
                    />

                    <button
                      type="submit"
                      className="w-full rounded-xl bg-slate-900 hover:bg-blue-600 py-2.5 text-xs font-semibold text-white transition-all shadow-md"
                    >
                      Confirm Site Visit
                    </button>
                  </form>
                )}

                {/* TAB 3: LEGAL SCRUTINY */}
                {activeTab === "dossier" && (
                  <div className="space-y-3 text-xs">
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 space-y-2">
                      <div className="flex items-center gap-2 font-bold text-emerald-800">
                        <ShieldCheck className="h-4 w-4" />
                        <span>100% Legal Title Guarantee</span>
                      </div>
                      <p className="text-slate-600 leading-relaxed font-sans">
                        Every property on Brick passes through our 42-point title verification, encumbrance check, and RERA approval audit.
                      </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-2.5 pt-1">
                      <input
                        type="text"
                        placeholder="Property Name or Locality"
                        required
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
                      />
                      <input
                        type="tel"
                        placeholder="Your Phone Number"
                        required
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="w-full rounded-xl bg-slate-900 hover:bg-blue-600 py-2.5 text-xs font-semibold text-white transition-all shadow-md"
                      >
                        Request Title Scrutiny Report
                      </button>
                    </form>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
