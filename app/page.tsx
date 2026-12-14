"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import PropertyCard from "@/components/shared/PropertyCard";
import RentalCard from "@/components/shared/RentalCard";
import ProjectCard from "@/components/shared/ProjectCard";
import { SAMPLE_PROPERTIES } from "@/data/properties";
import { SAMPLE_PROJECTS } from "@/data/projects";
import { Property } from "@/types/property";
import { Project } from "@/types/project";
import { mapApiPropertyToFrontend, mapApiProjectToFrontend } from "@/lib/frontend-mappers";
import { ChevronLeft, ChevronRight } from "lucide-react";

const Futuristic3DVillaCanvas = dynamic(
  () => import("@/components/shared/Futuristic3DVillaCanvas"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex items-center justify-center bg-[#1C398E] text-white/80 text-xs uppercase tracking-[0.2em]">
        Loading 3D Spatial Model...
      </div>
    ),
  }
);

const Property3DWalkthroughModal = dynamic(
  () =>
    import("@/components/shared/walkthrough/Property3DWalkthroughModal").then(
      (mod) => mod.Property3DWalkthroughModal
    ),
  { ssr: false }
);

const ABOUT_GALLERY = [
  {
    src: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1800&q=85",
    caption: "Concrete colonnade & courtyard",
  },
  {
    src: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1800&q=85",
    caption: "Double-height living pavilion",
  },
  {
    src: "https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1800&q=85",
    caption: "Travertine & warm timber study",
  },
];

const RESIDENCE_SLIDES = [
  {
    num: "01",
    headline: "A study in form, light and proportion.",
    body: "A residence shaped around natural light, considered proportions, and the quiet relationship between architecture and living.",
    image:
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1800&q=85",
  },
  {
    num: "02",
    headline: "Rooms that hold the evening light.",
    body: "Honest stone, warm timber, and recessed floor-to-ceiling glazing calibrated for stillness as daylight softens at dusk.",
    image:
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1800&q=85",
  },
];

const SPATIAL_LAYERS = [
  { num: "01", title: "Full View", subtitle: "COMPLETE ARCHITECTURAL ENVELOPE" },
  { num: "02", title: "Structure", subtitle: "REINFORCED MONOLITHIC FRAME" },
  { num: "03", title: "Flooring", subtitle: "CARRARA MARBLE & HONED LIMESTONE" },
  { num: "04", title: "Glazing", subtitle: "LOW-IRON FLOOR-TO-CEILING GLASS" },
  { num: "05", title: "Courtyard", subtitle: "LANDSCAPED WATER & LIGHT WELL" },
];

export default function HomePage() {
  const [liveProperties, setLiveProperties] = useState<Property[]>(SAMPLE_PROPERTIES);
  const [liveProjects, setLiveProjects] = useState<Project[]>(SAMPLE_PROJECTS);
  const [aboutIndex, setAboutIndex] = useState(0);
  const [slideIndex, setSlideIndex] = useState(0);
  const [layerIndex, setLayerIndex] = useState(0);
  const [portfolioTab, setPortfolioTab] = useState<"buy" | "rent" | "projects">("buy");
  const [walkthroughOpen, setWalkthroughOpen] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadCatalog() {
      try {
        const [propRes, projRes] = await Promise.all([
          fetch("/api/properties?limit=12"),
          fetch("/api/projects?limit=6"),
        ]);
        if (!active) return;

        if (propRes.ok) {
          const propJson = await propRes.json();
          const items = propJson?.data?.items || propJson?.data;
          if (Array.isArray(items) && items.length > 0) {
            setLiveProperties(items.map(mapApiPropertyToFrontend));
          }
        }
        if (projRes.ok) {
          const projJson = await projRes.json();
          const items = projJson?.data?.items || projJson?.data;
          if (Array.isArray(items) && items.length > 0) {
            setLiveProjects(items.map(mapApiProjectToFrontend));
          }
        }
      } catch {
        // Fallback to sample data silently
      }
    }
    loadCatalog();
    return () => {
      active = false;
    };
  }, []);

  const buyProperties = useMemo(
    () => liveProperties.filter((p) => p.purpose === "Buy").slice(0, 6),
    [liveProperties]
  );

  const rentProperties = useMemo(
    () => liveProperties.filter((p) => p.purpose === "Rent").slice(0, 6),
    [liveProperties]
  );

  const flagshipProperty = useMemo(
    () => SAMPLE_PROPERTIES.find((p) => p.model3D) || liveProperties[0] || SAMPLE_PROPERTIES[0],
    [liveProperties]
  );

  const currentSlide = RESIDENCE_SLIDES[slideIndex];
  const currentLayer = SPATIAL_LAYERS[layerIndex];

  return (
    <div id="top" className="min-h-screen bg-[#EDE6D6] text-[#2A2725]">
      <Header />

      <main>
        {/* 1. HERO SECTION */}
        <section className="relative h-[100svh] w-full overflow-hidden bg-black text-white">
          <img
            src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=2000&q=85"
            alt="Monolithic concrete residence at golden hour"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-black/35" />

          {/* Top-Left Editorial Lockup */}
          <div className="relative z-10 h-full flex flex-col justify-between px-6 pt-24 pb-8 md:px-10 md:pt-28 md:pb-10 max-w-[1440px] mx-auto">
            <div className="max-w-2xl space-y-6">
              <h1 className="font-serif text-[clamp(3.25rem,11vw,5.64rem)] font-normal leading-[0.94] tracking-[-0.02em] text-white">
                Space,
                <br />
                Considered.
              </h1>

              <div className="flex flex-wrap items-center gap-6 text-[11px] md:text-xs font-medium uppercase tracking-[0.14em] text-white">
                <a
                  href="#residence-slides"
                  className="border-b border-white/60 pb-1 hover:border-white transition-colors"
                >
                  EXPLORE RESIDENCE &rarr;
                </a>
                <button
                  type="button"
                  onClick={() => setWalkthroughOpen(true)}
                  className="border-b border-white/60 pb-1 hover:border-white transition-colors cursor-pointer uppercase tracking-[0.14em]"
                >
                  EXPERIENCE THE SPACE &rarr;
                </button>
              </div>
            </div>

            {/* Lower-Third Metadata Strip + Bottom Caption */}
            <div className="space-y-8">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-white/25 pt-4 text-[10px] md:text-xs uppercase tracking-[0.16em] text-white/90">
                <span>FEATURED RESIDENCE</span>
                <span>PRIVATE RESIDENCE</span>
                <span className="sm:text-center">2026</span>
                <a
                  href="#curated"
                  className="sm:text-right hover:opacity-70 transition-opacity"
                >
                  EXPLORE
                </a>
              </div>

              <p className="text-center text-xs md:text-sm text-white/85 leading-relaxed">
                A residence is more than its form.
                <br />
                It is how light moves through it.
              </p>
            </div>
          </div>
        </section>

        {/* 2. ABOUT & ARCHITECTURAL GALLERY */}
        <section id="about" className="bg-[#EDE6D6] px-4 py-20 md:px-10 md:py-28">
          <div className="mx-auto max-w-[1440px] space-y-16 md:space-y-24">
            <div className="space-y-8">
              <h2 className="font-serif text-[clamp(2.25rem,5vw,4.25rem)] leading-none text-center text-[#2A2725]">
                A quieter way to live
              </h2>

              <div className="relative mx-auto max-w-5xl overflow-hidden rounded-[20px] md:rounded-[28px] bg-[#2A2725]/10 aspect-[16/10]">
                <img
                  src={ABOUT_GALLERY[aboutIndex].src}
                  alt={ABOUT_GALLERY[aboutIndex].caption}
                  className="h-full w-full object-cover transition-all duration-700"
                />
                <div className="absolute inset-x-0 bottom-5 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    aria-label="Previous architectural view"
                    onClick={() =>
                      setAboutIndex(
                        (prev) => (prev - 1 + ABOUT_GALLERY.length) % ABOUT_GALLERY.length
                      )
                    }
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EDE6D6]/90 text-[#2A2725] hover:bg-[#EDE6D6] transition cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next architectural view"
                    onClick={() =>
                      setAboutIndex((prev) => (prev + 1) % ABOUT_GALLERY.length)
                    }
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EDE6D6]/90 text-[#2A2725] hover:bg-[#EDE6D6] transition cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Editorial Statement */}
            <div className="mx-auto max-w-5xl space-y-8">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#2A2725]/60">
                ABOUT
              </p>
              <p className="text-[clamp(1.75rem,3.6vw,3.25rem)] font-medium leading-[1.08] tracking-[-0.03em] text-[#2A2725]">
                We create residences where architecture, light, and material come together to shape a quieter way of living.
              </p>
              <div className="h-px w-full bg-[#2A2725]/20" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm md:text-base leading-relaxed text-[#2A2725]/80">
                <p>
                  BRICK / HOMES is a contemporary real estate platform shaped around considered spaces, natural light, honest materials, and the feeling of living within them.
                </p>
                <div className="flex md:justify-end items-start">
                  <Link
                    href="/about"
                    className="rounded-full border border-[#2A2725]/30 px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2A2725] hover:bg-[#2A2725] hover:text-[#EDE6D6] transition"
                  >
                    OUR PHILOSOPHY &rarr;
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. MARQUEE & INTERACTIVE 3D SPATIAL BREAKDOWN */}
        <section id="marquee-transition" className="bg-[#EDE6D6] py-12 md:py-20 overflow-hidden">
          {/* Giant Horizontal Marquee */}
          <div className="w-full overflow-hidden py-6">
            <div className="flex w-max animate-brick-marquee whitespace-nowrap">
              {[0, 1, 2, 3].map((i) => (
                <span
                  key={i}
                  className="mx-8 text-[clamp(3.25rem,8vw,7.5rem)] font-medium leading-none tracking-[-0.06em] text-[#2A2725]/90 uppercase"
                >
                  BRICK / HOMES &mdash; SPACE, CONSIDERED.
                </span>
              ))}
            </div>
          </div>

          {/* Interactive 3D Blueprint Viewport */}
          <div className="px-4 md:px-8 mt-6">
            <div className="relative mx-auto max-w-[1440px] h-[540px] md:h-[680px] overflow-hidden rounded-[24px] md:rounded-[32px] bg-[#1C398E] text-white">
              <div className="absolute inset-0">
                <Futuristic3DVillaCanvas />
              </div>

              {/* Right-Edge Vertical Step Dots */}
              <div className="absolute right-5 top-1/2 -translate-y-1/2 z-20 flex flex-col items-center gap-3">
                {SPATIAL_LAYERS.map((layer, idx) => (
                  <button
                    key={layer.num}
                    type="button"
                    aria-label={`Select layer ${layer.title}`}
                    onClick={() => setLayerIndex(idx)}
                    className={`rounded-full transition-all cursor-pointer ${
                      idx === layerIndex
                        ? "h-3 w-3 bg-white"
                        : "h-2 w-2 bg-white/40 hover:bg-white/75"
                    }`}
                  />
                ))}
              </div>

              {/* HUD Bottom Overlay */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#1C398E]/90 via-[#1C398E]/40 to-transparent p-6 md:p-10 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/75">
                      &mdash; STRUCTURE
                    </p>
                    <h3 className="text-3xl md:text-5xl font-medium tracking-[-0.04em] text-white">
                      {currentLayer.title}
                    </h3>
                    <p className="text-[10px] md:text-xs uppercase tracking-[0.16em] text-white/70">
                      {currentLayer.subtitle}
                    </p>
                  </div>

                  <div className="pointer-events-auto flex items-end gap-6">
                    <button
                      type="button"
                      onClick={() => setWalkthroughOpen(true)}
                      className="rounded-full border border-white/60 px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white hover:bg-white hover:text-[#1C398E] transition cursor-pointer"
                    >
                      STEP INSIDE 3D &rarr;
                    </button>
                    <div className="text-right">
                      <span className="block text-4xl md:text-7xl font-medium leading-none tracking-[-0.05em] tabular-nums">
                        {currentLayer.num}
                      </span>
                      <span className="text-[10px] uppercase tracking-[0.16em] text-white/60">
                        OF 05
                      </span>
                    </div>
                  </div>
                </div>

                {/* Scrub Bar */}
                <div className="pointer-events-auto relative flex items-center justify-between h-4">
                  <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[2px] bg-white/25" />
                  {SPATIAL_LAYERS.map((layer, idx) => (
                    <button
                      key={layer.num}
                      type="button"
                      onClick={() => setLayerIndex(idx)}
                      aria-label={layer.title}
                      className="relative z-10 flex h-4 w-4 items-center justify-center cursor-pointer"
                    >
                      <span
                        className={`rounded-full transition-all ${
                          idx === layerIndex
                            ? "h-2.5 w-2.5 bg-white shadow-[0_0_10px_rgba(255,255,255,0.9)]"
                            : "h-1.5 w-[1px] bg-white/50"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. RESIDENCE 01 SPLIT CARD */}
        <section id="residence-slides" className="bg-[#EDE6D6] px-4 py-12 md:px-8 md:py-16">
          <div className="mx-auto max-w-[1440px] grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Dark Charcoal Card */}
            <div className="rounded-[24px] md:rounded-[36px] bg-[#2A2725] text-white p-6 md:p-10 lg:p-12 flex flex-col justify-between min-h-[420px] lg:min-h-[540px]">
              <h2 className="text-[clamp(2rem,4.4vw,3.85rem)] font-medium leading-[0.96] tracking-[-0.04em] text-white max-w-md">
                {currentSlide.headline}
              </h2>

              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pt-10">
                {/* Double-Circle Slide Indicator */}
                <div className="flex items-center gap-2">
                  {RESIDENCE_SLIDES.map((s, idx) => (
                    <button
                      key={s.num}
                      type="button"
                      onClick={() => setSlideIndex(idx)}
                      className={`flex h-12 w-12 items-center justify-center rounded-full border text-xs font-medium tracking-wider transition cursor-pointer ${
                        idx === slideIndex
                          ? "border-white text-white"
                          : "border-white/25 text-white/40 hover:border-white/60"
                      }`}
                    >
                      {s.num}
                    </button>
                  ))}
                </div>

                <p className="max-w-xs text-xs md:text-sm leading-relaxed text-white/75">
                  {currentSlide.body}
                </p>
              </div>
            </div>

            {/* Matching Architectural Photograph */}
            <div className="rounded-[24px] md:rounded-[36px] overflow-hidden bg-[#2A2725]/10 min-h-[420px] lg:min-h-[540px]">
              <img
                src={currentSlide.image}
                alt={currentSlide.headline}
                className="h-full w-full object-cover transition-all duration-700"
              />
            </div>
          </div>
        </section>

        {/* 5. RESIDENCE 02 SHOWCASE */}
        <section id="residence-02" className="bg-white py-16 md:py-24 px-4 md:px-8">
          <div className="mx-auto max-w-[1440px] space-y-12">
            {/* Hero Room Card */}
            <div className="relative h-[460px] md:h-[620px] w-full overflow-hidden rounded-[24px] md:rounded-[32px]">
              <img
                src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1800&q=85"
                alt="Sunlit architectural living space"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />
              <div className="absolute bottom-8 left-6 md:bottom-12 md:left-12 space-y-2 text-white">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/80">
                  RESIDENCE 02
                </p>
                <h2 className="text-[clamp(2.5rem,6.5vw,5.5rem)] font-medium leading-[0.92] tracking-[-0.05em]">
                  A different way to stay.
                </h2>
              </div>
            </div>

            {/* Cascading Rooms + Editorial Detail */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-4">
              <div className="lg:col-span-4 overflow-hidden rounded-[22px] aspect-[4/5] bg-[#EDE6D6]">
                <img
                  src="https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1000&q=85"
                  alt="Minimalist timber and linen bedroom"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="lg:col-span-4 overflow-hidden rounded-[22px] aspect-[4/5] bg-[#EDE6D6]">
                <img
                  src="https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1000&q=85"
                  alt="Filtered daylight across stone interior"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="lg:col-span-4 space-y-5 lg:pl-6 text-[#2A2725]">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#2A2725]/60">
                  THE SECOND ROOM
                </p>
                <h3 className="text-[clamp(2rem,3.5vw,3rem)] font-medium leading-[0.96] tracking-[-0.04em]">
                  Room for one more.
                </h3>
                <p className="text-sm leading-relaxed text-[#2A2725]/75">
                  Soft architectural drapery, honed limestone, and quiet morning light designed for unhurried urban stays and long-term leases.
                </p>
                <p className="text-xs uppercase tracking-[0.14em] text-[#2A2725]/60">
                  Filtered light &middot; Woven textures
                </p>
                <div className="pt-2">
                  <Link
                    href="/properties/rent"
                    className="inline-block rounded-full border border-[#2A2725]/30 px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2A2725] hover:bg-[#2A2725] hover:text-[#EDE6D6] transition"
                  >
                    EXPLORE STAYS &rarr;
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6. CURATED PORTFOLIO (LIVE DATA) */}
        <section id="curated" className="bg-[#EDE6D6] px-4 py-20 md:px-10 md:py-28 text-[#2A2725]">
          <div className="mx-auto max-w-[1440px] space-y-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#2A2725]/20 pb-8">
              <div className="space-y-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#2A2725]/60">
                  CURATED PORTFOLIO
                </p>
                <h2 className="font-serif text-[clamp(2.5rem,5vw,4.25rem)] leading-[0.95] tracking-[-0.02em]">
                  Residences &amp; Developments
                </h2>
              </div>

              <div className="flex items-center gap-6 text-xs font-semibold uppercase tracking-[0.14em]">
                <button
                  type="button"
                  onClick={() => setPortfolioTab("buy")}
                  className={`pb-1 transition cursor-pointer ${
                    portfolioTab === "buy"
                      ? "border-b border-[#2A2725] text-[#2A2725]"
                      : "text-[#2A2725]/50 hover:text-[#2A2725]"
                  }`}
                >
                  Residences ({buyProperties.length})
                </button>
                <button
                  type="button"
                  onClick={() => setPortfolioTab("rent")}
                  className={`pb-1 transition cursor-pointer ${
                    portfolioTab === "rent"
                      ? "border-b border-[#2A2725] text-[#2A2725]"
                      : "text-[#2A2725]/50 hover:text-[#2A2725]"
                  }`}
                >
                  Stays ({rentProperties.length})
                </button>
                <button
                  type="button"
                  onClick={() => setPortfolioTab("projects")}
                  className={`pb-1 transition cursor-pointer ${
                    portfolioTab === "projects"
                      ? "border-b border-[#2A2725] text-[#2A2725]"
                      : "text-[#2A2725]/50 hover:text-[#2A2725]"
                  }`}
                >
                  Developments ({liveProjects.length})
                </button>
              </div>
            </div>

            {portfolioTab === "buy" && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {buyProperties.map((prop) => (
                  <PropertyCard key={prop.id} property={prop} />
                ))}
              </div>
            )}

            {portfolioTab === "rent" && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {rentProperties.map((prop) => (
                  <RentalCard key={prop.id} property={prop} />
                ))}
              </div>
            )}

            {portfolioTab === "projects" && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {liveProjects.slice(0, 6).map((proj) => (
                  <ProjectCard key={proj.id} project={proj} />
                ))}
              </div>
            )}

            <div className="flex justify-center pt-4">
              <Link
                href={
                  portfolioTab === "rent"
                    ? "/properties/rent"
                    : portfolioTab === "projects"
                    ? "/projects"
                    : "/properties/buy"
                }
                className="rounded-full border border-[#2A2725]/30 px-8 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#2A2725] hover:bg-[#2A2725] hover:text-[#EDE6D6] transition"
              >
                VIEW FULL COLLECTION &rarr;
              </Link>
            </div>
          </div>
        </section>

        {/* 7. INTERACTIVE TOUR TEASER */}
        <section id="residence-02-tour" className="bg-[#EDE6D6] px-4 py-8 md:px-8 md:py-12">
          <div className="relative mx-auto max-w-[1440px] h-[500px] md:h-[640px] overflow-hidden rounded-[24px] md:rounded-[36px] text-white">
            <img
              src="https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1800&q=85"
              alt="Pavilion residence illuminated at dusk"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-black/30" />

            <div className="relative z-10 h-full flex flex-col justify-between p-6 md:p-12">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/85">
                EXPLORE BRICK RESIDENCE
              </p>

              <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                <h2 className="text-[clamp(2.75rem,7vw,6rem)] font-medium leading-[0.9] tracking-[-0.05em]">
                  Step inside.
                </h2>

                <div className="max-w-sm space-y-5">
                  <p className="text-xs md:text-sm leading-relaxed text-white/85">
                    Move beyond the photograph and experience the residence from within — walk room to room in real-time 3D.
                  </p>
                  <button
                    type="button"
                    onClick={() => setWalkthroughOpen(true)}
                    className="rounded-full border border-white/75 px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-white hover:bg-white hover:text-[#2A2725] transition cursor-pointer"
                  >
                    ENTER 3D WALKTHROUGH &rarr;
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />

      {walkthroughOpen && flagshipProperty && (
        <Property3DWalkthroughModal
          isOpen={walkthroughOpen}
          onClose={() => setWalkthroughOpen(false)}
          property={flagshipProperty}
        />
      )}
    </div>
  );
}
