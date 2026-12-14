"use client";

import React, { useState, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAdminStore } from "@/context/AdminContext";
import {
  HardHat,
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  Building2,
  Calendar,
  ShieldCheck,
  ExternalLink,
  Layers,
  Award,
  Globe,
  CheckCircle2,
} from "lucide-react";

function DeveloperDossierContent() {
  const params = useParams();
  const router = useRouter();
  const {
    getDeveloperById,
    updateDeveloper,
    toggleDeveloperStatus,
    projects,
  } = useAdminStore();

  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const developer = getDeveloperById(id || "");

  const [notification, setNotification] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  if (!developer) {
    return (
      <div className="mx-auto max-w-xl py-16 text-center">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <HardHat className="h-12 w-12 text-slate-300 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-slate-800">Developer Profile Not Found</h2>
          <p className="text-xs text-slate-500 mt-1">
            No institutional partner matching identifier &ldquo;{id}&rdquo; was found in the developer directory.
          </p>
          <div className="mt-6">
            <Link
              href="/admin/business/developers"
              className="rounded-xl bg-emerald-800 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
            >
              Return to Developers Directory
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Live associated projects
  const associatedProjects = projects.filter(
    (p) => p.developerName.toLowerCase() === developer.name.toLowerCase()
  );

  const handleToggleStatus = () => {
    toggleDeveloperStatus(developer.id);
    showToast(`Developer status toggled.`);
  };

  return (
    <div className="space-y-6">
      {/* Toast */}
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
            href="/admin/business/developers"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition shadow-xs"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-slate-400">ID: {developer.id}</span>
              <span
                className={`rounded-md px-2 py-0.5 text-[10px] font-bold border ${
                  developer.status === "VERIFIED"
                    ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                    : "bg-amber-100 text-amber-800 border-amber-200"
                }`}
              >
                {developer.status}
              </span>
              <span className="rounded-md bg-purple-50 px-2 py-0.5 text-[10px] font-bold text-purple-700 border border-purple-200">
                {developer.tier || "ENTERPRISE"} Partner
              </span>
            </div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight mt-0.5">
              {developer.name}
            </h1>
            <p className="text-xs text-slate-500">{developer.legalEntityName}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleStatus}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition shadow-xs"
          >
            <ShieldCheck className="h-4 w-4 text-emerald-700" />
            <span>{developer.status === "VERIFIED" ? "Deactivate Partner" : "Activate Partner"}</span>
          </button>

          <Link
            href={`/admin/projects/add?developer=${encodeURIComponent(developer.name)}`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-900 transition shadow-xs"
          >
            <Layers className="h-4 w-4" />
            <span>Add Project Mandate</span>
          </Link>
        </div>
      </div>

      {/* KPI METRICS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Total Developments</span>
            <Building2 className="h-4 w-4 text-emerald-700" />
          </div>
          <p className="mt-2 text-2xl font-black text-slate-900">
            {associatedProjects.length > 0 ? associatedProjects.length : developer.totalProjects}
          </p>
          <span className="text-[11px] font-medium text-emerald-700">Residential & Commercial</span>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Ongoing Projects</span>
            <HardHat className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-black text-slate-900">{developer.ongoingProjects}</p>
          <span className="text-[11px] font-medium text-slate-500">Under active construction</span>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Completed Projects</span>
            <Award className="h-4 w-4 text-purple-600" />
          </div>
          <p className="mt-2 text-2xl font-black text-slate-900">{developer.completedProjects}</p>
          <span className="text-[11px] font-medium text-purple-700">Occupancy certificate delivered</span>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Established</span>
            <Calendar className="h-4 w-4 text-blue-600" />
          </div>
          <p className="mt-2 text-2xl font-black text-slate-900">{developer.establishedYear}</p>
          <span className="text-[11px] font-medium text-slate-500">Track Record in {developer.headquarters}</span>
        </div>
      </div>

      {/* 2-COLUMN DOSSIER */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT 2 COLS: Associated Projects Portfolio */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-sm text-slate-900">
                Institutional Project Portfolio ({associatedProjects.length})
              </h3>
              <Link
                href="/admin/projects"
                className="text-xs font-bold text-emerald-800 hover:underline flex items-center gap-1"
              >
                <span>View All Projects</span>
                <ExternalLink className="h-3 w-3" />
              </Link>
            </div>

            {associatedProjects.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">
                No active development projects currently linked under this corporate brand.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {associatedProjects.map((p) => (
                  <div key={p.id} className="rounded-xl border border-slate-200/80 overflow-hidden bg-white shadow-xs">
                    <img
                      src={p.image}
                      alt={p.name}
                      className="h-32 w-full object-cover"
                    />
                    <div className="p-3.5 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] font-bold text-purple-800 bg-purple-50 px-2 py-0.5 rounded border border-purple-200">
                          {p.code}
                        </span>
                        <span className="text-[10px] font-bold text-slate-500 uppercase">{p.status}</span>
                      </div>
                      <p className="font-bold text-xs text-slate-900 line-clamp-1">{p.name}</p>
                      <p className="text-xs font-black text-slate-800">{p.priceRange}</p>
                      <Link
                        href={`/admin/projects/${p.id}`}
                        className="mt-2 block text-center rounded-lg border border-slate-200 bg-slate-50 py-1.5 text-xs font-bold text-slate-700 hover:bg-emerald-800 hover:text-white transition"
                      >
                        Project Dossier
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Corporate Entity & Compliance */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4 text-xs">
            <h3 className="font-extrabold text-sm text-slate-900 border-b border-slate-100 pb-3">
              Corporate Registry & Compliance
            </h3>

            <div className="space-y-3">
              <div>
                <span className="text-slate-400 block font-semibold">Corporate RERA Registration</span>
                <span className="text-slate-900 font-mono font-bold text-xs break-all">
                  {developer.reraRegistrationNumber}
                </span>
              </div>

              <div>
                <span className="text-slate-400 block font-semibold">Registered Headquarters</span>
                <span className="text-slate-900 font-bold">{developer.headquarters}, India</span>
              </div>

              <div>
                <span className="text-slate-400 block font-semibold">Key Corporate Liaison</span>
                <span className="text-slate-900 font-bold">{developer.contactPerson}</span>
              </div>

              <div>
                <span className="text-slate-400 block font-semibold">Corporate Phone</span>
                <span className="text-slate-900 font-bold">{developer.contactPhone}</span>
              </div>

              <div>
                <span className="text-slate-400 block font-semibold">Corporate Communications</span>
                <span className="text-slate-900 font-bold">{developer.contactEmail}</span>
              </div>

              {developer.websiteUrl && (
                <div>
                  <span className="text-slate-400 block font-semibold">Official Website</span>
                  <a
                    href={developer.websiteUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-emerald-800 font-bold hover:underline flex items-center gap-1"
                  >
                    <span>{developer.websiteUrl}</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminDeveloperDossierPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-slate-400">Loading Developer Portfolio Dossier...</div>}>
      <DeveloperDossierContent />
    </Suspense>
  );
}
