"use client";

import React, { useState } from "react";
import { X, CheckCircle2, ShieldCheck, Phone, Mail, User, ArrowRight } from "lucide-react";

interface EnquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
  propertyTitle?: string;
  propertyCode?: string;
  type?: "Buy" | "Rent" | "Project" | "General";
}

export default function EnquiryModal({
  isOpen,
  onClose,
  propertyTitle,
  propertyCode,
  type = "General",
}: EnquiryModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [referenceNumber, setReferenceNumber] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage(null);

    try {
      const payload = {
        customerName: name.trim(),
        customerEmail: email.trim().toLowerCase(),
        customerPhone: phone.trim(),
        message: message.trim() || `Inquiry regarding ${propertyTitle || "Brick Advisory"} (${type})`,
        propertyCode: propertyCode,
        propertyTitle: propertyTitle,
        enquiryType:
          type === "Rent"
            ? "Rental Lease"
            : type === "Project"
            ? "Project Investment"
            : "Property Purchase",
        source: "WEB",
        priority: "HIGH",
      };

      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (json.success) {
        setSubmitted(true);
        if (json.data && json.data.referenceNumber) {
          setReferenceNumber(json.data.referenceNumber);
        }
      } else {
        setErrorMessage(json.error || "Failed to record enquiry. Please verify your details.");
      }
    } catch (err) {
      console.error("Enquiry submission error:", err);
      setErrorMessage("Network connection error. Please try again or call our advisory desk directly.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#2A2725]/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg overflow-hidden rounded-[28px] border border-[#2A2725]/20 bg-[#EDE6D6] p-6 sm:p-8 shadow-2xl text-[#2A2725] font-sans">
        {/* CLOSE BUTTON */}
        <button
          type="button"
          onClick={onClose}
          className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-[#2A2725]/20 bg-[#F5F1E8] text-[#2A2725] transition hover:bg-[#2A2725] hover:text-[#EDE6D6] cursor-pointer"
          aria-label="Close modal"
        >
          <X className="h-4 w-4" />
        </button>

        {submitted ? (
          <div className="py-6 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#2A2725] text-[#EDE6D6]">
              <CheckCircle2 className="h-7 w-7" />
            </div>

            <h3 className="mt-5 font-serif text-3xl sm:text-4xl font-normal tracking-[-0.02em] text-[#2A2725]">
              Dossier &amp; Consultation Dispatched
            </h3>

            {referenceNumber && (
              <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#2A2725]/20 bg-[#F5F1E8] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2A2725]">
                <span className="text-[#2A2725]/60">Ref:</span>
                <span>{referenceNumber}</span>
              </div>
            )}

            <p className="mt-4 text-sm text-[#2A2725]/75 max-w-md mx-auto leading-relaxed">
              Your inquiry has been assigned to a Senior Private Client Partner. We adhere strictly to institutional confidentiality and will contact you shortly.
            </p>

            <button
              type="button"
              onClick={onClose}
              className="mt-7 w-full rounded-full bg-[#2A2725] py-3.5 text-[11px] font-semibold tracking-[0.16em] uppercase text-[#EDE6D6] hover:bg-[#1C398E] hover:text-white transition cursor-pointer"
            >
              Close Window
            </button>
          </div>
        ) : (
          <div>
            <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.16em] font-semibold text-[#2A2725]/65">
              <span className="h-1.5 w-1.5 rounded-full bg-[#2A2725]" />
              <span>PRIVATE CLIENT DESK &middot; CONFIDENTIAL ADVISORY</span>
            </div>

            <h3 className="mt-3 pr-8 font-serif text-3xl sm:text-4xl font-normal leading-[1.05] tracking-[-0.02em] text-[#2A2725]">
              {propertyTitle ? `Inquire: ${propertyTitle}` : "Book a Private Consultation"}
            </h3>

            <p className="mt-2 text-xs sm:text-sm text-[#2A2725]/75 leading-relaxed">
              Institutional verification, title due diligence, and scheduled physical walkthroughs.
            </p>

            {propertyCode && (
              <div className="mt-3.5 inline-block rounded-full border border-[#2A2725]/20 bg-[#F5F1E8] px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#2A2725]">
                Estate Docket: {propertyCode}
              </div>
            )}

            {errorMessage && (
              <div className="mt-4 rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-800 font-medium">
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4 text-xs">
              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#2A2725]/75 mb-1.5">
                  Full Legal Name
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3 h-4 w-4 text-[#2A2725]/45" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Vikramaditya Birla"
                    className="w-full rounded-xl border border-[#2A2725]/20 bg-[#F5F1E8] py-2.5 pl-10 pr-4 text-sm text-[#2A2725] placeholder:text-[#2A2725]/40 focus:border-[#2A2725] focus:outline-none transition"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#2A2725]/75 mb-1.5">
                    Official Email
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-3 h-4 w-4 text-[#2A2725]/45" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="v.birla@familyoffice.com"
                      className="w-full rounded-xl border border-[#2A2725]/20 bg-[#F5F1E8] py-2.5 pl-10 pr-4 text-sm text-[#2A2725] placeholder:text-[#2A2725]/40 focus:border-[#2A2725] focus:outline-none transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#2A2725]/75 mb-1.5">
                    Direct Phone / WhatsApp
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-3 h-4 w-4 text-[#2A2725]/45" />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98450 XXXXX"
                      className="w-full rounded-xl border border-[#2A2725]/20 bg-[#F5F1E8] py-2.5 pl-10 pr-4 text-sm text-[#2A2725] placeholder:text-[#2A2725]/40 focus:border-[#2A2725] focus:outline-none transition"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#2A2725]/75 mb-1.5">
                  Directives &amp; Acquisition Horizon
                </label>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Mention target capital allocation, preferred viewing schedule, or architectural preferences..."
                  className="w-full rounded-xl border border-[#2A2725]/20 bg-[#F5F1E8] p-3 text-sm text-[#2A2725] placeholder:text-[#2A2725]/40 focus:border-[#2A2725] focus:outline-none resize-none transition"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 rounded-full bg-[#2A2725] py-3.5 text-[11px] font-semibold tracking-[0.16em] uppercase text-[#EDE6D6] hover:bg-[#1C398E] hover:text-white transition disabled:opacity-50 cursor-pointer"
                >
                  <span>{loading ? "Transmitting Mandate..." : "Request Private Acquisition Dossier"}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              <div className="flex items-center justify-center gap-2 pt-1 text-[11px] text-[#2A2725]/65">
                <ShieldCheck className="h-3.5 w-3.5 text-[#2A2725]" />
                <span>Protected by 256-bit encryption &amp; RERA legal privacy protocol.</span>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
