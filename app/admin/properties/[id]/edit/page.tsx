"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useProperties } from "@/context/PropertyContext";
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
  ArrowLeft,
  Save,
  AlertCircle,
  Plus,
  Trash2,
  Eye,
  Check,
} from "lucide-react";
import {
  PropertyCategory,
  PropertyListingPurpose,
  ApprovalStatus,
  PropertyLifeStatus,
  AdminProperty,
} from "@/types/admin";

function getInitialFormData(prop?: AdminProperty) {
  return {
    title: prop?.title || "",
    category: prop?.category || ("Apartment" as PropertyCategory),
    purpose: prop?.purpose || ("Buy" as PropertyListingPurpose),
    lifeStatus: prop?.lifeStatus || ("Active" as PropertyLifeStatus),
    approvalStatus: prop?.approvalStatus || ("APPROVED" as ApprovalStatus),
    featured: prop?.featured || false,

    // Location
    address: prop?.location?.address || "",
    locality: prop?.location?.locality || "",
    city: prop?.location?.city || "Bengaluru",
    state: prop?.location?.state || "Karnataka",
    pincode: prop?.location?.pincode || "",

    // Specifications
    bhk: prop?.specifications?.bhk ?? 3,
    bathrooms: prop?.specifications?.bathrooms ?? 2,
    carpetAreaSqFt: prop?.specifications?.carpetAreaSqFt ?? 1200,
    superBuiltUpAreaSqFt: prop?.specifications?.superBuiltUpAreaSqFt ?? 1500,
    furnishing: prop?.specifications?.furnishing || "Semi-Furnished",
    floor: prop?.specifications?.floor || "3rd Floor",
    totalFloors: prop?.specifications?.totalFloors || "12",
    facing: prop?.specifications?.facing || "East",
    parking: prop?.specifications?.parking || "1 Covered Bay",

    // Pricing
    price: prop?.price || 0,
    formattedPrice: prop?.formattedPrice || "₹0",
    maintenancePerMonth: prop?.pricingDetails?.maintenancePerMonth ?? 5000,
    securityDeposit: prop?.pricingDetails?.securityDeposit ?? 0,
    isNegotiable: prop?.pricingDetails?.isNegotiable ?? true,

    // Amenities
    amenities: prop?.amenities || [],

    // Description
    description: prop?.description || "",

    // Images
    primaryImage: prop?.primaryImage || "",
    images:
      prop?.images && prop.images.length > 0
        ? prop.images
        : prop?.primaryImage
        ? [prop.primaryImage]
        : [],

    // Owner / Agent
    ownerName: prop?.owner?.name || "",
    ownerEmail: prop?.owner?.email || "",
    ownerPhone: prop?.owner?.phone || "",
    ownerType: prop?.owner?.type || "Individual Owner",

    // Legal / Compliance
    reraId: prop?.verification?.reraId || "",
    encumbranceChecked: prop?.verification?.encumbranceChecked ?? true,
    legalClearanceCertificate: prop?.verification?.legalClearanceCertificate ?? true,
    rejectionReason: prop?.rejectionReason || "",
  };
}

function EditPropertyForm() {
  const params = useParams();
  const router = useRouter();
  const { getPropertyById, updateProperty } = useProperties();

  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const existingProp = getPropertyById(id || "");

  const [loading, setLoading] = useState(false);
  const [successToast, setSuccessToast] = useState(false);
  const [newImageUrl, setNewImageUrl] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Form State
  const [formData, setFormData] = useState(() => getInitialFormData(existingProp));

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
    "Visitor Parking",
    "Fire Fighting System",
    "Solar Water Heating",
  ];

  const handleAmenityToggle = (amenity: string) => {
    setFormData((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const handleAddImage = () => {
    if (!newImageUrl.trim()) return;
    setFormData((prev) => ({
      ...prev,
      images: [...prev.images, newImageUrl.trim()],
      primaryImage: prev.primaryImage || newImageUrl.trim(),
    }));
    setNewImageUrl("");
  };

  const handleRemoveImage = (index: number) => {
    setFormData((prev) => {
      const updated = prev.images.filter((_, idx) => idx !== index);
      return {
        ...prev,
        images: updated,
        primaryImage: updated[0] || "",
      };
    });
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!formData.title.trim()) errs.title = "Asset title is mandatory.";
    if (!formData.locality.trim()) errs.locality = "Locality is required.";
    if (!formData.city.trim()) errs.city = "City is required.";
    if (formData.price <= 0) errs.price = "Valid commercial valuation or rent is required.";
    if (!formData.ownerName.trim()) errs.ownerName = "Owner or submitter contact is required.";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    if (!existingProp) return;

    setLoading(true);

    const pricePerSqFt =
      formData.carpetAreaSqFt > 0
        ? Math.round(formData.price / formData.carpetAreaSqFt)
        : undefined;

    const updates: Partial<AdminProperty> = {
      title: formData.title,
      category: formData.category,
      purpose: formData.purpose,
      lifeStatus: formData.lifeStatus,
      approvalStatus: formData.approvalStatus,
      featured: formData.featured,
      price: formData.price,
      formattedPrice: formData.formattedPrice,
      pricePerSqFt,
      description: formData.description,
      primaryImage: formData.primaryImage || formData.images[0] || existingProp.primaryImage,
      images: formData.images.length > 0 ? formData.images : [formData.primaryImage || existingProp.primaryImage],
      amenities: formData.amenities,

      location: {
        address: formData.address,
        locality: formData.locality,
        city: formData.city,
        state: formData.state,
        pincode: formData.pincode,
      },

      specifications: {
        ...existingProp.specifications,
        bhk: Number(formData.bhk),
        bathrooms: Number(formData.bathrooms),
        carpetAreaSqFt: Number(formData.carpetAreaSqFt),
        superBuiltUpAreaSqFt: Number(formData.superBuiltUpAreaSqFt),
        furnishing: formData.furnishing as "Unfurnished" | "Semi-Furnished" | "Fully Furnished",
        floor: formData.floor,
        totalFloors: formData.totalFloors,
        facing: formData.facing as "North" | "South" | "East" | "West" | "North-East" | "North-West" | "South-East" | "South-West",
        parking: formData.parking,
      },

      pricingDetails: {
        maintenancePerMonth: Number(formData.maintenancePerMonth),
        securityDeposit: Number(formData.securityDeposit),
        isNegotiable: formData.isNegotiable,
      },

      owner: {
        name: formData.ownerName,
        email: formData.ownerEmail,
        phone: formData.ownerPhone,
        type: formData.ownerType as "Individual Owner" | "Builder" | "Channel Partner",
      },

      verification: {
        ...existingProp.verification,
        reraId: formData.reraId,
        isReraApproved: Boolean(formData.reraId),
        encumbranceChecked: formData.encumbranceChecked,
        legalClearanceCertificate: formData.legalClearanceCertificate,
      },

      rejectionReason:
        formData.approvalStatus === "REJECTED" ? formData.rejectionReason : undefined,
    };

    updateProperty(existingProp.id, updates);

    setLoading(false);
    setSuccessToast(true);

    setTimeout(() => {
      router.push(`/admin/properties/${existingProp.id}`);
    }, 1200);
  };

  if (!existingProp) {
    return (
      <div className="mx-auto max-w-xl py-16 text-center">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <Building2 className="h-12 w-12 text-slate-300 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-slate-800">Property Not Found</h2>
          <p className="text-xs text-slate-500 mt-1">
            No listing matching identifier &ldquo;{id}&rdquo; was found in the centralized database.
          </p>
          <div className="mt-6">
            <Link
              href="/admin/properties"
              className="rounded-xl bg-emerald-800 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
            >
              Back to Properties Directory
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* SUCCESS TOAST */}
      {successToast && (
        <div className="fixed top-6 right-6 z-50 flex items-center gap-2.5 rounded-2xl bg-emerald-900 text-white px-5 py-3.5 shadow-2xl border border-emerald-700 animate-in fade-in slide-in-from-top-4">
          <CheckCircle2 className="h-5 w-5 text-emerald-300 shrink-0" />
          <div>
            <p className="text-xs font-bold">Property Asset Updated Successfully</p>
            <p className="text-[11px] text-emerald-200">
              Synchronized changes across administrative directory. Redirecting...
            </p>
          </div>
        </div>
      )}

      {/* TOP HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Link
              href={`/admin/properties/${existingProp.id}`}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
              title="Return to Preview"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              Edit Property Asset
            </h1>
            <span className="rounded-md bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-800 border border-emerald-200 font-mono">
              {existingProp.code}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 pl-7">
            Directly modify listing parameters, spatial specifications, compliance endorsement and pricing.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href={`/admin/properties/${existingProp.id}`}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition shadow-xs"
          >
            <Eye className="h-4 w-4 text-slate-500" />
            <span>View Dossier</span>
          </Link>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className="flex items-center gap-1.5 rounded-xl bg-emerald-800 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 transition shadow-sm disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            <span>{loading ? "Saving..." : "Save Changes"}</span>
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* SECTION 1: CORE CLASSIFICATION & GOVERNANCE */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-emerald-800" />
              <h2 className="text-sm font-bold text-slate-900">1. Core Classification & Governance</h2>
            </div>
            <span className="text-[11px] font-semibold text-slate-400">ID: {existingProp.id}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Asset Title <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900 focus:border-emerald-700 focus:outline-none"
                placeholder="e.g. 3 BHK Luxury Penthouse overlooking Golf Course"
              />
              {errors.title && <p className="text-[11px] text-rose-500 mt-1">{errors.title}</p>}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Listing Purpose</label>
              <select
                value={formData.purpose}
                onChange={(e) => setFormData({ ...formData, purpose: e.target.value as PropertyListingPurpose })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-800 focus:border-emerald-700 focus:outline-none"
              >
                <option value="Buy">Buy (Outright Sale)</option>
                <option value="Rent">Rent (Leasehold)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value as PropertyCategory })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-800 focus:border-emerald-700 focus:outline-none"
              >
                <option value="Apartment">Apartment / Flat</option>
                <option value="Villa">Independent Villa</option>
                <option value="Commercial">Commercial Office</option>
                <option value="Plots">Residential Plot</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Approval Status</label>
              <select
                value={formData.approvalStatus}
                onChange={(e) => setFormData({ ...formData, approvalStatus: e.target.value as ApprovalStatus })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-800 focus:border-emerald-700 focus:outline-none"
              >
                <option value="APPROVED">APPROVED (Live Endorsed)</option>
                <option value="PENDING">PENDING (Awaiting Review)</option>
                <option value="UNDER_REVIEW">UNDER_REVIEW (Legal Audit)</option>
                <option value="NEEDS_CORRECTION">NEEDS_CORRECTION</option>
                <option value="REJECTED">REJECTED</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Asset Operational State</label>
              <select
                value={formData.lifeStatus}
                onChange={(e) => setFormData({ ...formData, lifeStatus: e.target.value as PropertyLifeStatus })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-800 focus:border-emerald-700 focus:outline-none"
              >
                <option value="Active">Active (Published)</option>
                <option value="Draft">Draft</option>
                <option value="Sold">Sold</option>
                <option value="Rented">Rented</option>
                <option value="Archived">Archived</option>
              </select>
            </div>
          </div>

          {formData.approvalStatus === "REJECTED" && (
            <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-4">
              <label className="block text-xs font-bold text-rose-900 mb-1">
                Mandatory Rejection Justification
              </label>
              <textarea
                value={formData.rejectionReason}
                onChange={(e) => setFormData({ ...formData, rejectionReason: e.target.value })}
                rows={2}
                className="w-full rounded-xl border border-rose-300 bg-white p-2.5 text-xs text-rose-950 focus:outline-none"
                placeholder="State the non-compliance reason, RERA discrepancy, or missing title deeds..."
              />
            </div>
          )}

          <div className="flex items-center gap-3 pt-2">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700">
              <input
                type="checkbox"
                checked={formData.featured}
                onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-emerald-800 focus:ring-emerald-600"
              />
              <span>Mark as Premium / Featured Asset in Curated Showcases</span>
            </label>
          </div>
        </div>

        {/* SECTION 2: GEOGRAPHIC LOCATION */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <MapPin className="h-5 w-5 text-emerald-800" />
            <h2 className="text-sm font-bold text-slate-900">2. Geographic Location & Coordinates</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">Street Address</label>
              <input
                type="text"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900 focus:border-emerald-700 focus:outline-none"
                placeholder="e.g. Tower 3, Prestige Golfshire, Nandi Hills Road"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Locality / Submarket <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={formData.locality}
                onChange={(e) => setFormData({ ...formData, locality: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900 focus:border-emerald-700 focus:outline-none"
                placeholder="e.g. Indiranagar, Whitefield"
              />
              {errors.locality && <p className="text-[11px] text-rose-500 mt-1">{errors.locality}</p>}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                City <span className="text-rose-500">*</span>
              </label>
              <select
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-800 focus:border-emerald-700 focus:outline-none"
              >
                <option value="Bengaluru">Bengaluru</option>
                <option value="Mumbai">Mumbai</option>
                <option value="Hyderabad">Hyderabad</option>
                <option value="Delhi NCR">Delhi NCR</option>
                <option value="Pune">Pune</option>
                <option value="Chennai">Chennai</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">State</label>
              <input
                type="text"
                value={formData.state}
                onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900 focus:border-emerald-700 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Postal Pincode</label>
              <input
                type="text"
                value={formData.pincode}
                onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900 focus:border-emerald-700 focus:outline-none"
                placeholder="e.g. 560038"
              />
            </div>
          </div>
        </div>

        {/* SECTION 3: SPATIAL SPECIFICATIONS */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Maximize2 className="h-5 w-5 text-emerald-800" />
            <h2 className="text-sm font-bold text-slate-900">3. Spatial Dimensions & Specifications</h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Bedrooms (BHK)</label>
              <input
                type="number"
                min={0}
                max={15}
                value={formData.bhk}
                onChange={(e) => setFormData({ ...formData, bhk: Number(e.target.value) })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900 focus:border-emerald-700 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Bathrooms</label>
              <input
                type="number"
                min={1}
                max={15}
                value={formData.bathrooms}
                onChange={(e) => setFormData({ ...formData, bathrooms: Number(e.target.value) })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900 focus:border-emerald-700 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Carpet Area (Sq.Ft)</label>
              <input
                type="number"
                value={formData.carpetAreaSqFt}
                onChange={(e) => setFormData({ ...formData, carpetAreaSqFt: Number(e.target.value) })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900 focus:border-emerald-700 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Super Built-up Area</label>
              <input
                type="number"
                value={formData.superBuiltUpAreaSqFt}
                onChange={(e) => setFormData({ ...formData, superBuiltUpAreaSqFt: Number(e.target.value) })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900 focus:border-emerald-700 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Furnishing State</label>
              <select
                value={formData.furnishing}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    furnishing: e.target.value as "Unfurnished" | "Semi-Furnished" | "Fully Furnished",
                  })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-800 focus:border-emerald-700 focus:outline-none"
              >
                <option value="Unfurnished">Unfurnished</option>
                <option value="Semi-Furnished">Semi-Furnished</option>
                <option value="Fully Furnished">Fully Furnished</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Floor Level</label>
              <input
                type="text"
                value={formData.floor}
                onChange={(e) => setFormData({ ...formData, floor: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900 focus:border-emerald-700 focus:outline-none"
                placeholder="e.g. 8th Floor"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Total Storeys</label>
              <input
                type="text"
                value={formData.totalFloors}
                onChange={(e) => setFormData({ ...formData, totalFloors: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900 focus:border-emerald-700 focus:outline-none"
                placeholder="e.g. 24"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Vastu / Orientation</label>
              <select
                value={formData.facing}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    facing: e.target.value as "North" | "South" | "East" | "West" | "North-East" | "North-West" | "South-East" | "South-West",
                  })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-800 focus:border-emerald-700 focus:outline-none"
              >
                <option value="East">East</option>
                <option value="North">North</option>
                <option value="North-East">North-East</option>
                <option value="West">West</option>
                <option value="South">South</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">Parking Allocation</label>
              <input
                type="text"
                value={formData.parking}
                onChange={(e) => setFormData({ ...formData, parking: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900 focus:border-emerald-700 focus:outline-none"
                placeholder="e.g. 2 Covered Car Bays + 2 Wheeler"
              />
            </div>
          </div>
        </div>

        {/* SECTION 4: PRICING & FINANCIAL VALUATION */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <IndianRupee className="h-5 w-5 text-emerald-800" />
            <h2 className="text-sm font-bold text-slate-900">4. Pricing & Commercial Structure</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Total Price / Rent (₹) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900 focus:border-emerald-700 focus:outline-none"
              />
              {errors.price && <p className="text-[11px] text-rose-500 mt-1">{errors.price}</p>}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Display Label</label>
              <input
                type="text"
                value={formData.formattedPrice}
                onChange={(e) => setFormData({ ...formData, formattedPrice: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900 focus:border-emerald-700 focus:outline-none font-bold"
                placeholder="e.g. ₹2.40 Cr or ₹85,000 / mo"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Monthly Maintenance (₹)</label>
              <input
                type="number"
                value={formData.maintenancePerMonth}
                onChange={(e) => setFormData({ ...formData, maintenancePerMonth: Number(e.target.value) })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900 focus:border-emerald-700 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Security Deposit (₹)</label>
              <input
                type="number"
                value={formData.securityDeposit}
                onChange={(e) => setFormData({ ...formData, securityDeposit: Number(e.target.value) })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900 focus:border-emerald-700 focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-2">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700">
              <input
                type="checkbox"
                checked={formData.isNegotiable}
                onChange={(e) => setFormData({ ...formData, isNegotiable: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-emerald-800 focus:ring-emerald-600"
              />
              <span>Price is negotiable for serious buyers or long-term corporate leases</span>
            </label>
          </div>
        </div>

        {/* SECTION 5: AMENITIES & DESCRIPTION */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Sparkles className="h-5 w-5 text-emerald-800" />
            <h2 className="text-sm font-bold text-slate-900">5. Amenities & Detailed Dossier Description</h2>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">Amenities Checklist</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
              {availableAmenities.map((amenity) => {
                const isSelected = formData.amenities.includes(amenity);
                return (
                  <button
                    key={amenity}
                    type="button"
                    onClick={() => handleAmenityToggle(amenity)}
                    className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium border text-left transition ${
                      isSelected
                        ? "bg-emerald-50 border-emerald-300 text-emerald-900 font-bold"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <span>{amenity}</span>
                    {isSelected && <Check className="h-3.5 w-3.5 text-emerald-700" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-2">
            <label className="block text-xs font-bold text-slate-700 mb-1">Full Description</label>
            <textarea
              rows={4}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full rounded-xl border border-slate-200 p-3.5 text-xs text-slate-900 focus:border-emerald-700 focus:outline-none leading-relaxed"
              placeholder="Enter comprehensive marketing and architectural write-up..."
            />
          </div>
        </div>

        {/* SECTION 6: MEDIA ASSETS & GALLERY */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <ImageIcon className="h-5 w-5 text-emerald-800" />
              <h2 className="text-sm font-bold text-slate-900">6. High-Resolution Visual Gallery</h2>
            </div>
            <span className="text-xs text-slate-400 font-medium">{formData.images.length} images added</span>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Add Image by URL</label>
            <div className="flex gap-2">
              <input
                type="url"
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                placeholder="https://images.unsplash.com/photo-..."
                className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-900 focus:border-emerald-700 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddImage}
                className="flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
              >
                <Plus className="h-4 w-4" />
                <span>Add Photo</span>
              </button>
            </div>
          </div>

          {formData.images.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3 pt-2">
              {formData.images.map((img, idx) => (
                <div
                  key={idx}
                  className="group relative h-28 rounded-xl overflow-hidden border border-slate-200 shadow-xs"
                >
                  <img src={img} alt={`Asset view ${idx + 1}`} className="h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(idx)}
                      className="rounded-lg bg-rose-600 p-1.5 text-white hover:bg-rose-700"
                      title="Remove image"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                    {idx !== 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          const reordered = [img, ...formData.images.filter((_, i) => i !== idx)];
                          setFormData({ ...formData, images: reordered, primaryImage: img });
                        }}
                        className="rounded-lg bg-emerald-600 px-2 py-1 text-[10px] font-bold text-white hover:bg-emerald-700"
                        title="Set as primary thumbnail"
                      >
                        Set Cover
                      </button>
                    )}
                  </div>
                  {idx === 0 && (
                    <span className="absolute bottom-1.5 left-1.5 rounded bg-emerald-900/90 text-[9px] font-bold text-white px-1.5 py-0.5">
                      Cover
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* SECTION 7: SUBMITTER & COMPLIANCE */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <ShieldCheck className="h-5 w-5 text-emerald-800" />
            <h2 className="text-sm font-bold text-slate-900">7. Submitter Contact & Statutory Compliance</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Owner / Submitter Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={formData.ownerName}
                onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900 focus:border-emerald-700 focus:outline-none"
              />
              {errors.ownerName && <p className="text-[11px] text-rose-500 mt-1">{errors.ownerName}</p>}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Contact Email</label>
              <input
                type="email"
                value={formData.ownerEmail}
                onChange={(e) => setFormData({ ...formData, ownerEmail: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900 focus:border-emerald-700 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Direct Phone</label>
              <input
                type="text"
                value={formData.ownerPhone}
                onChange={(e) => setFormData({ ...formData, ownerPhone: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900 focus:border-emerald-700 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Submitter Entity Type</label>
              <select
                value={formData.ownerType}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    ownerType: e.target.value as "Individual Owner" | "Builder" | "Channel Partner",
                  })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-800 focus:border-emerald-700 focus:outline-none"
              >
                <option value="Individual Owner">Individual Owner</option>
                <option value="Builder">Builder / Developer</option>
                <option value="Channel Partner">Channel Partner / Agent</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">RERA Registration ID</label>
              <input
                type="text"
                value={formData.reraId}
                onChange={(e) => setFormData({ ...formData, reraId: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900 focus:border-emerald-700 focus:outline-none font-mono"
                placeholder="e.g. PRM/KA/RERA/1251/446/PR/2026/00192"
              />
            </div>

            <div className="sm:col-span-2 flex flex-col justify-center gap-2 pt-2">
              <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700">
                <input
                  type="checkbox"
                  checked={formData.encumbranceChecked}
                  onChange={(e) => setFormData({ ...formData, encumbranceChecked: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-emerald-800 focus:ring-emerald-600"
                />
                <span>30-Year Encumbrance Search Verified (Nil Encumbrance)</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700">
                <input
                  type="checkbox"
                  checked={formData.legalClearanceCertificate}
                  onChange={(e) => setFormData({ ...formData, legalClearanceCertificate: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-emerald-800 focus:ring-emerald-600"
                />
                <span>Legal Clearance & Sanction Plan Certificate On File</span>
              </label>
            </div>
          </div>
        </div>

        {/* BOTTOM ACTION BAR */}
        <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <Link
            href={`/admin/properties/${existingProp.id}`}
            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
          >
            Cancel & Revert
          </Link>

          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-1.5 rounded-xl bg-emerald-800 px-6 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 transition shadow-sm disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            <span>{loading ? "Committing Changes..." : "Save Property Changes"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}

export default function AdminEditPropertyPage() {
  const params = useParams();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;

  return (
    <Suspense
      fallback={
        <div className="flex h-64 items-center justify-center text-xs text-slate-500">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-emerald-800 border-t-transparent mr-2" />
          <span>Loading property editor...</span>
        </div>
      }
    >
      <EditPropertyForm key={id || "prop-edit"} />
    </Suspense>
  );
}
