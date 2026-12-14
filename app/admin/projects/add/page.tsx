"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAdminStore } from "@/context/AdminContext";
import { ProjectStatus, AdminProject } from "@/types/admin";
import {
  Layers,
  Building,
  MapPin,
  Calendar,
  Save,
  ArrowLeft,
  CheckCircle2,
  Sparkles,
  IndianRupee,
  Image as ImageIcon,
  ShieldCheck,
  FileText,
  Plus,
  Trash2,
  Check,
} from "lucide-react";

export default function AdminAddProjectPage() {
  const router = useRouter();
  const { addProject } = useAdminStore();

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [createdCode, setCreatedCode] = useState("");
  const [newImageUrl, setNewImageUrl] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    developerName: "Prestige Group",
    locality: "",
    city: "Bengaluru",
    state: "Karnataka",
    category: "Residential Luxury" as AdminProject["category"],
    status: "New Launch" as ProjectStatus,
    startingPrice: "₹1.75 Cr",
    startingPriceValue: 17500000,
    priceRange: "₹1.75 Cr - ₹3.80 Cr",
    totalUnits: 550,
    availableUnits: 180,
    launchDate: "Jan 2026",
    expectedCompletion: "Dec 2029",
    reraId: "PRM/KA/RERA/1251/446/PR/2026/00941",
    description: "",
    amenities: [
      "Clubhouse",
      "Olympic Size Lap Pool",
      "Tennis Courts",
      "EV Charging Stations",
      "Organic Gardens",
      "24/7 Security & CCTV",
    ],
    image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=85",
    gallery: [
      "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=85",
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=85",
    ],
    published: true,
    featured: true,
  });

  const availableAmenities = [
    "Clubhouse",
    "Olympic Size Lap Pool",
    "Tennis Courts",
    "Organic Gardens",
    "Retail Arcade",
    "Central Air Conditioning",
    "EV Charging Stations",
    "High Speed Elevators",
    "Helipad",
    "Amphitheatre",
    "Jogging Track",
    "24/7 Security & CCTV",
  ];

  const handleAmenityToggle = (amenity: string) => {
    setFormData((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const handleAddGalleryImage = () => {
    if (!newImageUrl.trim()) return;
    setFormData((prev) => ({
      ...prev,
      gallery: [...prev.gallery, newImageUrl.trim()],
    }));
    setNewImageUrl("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    setLoading(true);

    const created = addProject({
      name: formData.name,
      developerName: formData.developerName,
      location: {
        locality: formData.locality || "Central Submarket",
        city: formData.city,
        state: formData.state,
      },
      category: formData.category,
      status: formData.status,
      startingPrice: formData.startingPrice,
      startingPriceValue: Number(formData.startingPriceValue),
      priceRange: formData.priceRange,
      totalUnits: Number(formData.totalUnits),
      availableUnits: Number(formData.availableUnits),
      launchDate: formData.launchDate,
      expectedCompletion: formData.expectedCompletion,
      reraId: formData.reraId,
      description: formData.description,
      amenities: formData.amenities,
      image: formData.image,
      gallery: formData.gallery,
      published: formData.published,
      featured: formData.featured,
    });

    setCreatedCode(created.code);
    setLoading(false);
    setSuccess(true);
  };

  if (success) {
    return (
      <div className="mx-auto max-w-lg py-16 text-center">
        <div className="rounded-3xl border border-emerald-200 bg-white p-8 shadow-xl">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800 mb-4">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h2 className="text-2xl font-black text-slate-900">Project Published Successfully</h2>
          <p className="text-xs text-slate-500 mt-1">
            Registered under Project Identifier <span className="font-bold text-purple-900">{createdCode}</span> with RERA ID {formData.reraId}.
          </p>
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/admin/projects"
              className="w-full sm:w-auto rounded-xl bg-emerald-800 px-6 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
            >
              Return to Projects
            </Link>
            <button
              type="button"
              onClick={() => {
                setSuccess(false);
                setFormData((prev) => ({ ...prev, name: "", locality: "", description: "" }));
              }}
              className="w-full sm:w-auto rounded-xl border border-slate-200 px-6 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              Catalog Another Project
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/projects"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              Add Master Development Project
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Multi-section registration adhering to RERA statutory guidelines.
            </p>
          </div>
        </div>

        <Link
          href="/admin/projects"
          className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* SECTION 1: BASIC INFORMATION */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Building className="h-5 w-5 text-emerald-800" />
            <h2 className="text-sm font-bold text-slate-900">1. Basic Project Information</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">Project Name *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Prestige Park Grove Luxury Enclave"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900 focus:border-emerald-700 focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Developer Partner *</label>
              <input
                type="text"
                value={formData.developerName}
                onChange={(e) => setFormData({ ...formData, developerName: e.target.value })}
                placeholder="e.g. Prestige Group, Sobha Limited"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900 focus:border-emerald-700 focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Project Classification</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value as AdminProject["category"] })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-800 focus:border-emerald-700 focus:outline-none"
              >
                <option value="Residential Luxury">Residential Luxury</option>
                <option value="Commercial Tech Park">Commercial Tech Park</option>
                <option value="Integrated Township">Integrated Township</option>
                <option value="Gated Enclave">Gated Enclave</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Development Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as ProjectStatus })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-800 focus:border-emerald-700 focus:outline-none"
              >
                <option value="New Launch">New Launch</option>
                <option value="Under Construction">Under Construction</option>
                <option value="Ready to Move">Ready to Move</option>
                <option value="Completed">Completed</option>
                <option value="On Hold">On Hold</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">RERA Registration ID *</label>
              <input
                type="text"
                value={formData.reraId}
                onChange={(e) => setFormData({ ...formData, reraId: e.target.value })}
                placeholder="PRM/KA/RERA/..."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900 focus:border-emerald-700 focus:outline-none font-mono"
                required
              />
            </div>
          </div>
        </div>

        {/* SECTION 2: LOCATION & TIMELINE */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <MapPin className="h-5 w-5 text-emerald-800" />
            <h2 className="text-sm font-bold text-slate-900">2. Geographic Coordinates & Timelines</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">Locality / Sector</label>
              <input
                type="text"
                value={formData.locality}
                onChange={(e) => setFormData({ ...formData, locality: e.target.value })}
                placeholder="e.g. Whitefield, Outer Ring Road"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900 focus:border-emerald-700 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">City</label>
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
              <label className="block text-xs font-bold text-slate-700 mb-1">Launch Date</label>
              <input
                type="text"
                value={formData.launchDate}
                onChange={(e) => setFormData({ ...formData, launchDate: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900 focus:border-emerald-700 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Expected Completion</label>
              <input
                type="text"
                value={formData.expectedCompletion}
                onChange={(e) => setFormData({ ...formData, expectedCompletion: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900 focus:border-emerald-700 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Total Sanctioned Units</label>
              <input
                type="number"
                value={formData.totalUnits}
                onChange={(e) => setFormData({ ...formData, totalUnits: Number(e.target.value) })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900 focus:border-emerald-700 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Available Units</label>
              <input
                type="number"
                value={formData.availableUnits}
                onChange={(e) => setFormData({ ...formData, availableUnits: Number(e.target.value) })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900 focus:border-emerald-700 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* SECTION 3: PRICING */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <IndianRupee className="h-5 w-5 text-emerald-800" />
            <h2 className="text-sm font-bold text-slate-900">3. Pricing Information</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Starting Price Label</label>
              <input
                type="text"
                value={formData.startingPrice}
                onChange={(e) => setFormData({ ...formData, startingPrice: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900 focus:border-emerald-700 focus:outline-none font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Price Range</label>
              <input
                type="text"
                value={formData.priceRange}
                onChange={(e) => setFormData({ ...formData, priceRange: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900 focus:border-emerald-700 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* SECTION 4: AMENITIES & DESCRIPTION */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Sparkles className="h-5 w-5 text-emerald-800" />
            <h2 className="text-sm font-bold text-slate-900">4. Amenities & Architectural Brief</h2>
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
            <label className="block text-xs font-bold text-slate-700 mb-1">Project Description</label>
            <textarea
              rows={4}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Enter master planning highlights, architectural specifications, and lifestyle features..."
              className="w-full rounded-xl border border-slate-200 p-3.5 text-xs text-slate-900 focus:border-emerald-700 focus:outline-none leading-relaxed"
            />
          </div>
        </div>

        {/* SECTION 5: MEDIA */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <ImageIcon className="h-5 w-5 text-emerald-800" />
            <h2 className="text-sm font-bold text-slate-900">5. Project Cover & Gallery</h2>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Primary Cover Image URL</label>
            <input
              type="url"
              value={formData.image}
              onChange={(e) => setFormData({ ...formData, image: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900 focus:border-emerald-700 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Add Photo to Gallery</label>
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
                onClick={handleAddGalleryImage}
                className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
              >
                Add
              </button>
            </div>
          </div>
        </div>

        {/* SUBMIT BUTTON */}
        <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <Link
            href="/admin/projects"
            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-1.5 rounded-xl bg-emerald-800 px-6 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 transition shadow-sm disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            <span>{loading ? "Registering..." : "Review & Publish Project"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
