"use client";

import React, { useState, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAdminStore } from "@/context/AdminContext";
import { AdminProject, ProjectStatus } from "@/types/admin";
import {
  Layers,
  Building,
  MapPin,
  Calendar,
  IndianRupee,
  ShieldCheck,
  CheckCircle2,
  ArrowLeft,
  Save,
  Plus,
  Trash2,
  Sparkles,
  Image as ImageIcon,
  Check,
} from "lucide-react";

function getInitialFormData(project?: AdminProject) {
  return {
    name: project?.name || "",
    developerName: project?.developerName || "",
    locality: project?.location.locality || "",
    city: project?.location.city || "Bengaluru",
    state: project?.location.state || "Karnataka",
    category: project?.category || ("Residential Luxury" as const),
    status: project?.status || ("New Launch" as ProjectStatus),
    startingPrice: project?.startingPrice || "₹1.50 Cr",
    priceRange: project?.priceRange || "₹1.50 Cr - ₹3.50 Cr",
    totalUnits: project?.totalUnits ?? 400,
    availableUnits: project?.availableUnits ?? 120,
    launchDate: project?.launchDate || "Jan 2025",
    expectedCompletion: project?.expectedCompletion || "Dec 2028",
    reraId: project?.reraId || "",
    description: project?.description || "",
    amenities: project?.amenities || [],
    image: project?.image || "",
    gallery: project?.gallery || [],
    published: project?.published ?? true,
  };
}

function EditProjectContent() {
  const params = useParams();
  const router = useRouter();
  const { getProjectById, updateProject } = useAdminStore();

  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const project = getProjectById(id || "");

  const [loading, setLoading] = useState(false);
  const [successToast, setSuccessToast] = useState(false);
  const [formData, setFormData] = useState(() => getInitialFormData(project));
  const [newImageUrl, setNewImageUrl] = useState("");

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

  if (!project) {
    return (
      <div className="mx-auto max-w-xl py-16 text-center">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <Layers className="h-12 w-12 text-slate-300 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-slate-800">Project Not Found</h2>
          <p className="text-xs text-slate-500 mt-1">
            No project matching identifier &ldquo;{id}&rdquo; was found.
          </p>
          <div className="mt-6">
            <Link
              href="/admin/projects"
              className="rounded-xl bg-emerald-800 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
            >
              Return to Projects
            </Link>
          </div>
        </div>
      </div>
    );
  }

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

  const handleRemoveGalleryImage = (idx: number) => {
    setFormData((prev) => ({
      ...prev,
      gallery: prev.gallery.filter((_, i) => i !== idx),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const updates: Partial<AdminProject> = {
      name: formData.name,
      developerName: formData.developerName,
      location: {
        locality: formData.locality,
        city: formData.city,
        state: formData.state,
      },
      category: formData.category,
      status: formData.status,
      startingPrice: formData.startingPrice,
      priceRange: formData.priceRange,
      totalUnits: Number(formData.totalUnits),
      availableUnits: Number(formData.availableUnits),
      launchDate: formData.launchDate,
      expectedCompletion: formData.expectedCompletion,
      reraId: formData.reraId,
      description: formData.description,
      amenities: formData.amenities,
      image: formData.image || project.image,
      gallery: formData.gallery.length > 0 ? formData.gallery : project.gallery,
      published: formData.published,
    };

    updateProject(project.id, updates);

    setLoading(false);
    setSuccessToast(true);

    setTimeout(() => {
      router.push(`/admin/projects/${project.id}`);
    }, 1200);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* SUCCESS TOAST */}
      {successToast && (
        <div className="fixed top-6 right-6 z-50 flex items-center gap-2.5 rounded-2xl bg-emerald-900 text-white px-5 py-3.5 shadow-2xl border border-emerald-700 animate-in fade-in">
          <CheckCircle2 className="h-5 w-5 text-emerald-300 shrink-0" />
          <div>
            <p className="text-xs font-bold">Project Updated Successfully</p>
            <p className="text-[11px] text-emerald-200">
              Synchronized project parameters across administration. Redirecting...
            </p>
          </div>
        </div>
      )}

      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Link
            href={`/admin/projects/${project.id}`}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
            title="Return to Project"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-purple-50 px-2.5 py-0.5 text-xs font-bold text-purple-900 border border-purple-200 font-mono">
                {project.code}
              </span>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                Edit Development Project
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Modify master township parameters, developer details, inventory units, and construction progress.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href={`/admin/projects/${project.id}`}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </Link>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className="flex items-center gap-1.5 rounded-xl bg-emerald-800 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            <span>{loading ? "Saving..." : "Save Changes"}</span>
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* BASIC INFORMATION */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Building className="h-5 w-5 text-emerald-800" />
            <h2 className="text-sm font-bold text-slate-900">1. Basic Project Identification</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">Project Name *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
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
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900 focus:border-emerald-700 focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Classification Category</label>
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
              <label className="block text-xs font-bold text-slate-700 mb-1">Construction Status</label>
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
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900 focus:border-emerald-700 focus:outline-none font-mono"
                required
              />
            </div>
          </div>
        </div>

        {/* LOCATION & TIMELINE */}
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
                placeholder="e.g. Jan 2025"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Expected Handover</label>
              <input
                type="text"
                value={formData.expectedCompletion}
                onChange={(e) => setFormData({ ...formData, expectedCompletion: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900 focus:border-emerald-700 focus:outline-none"
                placeholder="e.g. Dec 2028"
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

        {/* PRICING & COMMERCIALS */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <IndianRupee className="h-5 w-5 text-emerald-800" />
            <h2 className="text-sm font-bold text-slate-900">3. Pricing & Valuation Brackets</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Starting Price Label</label>
              <input
                type="text"
                value={formData.startingPrice}
                onChange={(e) => setFormData({ ...formData, startingPrice: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900 focus:border-emerald-700 focus:outline-none font-bold"
                placeholder="e.g. ₹1.60 Cr onwards"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Price Range</label>
              <input
                type="text"
                value={formData.priceRange}
                onChange={(e) => setFormData({ ...formData, priceRange: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900 focus:border-emerald-700 focus:outline-none"
                placeholder="e.g. ₹1.60 Cr - ₹3.40 Cr"
              />
            </div>
          </div>
        </div>

        {/* AMENITIES & DESCRIPTION */}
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
              className="w-full rounded-xl border border-slate-200 p-3.5 text-xs text-slate-900 focus:border-emerald-700 focus:outline-none leading-relaxed"
            />
          </div>
        </div>

        {/* MEDIA & IMAGES */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <ImageIcon className="h-5 w-5 text-emerald-800" />
            <h2 className="text-sm font-bold text-slate-900">5. Project Gallery & Media Assets</h2>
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
                className="flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
              >
                <Plus className="h-4 w-4" />
                <span>Add Photo</span>
              </button>
            </div>
          </div>

          {formData.gallery.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              {formData.gallery.map((img, idx) => (
                <div key={idx} className="group relative h-28 rounded-xl overflow-hidden border border-slate-200">
                  <img src={img} alt={`Gallery view ${idx + 1}`} className="h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                    <button
                      type="button"
                      onClick={() => handleRemoveGalleryImage(idx)}
                      className="rounded-lg bg-rose-600 p-1.5 text-white hover:bg-rose-700"
                      title="Remove image"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* BOTTOM ACTION BAR */}
        <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <Link
            href={`/admin/projects/${project.id}`}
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
            <span>{loading ? "Committing Changes..." : "Save Project Changes"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}

export default function AdminEditProjectPage() {
  const params = useParams();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;

  return (
    <Suspense
      fallback={
        <div className="flex h-64 items-center justify-center text-xs text-slate-500">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-emerald-800 border-t-transparent mr-2" />
          <span>Loading project editor...</span>
        </div>
      }
    >
      <EditProjectContent key={id || "proj-edit"} />
    </Suspense>
  );
}
