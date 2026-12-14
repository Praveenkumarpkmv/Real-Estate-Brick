"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Building2,
  MapPin,
  Maximize2,
  IndianRupee,
  Sparkles,
  FileText,
  Image as ImageIcon,
  UserCheck,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Save,
  Eye,
  AlertCircle,
  Plus,
  Trash2,
} from "lucide-react";
import { PropertyCategory, PropertyListingPurpose } from "@/types/admin";
import { useProperties } from "@/context/PropertyContext";

export default function AdminAddPropertyPage() {
  const router = useRouter();
  const { addProperty } = useProperties();
  const [activeStep, setActiveStep] = useState(1);
  const totalSteps = 6;
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [createdCode, setCreatedCode] = useState("");

  // Form State
  const [formData, setFormData] = useState({
    title: "",
    category: "Apartment" as PropertyCategory,
    purpose: "Buy" as PropertyListingPurpose,
    featured: false,

    // Location
    address: "",
    locality: "",
    city: "Bengaluru",
    state: "Karnataka",
    pincode: "",

    // Specifications
    bhk: 3,
    bathrooms: 3,
    carpetAreaSqFt: 1850,
    superBuiltUpAreaSqFt: 2200,
    furnishing: "Semi-Furnished",
    floor: "4th Floor",
    totalFloors: "18",
    facing: "East",
    parking: "2 Covered Bays",

    // Pricing
    price: 18500000,
    formattedPrice: "₹1.85 Cr",
    maintenancePerMonth: 6000,
    securityDeposit: 0,
    isNegotiable: true,

    // Amenities
    amenities: [
      "Clubhouse",
      "24/7 Security",
      "Power Backup",
      "Gymnasium",
      "Swimming Pool",
      "EV Charging Point",
    ],

    // Description
    description: "",

    // Images
    primaryImage:
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=85",
    gallery: [
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=85",
    ],

    // Owner / Agent
    ownerName: "Praveen Rao",
    ownerEmail: "praveen.rao@outlook.com",
    ownerPhone: "+91 98450 11223",
    ownerType: "Individual Owner",

    // Legal
    reraId: "PRM/KA/RERA/1251/446/PR/2026/00192",
    encumbranceChecked: true,
    legalClearanceCertificate: true,

    // 3D Walkthrough
    has3DModel: true,
    modelUrl: "",
  });

  const availableAmenities = [
    "Clubhouse",
    "24/7 Security",
    "Power Backup",
    "Gymnasium",
    "Swimming Pool",
    "EV Charging Point",
    "Private Garden",
    "High Speed Elevators",
    "Badminton Court",
    "Concierge Desk",
    "Children Play Area",
    "Jogging Track",
    "Central Air Conditioning",
    "Intercom Facility",
  ];

  const handleAmenityToggle = (item: string) => {
    setFormData((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(item)
        ? prev.amenities.filter((a) => a !== item)
        : [...prev.amenities, item],
    }));
  };

  const handleSubmit = async (publishDirectly: boolean) => {
    if (!formData.title.trim()) {
      alert("Property Title is mandatory. Please provide a title in Step 1.");
      setActiveStep(1);
      return;
    }
    if (!formData.price || Number(formData.price) <= 0) {
      alert("A valid property price greater than zero is required in Step 4.");
      setActiveStep(4);
      return;
    }
    if (!formData.ownerName.trim()) {
      alert("Owner / representative name is mandatory in Step 6.");
      setActiveStep(6);
      return;
    }

    setLoading(true);
    try {
      const pricePerSqFt =
        formData.carpetAreaSqFt > 0
          ? Math.round(formData.price / formData.carpetAreaSqFt)
          : undefined;

      const created = addProperty({
        title: formData.title || "Untitled Property",
        category: formData.category,
        purpose: formData.purpose,
        lifeStatus: publishDirectly ? "Active" : "Draft",
        approvalStatus: publishDirectly ? "APPROVED" : "PENDING",
        featured: formData.featured,
        price: Number(formData.price),
        formattedPrice: formData.formattedPrice || `₹${formData.price.toLocaleString("en-IN")}`,
        pricePerSqFt,
        primaryImage:
          formData.primaryImage ||
          formData.gallery[0] ||
          "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=85",
        images:
          formData.gallery.length > 0
            ? formData.gallery
            : [
                formData.primaryImage ||
                  "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=85",
              ],
        description: formData.description,
        amenities: formData.amenities,
        location: {
          address: formData.address,
          locality: formData.locality || "Central Submarket",
          city: formData.city || "Bengaluru",
          state: formData.state || "Karnataka",
          pincode: formData.pincode,
        },
        specifications: {
          bhk: Number(formData.bhk),
          bathrooms: Number(formData.bathrooms),
          carpetAreaSqFt: Number(formData.carpetAreaSqFt),
          superBuiltUpAreaSqFt: Number(formData.superBuiltUpAreaSqFt),
          furnishing: (formData.furnishing as "Unfurnished" | "Semi-Furnished" | "Fully Furnished") || "Semi-Furnished",
          floor: formData.floor,
          totalFloors: formData.totalFloors,
          facing: (formData.facing as "North" | "South" | "East" | "West" | "North-East" | "North-West" | "South-East" | "South-West") || "East",
          parking: formData.parking,
        },
        pricingDetails: {
          maintenancePerMonth: Number(formData.maintenancePerMonth),
          securityDeposit: Number(formData.securityDeposit),
          isNegotiable: formData.isNegotiable,
        },
        owner: {
          name: formData.ownerName || "Brick Representative",
          email: formData.ownerEmail || "admin@brick.com",
          phone: formData.ownerPhone || "+91 80 4000 8000",
          type: (formData.ownerType as "Individual Owner" | "Builder" | "Channel Partner") || "Individual Owner",
        },
        verification: {
          reraId: formData.reraId,
          isReraApproved: Boolean(formData.reraId),
          documentsSubmitted: ["Title Deed", "RERA Certificate", "Sanction Plan"],
          encumbranceChecked: formData.encumbranceChecked,
          legalClearanceCertificate: formData.legalClearanceCertificate,
        },
      });

      setCreatedCode(created.code);
      setSuccess(true);

      // Best effort API sync if server is active
      try {
        await fetch("/api/admin/properties", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...formData,
            publishDirectly,
          }),
        });
      } catch {
        // Silently continue
      }
    } catch {
      alert("Failed to submit property mandate.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="mx-auto max-w-xl py-12 text-center">
        <div className="rounded-3xl border border-emerald-200 bg-white p-8 shadow-xl">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800 mb-4">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h2 className="text-2xl font-black text-slate-900">
            Property Ingested Successfully
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Registered under Asset Identifier{" "}
            <span className="font-bold text-emerald-800">{createdCode}</span>.
          </p>
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/admin/properties"
              className="w-full sm:w-auto rounded-xl bg-emerald-800 px-6 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
            >
              Return to Properties Directory
            </Link>
            <button
              type="button"
              onClick={() => {
                setSuccess(false);
                setActiveStep(1);
              }}
              className="w-full sm:w-auto rounded-xl border border-slate-200 px-6 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              Add Another Asset
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Ingest New Property Mandate
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Standardized multi-section listing ingestion adhering to RERA specifications.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/admin/properties"
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
          >
            Cancel & Return
          </Link>
        </div>
      </div>

      {/* STEP PROGRESS INDICATOR */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
        <div className="flex items-center justify-between gap-2 overflow-x-auto">
          {[
            { step: 1, label: "Basics & Purpose", icon: Building2 },
            { step: 2, label: "Location & Address", icon: MapPin },
            { step: 3, label: "Spatial Specs", icon: Maximize2 },
            { step: 4, label: "Pricing & Terms", icon: IndianRupee },
            { step: 5, label: "Features & Media", icon: ImageIcon },
            { step: 6, label: "Verification & Review", icon: ShieldCheck },
          ].map((item) => {
            const Icon = item.icon;
            const isCompleted = activeStep > item.step;
            const isCurrent = activeStep === item.step;

            return (
              <button
                key={item.step}
                type="button"
                onClick={() => setActiveStep(item.step)}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                  isCurrent
                    ? "bg-emerald-800 text-white shadow-sm"
                    : isCompleted
                    ? "text-emerald-800 bg-emerald-50 hover:bg-emerald-100/70"
                    : "text-slate-400 hover:bg-slate-50"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.step}. {item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* STEP FORMS CONTAINER */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-xs space-y-6">
        {/* STEP 1: BASICS */}
        {activeStep === 1 && (
          <div className="space-y-4">
            <h2 className="text-base font-bold text-slate-900 border-b pb-2">
              Step 1: Property Identity & Taxonomy
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Property Title / Headline *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Architect-Designed 4 BHK Waterfront Penthouse with Private Deck"
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-sm font-semibold text-slate-900 focus:border-emerald-700 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Category *
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value as PropertyCategory })}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-sm font-semibold text-slate-900 focus:border-emerald-700 focus:outline-none"
                >
                  <option value="Apartment">Apartment / High-Rise</option>
                  <option value="Villa">Independent Villa / Bungalow</option>
                  <option value="Commercial">Commercial Office / Retail</option>
                  <option value="Plots">Villa Plot / Land Parcel</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Listing Purpose *
                </label>
                <select
                  value={formData.purpose}
                  onChange={(e) => setFormData({ ...formData, purpose: e.target.value as PropertyListingPurpose })}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-sm font-semibold text-slate-900 focus:border-emerald-700 focus:outline-none"
                >
                  <option value="Buy">For Sale (Outright Purchase)</option>
                  <option value="Rent">For Rent / Corporate Lease</option>
                </select>
              </div>

              <div className="md:col-span-2 pt-2">
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.featured}
                    onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                    className="h-4 w-4 rounded border-slate-300 text-emerald-800"
                  />
                  <span>Mark as Featured Premium Listing on Brick Homepage</span>
                </label>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: LOCATION */}
        {activeStep === 2 && (
          <div className="space-y-4">
            <h2 className="text-base font-bold text-slate-900 border-b pb-2">
              Step 2: Geographic & Municipal Address
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Street Address & Landmark *
                </label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="e.g. Tower 3, Prestige Ferns, Outer Ring Road"
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-sm font-semibold text-slate-900 focus:border-emerald-700 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Locality / Sub-market *
                </label>
                <input
                  type="text"
                  value={formData.locality}
                  onChange={(e) => setFormData({ ...formData, locality: e.target.value })}
                  placeholder="e.g. Bellandur / Whitefield / Bandra West"
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-sm font-semibold text-slate-900 focus:border-emerald-700 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  City *
                </label>
                <select
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-sm font-semibold text-slate-900 focus:border-emerald-700 focus:outline-none"
                >
                  <option value="Bengaluru">Bengaluru</option>
                  <option value="Mumbai">Mumbai</option>
                  <option value="Hyderabad">Hyderabad</option>
                  <option value="Pune">Pune</option>
                  <option value="Gurugram">Gurugram</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  State
                </label>
                <input
                  type="text"
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-sm font-semibold text-slate-900 focus:border-emerald-700 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Pincode
                </label>
                <input
                  type="text"
                  value={formData.pincode}
                  onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                  placeholder="560103"
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-sm font-semibold text-slate-900 focus:border-emerald-700 focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: SPATIAL SPECS */}
        {activeStep === 3 && (
          <div className="space-y-4">
            <h2 className="text-base font-bold text-slate-900 border-b pb-2">
              Step 3: Dimensional & Spatial Specifications
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Bedrooms / BHK
                </label>
                <input
                  type="number"
                  value={formData.bhk}
                  onChange={(e) => setFormData({ ...formData, bhk: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-sm font-semibold text-slate-900 focus:border-emerald-700 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Bathrooms
                </label>
                <input
                  type="number"
                  value={formData.bathrooms}
                  onChange={(e) => setFormData({ ...formData, bathrooms: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-sm font-semibold text-slate-900 focus:border-emerald-700 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Carpet Area (sq.ft) *
                </label>
                <input
                  type="number"
                  value={formData.carpetAreaSqFt}
                  onChange={(e) => setFormData({ ...formData, carpetAreaSqFt: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-sm font-semibold text-slate-900 focus:border-emerald-700 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Furnishing State
                </label>
                <select
                  value={formData.furnishing}
                  onChange={(e) => setFormData({ ...formData, furnishing: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-sm font-semibold text-slate-900 focus:border-emerald-700 focus:outline-none"
                >
                  <option value="Unfurnished">Unfurnished</option>
                  <option value="Semi-Furnished">Semi-Furnished</option>
                  <option value="Fully Furnished">Fully Furnished</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Floor Level
                </label>
                <input
                  type="text"
                  value={formData.floor}
                  onChange={(e) => setFormData({ ...formData, floor: e.target.value })}
                  placeholder="e.g. 12th of 24"
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-sm font-semibold text-slate-900 focus:border-emerald-700 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Facing Direction
                </label>
                <select
                  value={formData.facing}
                  onChange={(e) => setFormData({ ...formData, facing: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-sm font-semibold text-slate-900 focus:border-emerald-700 focus:outline-none"
                >
                  <option value="East">East Facing</option>
                  <option value="North">North Facing</option>
                  <option value="North-East">North-East Facing</option>
                  <option value="West">West Facing</option>
                  <option value="South">South Facing</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: PRICING */}
        {activeStep === 4 && (
          <div className="space-y-4">
            <h2 className="text-base font-bold text-slate-900 border-b pb-2">
              Step 4: Valuation, Rent & Commercial Terms
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Total Numerical Price / Rent (₹) *
                </label>
                <input
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-sm font-semibold text-slate-900 focus:border-emerald-700 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Display Price Format *
                </label>
                <input
                  type="text"
                  value={formData.formattedPrice}
                  onChange={(e) => setFormData({ ...formData, formattedPrice: e.target.value })}
                  placeholder="₹1.85 Cr or ₹1.25 L / mo"
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-sm font-semibold text-slate-900 focus:border-emerald-700 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Monthly Maintenance (₹)
                </label>
                <input
                  type="number"
                  value={formData.maintenancePerMonth}
                  onChange={(e) => setFormData({ ...formData, maintenancePerMonth: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-sm font-semibold text-slate-900 focus:border-emerald-700 focus:outline-none"
                />
              </div>

              <div className="flex items-center pt-6">
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isNegotiable}
                    onChange={(e) => setFormData({ ...formData, isNegotiable: e.target.checked })}
                    className="h-4 w-4 rounded border-slate-300 text-emerald-800"
                  />
                  <span>Pricing is Open to Direct Negotiation</span>
                </label>
              </div>
            </div>
          </div>
        )}

        {/* STEP 5: FEATURES & MEDIA */}
        {activeStep === 5 && (
          <div className="space-y-4">
            <h2 className="text-base font-bold text-slate-900 border-b pb-2">
              Step 5: Lifestyle Amenities & Imagery
            </h2>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                Select Available Amenities
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {availableAmenities.map((amenity) => {
                  const isSelected = formData.amenities.includes(amenity);
                  return (
                    <button
                      key={amenity}
                      type="button"
                      onClick={() => handleAmenityToggle(amenity)}
                      className={`flex items-center gap-2 rounded-xl border p-2.5 text-xs font-semibold text-left transition ${
                        isSelected
                          ? "border-emerald-700 bg-emerald-50 text-emerald-900 font-bold"
                          : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                      }`}
                    >
                      <CheckCircle2
                        className={`h-4 w-4 ${isSelected ? "text-emerald-700" : "text-slate-300"}`}
                      />
                      <span>{amenity}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-3">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Primary Image URL
              </label>
              <input
                type="text"
                value={formData.primaryImage}
                onChange={(e) => setFormData({ ...formData, primaryImage: e.target.value })}
                className="w-full rounded-xl border border-slate-200 p-2.5 text-sm font-semibold text-slate-900 focus:border-emerald-700 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Property Narrative Description
              </label>
              <textarea
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="High-level architectural highlights, natural ventilation, lighting, and community lifestyle..."
                className="w-full rounded-xl border border-slate-200 p-2.5 text-sm font-medium text-slate-900 focus:border-emerald-700 focus:outline-none"
              />
            </div>

            {/* 3D Walkthrough Configuration */}
            <div className="rounded-2xl border border-blue-200 bg-blue-50/50 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-bold text-blue-950 uppercase tracking-wider">
                    Interactive 3D Walkthrough Engine
                  </h3>
                  <p className="text-[11px] text-blue-800">
                    Enable real-time 3D exploration with first-person navigation, floor plans, and collision bounds.
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.has3DModel}
                    onChange={(e) => setFormData({ ...formData, has3DModel: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>

              {formData.has3DModel && (
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Optional Custom 3D Model Asset URL (.glb / .gltf)
                  </label>
                  <input
                    type="text"
                    value={formData.modelUrl}
                    onChange={(e) => setFormData({ ...formData, modelUrl: e.target.value })}
                    placeholder="https://assets.brick.com/models/villa-custom.glb (Leave blank for procedural architectural villa)"
                    className="w-full rounded-xl border border-blue-200 bg-white p-2.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">
                    When left blank, Brick automatically compiles a photorealistic 3D architectural villa matching the BHK specifications.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* STEP 6: VERIFICATION & REVIEW */}
        {activeStep === 6 && (
          <div className="space-y-4">
            <h2 className="text-base font-bold text-slate-900 border-b pb-2">
              Step 6: Owner & Legal Compliance Dossier
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Owner Full Name *
                </label>
                <input
                  type="text"
                  value={formData.ownerName}
                  onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-sm font-semibold text-slate-900 focus:border-emerald-700 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Owner Phone *
                </label>
                <input
                  type="text"
                  value={formData.ownerPhone}
                  onChange={(e) => setFormData({ ...formData, ownerPhone: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-sm font-semibold text-slate-900 focus:border-emerald-700 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  RERA Registration ID
                </label>
                <input
                  type="text"
                  value={formData.reraId}
                  onChange={(e) => setFormData({ ...formData, reraId: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-sm font-semibold text-slate-900 focus:border-emerald-700 focus:outline-none"
                />
              </div>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-2">
              <h3 className="text-xs font-bold text-emerald-950 uppercase tracking-wider">
                Pre-Listing Compliance Checklist
              </h3>
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.encumbranceChecked}
                  onChange={(e) => setFormData({ ...formData, encumbranceChecked: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-emerald-800"
                />
                <span>30-Year Encumbrance Search physically reviewed by Legal Ops</span>
              </label>
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.legalClearanceCertificate}
                  onChange={(e) => setFormData({ ...formData, legalClearanceCertificate: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-emerald-800"
                />
                <span>Title clearance certificate endorsed for immediate registration</span>
              </label>
            </div>
          </div>
        )}

        {/* BOTTOM ACTION BAR */}
        <div className="flex items-center justify-between border-t border-slate-200 pt-5">
          <button
            type="button"
            disabled={activeStep === 1}
            onClick={() => setActiveStep((s) => Math.max(s - 1, 1))}
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Previous Step</span>
          </button>

          <div className="flex items-center gap-2">
            {activeStep < totalSteps ? (
              <button
                type="button"
                onClick={() => setActiveStep((s) => Math.min(s + 1, totalSteps))}
                className="flex items-center gap-2 rounded-xl bg-emerald-800 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition"
              >
                <span>Proceed to Step {activeStep + 1}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleSubmit(false)}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition"
                >
                  Save as Pending Review
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleSubmit(true)}
                  className="flex items-center gap-2 rounded-xl bg-emerald-800 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50 shadow-md transition"
                >
                  <Save className="h-4 w-4" />
                  <span>{loading ? "Publishing..." : "Approve & Publish Live"}</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
