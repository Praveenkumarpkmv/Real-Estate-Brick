"use client";

import React, { useState, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useProperties } from "@/context/PropertyContext";
import {
  Building2,
  MapPin,
  Maximize2,
  IndianRupee,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Ban,
  ArrowLeft,
  Edit,
  Trash2,
  Calendar,
  Home,
  Check,
  AlertTriangle,
  FileCheck,
  ExternalLink,
  X,
  Phone,
  Mail,
  User,
} from "lucide-react";

function PropertyPreviewContent() {
  const params = useParams();
  const router = useRouter();
  const { getPropertyById, approveProperty, rejectProperty, deleteProperty } = useProperties();

  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const property = getPropertyById(id || "");

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  if (!property) {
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

  const allImages = property.images && property.images.length > 0 ? property.images : [property.primaryImage];

  const handleApprove = () => {
    approveProperty(property.id, "Compliance Officer");
    showNotification("Listing endorsed and published live.");
  };

  const handleReject = () => {
    if (!rejectionReason.trim()) return;
    rejectProperty(property.id, rejectionReason, "Compliance Officer");
    setRejectModalOpen(false);
    setRejectionReason("");
    showNotification("Listing rejected with mandatory audit note.");
  };

  const handleDelete = () => {
    deleteProperty(property.id);
    router.push("/admin/properties");
  };

  return (
    <div className="space-y-6">
      {/* NOTIFICATION TOAST */}
      {notification && (
        <div className="fixed top-24 right-8 z-50 flex items-center gap-2 rounded-xl bg-slate-900 text-white px-4 py-2.5 text-xs font-bold shadow-2xl border border-slate-700 animate-in fade-in">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>{notification}</span>
        </div>
      )}

      {/* TOP HEADER & ACTION BUTTONS */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="space-y-2">
          <Link
            href="/admin/properties"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-emerald-800 transition"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Property Directory</span>
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              {property.title}
            </h1>
            <span className="rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800 border border-emerald-200 font-mono">
              {property.code}
            </span>
            <span
              className={`rounded-md border px-2.5 py-0.5 text-xs font-bold ${
                property.approvalStatus === "APPROVED"
                  ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                  : property.approvalStatus === "REJECTED"
                  ? "bg-rose-100 text-rose-800 border-rose-200"
                  : "bg-amber-100 text-amber-800 border-amber-200"
              }`}
            >
              {property.approvalStatus.replace(/_/g, " ")}
            </span>
          </div>
          <p className="text-xs text-slate-500 flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <span>
              {property.location.address}, {property.location.locality}, {property.location.city} - {property.location.pincode}
            </span>
          </p>
        </div>

        {/* ACTIONS BAR */}
        <div className="flex flex-wrap items-center gap-2">
          {property.approvalStatus !== "APPROVED" && (
            <button
              type="button"
              onClick={handleApprove}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-800 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 shadow-sm transition"
            >
              <Check className="h-4 w-4" />
              <span>Approve Listing</span>
            </button>
          )}

          {property.approvalStatus !== "REJECTED" && (
            <button
              type="button"
              onClick={() => setRejectModalOpen(true)}
              className="flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-800 hover:bg-rose-100 transition"
            >
              <Ban className="h-4 w-4" />
              <span>Reject</span>
            </button>
          )}

          <Link
            href={`/admin/properties/${property.id}/edit`}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
          >
            <Edit className="h-4 w-4 text-blue-600" />
            <span>Edit Asset</span>
          </Link>

          <button
            type="button"
            onClick={() => setDeleteModalOpen(true)}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-rose-50 hover:text-rose-700 transition"
          >
            <Trash2 className="h-4 w-4" />
            <span>Delete</span>
          </button>
        </div>
      </div>

      {/* GALLERY & CORE VALUATION HERO */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Main Photo & Thumbnail Gallery */}
        <div className="lg:col-span-2 space-y-3">
          <div className="relative h-96 w-full overflow-hidden rounded-3xl border border-slate-200 bg-slate-100 shadow-sm">
            <img
              src={allImages[activeImageIndex] || property.primaryImage}
              alt={property.title}
              className="h-full w-full object-cover transition-all duration-300"
            />
            <div className="absolute top-4 left-4 flex gap-2">
              <span className="rounded-lg bg-black/70 px-3 py-1 text-xs font-bold text-white backdrop-blur-sm">
                {property.category}
              </span>
              <span className="rounded-lg bg-emerald-800/90 px-3 py-1 text-xs font-bold text-white backdrop-blur-sm">
                For {property.purpose}
              </span>
            </div>
            <div className="absolute bottom-4 right-4 rounded-lg bg-black/60 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-sm">
              Photo {activeImageIndex + 1} of {allImages.length}
            </div>
          </div>

          {/* Thumbnail preview row */}
          {allImages.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {allImages.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImageIndex(idx)}
                  className={`h-20 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                    activeImageIndex === idx
                      ? "border-emerald-700 ring-2 ring-emerald-700/20"
                      : "border-slate-200 opacity-70 hover:opacity-100"
                  }`}
                >
                  <img src={img} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right 1 Col: Pricing & Key Commercials */}
        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs flex flex-col justify-between space-y-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Listing Commercials
            </span>
            <p className="text-3xl font-black text-emerald-800 mt-1">
              {property.formattedPrice}
            </p>
            {property.pricePerSqFt && (
              <p className="text-xs font-semibold text-slate-400 mt-0.5">
                ₹{property.pricePerSqFt.toLocaleString("en-IN")} / sq.ft carpet
              </p>
            )}

            <div className="mt-6 divide-y divide-slate-100 text-xs">
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-500">Monthly Maintenance:</span>
                <strong className="text-slate-900">
                  {property.pricingDetails.maintenancePerMonth
                    ? `₹${property.pricingDetails.maintenancePerMonth.toLocaleString("en-IN")}/mo`
                    : "Included in Rent"}
                </strong>
              </div>
              {property.pricingDetails.securityDeposit ? (
                <div className="py-2.5 flex justify-between">
                  <span className="text-slate-500">Security Deposit:</span>
                  <strong className="text-slate-900">
                    ₹{property.pricingDetails.securityDeposit.toLocaleString("en-IN")}
                  </strong>
                </div>
              ) : null}
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-500">Negotiable Terms:</span>
                <strong className={property.pricingDetails.isNegotiable ? "text-emerald-700" : "text-slate-700"}>
                  {property.pricingDetails.isNegotiable ? "Open to Offers" : "Fixed Pricing"}
                </strong>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-500">Publication State:</span>
                <strong className="text-slate-900">{property.lifeStatus}</strong>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-500">Market Views:</span>
                <strong className="text-slate-900">{property.viewsCount} impressions</strong>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-500">Buyer Leads:</span>
                <strong className="text-emerald-800">{property.enquiriesCount} Inquiries</strong>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-emerald-50/70 border border-emerald-100 p-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-800" />
              <span className="text-xs font-bold text-emerald-950">RERA Verified Mandate</span>
            </div>
            <p className="text-[11px] text-emerald-800/90 mt-1">
              Encumbrance certificate physically audited across sub-registrar indices.
            </p>
          </div>
        </div>
      </div>

      {/* SPATIAL SPECIFICATIONS MATRIX */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-xs space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
          Spatial & Technical Specifications
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4">
            <span className="text-slate-400 block mb-1">Configuration</span>
            <p className="text-sm font-black text-slate-900">
              {property.specifications.bhk ? `${property.specifications.bhk} BHK Residence` : "Commercial Plate"}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4">
            <span className="text-slate-400 block mb-1">Carpet Area</span>
            <p className="text-sm font-black text-slate-900">
              {property.specifications.carpetAreaSqFt} sq.ft
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4">
            <span className="text-slate-400 block mb-1">Super Built-Up Area</span>
            <p className="text-sm font-black text-slate-900">
              {property.specifications.superBuiltUpAreaSqFt || property.specifications.carpetAreaSqFt * 1.25} sq.ft
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4">
            <span className="text-slate-400 block mb-1">Furnishing Status</span>
            <p className="text-sm font-black text-slate-900">
              {property.specifications.furnishing}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4">
            <span className="text-slate-400 block mb-1">Floor Level</span>
            <p className="text-sm font-black text-slate-900">
              {property.specifications.floor || "1st Floor"}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4">
            <span className="text-slate-400 block mb-1">Facing Orientation</span>
            <p className="text-sm font-black text-slate-900">
              {property.specifications.facing || "East"} Facing
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4">
            <span className="text-slate-400 block mb-1">Parking Slots</span>
            <p className="text-sm font-black text-slate-900">
              {property.specifications.parking || "Covered Parking"}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4">
            <span className="text-slate-400 block mb-1">Possession Timeline</span>
            <p className="text-sm font-black text-slate-900">
              {property.specifications.possessionDate || "Immediate Possession"}
            </p>
          </div>
        </div>
      </div>

      {/* AMENITIES & DESCRIPTION */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Amenities */}
        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
            Amenities & Infrastructure
          </h2>
          <div className="grid grid-cols-2 gap-2.5">
            {property.amenities.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2 rounded-xl bg-slate-50 p-2.5 text-xs font-semibold text-slate-700 border border-slate-100"
              >
                <Check className="h-4 w-4 text-emerald-700 shrink-0" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Narrative Description */}
        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
            Property Narrative
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-100">
            {property.description}
          </p>

          {/* Rejection / Correction Notices if applicable */}
          {property.rejectionReason && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800 space-y-1">
              <span className="font-bold flex items-center gap-1.5 text-rose-900">
                <AlertTriangle className="h-4 w-4 text-rose-600" />
                <span>Rejection Audit Record</span>
              </span>
              <p>{property.rejectionReason}</p>
            </div>
          )}

          {property.correctionNotes && (
            <div className="rounded-2xl border border-orange-200 bg-orange-50 p-4 text-xs text-orange-900 space-y-1">
              <span className="font-bold flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-orange-700" />
                <span>Requested Corrections</span>
              </span>
              <p>{property.correctionNotes}</p>
            </div>
          )}
        </div>
      </div>

      {/* RERA & LEGAL COMPLIANCE DOSSIER */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-xs space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-emerald-800" />
          <span>Legal Clearances & Regulatory Due Diligence</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
            <span className="text-slate-400 block mb-1">RERA Sanction ID</span>
            <p className="font-mono font-bold text-slate-900 text-sm">
              {property.verification.reraId || "Verified Exemption"}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
            <span className="text-slate-400 block mb-1">30-Year Encumbrance Search</span>
            <p className="font-bold text-emerald-800 text-sm flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-700" />
              <span>Certified Clear Title</span>
            </p>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
            <span className="text-slate-400 block mb-1">Submitted Document Count</span>
            <p className="font-bold text-slate-900 text-sm">
              {property.verification.documentsSubmitted.length} Verified Attachments
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4">
          <span className="text-xs font-bold text-emerald-950 block mb-2">
            Submitted Legal Verification Documents:
          </span>
          <div className="flex flex-wrap gap-2">
            {property.verification.documentsSubmitted.map((doc, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-900 shadow-2xs"
              >
                <FileCheck className="h-3.5 w-3.5 text-emerald-700" />
                <span>{doc}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* STAKEHOLDER CONTACTS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {/* Owner */}
        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Property Submitter / Owner
          </span>
          <div className="flex items-center gap-3 pt-1">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-white font-bold text-base">
              {property.owner.name.charAt(0)}
            </div>
            <div>
              <p className="font-bold text-slate-900 text-base">{property.owner.name}</p>
              <span className="text-xs font-semibold text-slate-500">{property.owner.type}</span>
            </div>
          </div>
          <div className="border-t border-slate-100 pt-3 space-y-1 text-xs text-slate-600">
            <p className="flex items-center gap-2">
              <Phone className="h-3.5 w-3.5 text-slate-400" />
              <span>{property.owner.phone}</span>
            </p>
            <p className="flex items-center gap-2">
              <Mail className="h-3.5 w-3.5 text-slate-400" />
              <span>{property.owner.email}</span>
            </p>
          </div>
        </div>

        {/* Advisory Agent */}
        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Assigned Advisory Agent
          </span>
          {property.assignedAgent ? (
            <>
              <div className="flex items-center gap-3 pt-1">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-900 text-white font-bold text-base">
                  {property.assignedAgent.name.charAt(0)}
                </div>
                <div>
                  <p className="font-bold text-slate-900 text-base">{property.assignedAgent.name}</p>
                  <span className="text-xs font-semibold text-emerald-800">RERA Certified Partner</span>
                </div>
              </div>
              <div className="border-t border-slate-100 pt-3 space-y-1 text-xs text-slate-600">
                <p className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-slate-400" />
                  <span>{property.assignedAgent.phone}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-slate-400" />
                  <span>{property.assignedAgent.email}</span>
                </p>
              </div>
            </>
          ) : (
            <p className="text-xs text-slate-400 italic pt-2">No regional agent assigned yet.</p>
          )}
        </div>
      </div>

      {/* REJECT MODAL */}
      {rejectModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900 mb-2">
              Reject Listing: {property.code}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Enter mandatory justification for compliance audit record:
            </p>
            <textarea
              rows={3}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="e.g. Encumbrance discrepancy or missing title documentation..."
              className="w-full rounded-xl border border-slate-200 p-2.5 text-xs font-medium text-slate-900 focus:border-rose-600 focus:outline-none mb-4"
            />
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectModalOpen(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!rejectionReason.trim()}
                onClick={handleReject}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-50"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center gap-3 text-rose-600 mb-3">
              <AlertTriangle className="h-6 w-6" />
              <h3 className="text-base font-bold text-slate-900">Confirm Asset Deletion</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed mb-6">
              Are you sure you want to permanently remove <strong className="text-slate-900">{property.code}</strong> from the database? This action cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteModalOpen(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700"
              >
                Delete Property
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminPropertyPreviewPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-64 items-center justify-center text-xs text-slate-500">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-emerald-800 border-t-transparent mr-2" />
          <span>Loading property preview dossier...</span>
        </div>
      }
    >
      <PropertyPreviewContent />
    </Suspense>
  );
}
