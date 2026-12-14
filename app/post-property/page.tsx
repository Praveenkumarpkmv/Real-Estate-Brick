"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import Header from "../../components/layout/Header";
import Footer from "../../components/layout/Footer";
import { formatPrice } from "../../lib/utils";
import {
  ShieldCheck,
  Building2,
  Home as HomeIcon,
  Briefcase,
  MapPin,
  PhoneCall,
  Upload,
  X,
  ArrowRight,
  ArrowLeft,
  TrendingUp,
  Award,
  Clock,
  CheckCheck,
} from "lucide-react";

// Micro-market price intelligence benchmarks (demonstration dataset)
const LOCALITY_BENCHMARKS: Record<string, { avgRate: number; demandScore: string; buyerCount: number }> = {
  "Whitefield, Bengaluru": { avgRate: 9850, demandScore: "Very High", buyerCount: 1420 },
  "Sarjapur Road, Bengaluru": { avgRate: 8600, demandScore: "High", buyerCount: 980 },
  "Indiranagar, Bengaluru": { avgRate: 18500, demandScore: "Ultra High", buyerCount: 460 },
  "Kokapet, Hyderabad": { avgRate: 9200, demandScore: "Very High", buyerCount: 1180 },
  "HITEC City, Hyderabad": { avgRate: 10400, demandScore: "Very High", buyerCount: 1350 },
  "Gachibowli, Hyderabad": { avgRate: 8900, demandScore: "High", buyerCount: 890 },
  "Bandra West, Mumbai": { avgRate: 46000, demandScore: "Ultra High", buyerCount: 620 },
  "Worli, Mumbai": { avgRate: 42000, demandScore: "Ultra High", buyerCount: 540 },
  "BKC, Mumbai": { avgRate: 38000, demandScore: "High", buyerCount: 710 },
  "OMR IT Corridor, Chennai": { avgRate: 7200, demandScore: "Moderate", buyerCount: 650 },
  "Boat Club, Chennai": { avgRate: 28000, demandScore: "High", buyerCount: 190 },
  "Kalyani Nagar, Pune": { avgRate: 11200, demandScore: "High", buyerCount: 580 },
  "Golf Course Road, Gurugram": { avgRate: 24500, demandScore: "Ultra High", buyerCount: 880 },
};

const LUXURY_AMENITIES = [
  { id: "marble", label: "Italian Marble Flooring", category: "Finish" },
  { id: "kitchen", label: "Designer Modular Kitchen", category: "Interior" },
  { id: "automation", label: "Smart Home Automation", category: "Tech" },
  { id: "club", label: "Full Clubhouse & Wellness Spa", category: "Lifestyle" },
  { id: "pool", label: "Temperature-Controlled Pool", category: "Wellness" },
  { id: "ev", label: "Dedicated EV Charging Bay", category: "Eco" },
  { id: "power", label: "100% DG Power Backup", category: "Infra" },
  { id: "security", label: "3-Tier Biometric Security", category: "Safety" },
  { id: "servant", label: "Separate Staff / Maid Quarters", category: "Utility" },
  { id: "view", label: "Panoramic Lake / Skyline View", category: "Lifestyle" },
  { id: "vastu", label: "100% Vastu Compliant Design", category: "Heritage" },
  { id: "parking", label: "Dual Covered Stilt Parking", category: "Utility" },
];

const CURATED_SAMPLE_IMAGES = [
  "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1400&q=80",
  "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=80",
  "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1400&q=80",
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=80",
];

export default function PostPropertyPage() {
  // Navigation: 4 Studio Modules
  const [activeModule, setActiveModule] = useState<1 | 2 | 3 | 4>(1);

  // Form State: 1. Asset Architecture
  const [purpose, setPurpose] = useState<"Sell" | "Rent">("Sell");
  const [propertyType, setPropertyType] = useState<"Apartment" | "Villa" | "Commercial" | "Plots">("Apartment");
  const [title, setTitle] = useState("The Presidential Suite at Prestige Lakeside");
  const [city, setCity] = useState("Bengaluru");
  const [selectedLocalityKey, setSelectedLocalityKey] = useState("Whitefield, Bengaluru");
  const [projectName, setProjectName] = useState("Prestige Lakeside Habitat");
  const [unitFloor, setUnitFloor] = useState("18th Floor (Top Penthouse)");
  const [ownershipStructure, setOwnershipStructure] = useState<"Freehold" | "Leasehold" | "Co-op" | "POA">("Freehold");

  // Form State: 2. Spatial & Lifestyle Specifications
  const [bhk, setBhk] = useState("3");
  const [baths, setBaths] = useState("3");
  const [balconies, setBalconies] = useState("2");
  const [superBuiltUpSqFt, setSuperBuiltUpSqFt] = useState("2150");
  const [carpetAreaSqFt, setCarpetAreaSqFt] = useState("1680");
  const [facing, setFacing] = useState("East Facing (Vastu Compliant)");
  const [furnishingState, setFurnishingState] = useState("Designer Semi-Furnished");
  const [possessionTimeline, setPossessionTimeline] = useState("Ready to Move (Immediate)");
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([
    "marble",
    "kitchen",
    "club",
    "pool",
    "power",
    "security",
    "parking",
  ]);
  const [executiveSummary, setExecutiveSummary] = useState(
    "Corner pent-residence with unobstructed panoramic vistas. Features imported Calacatta marble flooring, German modular kitchen fittings, dedicated home office wing, and two prime basement parking bays."
  );

  // Form State: 3. Financial Engineering
  const [valuationAmount, setValuationAmount] = useState("21500000"); // 2.15 Cr
  const [rentalDeposit, setRentalDeposit] = useState("350000");
  const [monthlyMaintenance, setMonthlyMaintenance] = useState("5500");
  const [isPriceNegotiable, setIsPriceNegotiable] = useState(true);
  const [allInclusiveCommercials, setAllInclusiveCommercials] = useState(true);
  const [requestWhiteGloveConcierge, setRequestWhiteGloveConcierge] = useState(true);

  // Form State: 4. Visual Dossier & Mandate Authorization
  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>([
    CURATED_SAMPLE_IMAGES[0],
    CURATED_SAMPLE_IMAGES[1],
    CURATED_SAMPLE_IMAGES[2],
  ]);
  const [ownerLegalName, setOwnerLegalName] = useState("Aditya K. Singhania");
  const [ownerEmail, setOwnerEmail] = useState("aditya.singhania@private-client.com");
  const [ownerPhone, setOwnerPhone] = useState("+91 98451 88920");
  const [sellerRole, setSellerRole] = useState<"Direct Owner" | "Family Trust / Mandate" | "Authorized Representative">("Direct Owner");
  const [agreedToDueDiligence, setAgreedToDueDiligence] = useState(true);

  // Submission State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [docketNumber, setDocketNumber] = useState("GP-MANDATE-2026-8812");
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Computed Financial Metrics
  const numericValuation = parseFloat(valuationAmount) || 0;
  const numericArea = parseFloat(superBuiltUpSqFt) || 1;
  const effectiveRatePerSqFt = Math.round(numericValuation / numericArea);

  // Locality Benchmark Insights
  const benchmark = useMemo(() => {
    return (
      LOCALITY_BENCHMARKS[selectedLocalityKey] || {
        avgRate: 9500,
        demandScore: "High",
        buyerCount: 850,
      }
    );
  }, [selectedLocalityKey]);

  const pricingVariance = useMemo(() => {
    if (!benchmark.avgRate || !effectiveRatePerSqFt) return 0;
    return Math.round(((effectiveRatePerSqFt - benchmark.avgRate) / benchmark.avgRate) * 100);
  }, [effectiveRatePerSqFt, benchmark.avgRate]);

  // Actions
  const handleToggleAmenity = (id: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAddPhoto = () => {
    const nextPhoto = CURATED_SAMPLE_IMAGES[uploadedPhotos.length % CURATED_SAMPLE_IMAGES.length];
    setUploadedPhotos((prev) => [...prev, nextPhoto]);
  };

  const handleRemovePhoto = (index: number) => {
    if (uploadedPhotos.length <= 1) return;
    setUploadedPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const handleNextModule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (activeModule < 4) {
      setActiveModule((prev) => (prev + 1) as 1 | 2 | 3 | 4);
      window.scrollTo({ top: 280, behavior: "smooth" });
    } else {
      setIsSubmitting(true);
      setSubmitError(null);

      try {
        const localityParts = selectedLocalityKey.split(",");
        const localityName = localityParts[0]?.trim() || "Whitefield";

        const propPayload = {
          title: title.trim() || `${bhk} BHK ${propertyType} in ${localityName}`,
          category: propertyType,
          purpose: purpose === "Sell" ? "Buy" : "Rent",
          price: numericValuation,
          formattedPrice: formatPrice(numericValuation, purpose === "Rent" ? "Rent" : "Buy"),
          pricePerSqFt: effectiveRatePerSqFt,
          location: {
            address: `${unitFloor}, ${projectName}, ${selectedLocalityKey}`,
            locality: localityName,
            city,
            state: "Karnataka",
            pincode: "560001",
          },
          specifications: {
            bhk: parseInt(bhk, 10) || 3,
            bedrooms: parseInt(bhk, 10) || 3,
            bathrooms: parseInt(baths, 10) || 2,
            carpetAreaSqFt: parseFloat(carpetAreaSqFt) || 1500,
            superBuiltUpAreaSqFt: parseFloat(superBuiltUpSqFt) || 1800,
            furnishing: furnishingState,
            facing,
            floorNumber: unitFloor,
          },
          amenities: selectedAmenities.map((id) => {
            const found = LUXURY_AMENITIES.find((a) => a.id === id);
            return found ? found.label : id;
          }),
          description: executiveSummary.trim() || `Prime ${propertyType} listing in ${selectedLocalityKey}.`,
          primaryImage: uploadedPhotos[0] || CURATED_SAMPLE_IMAGES[0],
          images: uploadedPhotos.length > 0 ? uploadedPhotos : CURATED_SAMPLE_IMAGES,
          owner: {
            name: ownerLegalName.trim() || "Private Client",
            email: ownerEmail.trim().toLowerCase() || "client@brick.com",
            phone: ownerPhone.trim() || "+91 98450 00000",
            type: "Individual Owner",
          },
          pricingDetails: {
            isNegotiable: true,
          },
          approvalStatus: "PENDING",
          lifeStatus: "Draft",
        };

        const res = await fetch("/api/properties", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(propPayload),
        });

        const json = await res.json();
        if (json.success && json.data) {
          const generatedCode = json.data.code || json.data._id || `GP-MANDATE-${Date.now().toString().slice(-4)}`;
          setDocketNumber(generatedCode);
          setIsSubmitted(true);
          window.scrollTo({ top: 100, behavior: "smooth" });
        } else {
          setSubmitError(json.error || "Failed to authenticate and persist property mandate. Please review fields.");
        }
      } catch (err) {
        console.error("Submission error:", err);
        setSubmitError("Network error occurred while connecting to Brick servers. Please try again.");
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handlePrevModule = () => {
    if (activeModule > 1) {
      setActiveModule((prev) => (prev - 1) as 1 | 2 | 3 | 4);
      window.scrollTo({ top: 280, behavior: "smooth" });
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#EDE6D6] text-[#2A2725] font-sans">
      <Header />

      <main className="flex-1 pb-24">
        {/* ===================== EDITORIAL HEADER ===================== */}
        <section className="bg-[#EDE6D6] pt-28 pb-12 border-b border-[#2A2725]/20">
          <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-8 md:px-10">
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-10">
              <div className="max-w-3xl space-y-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#2A2725]/65">
                  BRICK / HOMES &middot; DIRECT MANDATE SUBMISSION
                </p>

                <h1 className="font-serif text-[clamp(2.75rem,6vw,5rem)] font-normal leading-[0.94] tracking-[-0.02em] text-[#2A2725]">
                  Post Your Property.
                </h1>

                <p className="text-sm sm:text-base text-[#2A2725]/80 leading-relaxed max-w-2xl">
                  List your residence directly on Brick. Connect with verified buyers, tenants, and investors across India with 42-point title verification.
                </p>
              </div>

              {/* LIVE MARKET INTELLIGENCE */}
              <div className="flex flex-col sm:flex-row gap-6 rounded-[24px] border border-[#2A2725]/20 bg-[#F5F1E8] p-6 lg:max-w-lg">
                <div className="flex-1">
                  <div className="flex items-center gap-2 text-[#2A2725]/70 text-[10px] font-semibold uppercase tracking-[0.16em]">
                    <TrendingUp className="h-3.5 w-3.5 text-[#2A2725]" />
                    <span>Buyer Demand</span>
                  </div>
                  <p className="mt-2 font-serif text-2xl font-normal text-[#2A2725]">High Demand</p>
                  <p className="text-xs text-[#2A2725]/65 mt-1">Top Tier-1 Metro Cities</p>
                </div>

                <div className="border-t sm:border-t-0 sm:border-l border-[#2A2725]/15 pt-4 sm:pt-0 sm:pl-6 flex-1">
                  <div className="flex items-center gap-2 text-[#2A2725]/70 text-[10px] font-semibold uppercase tracking-[0.16em]">
                    <Award className="h-3.5 w-3.5 text-[#2A2725]" />
                    <span>Document Check</span>
                  </div>
                  <p className="mt-2 font-serif text-2xl font-normal text-[#2A2725]">100% Verified</p>
                  <p className="text-xs text-[#2A2725]/65 mt-1">Clear Title Guarantee</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ===================== STUDIO WORKSPACE ===================== */}
        <section className="mx-auto w-full max-w-[1440px] px-4 sm:px-8 md:px-10 py-10">
          {/* STUDIO NAVIGATION PIPELINE */}
          <div className="rounded-[28px] border border-[#2A2725]/20 bg-[#F5F1E8] p-6 sm:p-7 mb-8">
            {/* PROGRESS TRACKER BAR */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#2A2725]/15 pb-5 mb-6">
              <div className="flex items-center gap-3.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#2A2725] text-xs font-semibold text-[#EDE6D6]">
                  0{activeModule}
                </span>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#2A2725]/60">
                    Step 0{activeModule} of 04
                  </p>
                  <p className="font-serif text-xl sm:text-2xl font-normal text-[#2A2725]">
                    {activeModule === 1 && "Property Type & Location"}
                    {activeModule === 2 && "Size, Rooms & Amenities"}
                    {activeModule === 3 && "Price & Maintenance Details"}
                    {activeModule === 4 && "Upload Photos & Owner Contact"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-[10px] font-semibold text-[#2A2725]/60 uppercase tracking-[0.14em]">
                    Progress
                  </p>
                  <p className="text-sm font-semibold text-[#2A2725]">
                    {activeModule * 25}% Completed
                  </p>
                </div>
                <div className="h-2 w-32 sm:w-44 rounded-full bg-[#2A2725]/15 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#2A2725] transition-all duration-500"
                    style={{ width: `${activeModule * 25}%` }}
                  />
                </div>
              </div>
            </div>

            {/* PIPELINE STEP TILES */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {[
                {
                  id: 1,
                  number: "01",
                  title: "Property & Location",
                  caption: "Type, Purpose & City",
                },
                {
                  id: 2,
                  number: "02",
                  title: "Size & Amenities",
                  caption: "BHK, Area & Features",
                },
                {
                  id: 3,
                  number: "03",
                  title: "Price & Terms",
                  caption: "Expected Price & Maintenance",
                },
                {
                  id: 4,
                  number: "04",
                  title: "Photos & Contact",
                  caption: "Upload Images & Owner Info",
                },
              ].map((step) => {
                const isActive = activeModule === step.id;
                const isDone = activeModule > step.id;

                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => setActiveModule(step.id as 1 | 2 | 3 | 4)}
                    className={`flex flex-col justify-between rounded-2xl border p-4 sm:p-5 text-left transition-all ${
                      isActive
                        ? "border-slate-200 bg-gradient-to-br from-purple-900 to-[#F4F6FA] text-white shadow-soft-md ring-2 ring-[#83DEFF]/40"
                        : isDone
                        ? "border-slate-200 bg-white/80 text-slate-900 hover:bg-white cursor-pointer shadow-soft-xs"
                        : "border-slate-200 bg-slate-50/70 text-slate-800 hover:bg-white hover:border-slate-300 cursor-pointer"
                    }`}
                  >
                    <div className="flex items-center justify-between w-full mb-3.5">
                      <span
                        className={`flex h-8 w-8 items-center justify-center rounded-xl font-serif text-xs sm:text-sm font-black ${
                          isActive
                            ? "bg-[#83DEFF] text-slate-950 shadow-sm"
                            : isDone
                            ? "bg-[#2A2725] text-white"
                            : "bg-slate-200 text-slate-800"
                        }`}
                      >
                        {isDone ? "✓" : step.number}
                      </span>
                      <span
                        className={`text-xs font-bold uppercase tracking-wider ${
                          isActive
                            ? "text-blue-600"
                            : isDone
                            ? "text-blue-600"
                            : "text-slate-600"
                        }`}
                      >
                        {isActive ? "Active" : isDone ? "Done" : "Step " + step.id}
                      </span>
                    </div>

                    <div>
                      <p
                        className={`font-heading text-base font-bold ${
                          isActive ? "text-white" : "text-slate-900"
                        }`}
                      >
                        {step.title}
                      </p>
                      <p
                        className={`text-xs sm:text-sm mt-1 leading-relaxed font-sans ${
                          isActive ? "text-[rgba(103,223,255,0.2)]" : "text-slate-500"
                        }`}
                      >
                        {step.caption}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* MAIN 12-COLUMN STUDIO LAYOUT */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* ===================== LEFT: EXECUTIVE INPUT ENGINE (8 COLS) ===================== */}
            <div className="lg:col-span-8">
              <div className="rounded-3xl border border-slate-200 bg-white p-7 sm:p-12 shadow-soft-xl">
                {isSubmitted ? (
                  /* ===================== CONFIRMATION EXPERIENCE ===================== */
                  <div className="py-12 text-center animate-in fade-in duration-300">
                    <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-tr bg-white text-blue-600 border border-slate-200 shadow-soft-md">
                      <CheckCheck className="h-10 w-10 text-blue-600" />
                    </div>

                    <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-xs font-extrabold uppercase tracking-widest text-slate-900">
                      <span>Mandate Logged • Private Client Desk</span>
                    </div>

                    <h2 className="mt-4 font-serif text-3xl sm:text-4xl font-extrabold text-slate-900">
                      Listing Mandate Authenticated
                    </h2>

                    <p className="mx-auto mt-3 max-w-lg text-base text-slate-600 leading-relaxed font-sans">
                      Your asset mandate for <strong className="text-slate-900">{title}</strong> has been
                      securely initiated. Our Senior Managing Partner has been assigned to coordinate private viewing protocols.
                    </p>

                    {/* DOCKET SPECIFICATION CARD */}
                    <div className="mx-auto mt-8 max-w-xl rounded-2xl border border-slate-200 bg-white p-6 text-left">
                      <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                          Private Mandate Docket Reference
                        </span>
                        <span className="font-mono text-base font-extrabold text-slate-900 bg-white px-3 py-1 rounded-lg border border-slate-200 shadow-soft-xs">
                          {docketNumber}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-5 pt-4 text-sm font-sans">
                        <div>
                          <p className="text-slate-600 font-semibold uppercase text-xs">Asset Classification</p>
                          <p className="font-serif font-extrabold text-slate-900 mt-0.5">{propertyType} • {bhk} BHK</p>
                        </div>
                        <div>
                          <p className="text-slate-600 font-semibold uppercase text-xs">Target Valuation</p>
                          <p className="font-serif font-extrabold text-slate-900 mt-0.5">{formatPrice(numericValuation, purpose === "Sell" ? "Buy" : "Rent")}</p>
                        </div>
                        <div>
                          <p className="text-slate-600 font-semibold uppercase text-xs">Micro-Market</p>
                          <p className="font-serif font-extrabold text-slate-900 mt-0.5">{selectedLocalityKey.split(",")[0]}</p>
                        </div>
                        <div>
                          <p className="text-slate-600 font-semibold uppercase text-xs">Super Built Area</p>
                          <p className="font-serif font-extrabold text-slate-900 mt-0.5">{superBuiltUpSqFt} sq.ft</p>
                        </div>
                        <div>
                          <p className="text-slate-600 font-semibold uppercase text-xs">Authorized Seller</p>
                          <p className="font-serif font-extrabold text-slate-900 mt-0.5">{ownerLegalName}</p>
                        </div>
                        <div>
                          <p className="text-slate-600 font-semibold uppercase text-xs">Due Diligence Queue</p>
                          <p className="font-serif font-extrabold text-blue-600 mt-0.5 flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            Priority Audit Active
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-8 flex flex-wrap justify-center gap-4">
                      <Link
                        href="/properties/buy"
                        className="rounded-2xl bg-gradient-to-r from-blue-600 to-blue-500 px-8 py-4 text-xs sm:text-sm font-extrabold uppercase tracking-wider text-white shadow-soft-md hover:shadow-glow-purple transition"
                      >
                        Explore Marketplace →
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          setIsSubmitted(false);
                          setActiveModule(1);
                        }}
                        className="rounded-2xl border border-slate-300 bg-white px-8 py-4 text-xs sm:text-sm font-extrabold uppercase tracking-wider text-slate-800 hover:bg-slate-100 transition"
                      >
                        Create Another Mandate
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleNextModule}>
                    {/* ===================== MODULE 1: ASSET ARCHITECTURE ===================== */}
                    {activeModule === 1 && (
                      <div className="space-y-8 animate-in fade-in duration-300">
                        <div className="border-b border-slate-200/80 pb-5">
                          <span className="text-xs font-bold uppercase tracking-widest text-blue-600">
                            Module 01 / 04
                          </span>
                          <h2 className="font-serif text-3xl sm:text-4xl font-extrabold text-slate-900 mt-1">
                            Asset Architecture & Geographic Mandate
                          </h2>
                          <p className="text-sm sm:text-base text-slate-600 mt-1 font-sans">
                            Define the transaction intent, property taxonomy, and micro-market placement.
                          </p>
                        </div>

                        {/* Transaction Intent Switcher */}
                        <div>
                          <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-3">
                            Transaction Intent *
                          </label>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <button
                              type="button"
                              onClick={() => setPurpose("Sell")}
                              className={`flex items-start gap-4 rounded-2xl border-2 p-5 text-left transition-all ${
                                purpose === "Sell"
                                  ? "border-slate-200 bg-white/80 shadow-soft-sm ring-1 ring-purple-600"
                                  : "border-slate-200 bg-white hover:border-slate-300"
                              }`}
                            >
                              <div
                                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
                                  purpose === "Sell"
                                    ? "bg-[#2A2725] text-white"
                                    : "bg-slate-100 text-slate-600"
                                }`}
                              >
                                <HomeIcon className="h-6 w-6" />
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <p className="font-serif font-extrabold text-slate-900 text-lg">Outright Sale</p>
                                  <span className="rounded-full bg-[rgba(103,223,255,0.2)]/90 px-2.5 py-0.5 text-xs font-extrabold text-slate-900 uppercase">
                                    Capital Realization
                                  </span>
                                </div>
                                <p className="text-sm text-slate-600 mt-1 leading-relaxed font-sans">
                                  Direct ownership transfer to retail HNI, family offices, or institutional purchasers.
                                </p>
                              </div>
                            </button>

                            <button
                              type="button"
                              onClick={() => setPurpose("Rent")}
                              className={`flex items-start gap-4 rounded-2xl border-2 p-5 text-left transition-all ${
                                purpose === "Rent"
                                  ? "border-slate-200 bg-white/80 shadow-soft-sm ring-1 ring-purple-600"
                                  : "border-slate-200 bg-white hover:border-slate-300"
                              }`}
                            >
                              <div
                                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
                                  purpose === "Rent"
                                    ? "bg-[#2A2725] text-white"
                                    : "bg-slate-100 text-slate-600"
                                }`}
                              >
                                <Briefcase className="h-6 w-6" />
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <p className="font-serif font-extrabold text-slate-900 text-lg">Long-Term Lease</p>
                                  <span className="rounded-full bg-[#83DEFF]/90 px-2.5 py-0.5 text-xs font-extrabold text-blue-600 uppercase">
                                    Annuity Yield
                                  </span>
                                </div>
                                <p className="text-sm text-slate-600 mt-1 leading-relaxed font-sans">
                                  Institutional leasing to corporate executives, diplomats, or verified families.
                                </p>
                              </div>
                            </button>
                          </div>
                        </div>

                        {/* Property Taxonomy Cards */}
                        <div>
                          <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-3">
                            Property Classification *
                          </label>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                            {[
                              {
                                id: "Apartment",
                                label: "High-Rise Flat",
                                icon: Building2,
                                desc: "Penthouse or Luxury Flat",
                              },
                              {
                                id: "Villa",
                                label: "Gated Villa",
                                icon: HomeIcon,
                                desc: "Independent Estate",
                              },
                              {
                                id: "Commercial",
                                label: "Grade-A Office",
                                icon: Briefcase,
                                desc: "IT Park or Suite",
                              },
                              {
                                id: "Plots",
                                label: "Plotted Land",
                                icon: MapPin,
                                desc: "Villa Land Parcel",
                              },
                            ].map((item) => {
                              const IconComponent = item.icon;
                              const isSelected = propertyType === item.id;
                              return (
                                <button
                                  key={item.id}
                                  type="button"
                                  onClick={() => setPropertyType(item.id as "Apartment" | "Villa" | "Commercial" | "Plots")}
                                  className={`flex flex-col items-start rounded-2xl border-2 p-4 sm:p-5 text-left transition-all ${
                                    isSelected
                                      ? "border-slate-200 bg-white/80 text-slate-900 shadow-soft-sm ring-1 ring-purple-600"
                                      : "border-slate-200 bg-white hover:border-slate-300 text-slate-800"
                                  }`}
                                >
                                  <IconComponent
                                    className={`h-6 w-6 mb-3 ${
                                      isSelected ? "text-blue-600" : "text-slate-600"
                                    }`}
                                  />
                                  <p className="font-serif text-sm font-extrabold">{item.label}</p>
                                  <p className="text-xs text-slate-500 mt-1 font-sans">{item.desc}</p>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Mandate Headline */}
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <label className="text-xs font-bold uppercase tracking-wider text-slate-800">
                              Mandate Headline / Title *
                            </label>
                            <span className="text-xs text-slate-600">Prestigious titles yield 2.4x more engagement</span>
                          </div>
                          <input
                            type="text"
                            required
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="e.g. The Presidential Suite at Prestige Lakeside"
                            className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3.5 text-base font-semibold outline-none transition focus:border-slate-200 focus:bg-white focus:ring-4 focus:ring-[#83DEFF]/20 font-sans"
                          />
                        </div>

                        {/* Locality & Benchmark Selector */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                          <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-2">
                              Micro-Market Corridor *
                            </label>
                            <select
                              value={selectedLocalityKey}
                              onChange={(e) => {
                                setSelectedLocalityKey(e.target.value);
                                setCity(e.target.value.split(",")[1].trim());
                              }}
                              className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3.5 text-base font-semibold outline-none transition focus:border-slate-200 focus:bg-white focus:ring-4 focus:ring-[#83DEFF]/20 font-sans"
                            >
                              {Object.keys(LOCALITY_BENCHMARKS).map((loc) => (
                                <option key={loc} value={loc}>
                                  {loc}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-2">
                              Project / Enclave Name *
                            </label>
                            <input
                              type="text"
                              required
                              value={projectName}
                              onChange={(e) => setProjectName(e.target.value)}
                              placeholder="e.g. Prestige Lakeside Habitat"
                              className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3.5 text-base font-semibold outline-none transition focus:border-slate-200 focus:bg-white focus:ring-4 focus:ring-[#83DEFF]/20 font-sans"
                            />
                          </div>
                        </div>

                        {/* Floor Level & Title Deed Structure */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                          <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-2">
                              Floor Positioning
                            </label>
                            <input
                              type="text"
                              value={unitFloor}
                              onChange={(e) => setUnitFloor(e.target.value)}
                              placeholder="e.g. 18th Floor (Penthouse Level)"
                              className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3.5 text-base font-semibold outline-none transition focus:border-slate-200 focus:bg-white focus:ring-4 focus:ring-[#83DEFF]/20 font-sans"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-2">
                              Title Ownership Structure
                            </label>
                            <select
                              value={ownershipStructure}
                              onChange={(e) => setOwnershipStructure(e.target.value as "Freehold" | "Leasehold" | "Co-op" | "POA")}
                              className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3.5 text-base font-semibold outline-none transition focus:border-slate-200 focus:bg-white focus:ring-4 focus:ring-[#83DEFF]/20 font-sans"
                            >
                              <option value="Freehold">Freehold Title (Clear Absolute Deed)</option>
                              <option value="Leasehold">Leasehold (99-Year Authority Lease)</option>
                              <option value="Co-op">Cooperative Housing Society (CHS)</option>
                              <option value="POA">Power of Attorney / Family Partition</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* ===================== MODULE 2: SPATIAL & LIFESTYLE ===================== */}
                    {activeModule === 2 && (
                      <div className="space-y-8 animate-in fade-in duration-300">
                        <div className="border-b border-slate-200/80 pb-5">
                          <span className="text-xs font-bold uppercase tracking-widest text-blue-600">
                            Module 02 / 04
                          </span>
                          <h2 className="font-serif text-3xl sm:text-4xl font-extrabold text-slate-900 mt-1">
                            Spatial & Lifestyle Specifications
                          </h2>
                          <p className="text-sm sm:text-base text-slate-600 mt-1 font-sans">
                            Exact architectural dimensions, orientation, and interior craft details.
                          </p>
                        </div>

                        {/* BHK & Bathroom Pill Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                          <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-2">
                              Bedroom Configuration *
                            </label>
                            <select
                              value={bhk}
                              onChange={(e) => setBhk(e.target.value)}
                              className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3.5 text-base font-semibold outline-none transition focus:border-slate-200 focus:bg-white focus:ring-4 focus:ring-[#83DEFF]/20 font-sans"
                            >
                              <option value="1">1 BHK Executive Suite</option>
                              <option value="2">2 BHK Premium Residence</option>
                              <option value="3">3 BHK Luxury Residence</option>
                              <option value="4">4 BHK Ultra-Luxury Estate</option>
                              <option value="5">5+ BHK Penthouse / Manor</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-2">
                              En-Suite Bathrooms *
                            </label>
                            <select
                              value={baths}
                              onChange={(e) => setBaths(e.target.value)}
                              className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3.5 text-base font-semibold outline-none transition focus:border-slate-200 focus:bg-white focus:ring-4 focus:ring-[#83DEFF]/20 font-sans"
                            >
                              <option value="1">1 Bathroom</option>
                              <option value="2">2 Bathrooms</option>
                              <option value="3">3 Bathrooms</option>
                              <option value="4">4 Bathrooms</option>
                              <option value="5">5+ Bathrooms</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-2">
                              Balcony Decks
                            </label>
                            <select
                              value={balconies}
                              onChange={(e) => setBalconies(e.target.value)}
                              className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3.5 text-base font-semibold outline-none transition focus:border-slate-200 focus:bg-white focus:ring-4 focus:ring-[#83DEFF]/20 font-sans"
                            >
                              <option value="1">1 Viewing Deck</option>
                              <option value="2">2 Balconies</option>
                              <option value="3">3+ Panoramic Terraces</option>
                            </select>
                          </div>
                        </div>

                        {/* Super Built Up vs Carpet Area */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                          <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-2">
                              Super Built-Up Area (sq.ft) *
                            </label>
                            <div className="relative">
                              <input
                                type="number"
                                required
                                value={superBuiltUpSqFt}
                                onChange={(e) => setSuperBuiltUpSqFt(e.target.value)}
                                placeholder="2150"
                                className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3.5 text-base font-semibold outline-none transition focus:border-slate-200 focus:bg-white focus:ring-4 focus:ring-[#83DEFF]/20 font-sans"
                              />
                              <span className="absolute right-4 top-3.5 text-sm font-bold text-slate-600">sq.ft</span>
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-2">
                              RERA Carpet Area (sq.ft)
                            </label>
                            <div className="relative">
                              <input
                                type="number"
                                value={carpetAreaSqFt}
                                onChange={(e) => setCarpetAreaSqFt(e.target.value)}
                                placeholder="1680"
                                className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3.5 text-base font-semibold outline-none transition focus:border-slate-200 focus:bg-white focus:ring-4 focus:ring-[#83DEFF]/20 font-sans"
                              />
                              <span className="absolute right-4 top-3.5 text-sm font-bold text-slate-600">sq.ft</span>
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-2">
                              Architectural Orientation
                            </label>
                            <select
                              value={facing}
                              onChange={(e) => setFacing(e.target.value)}
                              className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3.5 text-base font-semibold outline-none transition focus:border-slate-200 focus:bg-white focus:ring-4 focus:ring-[#83DEFF]/20 font-sans"
                            >
                              <option value="East Facing (Vastu Compliant)">East Facing (Vastu Auspicious)</option>
                              <option value="North Facing (Prime Natural Light)">North Facing (Prime Daylight)</option>
                              <option value="North-East Facing">North-East Facing</option>
                              <option value="West Facing (Sunset View)">West Facing (Sunset View)</option>
                            </select>
                          </div>
                        </div>

                        {/* Furnishing Grade & Possession */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                          <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-2">
                              Furnishing Grade
                            </label>
                            <select
                              value={furnishingState}
                              onChange={(e) => setFurnishingState(e.target.value)}
                              className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3.5 text-base font-semibold outline-none transition focus:border-slate-200 focus:bg-white focus:ring-4 focus:ring-[#83DEFF]/20 font-sans"
                            >
                              <option value="Designer Semi-Furnished">Designer Semi-Furnished (Modular Italian Kitchen)</option>
                              <option value="Fully Bespoke Furnished">Fully Furnished (Turnkey Interior Styling)</option>
                              <option value="Unfurnished / Bare Shell">Unfurnished / Bare Shell Handover</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-2">
                              Possession Status
                            </label>
                            <select
                              value={possessionTimeline}
                              onChange={(e) => setPossessionTimeline(e.target.value)}
                              className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3.5 text-base font-semibold outline-none transition focus:border-slate-200 focus:bg-white focus:ring-4 focus:ring-[#83DEFF]/20 font-sans"
                            >
                              <option value="Ready to Move (Immediate)">Ready to Move (Immediate Handover)</option>
                              <option value="Ready within 30-60 Days">Ready within 30-60 Days</option>
                              <option value="Under Construction (RERA Timeline)">Under Construction (Phased Milestones)</option>
                            </select>
                          </div>
                        </div>

                        {/* Luxury Finishes & Amenities Grid */}
                        <div>
                          <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-3">
                            Architectural Finishes & Community Amenities
                          </label>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                            {LUXURY_AMENITIES.map((amenity) => {
                              const isChecked = selectedAmenities.includes(amenity.id);
                              return (
                                <button
                                  key={amenity.id}
                                  type="button"
                                  onClick={() => handleToggleAmenity(amenity.id)}
                                  className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                                    isChecked
                                      ? "border-slate-200 bg-white text-slate-900 shadow-soft-xs font-bold"
                                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                                  }`}
                                >
                                  <span
                                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-black ${
                                      isChecked
                                        ? "bg-[#2A2725] text-white"
                                        : "bg-slate-200 text-slate-600"
                                    }`}
                                  >
                                    {isChecked ? "✓" : "+"}
                                  </span>
                                  <span className="text-sm font-semibold truncate font-sans">{amenity.label}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Executive Narrative */}
                        <div>
                          <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-2">
                            Executive Property Dossier Narrative
                          </label>
                          <textarea
                            rows={4}
                            value={executiveSummary}
                            onChange={(e) => setExecutiveSummary(e.target.value)}
                            placeholder="Detail key architectural highlights, light penetration, privacy advantages, or corporate lease metrics..."
                            className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-base font-medium outline-none transition focus:border-slate-200 focus:bg-white focus:ring-4 focus:ring-[#83DEFF]/20 font-sans leading-relaxed"
                          />
                        </div>
                      </div>
                    )}

                    {/* ===================== MODULE 3: VALUATION & TERMS ===================== */}
                    {activeModule === 3 && (
                      <div className="space-y-8 animate-in fade-in duration-300">
                        <div className="border-b border-slate-200/80 pb-5">
                          <span className="text-xs font-bold uppercase tracking-widest text-blue-600">
                            Module 03 / 04
                          </span>
                          <h2 className="font-serif text-3xl sm:text-4xl font-extrabold text-slate-900 mt-1">
                            Commercial Valuation & Transaction Terms
                          </h2>
                          <p className="text-sm sm:text-base text-slate-600 mt-1 font-sans">
                            Set transparent pricing benchmarked against Sub-Registrar registered transactions.
                          </p>
                        </div>

                        {/* Price Input Hero Card */}
                        <div className="rounded-3xl border border-slate-200 bg-gradient-to-br from-[#0B1020]/80 via-white to-[#0B1020]/40 p-6 sm:p-8 shadow-soft-sm">
                          <div className="flex items-center justify-between mb-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-slate-900">
                              {purpose === "Sell" ? "Expected Outright Sale Price (INR) *" : "Monthly Lease Rent (INR) *"}
                            </label>
                            <span className="rounded-full bg-[rgba(103,223,255,0.2)] px-3 py-1 text-xs font-extrabold text-slate-900">
                              {pricingVariance > 0
                                ? `+${pricingVariance}% Premium to Micro-Market`
                                : pricingVariance < 0
                                ? `${pricingVariance}% Competitive Advantage`
                                : "Matched to Market Avg"}
                            </span>
                          </div>

                          <div className="relative mt-2">
                            <span className="absolute left-4 top-3.5 text-3xl font-bold text-slate-600">₹</span>
                            <input
                              type="number"
                              required
                              value={valuationAmount}
                              onChange={(e) => setValuationAmount(e.target.value)}
                              placeholder={purpose === "Sell" ? "21500000" : "85000"}
                              className="w-full rounded-2xl border border-slate-200 bg-white pl-12 pr-4 py-4 font-serif text-3xl sm:text-4xl font-extrabold text-slate-900 outline-none transition focus:border-slate-200 focus:ring-4 focus:ring-[#83DEFF]/20"
                            />
                          </div>

                          {/* Live Indian Notation Breakdown */}
                          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm border-t border-slate-200 pt-3 font-sans">
                            <span className="font-semibold text-slate-600">
                              Formatted Mandate:{" "}
                              <strong className="font-serif text-slate-900 text-base font-extrabold">
                                {formatPrice(numericValuation, purpose === "Sell" ? "Buy" : "Rent")}
                              </strong>
                            </span>
                            <span className="font-mono text-slate-800 font-bold">
                              Calculated Rate: ~₹{effectiveRatePerSqFt.toLocaleString("en-IN")} / sq.ft
                            </span>
                            <span className="text-xs text-slate-500">
                              Micro-Market Avg: ₹{benchmark.avgRate.toLocaleString("en-IN")}/sq.ft
                            </span>
                          </div>
                        </div>

                        {/* Lease Specifics if Rent */}
                        {purpose === "Rent" && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                            <div>
                              <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-2">
                                Security Deposit (INR) *
                              </label>
                              <div className="relative">
                                <span className="absolute left-4 top-3.5 text-base font-bold text-slate-600">₹</span>
                                <input
                                  type="number"
                                  required
                                  value={rentalDeposit}
                                  onChange={(e) => setRentalDeposit(e.target.value)}
                                  placeholder="350000"
                                  className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 pl-9 pr-4 py-3.5 text-base font-semibold outline-none transition focus:border-slate-200 focus:bg-white focus:ring-4 focus:ring-[#83DEFF]/20 font-sans"
                                />
                              </div>
                            </div>

                            <div>
                              <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-2">
                                Monthly Society Maintenance (INR)
                              </label>
                              <div className="relative">
                                <span className="absolute left-4 top-3.5 text-base font-bold text-slate-600">₹</span>
                                <input
                                  type="number"
                                  value={monthlyMaintenance}
                                  onChange={(e) => setMonthlyMaintenance(e.target.value)}
                                  placeholder="5500"
                                  className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 pl-9 pr-4 py-3.5 text-base font-semibold outline-none transition focus:border-slate-200 focus:bg-white focus:ring-4 focus:ring-[#83DEFF]/20 font-sans"
                                />
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Commercial Terms Toggles */}
                        <div className="space-y-3.5">
                          <label className="flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 cursor-pointer hover:bg-white transition-all">
                            <input
                              type="checkbox"
                              checked={isPriceNegotiable}
                              onChange={(e) => setIsPriceNegotiable(e.target.checked)}
                              className="h-5 w-5 rounded border-slate-300 text-blue-600 focus:ring-purple-500 mt-0.5"
                            />
                            <div>
                              <p className="text-sm font-bold text-slate-900 font-serif">
                                Receptive to reasonable negotiation for verified immediate purchasers
                              </p>
                              <p className="text-xs sm:text-sm text-slate-500 mt-1 font-sans">
                                Brick will filter all low-ball offers below 92% of your target mandate.
                              </p>
                            </div>
                          </label>

                          <label className="flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 cursor-pointer hover:bg-white transition-all">
                            <input
                              type="checkbox"
                              checked={allInclusiveCommercials}
                              onChange={(e) => setAllInclusiveCommercials(e.target.checked)}
                              className="h-5 w-5 rounded border-slate-300 text-blue-600 focus:ring-purple-500 mt-0.5"
                            />
                            <div>
                              <p className="text-sm font-bold text-slate-900 font-serif">
                                All-Inclusive Commercial Offer (Parking bays & clubhouse shares included)
                              </p>
                              <p className="text-xs sm:text-sm text-slate-500 mt-1 font-sans">
                                Promotes transparent title conveyance with zero hidden developer transfer surcharges.
                              </p>
                            </div>
                          </label>
                        </div>

                        {/* White Glove Concierge Service Banner */}
                        <div className="rounded-3xl border border-slate-200 bg-[#2A2725] p-7 text-white shadow-soft-xl relative overflow-hidden">
                          <div className="pointer-events-none absolute -top-16 -right-16 h-64 w-64 rounded-full bg-[#83DEFF]/20 blur-3xl" />
                          <div className="flex items-start justify-between gap-5 relative">
                            <div>
                              <span className="rounded-full bg-[#83DEFF]/20 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-blue-600">
                                White-Glove Concierge • Complimentary
                              </span>
                              <h4 className="font-serif text-xl font-extrabold mt-2.5">
                                Request Brick High-Value Listing Concierge
                              </h4>
                              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed max-w-xl font-sans">
                                For estates valued above ₹1.5 Cr, our Private Client team provides complimentary HDR
                                architectural photography, 3D Matterport virtual twin scans, and priority legal title vetting.
                              </p>
                            </div>
                            <input
                              type="checkbox"
                              checked={requestWhiteGloveConcierge}
                              onChange={(e) => setRequestWhiteGloveConcierge(e.target.checked)}
                              className="h-6 w-6 rounded border-[#83DEFF] text-blue-600 focus:ring-coral-500 mt-1 cursor-pointer"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* ===================== MODULE 4: VISUALS & MANDATE ===================== */}
                    {activeModule === 4 && (
                      <div className="space-y-8 animate-in fade-in duration-300">
                        <div className="border-b border-slate-200/80 pb-5">
                          <span className="text-xs font-bold uppercase tracking-widest text-blue-600">
                            Module 04 / 04
                          </span>
                          <h2 className="font-serif text-3xl sm:text-4xl font-extrabold text-slate-900 mt-1">
                            Visual Dossier & Mandate Authorization
                          </h2>
                          <p className="text-sm sm:text-base text-slate-600 mt-1 font-sans">
                            Attach high-resolution architectural assets and sign off on legal title clearance.
                          </p>
                        </div>

                        {/* Gallery Asset Manager */}
                        <div>
                          <div className="flex items-center justify-between mb-3">
                            <label className="text-xs font-bold uppercase tracking-wider text-slate-800">
                              Curated Architectural Imagery ({uploadedPhotos.length} Attached)
                            </label>
                            <span className="text-xs font-bold text-blue-600">
                              Primary asset is showcased on Global Feeds
                            </span>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                            {uploadedPhotos.map((photo, idx) => (
                              <div
                                key={idx}
                                className="group relative h-36 rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 shadow-soft-xs"
                              >
                                <img
                                  src={photo}
                                  alt={`Mandate visual ${idx + 1}`}
                                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                />
                                {idx === 0 && (
                                  <span className="absolute bottom-2 left-2 rounded-md bg-[#2A2725]/90 px-2.5 py-1 text-xs font-extrabold text-white backdrop-blur-sm">
                                    Primary Cover
                                  </span>
                                )}
                                <button
                                  type="button"
                                  onClick={() => handleRemovePhoto(idx)}
                                  className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/75 text-white hover:bg-rose-600 transition"
                                >
                                  <X className="h-4 w-4" />
                                </button>
                              </div>
                            ))}

                            <button
                              type="button"
                              onClick={handleAddPhoto}
                              className="flex h-36 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-white/50 p-4 text-center text-sm font-bold text-slate-900 hover:bg-white transition"
                            >
                              <Upload className="h-6 w-6 mb-1.5 text-blue-600" />
                              <span className="font-serif font-bold">+ Attach Photo</span>
                              <span className="text-xs text-slate-500 font-normal mt-0.5 font-sans">JPEG / PNG</span>
                            </button>
                          </div>
                        </div>

                        {/* Mandate Seller Credentials */}
                        <div className="border-t border-slate-200/80 pt-6 space-y-5">
                          <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-2.5">
                              Authorization Persona *
                            </label>
                            <div className="flex flex-wrap gap-3.5">
                              {[
                                "Direct Owner",
                                "Family Trust / Mandate",
                                "Authorized Representative",
                              ].map((role) => (
                                <button
                                  key={role}
                                  type="button"
                                  onClick={() => setSellerRole(role as "Direct Owner" | "Family Trust / Mandate" | "Authorized Representative")}
                                  className={`rounded-2xl border px-5 py-2.5 text-xs sm:text-sm font-extrabold uppercase tracking-wider transition-all ${
                                    sellerRole === role
                                      ? "border-slate-200 bg-[#2A2725] text-white shadow-soft-sm"
                                      : "border-slate-200 bg-slate-50 text-slate-800 hover:bg-white"
                                  }`}
                                >
                                  {role}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                            <div>
                              <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-2">
                                Legal Full Name *
                              </label>
                              <input
                                type="text"
                                required
                                value={ownerLegalName}
                                onChange={(e) => setOwnerLegalName(e.target.value)}
                                placeholder="Aditya K. Singhania"
                                className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3.5 text-base font-semibold outline-none transition focus:border-slate-200 focus:bg-white focus:ring-4 focus:ring-[#83DEFF]/20 font-sans"
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-2">
                                Private Email *
                              </label>
                              <input
                                type="email"
                                required
                                value={ownerEmail}
                                onChange={(e) => setOwnerEmail(e.target.value)}
                                placeholder="aditya@private-client.com"
                                className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3.5 text-base font-semibold outline-none transition focus:border-slate-200 focus:bg-white focus:ring-4 focus:ring-[#83DEFF]/20 font-sans"
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-2">
                                Phone Number *
                              </label>
                              <input
                                type="tel"
                                required
                                value={ownerPhone}
                                onChange={(e) => setOwnerPhone(e.target.value)}
                                placeholder="+91 98451 88920"
                                className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3.5 text-base font-semibold outline-none transition focus:border-slate-200 focus:bg-white focus:ring-4 focus:ring-[#83DEFF]/20 font-sans"
                              />
                            </div>
                          </div>

                          <label className="flex items-start gap-3.5 pt-2 cursor-pointer">
                            <input
                              type="checkbox"
                              required
                              checked={agreedToDueDiligence}
                              onChange={(e) => setAgreedToDueDiligence(e.target.checked)}
                              className="h-5 w-5 rounded border-slate-300 text-blue-600 focus:ring-purple-500 mt-1"
                            />
                            <span className="text-xs sm:text-sm leading-relaxed text-slate-600 font-sans">
                              I authorize Brick Technologies Private Limited to initiate statutory 42-point title
                              pre-clearance. I warrant that I have clear and marketable title or authorized power of attorney to
                              tender this asset for discovery to verified private purchasers.
                            </span>
                          </label>
                        </div>
                      </div>
                    )}

                    {/* ===================== CONTROLS FOOTER ===================== */}
                    {submitError && (
                      <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs font-semibold text-red-800">
                        {submitError}
                      </div>
                    )}

                    <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200/80 pt-6">
                      {activeModule > 1 ? (
                        <button
                          type="button"
                          onClick={handlePrevModule}
                          className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-7 py-3.5 text-xs sm:text-sm font-extrabold uppercase tracking-wider text-slate-800 shadow-soft-xs transition hover:bg-slate-100"
                        >
                          <ArrowLeft className="h-4 w-4" />
                          <span>Previous Module</span>
                        </button>
                      ) : (
                        <div />
                      )}

                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="inline-flex items-center gap-2.5 rounded-2xl bg-gradient-to-r from-blue-600 to-blue-500 px-9 py-4 text-xs sm:text-sm font-extrabold uppercase tracking-widest text-white shadow-soft-xl hover:shadow-glow-purple transition-all disabled:opacity-60"
                      >
                        <span>
                          {isSubmitting
                            ? "Authenticating Mandate..."
                            : activeModule === 4
                            ? "Sign Off & Submit Mandate"
                            : "Proceed to Next Module"}
                        </span>
                        {activeModule < 4 && <ArrowRight className="h-4 w-4" />}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>

            {/* ===================== RIGHT: LIVE DOSSIER & LIQUIDITY RADAR (4 COLS) ===================== */}
            <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
              {/* LIVE MARKETPLACE CARD PREVIEW */}
              <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-7 shadow-soft-lg">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3.5 mb-4">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-3 w-3 rounded-full bg-[#2A2725] animate-pulse" />
                    <span className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                      Live Marketplace Dossier
                    </span>
                  </div>
                  <span className="rounded-full bg-white px-3 py-1 font-mono text-xs font-extrabold text-blue-600 border border-slate-200">
                    Verified Spec
                  </span>
                </div>

                {/* VISUAL CARD CONTAINER */}
                <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-soft-sm">
                  <div className="relative h-56 w-full bg-slate-100">
                    <img
                      src={uploadedPhotos[0] || CURATED_SAMPLE_IMAGES[0]}
                      alt={title}
                      className="h-full w-full object-cover"
                    />

                    <div className="absolute left-3.5 top-3.5 flex gap-2">
                      <span className="rounded-full bg-[#2A2725]/90 px-3 py-1 text-xs font-extrabold text-white backdrop-blur-sm">
                        For {purpose === "Sell" ? "Buy" : "Rent"}
                      </span>
                      <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-extrabold text-slate-900 shadow-soft-xs backdrop-blur-sm">
                        {propertyType}
                      </span>
                    </div>

                    <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between text-xs font-bold text-white">
                      <span className="rounded-md bg-black/75 px-2.5 py-1 font-mono backdrop-blur-sm">
                        {docketNumber}
                      </span>
                      <span className="rounded-md bg-[#2A2725]/90 px-2.5 py-1 backdrop-blur-sm">
                        {possessionTimeline.split(" ")[0]}
                      </span>
                    </div>
                  </div>

                  <div className="p-5 sm:p-6">
                    <div className="flex items-baseline justify-between">
                      <p className="font-serif text-2xl font-black text-slate-900">
                        {formatPrice(numericValuation, purpose === "Sell" ? "Buy" : "Rent")}
                      </p>
                      <span className="font-mono text-xs font-bold text-slate-500">
                        ₹{effectiveRatePerSqFt.toLocaleString("en-IN")}/sq.ft
                      </span>
                    </div>

                    <h4 className="mt-2.5 font-serif text-base font-bold text-slate-900 line-clamp-1">
                      {title || "Untitled Luxury Estate"}
                    </h4>

                    <div className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500 font-sans">
                      <MapPin className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                      <span className="line-clamp-1">{selectedLocalityKey}</span>
                    </div>

                    <div className="mt-4 grid grid-cols-3 gap-2 border-y border-slate-200 py-3 text-center text-sm">
                      <div>
                        <p className="text-[10px] uppercase font-bold text-slate-600">Layout</p>
                        <p className="font-serif font-extrabold text-slate-900 text-sm mt-0.5">{bhk} BHK</p>
                      </div>
                      <div className="border-x border-slate-200">
                        <p className="text-[10px] uppercase font-bold text-slate-600">Baths</p>
                        <p className="font-serif font-extrabold text-slate-900 text-sm mt-0.5">{baths} Baths</p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase font-bold text-slate-600">Super Area</p>
                        <p className="font-serif font-extrabold text-slate-900 text-sm mt-0.5">{superBuiltUpSqFt} sq.ft</p>
                      </div>
                    </div>

                    <p className="mt-3.5 text-xs text-slate-500 line-clamp-2 leading-relaxed font-sans">
                      {executiveSummary}
                    </p>
                  </div>
                </div>

                <p className="mt-3 text-xs text-center text-slate-600 italic font-sans">
                  Live dossier renders updates synchronously with your keystrokes.
                </p>
              </div>

              {/* LOCALITY LIQUIDITY RADAR */}
              <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-7 shadow-soft-lg">
                <div className="flex items-center gap-2.5 border-b border-slate-200 pb-3.5 mb-4">
                  <TrendingUp className="h-4 w-4 text-blue-600" />
                  <span className="font-serif text-xs font-extrabold uppercase tracking-wider text-slate-900">
                    Micro-Market Liquidity Radar
                  </span>
                </div>

                <div className="space-y-4 text-xs sm:text-sm font-sans">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600 font-medium">Corridor Benchmark</span>
                    <span className="font-mono font-extrabold text-slate-900 text-sm">
                      ₹{benchmark.avgRate.toLocaleString("en-IN")} / sq.ft
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-slate-600 font-medium">Buyer Inflow Density</span>
                    <span className="font-extrabold text-slate-900 bg-white px-2.5 py-1 rounded-md text-xs">
                      {benchmark.demandScore} ({benchmark.buyerCount}+ Active Leads)
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-slate-600 font-medium">Estimated Closing Cycle</span>
                    <span className="font-mono font-extrabold text-slate-900 text-xs sm:text-sm">18–24 Business Days</span>
                  </div>
                </div>
              </div>

              {/* PRIVATE DESK HOTLINE */}
              <div className="rounded-3xl bg-[#2A2725] p-7 text-white shadow-soft-xl relative overflow-hidden">
                <div className="pointer-events-none absolute -top-16 -right-16 h-64 w-64 rounded-full bg-[#83DEFF]/20 blur-3xl" />
                <div className="relative">
                  <span className="text-xs font-extrabold uppercase tracking-widest text-[#EDE6D6]">
                    White-Glove Support
                  </span>
                  <h3 className="mt-2 font-serif text-xl font-bold">
                    Brick Private Client Advisory
                  </h3>
                  <p className="mt-2.5 text-xs sm:text-sm text-white/80 leading-relaxed font-sans">
                    Managing institutional portfolios, land developments, or multiple commercial assets? Speak with our Senior Partners.
                  </p>

                  <div className="mt-5 space-y-2 text-sm">
                    <a
                      href="tel:+918049652200"
                      className="flex items-center gap-2 font-mono font-bold text-[#EDE6D6] text-base hover:underline"
                    >
                      <PhoneCall className="h-4 w-4" />
                      +91 80 4965 2200
                    </a>
                    <p className="text-xs text-white/80 font-sans">
                      Advisory hours: Mon – Sat, 9:00 AM – 7:00 PM IST
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
