"use client";

import React from "react";
import Link from "next/link";
import Header from "../../components/layout/Header";
import Footer from "../../components/layout/Footer";
import { ArrowRight } from "lucide-react";

const VALUES = [
  {
    num: "01",
    title: "Rigorous Legal Diligence",
    desc: "We believe real estate certainty begins before the first site visit. Every mandate undergoes strict 42-point title scrutiny and RERA clearance.",
  },
  {
    num: "02",
    title: "Data-Driven Transparency",
    desc: "No inflated quotes or hidden charges. We benchmark all properties against actual registered deed rates and infrastructure delivery schedules.",
  },
  {
    num: "03",
    title: "Client-Centric Stewardship",
    desc: "We treat property seekers not as leads, but as long-term stakeholders seeking security, capital preservation, and architectural longevity.",
  },
  {
    num: "04",
    title: "Curated Portfolio Selection",
    desc: "We deliberately decline unapproved or ambiguous layouts, presenting only clear-title residential estates and grade-A commercial mandates.",
  },
];

const APPROACH_STEPS = [
  {
    step: "01",
    title: "Title & Regulatory Verification",
    desc: "Comprehensive 30-year sub-registrar encumbrance check, mutation register review, and RERA approval cross-referencing.",
  },
  {
    step: "02",
    title: "Micro-Market Price Modeling",
    desc: "Analysis of localized absorption velocity, historical capital appreciation CAGR, and realistic achievable rental yields.",
  },
  {
    step: "03",
    title: "Physical Infrastructure Inspection",
    desc: "Ground assessment of approach roads, stormwater drainage, water supply sanctions, and proximity to transit corridors.",
  },
  {
    step: "04",
    title: "Structured Transaction Governance",
    desc: "Assistance with draft agreements of sale, transparent payment milestone schedules, and final execution at the registry.",
  },
];

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#EDE6D6] text-[#2A2725] font-sans">
      <Header />

      <main className="flex-1 pt-28 pb-20 px-4 sm:px-8 md:px-10">
        <div className="mx-auto max-w-[1440px] space-y-20">
          {/* 1. EDITORIAL HERO */}
          <section className="space-y-6 border-b border-[#2A2725]/20 pb-12">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#2A2725]/65">
              BRICK / HOMES &middot; PHILOSOPHY
            </p>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
              <h1 className="lg:col-span-7 font-serif text-[clamp(3rem,7vw,5.5rem)] font-normal leading-[0.92] tracking-[-0.02em] text-[#2A2725]">
                Architecting trust in space and capital.
              </h1>
              <p className="lg:col-span-5 text-sm sm:text-base leading-relaxed text-[#2A2725]/80">
                Brick is a curated real estate advisory conceived to bring architectural clarity, real-time 3D spatial walkthroughs, and verified legal due diligence to discerning buyers and investors.
              </p>
            </div>
          </section>

          {/* 2. BACKGROUND & ARCHITECTURAL PHOTO */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#2A2725]/60">
                OUR BACKGROUND &amp; MANDATE
              </p>
              <h2 className="font-serif text-[clamp(2.25rem,4vw,3.5rem)] font-normal leading-[1.02] tracking-[-0.02em] text-[#2A2725]">
                Eliminating opacity across high-value property decisions.
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-[#2A2725]/80">
                India&apos;s real estate landscape is dynamic and full of opportunity, yet buyers and tenants frequently face opaque pricing, incomplete title histories, and unverified broker claims.
              </p>
              <p className="text-sm sm:text-base leading-relaxed text-[#2A2725]/80">
                Brick was founded on a simple principle: real estate decisions involve generational capital. They demand the same rigor, architectural sensitivity, and data modeling as institutional investments.
              </p>

              <div className="grid grid-cols-2 gap-4 pt-4">
                <div className="rounded-[22px] border border-[#2A2725]/15 bg-[#F5F1E8] p-6">
                  <p className="font-serif text-3xl sm:text-4xl font-normal text-[#2A2725]">42-Point</p>
                  <p className="text-xs uppercase tracking-[0.12em] text-[#2A2725]/65 mt-2">
                    Legal &amp; Title Protocol
                  </p>
                </div>
                <div className="rounded-[22px] border border-[#2A2725]/15 bg-[#F5F1E8] p-6">
                  <p className="font-serif text-3xl sm:text-4xl font-normal text-[#2A2725]">6 Corridors</p>
                  <p className="text-xs uppercase tracking-[0.12em] text-[#2A2725]/65 mt-2">
                    Metropolitan Desks
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-96 sm:h-[480px] w-full overflow-hidden rounded-[28px] border border-[#2A2725]/15">
                <img
                  src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=85"
                  alt="Brick architectural residence"
                  className="h-full w-full object-cover transition duration-700 hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                <div className="absolute bottom-6 left-6 right-6 text-white">
                  <p className="font-serif text-xl sm:text-2xl font-normal text-white">
                    Brick Estates Private Limited
                  </p>
                  <p className="text-xs uppercase tracking-[0.14em] text-white/75 mt-1">
                    Bengaluru &middot; Mumbai &middot; Hyderabad &middot; Delhi NCR
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* 3. VISION & MISSION SPLIT */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-[28px] bg-[#2A2725] text-[#EDE6D6] p-8 sm:p-12 flex flex-col justify-between min-h-[280px]">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#EDE6D6]/60">
                01 &mdash; VISION
              </p>
              <div className="space-y-3 pt-8">
                <h3 className="font-serif text-3xl sm:text-4xl font-normal text-white">
                  Our Vision
                </h3>
                <p className="text-sm sm:text-base leading-relaxed text-[#EDE6D6]/80">
                  To establish India&apos;s most trusted architectural real estate ecosystem where every residence is transparent, legally verified, and experienced with absolute clarity.
                </p>
              </div>
            </div>

            <div className="rounded-[28px] border border-[#2A2725]/20 bg-[#F5F1E8] text-[#2A2725] p-8 sm:p-12 flex flex-col justify-between min-h-[280px]">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#2A2725]/60">
                02 &mdash; MISSION
              </p>
              <div className="space-y-3 pt-8">
                <h3 className="font-serif text-3xl sm:text-4xl font-normal text-[#2A2725]">
                  Our Mission
                </h3>
                <p className="text-sm sm:text-base leading-relaxed text-[#2A2725]/80">
                  To empower home buyers, tenants, and commercial investors with institutional-grade due diligence, spatial 3D previews, and seamless transaction governance.
                </p>
              </div>
            </div>
          </section>

          {/* 4. OPERATING PRINCIPLES */}
          <section className="space-y-10 border-t border-[#2A2725]/20 pt-14">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#2A2725]/60">
                  OPERATING PRINCIPLES
                </p>
                <h2 className="font-serif text-[clamp(2.25rem,4.5vw,3.75rem)] font-normal leading-[0.98] tracking-[-0.02em]">
                  Values that guide every mandate.
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {VALUES.map((v) => (
                <div
                  key={v.num}
                  className="rounded-[24px] border border-[#2A2725]/15 bg-[#F5F1E8] p-7 flex flex-col justify-between space-y-6"
                >
                  <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#2A2725]/55">
                    {v.num}
                  </span>
                  <div className="space-y-2.5">
                    <h3 className="font-serif text-2xl font-normal leading-snug text-[#2A2725]">
                      {v.title}
                    </h3>
                    <p className="text-xs sm:text-sm leading-relaxed text-[#2A2725]/75">
                      {v.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 5. 4-STAGE DILIGENCE PROTOCOL */}
          <section className="space-y-10 border-t border-[#2A2725]/20 pt-14">
            <div className="max-w-2xl space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#2A2725]/60">
                DILIGENCE PROTOCOL
              </p>
              <h2 className="font-serif text-[clamp(2.25rem,4.5vw,3.75rem)] font-normal leading-[0.98] tracking-[-0.02em]">
                Our approach to property discovery.
              </h2>
              <p className="text-sm sm:text-base text-[#2A2725]/75">
                How Brick ensures every asset in our portfolio is thoroughly vetted before presentation.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {APPROACH_STEPS.map((step) => (
                <div
                  key={step.step}
                  className="rounded-[24px] border border-[#2A2725]/15 bg-[#F5F1E8] p-7 space-y-4"
                >
                  <span className="inline-block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#2A2725]/60">
                    STAGE {step.step}
                  </span>
                  <h3 className="font-serif text-2xl font-normal leading-snug text-[#2A2725]">
                    {step.title}
                  </h3>
                  <p className="text-xs sm:text-sm leading-relaxed text-[#2A2725]/75">
                    {step.desc}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 6. CTA BANNER */}
          <section className="rounded-[28px] bg-[#2A2725] text-[#EDE6D6] p-8 sm:p-14 flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="max-w-2xl space-y-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#EDE6D6]/60">
                PRIVATE CLIENT ADVISORY
              </p>
              <h3 className="font-serif text-3xl sm:text-4xl font-normal leading-tight text-white">
                Experience considered real estate advisory firsthand.
              </h3>
              <p className="text-xs sm:text-sm text-[#EDE6D6]/80 leading-relaxed">
                Speak with our research leads to review corridor performance, NRI compliance, or title dossiers.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-[#EDE6D6] px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#2A2725] hover:bg-white transition"
              >
                <span>Contact Advisory Team</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/properties/buy"
                className="inline-flex items-center rounded-full border border-white/35 px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white hover:bg-white hover:text-[#2A2725] transition"
              >
                Explore Residences
              </Link>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
