"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import PropertyCard from "@/components/shared/PropertyCard";
import EnquiryModal from "@/components/shared/EnquiryModal";
import ArchitecturalLightbox from "@/components/shared/ArchitecturalLightbox";
import FadeInView from "@/components/shared/FadeInView";
import { Property3DWalkthroughModal } from "@/components/shared/walkthrough/Property3DWalkthroughModal";
import { useCurrency } from "@/context/CurrencyContext";
import { SAMPLE_PROPERTIES } from "@/data/properties";
import { Property } from "@/types/property";
import { mapApiPropertyToFrontend } from "@/lib/frontend-mappers";
import {
  MapPin,
  ShieldCheck,
  Bed,
  Bath,
  Maximize2,
  Compass,
  Calendar,
  Share2,
  Bookmark,
  CheckCircle2,
  Phone,
  MessageCircle,
  FileText,
  ArrowRight,
  Sparkles,
  Layers,
  Box,
} from "lucide-react";

function PropertyDetailContent() {
  const params = useParams();
  const id = params?.id as string;

  const { formatPrice: formatCurrencyPrice } = useCurrency();
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [activeCadLayer, setActiveCadLayer] = useState<"living" | "suites" | "terrace" | "vastu">("living");
  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);
  const [is3DWalkthroughOpen, setIs3DWalkthroughOpen] = useState(false);
  const [showNo3DModal, setShowNo3DModal] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const handleOpen3DWalkthrough = () => {
    if (property?.has3DModel) {
      setIs3DWalkthroughOpen(true);
    } else {
      setShowNo3DModal(true);
    }
  };

  useEffect(() => {
    let active = true;

    async function loadProperty() {
      if (!id) return;
      try {
        const res = await fetch(`/api/properties/${id}`);
        const json = await res.json();

        if (active && json.success && json.data) {
          setProperty(mapApiPropertyToFrontend(json.data));
          setLoading(false);
          return;
        }
      } catch (err) {
        console.warn("Failed to fetch property via API, checking sample properties:", err);
      }

      // Fallback to sample data by id or code
      const found = SAMPLE_PROPERTIES.find(
        (p) => p.id === id || p.code.toLowerCase() === id.toLowerCase() || p.slug === id
      );
      if (active) {
        setProperty(found || null);
        setLoading(false);
      }
    }

    loadProperty();
    return () => {
      active = false;
    };
  }, [id]);

  const handleShare = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard?.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col bg-white text-slate-900">
        <Header />
        <main className="flex-1 flex items-center justify-center p-12">
          <div className="text-center">
            <div className="mx-auto h-12 w-12 rounded-full border-2 border-[#4C83FF] border-t-transparent animate-spin" />
            <p className="mt-4 font-mono text-sm uppercase tracking-wider text-blue-600">
              Loading property details...
            </p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="flex min-h-screen flex-col bg-white text-slate-900">
        <Header />
        <main className="flex-1 flex items-center justify-center p-12">
          <div className="text-center max-w-md mx-auto">
            <h1 className="font-heading text-3xl font-bold text-slate-900">
              Property Not Found
            </h1>
            <p className="mt-3 text-sm text-slate-600 font-sans">
              The requested property reference does not match any active portfolio entry or has been reserved.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Link
                href="/properties/buy"
                className="arch-btn rounded-xl px-6 py-2.5 font-heading text-xs uppercase tracking-wider font-bold text-slate-900"
              >
                Browse Available Properties
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const galleryImages = [
    property.image,
    ...(property.gallery || []),
    "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1200&q=80",
  ].slice(0, 5);

  const relatedProperties = SAMPLE_PROPERTIES.filter(
    (p) => p.id !== property.id && (p.city === property.city || p.type === property.type)
  ).slice(0, 3);

  return (
    <div className="flex min-h-screen flex-col bg-[#EDE6D6] text-[#2A2725] font-sans">
      <Header />

      <main className="flex-1 pt-20 pb-24">
        {/* TOP EDITORIAL BREADCRUMB & ACTIONS */}
        <section className="border-b border-[#2A2725]/15 bg-[#EDE6D6]/90 py-4 text-xs backdrop-blur-md">
          <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-8 md:px-10 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-[#2A2725]/65">
              <Link href="/" className="hover:text-[#2A2725] transition">
                Home
              </Link>
              <span>/</span>
              <Link
                href={property.purpose === "Rent" ? "/properties/rent" : "/properties/buy"}
                className="hover:text-[#2A2725] transition"
              >
                {property.purpose === "Rent" ? "Stays & Leases" : "Residences for Sale"}
              </Link>
              <span>/</span>
              <span className="text-[#2A2725] font-semibold truncate max-w-[200px] sm:max-w-xs">
                {property.title}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleOpen3DWalkthrough}
                className="inline-flex items-center gap-2 rounded-full bg-[#2A2725] hover:bg-[#1C398E] text-[#EDE6D6] hover:text-white px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] transition cursor-pointer"
              >
                <Compass className="h-3.5 w-3.5" />
                <span>Explore in 3D</span>
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#2A2725]/25 bg-[#F5F1E8] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#2A2725] hover:border-[#2A2725] transition cursor-pointer"
              >
                <Share2 className="h-3.5 w-3.5" />
                <span>{copiedLink ? "Copied" : "Share"}</span>
              </button>

              <button
                type="button"
                onClick={() => setBookmarked(!bookmarked)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] transition cursor-pointer ${
                  bookmarked
                    ? "border-[#2A2725] bg-[#2A2725] text-[#EDE6D6]"
                    : "border-[#2A2725]/25 bg-[#F5F1E8] text-[#2A2725] hover:border-[#2A2725]"
                }`}
              >
                <Bookmark className="h-3.5 w-3.5" />
                <span>{bookmarked ? "Saved" : "Save"}</span>
              </button>
            </div>
          </div>
        </section>

        {/* ===================== HERO GALLERY ===================== */}
        <section className="mx-auto w-full max-w-[1440px] px-4 sm:px-8 md:px-10 pt-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 h-[420px] sm:h-[520px] lg:h-[600px]">
            {/* Primary Main Photograph */}
            <div
              onClick={() => setLightboxOpen(true)}
              className="lg:col-span-8 relative h-full rounded-[28px] overflow-hidden border border-[#2A2725]/15 group cursor-pointer bg-[#2A2725]/10"
            >
              <img
                src={galleryImages[activeImageIndex]}
                alt={property.title}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/25 pointer-events-none" />

              {/* Tag pill */}
              <div className="absolute top-4 left-4 flex gap-2">
                <span className="rounded-full bg-[#EDE6D6]/90 backdrop-blur-md px-3.5 py-1 text-[10px] uppercase tracking-[0.14em] font-semibold text-[#2A2725]">
                  {property.tag || "3D Visualized"}
                </span>
                {property.verified && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#2A2725]/85 backdrop-blur-md px-3 py-1 text-[10px] uppercase tracking-[0.14em] font-semibold text-[#EDE6D6]">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                    <span>Title Verified</span>
                  </span>
                )}
              </div>

              {/* Lightbox Trigger Pill & Explore in 3D Hero Trigger */}
              <div className="absolute top-4 right-4 flex items-center gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOpen3DWalkthrough();
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-[#2A2725]/90 hover:bg-[#1C398E] backdrop-blur-md px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-white border border-white/20 transition cursor-pointer"
                >
                  <Compass className="h-3.5 w-3.5" />
                  <span>EXPLORE IN 3D</span>
                </button>

                <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#EDE6D6]/90 backdrop-blur-md px-3.5 py-2 text-[11px] font-semibold text-[#2A2725] transition">
                  <Maximize2 className="h-3.5 w-3.5 text-[#3478F6]" />
                  <span>Inspect ({galleryImages.length})</span>
                </span>
              </div>

              {/* Caption */}
              <div className="absolute bottom-5 left-5 right-5 text-white">
                <p className="font-mono text-xs uppercase tracking-widest text-blue-600">
                  REF: {property.code}
                </p>
                <p className="font-heading text-xl sm:text-2xl font-bold">
                  {property.locality}, {property.city}
                </p>
              </div>
            </div>

            {/* Thumbnail Grid */}
            <div className="hidden lg:grid lg:col-span-4 grid-rows-2 gap-4 h-full">
              {galleryImages.slice(1, 3).map((img, idx) => (
                <div
                  key={idx}
                  onClick={() => {
                    setActiveImageIndex(idx + 1);
                    setLightboxOpen(true);
                  }}
                  className={`relative rounded-2xl overflow-hidden border cursor-pointer transition ${
                    activeImageIndex === idx + 1
                      ? "border-blue-600 ring-2 ring-cyan-400/50"
                      : "border-slate-200 opacity-80 hover:opacity-100 hover:border-blue-300"
                  }`}
                >
                  <img
                    src={img}
                    alt={`Gallery ${idx + 2}`}
                    className="h-full w-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-black/20 hover:bg-transparent transition-colors" />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ===================== MAIN DOSSIER LAYOUT ===================== */}
        <section className="mx-auto w-full max-w-[1560px] px-5 sm:px-8 lg:px-12 pt-10">
          <FadeInView direction="up">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              {/* LEFT / CENTER BROCHURE DETAILS (8 COLS) */}
              <div className="lg:col-span-8 space-y-10">
                {/* TITLE & PRICE HEADLINE */}
                <div className="border-b border-slate-200 pb-8">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] font-bold text-blue-600 mb-3">
                    <span>{property.type}</span>
                    <span>·</span>
                    <span>{property.purpose === "Rent" ? "Verified Lease" : "Freehold Sale"}</span>
                    <span>·</span>
                    <span>RERA: {property.sampleReraRef}</span>
                  </div>

                  <h1 className="font-heading text-3xl sm:text-5xl lg:text-6xl font-bold text-slate-900 leading-tight">
                    {property.title}
                  </h1>

                  <div className="mt-3 flex items-center gap-2 text-sm text-slate-500 font-mono">
                    <MapPin className="h-4 w-4 text-blue-600 shrink-0" />
                    <span>
                      {property.location}, {property.locality}, {property.city}
                    </span>
                  </div>

                  <div className="mt-6 flex flex-wrap items-baseline gap-4 pt-6 border-t border-slate-200">
                    <span className="font-heading text-3xl sm:text-5xl font-bold text-slate-900 transition-all duration-300">
                      {formatCurrencyPrice(property.price, property.purpose as "Buy" | "Rent")}
                    </span>
                    {property.areaSqFt > 0 && property.purpose === "Buy" && (
                      <span className="font-mono text-sm font-semibold text-cyan-400/80">
                        ₹{Math.round(property.price / property.areaSqFt).toLocaleString("en-IN")} / sq.ft.
                      </span>
                    )}
                    {property.securityDeposit && (
                      <span className="font-mono text-xs uppercase tracking-wider text-slate-500 border border-slate-700 rounded-full px-3 py-1 bg-white">
                        Deposit: ₹{(property.securityDeposit / 100000).toFixed(2)} Lakhs
                      </span>
                    )}
                  </div>
                </div>

                {/* OVERVIEW SPECIFICATIONS GRID */}
                <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 backdrop-blur-xl shadow-2xl">
                  <h3 className="font-mono text-xs uppercase tracking-[0.2em] font-bold text-blue-600 mb-6">
                    Spatial Architecture Specifications
                  </h3>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 divide-y sm:divide-y-0 sm:divide-x divide-slate-800 font-mono">
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2 text-slate-500 mb-1">
                        <Bed className="h-4 w-4 text-blue-600" />
                        <span className="text-xs uppercase tracking-wider">Bedrooms</span>
                      </div>
                      <span className="font-heading text-2xl font-bold text-slate-900">
                        {property.beds > 0 ? `${property.beds} BHK` : "Custom"}
                      </span>
                    </div>

                    <div className="flex flex-col pt-4 sm:pt-0 sm:pl-6">
                      <div className="flex items-center gap-2 text-slate-500 mb-1">
                        <Bath className="h-4 w-4 text-slate-500" />
                        <span className="text-xs uppercase tracking-wider">Bathrooms</span>
                      </div>
                      <span className="font-heading text-2xl font-bold text-slate-900">
                        {property.baths} Baths
                      </span>
                    </div>

                    <div className="flex flex-col pt-4 sm:pt-0 sm:pl-6">
                      <div className="flex items-center gap-2 text-slate-500 mb-1">
                        <Maximize2 className="h-4 w-4 text-blue-600" />
                        <span className="text-xs uppercase tracking-wider">Carpet Area</span>
                      </div>
                      <span className="font-heading text-2xl font-bold text-slate-900">
                        {property.areaSqFt.toLocaleString("en-IN")} sq.ft.
                      </span>
                    </div>

                    <div className="flex flex-col pt-4 sm:pt-0 sm:pl-6">
                      <div className="flex items-center gap-2 text-slate-500 mb-1">
                        <Calendar className="h-4 w-4 text-blue-600" />
                        <span className="text-xs uppercase tracking-wider">Possession</span>
                      </div>
                      <span className="font-heading text-2xl font-bold text-emerald-400">
                        {property.possession}
                      </span>
                    </div>
                  </div>

                  <div className="mt-8 pt-6 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono">
                    <div>
                      <span className="text-slate-500 block">Furnishing:</span>
                      <span className="font-semibold text-slate-800">{property.furnishing || "Semi-Furnished"}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Facing:</span>
                      <span className="font-semibold text-slate-800">{property.facing || "North-East"}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Elevation:</span>
                      <span className="font-semibold text-slate-800">{property.floor || "High Floor"}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Registry Code:</span>
                      <span className="font-bold text-blue-600">{property.code}</span>
                    </div>
                  </div>
                </div>

                {/* ARCHITECTURAL NARRATIVE */}
                <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 backdrop-blur-xl">
                  <h3 className="font-mono text-xs uppercase tracking-[0.2em] font-bold text-blue-600 mb-4">
                    Architectural Overview
                  </h3>

                  <p className="font-heading text-xl sm:text-2xl font-normal text-white leading-relaxed mb-6">
                    {property.description}
                  </p>

                  <p className="text-sm text-slate-600 leading-relaxed font-sans">
                    Engineered with expansive floor-to-ceiling double-glazed facades, optimal cross-ventilation, and bespoke interior proportions. The residence offers seamless separation between living entertainment pavilions and private master quarters.
                  </p>

                  <div className="mt-6 rounded-2xl bg-white p-4 border border-blue-200 flex items-start gap-3">
                    <ShieldCheck className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                    <div className="text-xs">
                      <p className="font-heading font-bold text-slate-900">
                        100% Legal Title &amp; RERA Document Verification
                      </p>
                      <p className="text-slate-500 mt-0.5 font-sans">
                        This property has been screened through 30-year non-encumbrance title review, zero municipal disputes, and genuine developer approvals.
                      </p>
                    </div>
                  </div>
                </div>

                {/* AMENITIES */}
                <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 backdrop-blur-xl">
                  <h3 className="font-mono text-xs uppercase tracking-[0.2em] font-bold text-blue-600 mb-6">
                    Verified Amenities &amp; Features
                  </h3>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {property.amenities.map((amenity, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 text-xs"
                      >
                        <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0" />
                        <span className="font-medium text-slate-800">{amenity}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* INTERACTIVE CAD BLUEPRINT SCHEMATICS */}
                <div className="rounded-3xl border border-blue-200 bg-slate-50 p-6 sm:p-8 shadow-2xl">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                    <div>
                      <h3 className="font-mono text-xs uppercase tracking-[0.2em] font-bold text-blue-600">
                        Interactive 3D Architectural Blueprint Viewer
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5 font-sans">
                        Toggle floor plan layers to inspect layout dimensions, rooms, and ventilation.
                      </p>
                    </div>
                    <div className="flex items-center gap-2 font-mono text-[11px]">
                      <span className="rounded-full bg-white px-3 py-1 text-slate-600 border border-slate-700">
                        1:100 Scale · CAD Verified
                      </span>
                    </div>
                  </div>

                  {/* Layer Switcher Buttons */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-6 font-mono">
                    {[
                      { id: "living" as const, label: "Living & Dining Area", sub: "Spacious Hall & Foyer" },
                      { id: "suites" as const, label: "Master Bedrooms", sub: "En-suite Bath & Wardrobe" },
                      { id: "terrace" as const, label: "Balcony & Terrace", sub: "Private Deck & Open View" },
                      { id: "vastu" as const, label: "Vastu Direction", sub: "Optimal Sunlight & Air" },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveCadLayer(tab.id)}
                        className={`flex flex-col text-left p-3 rounded-xl border transition-all duration-300 ${
                          activeCadLayer === tab.id
                            ? "border-blue-600 bg-[#4C83FF] text-white shadow-[0_0_15px_rgba(103,223,255,0.4)] scale-[1.02]"
                            : "border-slate-200 bg-white text-slate-500 hover:text-white hover:border-blue-300"
                        }`}
                      >
                        <span className="text-xs font-bold text-slate-900">
                          {tab.label}
                        </span>
                        <span className="text-[10px] mt-0.5 text-cyan-300">
                          {tab.sub}
                        </span>
                      </button>
                    ))}
                  </div>

                  {/* Blueprint Drawing Canvas Box */}
                  <div className="relative rounded-2xl overflow-hidden border border-blue-200 bg-white p-6 sm:p-10 text-white min-h-[380px] flex flex-col justify-between">
                    <div className="absolute inset-0 cyber-grid-pattern opacity-25 pointer-events-none" />

                    <div className="relative z-10 flex items-center justify-between border-b border-slate-200 pb-4 text-xs font-mono">
                      <div className="flex items-center gap-2 text-blue-600">
                        <Layers className="h-4 w-4" />
                        <span>BRICK 3D ARCHITECTURAL SPECIFICATION: {property.code}</span>
                      </div>
                      <span className="text-slate-500">CARPET: {property.areaSqFt.toLocaleString()} SQ.FT.</span>
                    </div>

                    <div className="relative z-10 my-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                      <div className="md:col-span-7 bg-slate-50/80 border border-blue-200 rounded-2xl p-5 relative overflow-hidden">
                        <div className="grid grid-cols-6 grid-rows-4 gap-2 h-56 font-mono text-[10px]">
                          <div
                            className={`col-span-4 row-span-2 border rounded-xl p-2.5 transition-all duration-500 flex flex-col justify-between ${
                              activeCadLayer === "living"
                                ? "border-blue-600 bg-blue-50 text-blue-900 border-blue-600 ring-1 ring-blue-600/30"
                                : "border-slate-700 bg-black/40 text-slate-500"
                            }`}
                          >
                            <span className="font-bold text-blue-600">GRAND FORMAL LIVING &amp; DINING</span>
                            <span className="text-[9px] text-slate-600">9.2m × 6.8m • 3.4m Ceiling Height</span>
                          </div>

                          <div
                            className={`col-span-2 row-span-2 border rounded-xl p-2.5 transition-all duration-500 flex flex-col justify-between ${
                              activeCadLayer === "terrace"
                                ? "border-blue-600 bg-blue-50 text-blue-900 border-blue-600 ring-1 ring-blue-600/30"
                                : "border-slate-700 bg-black/40 text-slate-500"
                            }`}
                          >
                            <span className="font-bold text-blue-600">SKY DECK &amp; POOL</span>
                            <span className="text-[9px] text-slate-600">6.0m × 3.5m Cantilever</span>
                          </div>

                          <div
                            className={`col-span-3 row-span-2 border rounded-xl p-2.5 transition-all duration-500 flex flex-col justify-between ${
                              activeCadLayer === "suites"
                                ? "border-blue-600 bg-blue-50 text-blue-900 border-blue-600 ring-1 ring-blue-600/30"
                                : "border-slate-700 bg-black/40 text-slate-500"
                            }`}
                          >
                            <span className="font-bold text-blue-600">MASTER SUITE</span>
                            <span className="text-[9px] text-slate-600">6.4m × 4.8m + Dressing</span>
                          </div>

                          <div
                            className={`col-span-3 row-span-2 border rounded-xl p-2.5 transition-all duration-500 flex flex-col justify-between ${
                              activeCadLayer === "suites"
                                ? "border-blue-600 bg-blue-50 text-blue-900 border-blue-600 ring-1 ring-blue-600/30"
                                : "border-slate-700 bg-black/40 text-slate-500"
                            }`}
                          >
                            <span className="font-bold text-blue-600">GUEST SUITES 2 &amp; 3</span>
                            <span className="text-[9px] text-slate-600">En-suite Luxury Baths</span>
                          </div>
                        </div>

                        {activeCadLayer === "vastu" && (
                          <div className="absolute top-2 right-2 flex items-center gap-1.5 bg-white border border-emerald-500/50 px-2 py-1 rounded-lg text-[10px] text-emerald-400 font-mono">
                            <Compass className="h-3 w-3 animate-spin" style={{ animationDuration: "12s" }} />
                            <span>NE VASTU VERIFIED</span>
                          </div>
                        )}
                      </div>

                      <div className="md:col-span-5 space-y-3 font-sans">
                        <h4 className="font-heading text-lg font-bold text-blue-600">
                          {activeCadLayer === "living" && "Grand Living Pavilion"}
                          {activeCadLayer === "suites" && "Private Master Bedroom Sanctuary"}
                          {activeCadLayer === "terrace" && "Panoramic Sky Deck & Terrace"}
                          {activeCadLayer === "vastu" && "Vastu Compliant Sun & Air Path"}
                        </h4>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {activeCadLayer === "living" && "Configured for entertaining with column-free architectural spans and double-glazed acoustic glass walls."}
                          {activeCadLayer === "suites" && "Positioned in the quietest corridor with en-suite baths, custom walk-in wardrobe and ambient lighting."}
                          {activeCadLayer === "terrace" && "Seamless 180-degree panoramic skyline vistas, anti-slip decking, and recessed LED profiles."}
                          {activeCadLayer === "vastu" && "Certified compliant with optimal natural light direction and cross-ventilation corridors."}
                        </p>
                        <button
                          type="button"
                          onClick={() => setIsEnquiryOpen(true)}
                          className="arch-btn mt-2 inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-heading font-bold uppercase tracking-wider text-white"
                        >
                          <FileText className="h-3.5 w-3.5 text-blue-600" />
                          <span>Request Blueprint PDF</span>
                        </button>
                      </div>
                    </div>

                    <div className="relative z-10 border-t border-slate-200 pt-3 flex flex-wrap items-center justify-between text-[11px] font-mono text-slate-500">
                      <span>BRICK ARCHITECTURAL VERIFICATION</span>
                      <span className="text-blue-600">100% CAD REVERIFIED</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* RIGHT SIDEBAR (4 COLS): PROPERTY ADVISOR CARD */}
              <div className="lg:col-span-4 sticky top-24 space-y-6">
                <div className="rounded-3xl border border-blue-200 bg-white p-6 shadow-2xl backdrop-blur-xl">
                  <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.2em] font-bold text-blue-600">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Property Specialist On Standby</span>
                  </div>

                  <div className="mt-4 flex items-center gap-4">
                    <img
                      src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80"
                      alt="Property Advisor"
                      className="h-16 w-16 rounded-2xl object-cover border-2 border-blue-300"
                    />
                    <div>
                      <h4 className="font-heading text-xl font-bold text-slate-900">
                        Aanya Singhania
                      </h4>
                      <p className="text-xs text-slate-500 font-sans">
                        Senior Property Specialist
                      </p>
                      <p className="text-[11px] text-blue-600 font-mono mt-0.5">
                        RERA #PRM/KA/RERA/1251
                      </p>
                    </div>
                  </div>

                  <p className="mt-4 text-xs text-slate-600 leading-relaxed border-t border-slate-200 pt-4 font-sans">
                    Dedicated assistance for legal title check, price negotiations, virtual 3D tour, and in-person property walkthroughs.
                  </p>

                  <div className="mt-6 space-y-3 font-heading">
                    <button
                      type="button"
                      onClick={() => setIsEnquiryOpen(true)}
                      className="btn-futuristic w-full flex items-center justify-center gap-2 rounded-xl py-3.5 text-xs uppercase tracking-wider font-bold text-slate-900 shadow-lg"
                    >
                      <span>Schedule In-Person Site Visit</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>

                    <a
                      href="https://wa.me/919876543210?text=Hello%20Brick,%20I%20am%20inquiring%20about%20property%20"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full flex items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-50 border-emerald-300 py-3 text-xs uppercase tracking-wider font-bold text-emerald-800 hover:bg-emerald-100 transition font-mono"
                    >
                      <MessageCircle className="h-4 w-4 text-emerald-400" />
                      <span>Chat on WhatsApp</span>
                    </a>

                    <a
                      href="tel:+919876543210"
                      className="w-full flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-2.5 text-xs font-mono text-slate-600 hover:border-blue-300 hover:text-white transition"
                    >
                      <Phone className="h-3.5 w-3.5 text-blue-600" />
                      <span>Direct Desk: +91 98765 43210</span>
                    </a>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-200 text-[10px] font-mono text-slate-500 flex items-center justify-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-blue-600" />
                    <span>100% Free Consultation &amp; Zero Hidden Fees</span>
                  </div>
                </div>
              </div>
            </div>
          </FadeInView>
        </section>

        {/* SIMILAR PROPERTIES */}
        {relatedProperties.length > 0 && (
          <section className="mx-auto w-full max-w-[1560px] px-5 sm:px-8 lg:px-12 pt-24 border-t border-slate-200 mt-24">
            <FadeInView direction="up">
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end mb-12">
                <div>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-blue-600">
                    COMPARABLE ARCHITECTURAL ASSETS
                  </span>
                  <h2 className="mt-2 font-heading text-3xl sm:text-5xl font-bold text-slate-900">
                    Similar Properties
                  </h2>
                </div>
                <Link
                  href="/properties/buy"
                  className="arch-btn-outline inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-heading font-bold uppercase tracking-wider"
                >
                  <span>Browse All Properties</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {relatedProperties.map((prop) => (
                  <PropertyCard key={prop.id} property={prop} />
                ))}
              </div>
            </FadeInView>
          </section>
        )}
      </main>

      {/* Lightbox Modal */}
      <ArchitecturalLightbox
        isOpen={lightboxOpen}
        images={galleryImages}
        currentIndex={activeImageIndex}
        onClose={() => setLightboxOpen(false)}
        onIndexChange={setActiveImageIndex}
        title={property.title}
        code={property.code}
      />

      {/* Enquiry Modal */}
      <EnquiryModal
        isOpen={isEnquiryOpen}
        onClose={() => setIsEnquiryOpen(false)}
        propertyTitle={property.title}
        propertyCode={property.code}
      />

      {/* Real-Time Interactive 3D Property Walkthrough Modal */}
      <Property3DWalkthroughModal
        property={property}
        isOpen={is3DWalkthroughOpen}
        onClose={() => setIs3DWalkthroughOpen(false)}
      />

      {/* Fallback Notice Modal for properties without 3D model */}
      {showNo3DModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-in fade-in">
          <div className="relative w-full max-w-md rounded-3xl border border-slate-700 bg-slate-900 p-6 sm:p-8 text-white shadow-2xl">
            <div className="w-12 h-12 rounded-2xl bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-blue-400 mb-4">
              <Compass className="w-6 h-6 animate-pulse" />
            </div>

            <h3 className="font-heading text-xl font-bold text-white mb-2">
              3D Walkthrough Coming Soon
            </h3>

            <p className="text-sm text-slate-300 leading-relaxed mb-6 font-sans">
              Our 3D architectural scanning team is actively capturing this property. In the meantime, you can inspect the full verified photo gallery or schedule an in-person site visit.
            </p>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowNo3DModal(false);
                  setLightboxOpen(true);
                }}
                className="flex-1 py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 font-heading text-xs font-bold uppercase tracking-wider text-white transition text-center shadow-lg shadow-blue-600/25"
              >
                View High-Res Photos
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowNo3DModal(false);
                  setIsEnquiryOpen(true);
                }}
                className="flex-1 py-3 px-4 rounded-xl border border-slate-700 hover:border-slate-500 bg-slate-800 font-heading text-xs font-bold uppercase tracking-wider text-slate-200 transition text-center"
              >
                Schedule Site Visit
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowNo3DModal(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white"
            >
              <span className="sr-only">Close</span>
              ×
            </button>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}

export default function PropertyDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-white font-sans text-xs font-semibold tracking-wider text-blue-600">
          Loading property details...
        </div>
      }
    >
      <PropertyDetailContent />
    </Suspense>
  );
}
