"use client";

import React, { useState, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAdminStore } from "@/context/AdminContext";
import {
  Layers,
  Building,
  MapPin,
  Calendar,
  IndianRupee,
  ShieldCheck,
  CheckCircle2,
  Clock,
  ArrowLeft,
  Edit,
  Trash2,
  ExternalLink,
  Users,
  FileText,
  Sparkles,
  Phone,
  Mail,
  AlertTriangle,
  ChevronRight,
  Maximize2,
  Check,
} from "lucide-react";

function ProjectDossierContent() {
  const params = useParams();
  const router = useRouter();
  const { getProjectById, deleteProject, toggleProjectPublish, enquiries } = useAdminStore();

  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const project = getProjectById(id || "");

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  if (!project) {
    return (
      <div className="mx-auto max-w-xl py-16 text-center">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <Layers className="h-12 w-12 text-slate-300 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-slate-800">Project Not Found</h2>
          <p className="text-xs text-slate-500 mt-1">
            No development project matching identifier &ldquo;{id}&rdquo; was found.
          </p>
          <div className="mt-6">
            <Link
              href="/admin/projects"
              className="rounded-xl bg-emerald-800 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
            >
              Return to Projects Directory
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const allImages = project.gallery && project.gallery.length > 0 ? project.gallery : [project.image];
  const projectLeads = enquiries.filter(
    (e) => e.projectId === project.id || (e.projectName && e.projectName.toLowerCase() === project.name.toLowerCase())
  );

  const handleDelete = () => {
    deleteProject(project.id);
    setDeleteModalOpen(false);
    router.push("/admin/projects");
  };

  return (
    <div className="space-y-6 pb-12">
      {/* TOP BREADCRUMB & ACTIONS */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Link
            href="/admin/projects"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
            title="Return to Projects Directory"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-purple-50 px-2 py-0.5 text-xs font-bold text-purple-900 border border-purple-200 font-mono">
                {project.code}
              </span>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                {project.name}
              </h1>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Developed by <strong className="text-slate-700">{project.developerName}</strong> &bull; {project.location.locality}, {project.location.city}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={`/admin/projects/${project.id}/edit`}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition shadow-xs"
          >
            <Edit className="h-4 w-4 text-slate-500" />
            <span>Edit Project</span>
          </Link>

          <button
            type="button"
            onClick={() => toggleProjectPublish(project.id)}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold transition shadow-xs ${
              project.published
                ? "bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            {project.published ? "Live Published" : "Unlisted Draft"}
          </button>

          <button
            type="button"
            onClick={() => setDeleteModalOpen(true)}
            className="rounded-xl border border-rose-200 p-2 text-rose-600 hover:bg-rose-50 transition"
            title="Delete Project"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* KPI METRIC CARDS */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Inventory Status</p>
          <p className="text-xl font-black text-slate-900 mt-1">{project.availableUnits} / {project.totalUnits}</p>
          <span className="text-[10px] font-semibold text-emerald-700">Units Available</span>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Pricing Structure</p>
          <p className="text-xl font-black text-slate-900 mt-1">{project.startingPrice}</p>
          <span className="text-[10px] font-semibold text-slate-500">{project.priceRange}</span>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Delivery Timeline</p>
          <p className="text-xl font-black text-slate-900 mt-1">{project.expectedCompletion}</p>
          <span className="text-[10px] font-semibold text-purple-700">Launched {project.launchDate}</span>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Enquiries</p>
          <p className="text-xl font-black text-purple-700 mt-1">{projectLeads.length}</p>
          <span className="text-[10px] font-semibold text-purple-600">Active Investor Leads</span>
        </div>
      </div>

      {/* TWO COLUMN DOSSIER LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT 2 COLS: GALLERY & SPECS */}
        <div className="lg:col-span-2 space-y-6">
          {/* GALLERY */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4">
            <div className="relative h-80 sm:h-96 w-full overflow-hidden rounded-xl bg-slate-100 border border-slate-200">
              <img
                src={allImages[activeImageIndex] || project.image}
                alt={project.name}
                className="h-full w-full object-cover"
              />
              <span className="absolute top-3 left-3 rounded-md bg-black/60 px-2.5 py-1 text-xs font-bold text-white backdrop-blur-md">
                Photo {activeImageIndex + 1} of {allImages.length}
              </span>
              <span className="absolute bottom-3 left-3 rounded-md bg-emerald-950/80 px-2.5 py-1 text-xs font-bold text-emerald-300">
                {project.category}
              </span>
            </div>

            {allImages.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto pb-1">
                {allImages.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    className={`relative h-16 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                      activeImageIndex === idx ? "border-emerald-700 ring-2 ring-emerald-500/20" : "border-slate-200 opacity-60 hover:opacity-100"
                    }`}
                  >
                    <img src={img} alt={`View ${idx + 1}`} className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* OVERVIEW & ARCHITECTURAL WRITE-UP */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-3">
            <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-2">
              Master Development Overview
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {project.description}
            </p>
          </div>

          {/* AMENITIES CHECKLIST */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-3">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
              <Sparkles className="h-4 w-4 text-emerald-800" />
              <h2 className="text-base font-bold text-slate-900">Curated Amenities & Infrastructure</h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1">
              {project.amenities.map((amenity, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2 rounded-xl bg-slate-50 border border-slate-100 p-2.5 text-xs text-slate-700 font-medium"
                >
                  <Check className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
                  <span>{amenity}</span>
                </div>
              ))}
            </div>
          </div>

          {/* PROJECT ENQUIRIES CRM */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-emerald-800" />
                <h2 className="text-base font-bold text-slate-900">Project Leads & Enquiries</h2>
              </div>
              <span className="text-xs text-slate-400 font-medium">{projectLeads.length} leads logged</span>
            </div>

            {projectLeads.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">No client enquiries registered for this project yet.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {projectLeads.map((lead) => (
                  <div key={lead.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                    <div>
                      <p className="font-bold text-slate-900">{lead.customerName}</p>
                      <p className="text-slate-400 text-[11px]">{lead.customerPhone} &bull; {lead.customerEmail}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                        {lead.status}
                      </span>
                      <Link
                        href={`/admin/enquiries/${lead.id}`}
                        className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                      >
                        View CRM
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT 1 COL: DEVELOPER & RERA COMPLIANCE */}
        <div className="space-y-6">
          {/* DEVELOPER PROFILE */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
              <Building className="h-4 w-4 text-emerald-800" />
              <h2 className="text-sm font-bold text-slate-900">Developer Partner</h2>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <p className="text-slate-400 font-medium">Developer Brand</p>
                <p className="font-bold text-slate-900 text-sm">{project.developerName}</p>
              </div>

              <div>
                <p className="text-slate-400 font-medium">Operating City</p>
                <p className="font-semibold text-slate-800">{project.location.city}, {project.location.state}</p>
              </div>

              <div className="pt-2">
                <Link
                  href="/admin/developers"
                  className="w-full flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
                >
                  <span>View Developer Portfolio</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* RERA STATUTORY AUDIT */}
          <div className="rounded-2xl border border-emerald-900/10 bg-emerald-50/40 p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-emerald-900/10 pb-2">
              <ShieldCheck className="h-4 w-4 text-emerald-800" />
              <h2 className="text-sm font-bold text-emerald-950">RERA Statutory Clearance</h2>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <span className="text-slate-400 block font-medium">RERA Sanction Registration:</span>
                <span className="font-mono font-bold text-slate-900 text-xs block mt-0.5 break-all">
                  {project.reraId}
                </span>
              </div>

              <div className="rounded-xl bg-white border border-emerald-200/60 p-3 text-[11px] text-slate-600 space-y-2">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />
                  <span>Sanction Plan Verified by Competent Authority</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />
                  <span>Title Deeds & Non-Agricultural Sanctions Clear</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />
                  <span>RERA Escrow Account Active</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* DELETE CONFIRMATION MODAL */}
      {deleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center gap-3 text-rose-600 mb-3">
              <AlertTriangle className="h-6 w-6" />
              <h3 className="text-base font-bold text-slate-900">Confirm Project Deletion</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed mb-6">
              Are you sure you want to permanently remove <strong className="text-slate-900">{project.name}</strong> ({project.code})?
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
                Delete Project
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminProjectDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-64 items-center justify-center text-xs text-slate-500">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-emerald-800 border-t-transparent mr-2" />
          <span>Loading project dossier...</span>
        </div>
      }
    >
      <ProjectDossierContent />
    </Suspense>
  );
}
