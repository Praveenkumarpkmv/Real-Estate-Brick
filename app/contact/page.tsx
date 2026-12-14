"use client";

import React, { useState } from "react";
import Link from "next/link";
import Header from "../../components/layout/Header";
import Footer from "../../components/layout/Footer";
import {
  PhoneCall,
  Mail,
  MapPin,
  Clock,
  CheckCircle2,
  ShieldCheck,
  ArrowRight,
  User,
} from "lucide-react";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("Buyer Consultation");
  const [city, setCity] = useState("Bengaluru");
  const [message, setMessage] = useState("");

  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMessage(null);

    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          phone: phone.trim(),
          subject: `${subject} (${city})`,
          message: message.trim(),
          source: "CONTACT_FORM",
        }),
      });

      const json = await res.json();
      if (json.success) {
        setSubmitted(true);
      } else {
        setErrorMessage(json.error || "Failed to deliver message. Please verify your fields.");
      }
    } catch (err) {
      console.error("Failed to submit contact message:", err);
      setErrorMessage("Network error connecting to Brick Advisory servers. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmitted(false);
    setErrorMessage(null);
    setName("");
    setEmail("");
    setPhone("");
    setMessage("");
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#EDE6D6] text-[#2A2725] font-sans">
      <Header />

      <main className="flex-1 pt-28 pb-20 px-4 sm:px-8 md:px-10">
        <div className="mx-auto max-w-[1440px] space-y-14">
          {/* EDITORIAL PAGE HEADER */}
          <section className="space-y-6 border-b border-[#2A2725]/20 pb-10">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#2A2725]/65">
              PRIVATE CLIENT DESK &middot; ADVISORY CONCIERGE
            </p>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
              <h1 className="lg:col-span-7 font-serif text-[clamp(3rem,7vw,5.5rem)] font-normal leading-[0.92] tracking-[-0.02em] text-[#2A2725]">
                Connect with Brick.
              </h1>
              <p className="lg:col-span-5 text-sm sm:text-base leading-relaxed text-[#2A2725]/80">
                Inquire about a private residence, request a 42-point title verification dossier, or schedule an architectural walkthrough with our senior partners.
              </p>
            </div>
          </section>

          {/* MAIN 2-COLUMN SECTION */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* LEFT 5 COLS: DARK CHARCOAL STUDIO CARD + FAQ */}
            <div className="lg:col-span-5 space-y-6">
              <div className="rounded-[28px] bg-[#2A2725] text-[#EDE6D6] p-7 sm:p-10 space-y-8">
                <div className="space-y-2">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#EDE6D6]/60">
                    ADVISORY HEADQUARTERS
                  </p>
                  <h2 className="font-serif text-3xl font-normal leading-tight text-white">
                    Brick Estates Private Limited
                  </h2>
                  <p className="text-xs sm:text-sm text-[#EDE6D6]/75 leading-relaxed">
                    Overseeing title diligence, RERA regulatory filings, and private client acquisitions across India&apos;s prime corridors.
                  </p>
                </div>

                <div className="h-px w-full bg-white/15" />

                <div className="space-y-6 text-sm">
                  <div className="flex items-start gap-4">
                    <MapPin className="h-4 w-4 text-[#EDE6D6]/70 mt-1 shrink-0" />
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#EDE6D6]/60">
                        Corporate Office
                      </p>
                      <p className="mt-1 text-xs sm:text-sm text-[#EDE6D6]/90 leading-relaxed">
                        Level 5, Embassy TechVillage, Outer Ring Road, Bellandur, Bengaluru, Karnataka 560103
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <Mail className="h-4 w-4 text-[#EDE6D6]/70 mt-1 shrink-0" />
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#EDE6D6]/60">
                        Advisory Email
                      </p>
                      <p className="mt-1 text-xs sm:text-sm text-white">
                        <a href="mailto:advisory@brick.com" className="hover:underline underline-offset-4">
                          advisory@brick.com
                        </a>
                      </p>
                      <p className="text-xs sm:text-sm text-[#EDE6D6]/80">
                        <a href="mailto:partners@brick.com" className="hover:underline underline-offset-4">
                          partners@brick.com
                        </a>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <PhoneCall className="h-4 w-4 text-[#EDE6D6]/70 mt-1 shrink-0" />
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#EDE6D6]/60">
                        Direct Desk Lines
                      </p>
                      <p className="mt-1 text-xs sm:text-sm text-white">
                        +91 80 4965 2200 &mdash; Bengaluru
                      </p>
                      <p className="text-xs sm:text-sm text-[#EDE6D6]/80">
                        +91 22 6842 1100 &mdash; Mumbai MMR
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <Clock className="h-4 w-4 text-[#EDE6D6]/70 mt-1 shrink-0" />
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#EDE6D6]/60">
                        Advisory Hours
                      </p>
                      <p className="mt-1 text-xs sm:text-sm text-[#EDE6D6]/90">
                        Mon &ndash; Sat: 9:00 AM &ndash; 7:00 PM IST
                      </p>
                      <p className="text-xs text-[#EDE6D6]/65">
                        Sunday: Scheduled Private Walkthroughs
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* FAQ SHORTCUT */}
              <div className="rounded-[24px] border border-[#2A2725]/20 bg-[#F5F1E8] p-7 space-y-3">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#2A2725]/60">
                  KNOWLEDGE BASE
                </p>
                <h3 className="font-serif text-2xl font-normal text-[#2A2725]">
                  Looking for immediate clarity?
                </h3>
                <p className="text-xs sm:text-sm text-[#2A2725]/75 leading-relaxed">
                  Review our documentation covering 42-point title verification, registered sale deeds, and executive lease terms.
                </p>
                <div className="pt-2">
                  <Link
                    href="/faq"
                    className="inline-flex items-center gap-2 rounded-full border border-[#2A2725]/30 px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2A2725] hover:bg-[#2A2725] hover:text-[#EDE6D6] transition"
                  >
                    <span>Explore FAQ</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>

            {/* RIGHT 7 COLS: EDITORIAL CONSULTATION FORM */}
            <div className="lg:col-span-7">
              <div className="rounded-[28px] border border-[#2A2725]/20 bg-[#F5F1E8] p-7 sm:p-10 lg:p-12">
                <div className="border-b border-[#2A2725]/15 pb-6 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#2A2725]/65">
                      DIRECT ADVISORY REQUEST
                    </span>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#2A2725]/55">
                      Response within 4 business hours
                    </span>
                  </div>
                  <h2 className="font-serif text-3xl sm:text-4xl font-normal tracking-[-0.02em] text-[#2A2725]">
                    Initiate a Private Consultation
                  </h2>
                  <p className="text-xs sm:text-sm text-[#2A2725]/75">
                    Share your requirements with our dedicated acquisition partners.
                  </p>
                </div>

                {submitted ? (
                  <div className="py-12 text-center space-y-4">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#2A2725] text-[#EDE6D6]">
                      <CheckCircle2 className="h-8 w-8" />
                    </div>
                    <h3 className="font-serif text-3xl font-normal text-[#2A2725]">
                      Thank you, {name}.
                    </h3>
                    <p className="text-sm text-[#2A2725]/80 max-w-md mx-auto leading-relaxed">
                      Your inquiry regarding <strong className="font-semibold text-[#2A2725]">{subject}</strong> in {city} has been logged. An advisor will reach out to <strong className="font-semibold text-[#2A2725]">{email}</strong> shortly.
                    </p>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2A2725]/60">
                      Docketed in Brick Advisory CRM
                    </p>
                    <div className="pt-4">
                      <button
                        type="button"
                        onClick={handleReset}
                        className="rounded-full bg-[#2A2725] px-8 py-3.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#EDE6D6] hover:bg-[#1C398E] hover:text-white transition cursor-pointer"
                      >
                        Send Another Message
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="mt-7 space-y-5">
                    {errorMessage && (
                      <div className="rounded-xl border border-rose-300 bg-rose-50 p-4 text-xs font-medium text-rose-800">
                        {errorMessage}
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#2A2725]/75 mb-2">
                          Full Name *
                        </label>
                        <div className="relative">
                          <User className="absolute left-3.5 top-3.5 h-4 w-4 text-[#2A2725]/45" />
                          <input
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Aditya Singhania"
                            className="w-full rounded-xl border border-[#2A2725]/20 bg-white/80 py-3 pl-10 pr-4 text-sm text-[#2A2725] placeholder:text-[#2A2725]/40 outline-none transition focus:border-[#2A2725] focus:bg-white"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#2A2725]/75 mb-2">
                          Email Address *
                        </label>
                        <div className="relative">
                          <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-[#2A2725]/45" />
                          <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="aditya@family-office.com"
                            className="w-full rounded-xl border border-[#2A2725]/20 bg-white/80 py-3 pl-10 pr-4 text-sm text-[#2A2725] placeholder:text-[#2A2725]/40 outline-none transition focus:border-[#2A2725] focus:bg-white"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#2A2725]/75 mb-2">
                          Phone Number *
                        </label>
                        <div className="relative">
                          <PhoneCall className="absolute left-3.5 top-3.5 h-4 w-4 text-[#2A2725]/45" />
                          <input
                            type="tel"
                            required
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="+91 98765 43210"
                            className="w-full rounded-xl border border-[#2A2725]/20 bg-white/80 py-3 pl-10 pr-4 text-sm text-[#2A2725] placeholder:text-[#2A2725]/40 outline-none transition focus:border-[#2A2725] focus:bg-white"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#2A2725]/75 mb-2">
                          Target City
                        </label>
                        <select
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="w-full rounded-xl border border-[#2A2725]/20 bg-white/80 px-4 py-3 text-sm font-medium text-[#2A2725] outline-none transition focus:border-[#2A2725] focus:bg-white"
                        >
                          <option value="Bengaluru">Bengaluru</option>
                          <option value="Hyderabad">Hyderabad</option>
                          <option value="Mumbai">Mumbai MMR</option>
                          <option value="Chennai">Chennai</option>
                          <option value="Pune">Pune</option>
                          <option value="Delhi NCR">Delhi NCR</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#2A2725]/75 mb-2">
                        Nature of Advisory Consultation *
                      </label>
                      <select
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        className="w-full rounded-xl border border-[#2A2725]/20 bg-white/80 px-4 py-3 text-sm font-medium text-[#2A2725] outline-none transition focus:border-[#2A2725] focus:bg-white"
                      >
                        <option value="Buyer Consultation">Buyer Consultation (Penthouse / Villa / Plot)</option>
                        <option value="Tenant Lease Request">Tenant Lease Mandate (Luxury Apartment / Office)</option>
                        <option value="Listing Assistance">Listing My Estate on Brick Private Desk</option>
                        <option value="Institutional Commercial Investment">Institutional Commercial &amp; High-Yield Assets</option>
                        <option value="Legal & Title Verification">42-Point Legal &amp; Title Verification Audit</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#2A2725]/75 mb-2">
                        Requirement Details *
                      </label>
                      <textarea
                        rows={4}
                        required
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Please share your preferred corridor, target capital outlay, or specific diligence questions..."
                        className="w-full rounded-xl border border-[#2A2725]/20 bg-white/80 p-4 text-sm text-[#2A2725] placeholder:text-[#2A2725]/40 outline-none transition focus:border-[#2A2725] focus:bg-white resize-none"
                      />
                    </div>

                    <div className="flex items-center gap-2.5 text-xs text-[#2A2725]/70 pt-1">
                      <ShieldCheck className="h-4 w-4 text-[#2A2725] shrink-0" />
                      <span>Your mandate remains strictly confidential under Brick advisory protocol.</span>
                    </div>

                    <div className="pt-2">
                      <button
                        type="submit"
                        disabled={submitting}
                        className="flex w-full items-center justify-center gap-2 rounded-full bg-[#2A2725] py-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#EDE6D6] hover:bg-[#1C398E] hover:text-white transition disabled:opacity-60 cursor-pointer"
                      >
                        <span>{submitting ? "Docketing Request..." : "Submit Confidential Mandate"}</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
