"use client";

import React, { useState, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAdminStore } from "@/context/AdminContext";
import {
  UserCheck,
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  Building2,
  Calendar,
  ShieldCheck,
  ExternalLink,
  Plus,
  CheckCircle2,
  AlertCircle,
  MessageSquare,
  FileText,
} from "lucide-react";

function OwnerDossierContent() {
  const params = useParams();
  const router = useRouter();
  const {
    getOwnerById,
    updateOwner,
    properties,
    enquiries,
  } = useAdminStore();

  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const owner = getOwnerById(id || "");

  const [notification, setNotification] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  if (!owner) {
    return (
      <div className="mx-auto max-w-xl py-16 text-center">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <UserCheck className="h-12 w-12 text-slate-300 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-slate-800">Owner Profile Not Found</h2>
          <p className="text-xs text-slate-500 mt-1">
            No property owner matching identifier &ldquo;{id}&rdquo; was found in the records.
          </p>
          <div className="mt-6">
            <Link
              href="/admin/business/owners"
              className="rounded-xl bg-emerald-800 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
            >
              Return to Owners Directory
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Live listed properties
  const ownerProperties = properties.filter(
    (p) => p.owner.name.toLowerCase() === owner.name.toLowerCase() || p.owner.phone === owner.phone
  );

  // Live enquiries for these properties
  const ownerPropertyCodes = new Set(ownerProperties.map((p) => p.code));
  const relatedEnquiries = enquiries.filter(
    (e) => e.propertyCode && ownerPropertyCodes.has(e.propertyCode)
  );

  const handleToggleKYC = () => {
    const updated = !owner.kycVerified;
    updateOwner(owner.id, { kycVerified: updated });
    showToast(`KYC status updated to ${updated ? "VERIFIED" : "PENDING"}.`);
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-2xl bg-slate-900 px-4 py-3 text-xs font-bold text-white shadow-xl">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>{notification}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/business/owners"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition shadow-xs"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-slate-400">ID: {owner.id}</span>
              {owner.kycVerified ? (
                <span className="inline-flex items-center gap-1 rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 border border-emerald-200">
                  <ShieldCheck className="h-3 w-3 text-emerald-600" />
                  <span>KYC Verified</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800 border border-amber-200">
                  <AlertCircle className="h-3 w-3 text-amber-600" />
                  <span>Documentation Pending</span>
                </span>
              )}
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                {owner.ownerType}
              </span>
            </div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight mt-0.5">
              {owner.name}
            </h1>
            <p className="text-xs text-slate-500">{owner.city}, India</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleKYC}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition shadow-xs"
          >
            <ShieldCheck className="h-4 w-4 text-emerald-700" />
            <span>{owner.kycVerified ? "Revoke KYC" : "Verify Aadhaar / PAN"}</span>
          </button>

          <Link
            href={`/admin/properties/add?ownerName=${encodeURIComponent(owner.name)}`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-900 transition shadow-xs"
          >
            <Plus className="h-4 w-4" />
            <span>Catalog New Property</span>
          </Link>
        </div>
      </div>

      {/* KPI METRICS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Cataloged Assets</span>
            <Building2 className="h-4 w-4 text-emerald-700" />
          </div>
          <p className="mt-2 text-2xl font-black text-slate-900">
            {ownerProperties.length > 0 ? ownerProperties.length : owner.propertiesCount}
          </p>
          <span className="text-[11px] font-medium text-emerald-700">Properties on platform</span>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Inbound Inquiries</span>
            <MessageSquare className="h-4 w-4 text-purple-600" />
          </div>
          <p className="mt-2 text-2xl font-black text-slate-900">{relatedEnquiries.length}</p>
          <span className="text-[11px] font-medium text-slate-500">Buyer requests received</span>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">KYC Compliance</span>
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-lg font-black text-emerald-800">
            {owner.kycVerified ? "Approved" : "Pending"}
          </p>
          <span className="text-[11px] font-medium text-slate-500">Title deed & ID docs</span>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Onboarding Date</span>
            <Calendar className="h-4 w-4 text-blue-600" />
          </div>
          <p className="mt-2 text-lg font-black text-slate-900">{owner.registeredDate}</p>
          <span className="text-[11px] font-medium text-slate-500">Verified platform mandate</span>
        </div>
      </div>

      {/* 2-COLUMN DOSSIER */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT 2 COLS: Listed Properties Portfolio */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-sm text-slate-900">
                Cataloged Property Listings ({ownerProperties.length})
              </h3>
              <Link
                href="/admin/properties"
                className="text-xs font-bold text-emerald-800 hover:underline flex items-center gap-1"
              >
                <span>All Properties</span>
                <ExternalLink className="h-3 w-3" />
              </Link>
            </div>

            {ownerProperties.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">
                No active properties listed under this owner profile.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {ownerProperties.map((p) => (
                  <div key={p.id} className="rounded-xl border border-slate-200/80 overflow-hidden bg-white shadow-xs">
                    <img
                      src={p.primaryImage}
                      alt={p.title}
                      className="h-32 w-full object-cover"
                    />
                    <div className="p-3.5 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          {p.code}
                        </span>
                        <span className="text-[10px] font-bold text-slate-500 uppercase">{p.category}</span>
                      </div>
                      <p className="font-bold text-xs text-slate-900 line-clamp-1">{p.title}</p>
                      <p className="text-xs font-black text-emerald-900">{p.formattedPrice}</p>
                      <Link
                        href={`/admin/properties/${p.id}`}
                        className="mt-2 block text-center rounded-lg border border-slate-200 bg-slate-50 py-1.5 text-xs font-bold text-slate-700 hover:bg-emerald-800 hover:text-white transition"
                      >
                        Inspect Property
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Contact & Compliance Details */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4 text-xs">
            <h3 className="font-extrabold text-sm text-slate-900 border-b border-slate-100 pb-3">
              Owner Registry & KYC Documentation
            </h3>

            <div className="space-y-3">
              <div>
                <span className="text-slate-400 block font-semibold">Direct Mobile</span>
                <span className="text-slate-900 font-bold text-sm">{owner.phone}</span>
              </div>

              <div>
                <span className="text-slate-400 block font-semibold">Email Address</span>
                <span className="text-slate-900 font-bold">{owner.email}</span>
              </div>

              <div>
                <span className="text-slate-400 block font-semibold">City of Residence</span>
                <span className="text-slate-900 font-bold">{owner.city}, India</span>
              </div>

              <div>
                <span className="text-slate-400 block font-semibold">Owner Type</span>
                <span className="rounded bg-slate-100 px-2 py-0.5 font-bold text-slate-700 mt-1 inline-block">
                  {owner.ownerType}
                </span>
              </div>

              <div className="pt-2 border-t border-slate-100">
                <span className="text-slate-400 block font-semibold">Compliance Documents</span>
                <div className="mt-1 space-y-1">
                  <div className="flex items-center gap-2 text-slate-700">
                    <FileText className="h-3.5 w-3.5 text-emerald-700" />
                    <span>Aadhaar Identity Verification (Verified)</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-700">
                    <FileText className="h-3.5 w-3.5 text-emerald-700" />
                    <span>PAN Tax Document (Verified)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminOwnerDossierPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-slate-400">Loading Property Owner Dossier...</div>}>
      <OwnerDossierContent />
    </Suspense>
  );
}
