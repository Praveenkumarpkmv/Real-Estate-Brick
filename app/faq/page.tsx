"use client";

import React, { useState } from "react";
import Link from "next/link";
import Header from "../../components/layout/Header";
import Footer from "../../components/layout/Footer";
import {
  HelpCircle,
  Search,
  ChevronDown,
  Building,
  Key,
  Home as HomeIcon,
  PlusCircle,
  Sparkles,
} from "lucide-react";

interface FAQItem {
  q: string;
  a: string;
}

const FAQ_SECTIONS: {
  id: string;
  title: string;
  icon: React.ElementType;
  items: FAQItem[];
}[] = [
  {
    id: "general",
    title: "General Questions",
    icon: HelpCircle,
    items: [
      {
        q: "What is Brick and who operates it?",
        a: "Brick is an institutional real estate marketplace operated by Brick Technologies Private Limited. We connect property buyers, tenants, and investors with legally vetted residential homes, commercial assets, and plotted layouts across key Indian metropolitan corridors.",
      },
      {
        q: "How does Brick differ from regular property advertising portals?",
        a: "Unlike typical classifieds portals where anyone can post unverified listings, every property and project mandate on Brick passes through our 42-point title and regulatory verification process. We display transparent registered prices, RERA numbers, and actual usable carpet areas without inflated claims.",
      },
      {
        q: "Which cities does Brick currently cover?",
        a: "Brick currently provides active property coverage and dedicated research desks across six prime metropolitan hubs in India: Bengaluru, Hyderabad, Mumbai MMR, Chennai, Pune, and Delhi NCR.",
      },
    ],
  },
  {
    id: "buying",
    title: "Buying Properties",
    icon: Building,
    items: [
      {
        q: "What is the 42-Point Title Audit that Brick performs?",
        a: "Our 42-point audit covers a 30-year title deed search at the Sub-Registrar office, Nil-Encumbrance Certificate verification, sanctioned plan compliance, khata/mutation authenticity, RERA registration validation, and ground access road clearances before any mandate is featured.",
      },
      {
        q: "Do I have to pay any brokerage or consultation fee as a buyer?",
        a: "For select primary developer launches and verified partner projects, there is zero brokerage payable by the buyer. For secondary resale transactions, a nominal, transparent advisory fee is agreed upfront before legal documentation begins.",
      },
      {
        q: "Can Brick assist with home loan approvals and bank sanctions?",
        a: "Yes. Brick partners with leading public and private sector lending institutions (SBI, HDFC Bank, ICICI Bank, Axis Bank) to facilitate fast-track property appraisal, competitive interest rates, and seamless disbursement.",
      },
    ],
  },
  {
    id: "renting",
    title: "Renting Properties",
    icon: Key,
    items: [
      {
        q: "How are rental security deposits structured on Brick?",
        a: "Security deposits vary by city conventions (typically 2 to 3 months in Hyderabad and Mumbai, and 4 to 6 months in Bengaluru). Brick explicitly separates monthly rent from security deposit amounts so there are no unexpected surprises.",
      },
      {
        q: "Are rental agreements generated digitally?",
        a: "Yes. We support digital rental agreements with e-stamping and Aadhaar e-Signatures compliant with Indian state laws, making move-ins seamless for both tenants and landlords.",
      },
      {
        q: "Can companies lease furnished office spaces or corporate guest houses?",
        a: "Yes. Brick features a dedicated collection of Grade-A commercial spaces and corporate-leased residential suites complete with GST invoicing and company lease agreement support.",
      },
    ],
  },
  {
    id: "selling",
    title: "Selling & Listing Properties",
    icon: PlusCircle,
    items: [
      {
        q: "How can I post my property for sale or rent on Brick?",
        a: "You can click on '+ Post Property' in the navigation bar, choose whether you want to Sell or Rent, fill in your property dimensions, pricing, and upload photographs. In Phase 1, listings are submitted for preliminary verification by our advisory team.",
      },
      {
        q: "What documents are required to verify my property listing?",
        a: "To earn the 'Verified' badge, property owners submit a copy of the registered Sale Deed or Title Document, latest Property Tax receipt, Encumbrance Certificate, and Khata certificate.",
      },
      {
        q: "Can brokers or channel partners list mandates on Brick?",
        a: "Yes, certified real estate professionals and RERA-registered channel partners can list mandates provided they have an active agency agreement with the legal owner and valid documentation.",
      },
    ],
  },
  {
    id: "projects",
    title: "Projects & New Launches",
    icon: HomeIcon,
    items: [
      {
        q: "What does 'New Launch', 'Under Construction', and 'Ready to Move' mean?",
        a: "'New Launch' represents projects recently sanctioned by RERA with inaugural pricing. 'Under Construction' denotes mid-stage towers with structural progress. 'Ready to Move' indicates projects that have received their official Occupancy Certificate (OC).",
      },
      {
        q: "How does Brick track project completion timelines?",
        a: "We cross-reference quarterly RERA progress filings with physical drone site audits and civil engineering milestones to provide realistic possession forecasts.",
      },
    ],
  },
  {
    id: "account",
    title: "Account & Enquiries",
    icon: HelpCircle,
    items: [
      {
        q: "Do I need an account to browse properties and schedule site visits?",
        a: "No. All property listings, investment simulators, and corridor analytics are openly accessible to the public. You can enquire directly with your contact details anytime.",
      },
      {
        q: "How is my personal information protected?",
        a: "Brick Technologies Private Limited adheres strictly to Indian data privacy regulations. Your phone number and email are shared only with the assigned relationship manager and verified asset owner, never sold to external marketing aggregators.",
      },
    ],
  },
];

export default function FAQPage() {
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [openItems, setOpenItems] = useState<Record<string, boolean>>({
    "general-0": true, // First question open by default
  });

  const toggleItem = (key: string) => {
    setOpenItems((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const filteredSections = FAQ_SECTIONS.map((section) => {
    if (activeCategory !== "all" && section.id !== activeCategory) {
      return null;
    }

    const items = section.items.filter((item) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        item.q.toLowerCase().includes(q) ||
        item.a.toLowerCase().includes(q) ||
        section.title.toLowerCase().includes(q)
      );
    });

    if (items.length === 0) return null;

    return {
      ...section,
      items,
    };
  }).filter(Boolean);

  return (
    <div className="flex min-h-screen flex-col bg-[#EDE6D6] text-[#2A2725] font-sans">
      <Header />

      <main className="flex-1 pt-28 pb-20">
        {/* 1. EDITORIAL HERO */}
        <section className="mx-auto w-full max-w-[1440px] px-4 sm:px-8 md:px-10 pb-12 border-b border-[#2A2725]/20">
          <div className="max-w-3xl space-y-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#2A2725]/65">
              BRICK / HOMES &middot; KNOWLEDGE BASE
            </p>
            <h1 className="font-serif text-[clamp(2.75rem,6vw,5rem)] font-normal leading-[0.94] tracking-[-0.02em] text-[#2A2725]">
              Frequently Asked Questions.
            </h1>
            <p className="text-sm sm:text-base text-[#2A2725]/80 leading-relaxed max-w-2xl">
              Clear answers on 42-point title verification, acquisition procedures, executive lease agreements, and listing your residence with Brick.
            </p>

            {/* SEARCH INPUT */}
            <div className="pt-2 max-w-xl">
              <div className="relative">
                <Search className="absolute left-4 top-3.5 h-4 w-4 text-[#2A2725]/50" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search questions (e.g., 42-point audit, security deposit, RERA)..."
                  className="w-full rounded-full border border-[#2A2725]/20 bg-[#F5F1E8] py-3 pl-11 pr-5 text-sm text-[#2A2725] placeholder-[#2A2725]/45 outline-none focus:border-[#2A2725] transition"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 2. CATEGORY PILLS & ACCORDIONS */}
        <section className="mx-auto w-full max-w-[1440px] px-4 py-12 sm:px-8 md:px-10">
          <div className="flex flex-wrap items-center gap-2.5 pb-8 border-b border-[#2A2725]/15">
            <button
              type="button"
              onClick={() => setActiveCategory("all")}
              className={`rounded-full px-5 py-2 text-[11px] font-semibold transition uppercase tracking-[0.14em] cursor-pointer ${
                activeCategory === "all"
                  ? "bg-[#2A2725] text-[#EDE6D6]"
                  : "border border-[#2A2725]/20 bg-[#F5F1E8] text-[#2A2725] hover:border-[#2A2725]/50"
              }`}
            >
              All Topics
            </button>

            {FAQ_SECTIONS.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => setActiveCategory(sec.id)}
                className={`rounded-full px-5 py-2 text-[11px] font-semibold transition uppercase tracking-[0.14em] cursor-pointer ${
                  activeCategory === sec.id
                    ? "bg-[#2A2725] text-[#EDE6D6]"
                    : "border border-[#2A2725]/20 bg-[#F5F1E8] text-[#2A2725] hover:border-[#2A2725]/50"
                }`}
              >
                {sec.title}
              </button>
            ))}
          </div>

          <div className="mt-12 max-w-4xl mx-auto space-y-12">
            {filteredSections.length === 0 ? (
              <div className="rounded-[28px] border border-[#2A2725]/20 bg-[#F5F1E8] p-12 text-center">
                <HelpCircle className="mx-auto h-8 w-8 text-[#2A2725]/60" />
                <h3 className="mt-3 font-serif text-2xl font-normal text-[#2A2725]">No matching questions found</h3>
                <p className="mt-1 text-xs sm:text-sm text-[#2A2725]/70">
                  Try searching for a different keyword or browse all topics.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setActiveCategory("all");
                  }}
                  className="mt-5 rounded-full bg-[#2A2725] px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#EDE6D6] hover:bg-[#1C398E] hover:text-white transition cursor-pointer"
                >
                  Clear Search
                </button>
              </div>
            ) : (
              filteredSections.map((section) => {
                if (!section) return null;
                const Icon = section.icon;

                return (
                  <div key={section.id} className="space-y-4">
                    <div className="flex items-center gap-3 pb-3 border-b border-[#2A2725]/15">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#2A2725]/20 bg-[#F5F1E8] text-[#2A2725]">
                        <Icon className="h-4 w-4" />
                      </div>
                      <h2 className="font-serif text-2xl sm:text-3xl font-normal text-[#2A2725]">
                        {section.title}
                      </h2>
                    </div>

                    <div className="space-y-3">
                      {section.items.map((item, idx) => {
                        const key = `${section.id}-${idx}`;
                        const isOpen = !!openItems[key];

                        return (
                          <div
                            key={idx}
                            className="rounded-[22px] border border-[#2A2725]/15 bg-[#F5F1E8] overflow-hidden transition"
                          >
                            <button
                              type="button"
                              onClick={() => toggleItem(key)}
                              className="flex w-full items-center justify-between p-6 text-left font-medium text-[#2A2725] hover:bg-white/40 transition cursor-pointer"
                            >
                              <span className="text-sm sm:text-base pr-4">{item.q}</span>
                              <ChevronDown
                                className={`h-4 w-4 text-[#2A2725] shrink-0 transition-transform duration-200 ${
                                  isOpen ? "rotate-180" : ""
                                }`}
                              />
                            </button>

                            {isOpen && (
                              <div className="border-t border-[#2A2725]/12 bg-white/50 px-6 py-5 text-xs sm:text-sm leading-relaxed text-[#2A2725]/80">
                                {item.a}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* 3. STILL HAVE QUESTIONS CTA */}
        <section className="mx-auto w-full max-w-[1440px] px-4 sm:px-8 md:px-10">
          <div className="rounded-[28px] bg-[#2A2725] p-8 sm:p-12 text-[#EDE6D6] flex flex-col md:flex-row md:items-center justify-between gap-8 max-w-4xl mx-auto">
            <div className="space-y-2">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#EDE6D6]/60">
                ADVISORY SUPPORT DESK
              </p>
              <h3 className="font-serif text-3xl font-normal text-white">Still have questions?</h3>
              <p className="text-xs sm:text-sm text-[#EDE6D6]/80">
                Our legal and property research advisors are available to assist with your specific scenario.
              </p>
            </div>

            <Link
              href="/contact"
              className="inline-flex rounded-full bg-[#EDE6D6] px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#2A2725] hover:bg-white transition shrink-0"
            >
              Contact Advisory Team &rarr;
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
