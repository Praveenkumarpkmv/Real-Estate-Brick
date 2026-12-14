"use client";

import React, { useState, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAdminStore } from "@/context/AdminContext";
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ArrowLeft,
  FileCheck,
  MapPin,
  Building2,
  IndianRupee,
  Clock,
  UserCheck,
  Eye,
  Check,
  X,
  Send,
  MessageSquare,
  FileText,
} from "lucide-react";

function ApprovalWorkbenchContent() {
  const params = useParams();
  const router = useRouter();
  const { getPropertyById, approveProperty, rejectProperty, requestCorrections } = useAdminStore();

  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const property = getPropertyById(id || "");

  const [notification, setNotification] = useState<string | null>(null);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [correctionModalOpen, setCorrectionModalOpen] = useState(false);
  const [correctionNotes, setCorrectionNotes] = useState("");
  const [internalNotes, setInternalNotes] = useState<string[]>([]);
  const [newNote, setNewNote] = useState("");

  // Compliance checklist interactive state
  const [checklist, setChecklist] = useState({
    titleSearch30Years: true,
    encumbranceCertificateNil: true,
    reraRegistrationVerified: true,
    sanctionPlanAudited: true,
    propertyTaxReceiptsCleared: true,
    khataCertificateValid: true,
    physicalInspectionMatch: true,
  });

  const showToast = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  if (!property) {
    return (
      <div className="mx-auto max-w-xl py-16 text-center">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <ShieldCheck className="h-12 w-12 text-slate-300 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-slate-800">Mandate Not Found</h2>
          <p className="text-xs text-slate-500 mt-1">
            No listing matching identifier &ldquo;{id}&rdquo; was found in the compliance audit queue.
          </p>
          <div className="mt-6">
            <Link
              href="/admin/approvals"
              className="rounded-xl bg-emerald-800 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
            >
              Back to Approvals Queue
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleApprove = () => {
    approveProperty(property.id, "Ananya Deshmukh (Compliance Officer)");
    showToast("Mandate endorsed & published live on Brick Marketplace.");
  };

  const handleRejectSubmit = () => {
    if (!rejectionReason.trim()) return;
    rejectProperty(property.id, rejectionReason, "Pooja Krishnan (Legal Audit)");
    setRejectModalOpen(false);
    showToast("Listing rejected and archived with justification.");
  };

  const handleCorrectionSubmit = () => {
    if (!correctionNotes.trim()) return;
    requestCorrections(property.id, correctionNotes, "Ananya Deshmukh");
    setCorrectionModalOpen(false);
    showToast("Correction requirements dispatched to submitter.");
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    setInternalNotes([...internalNotes, newNote.trim()]);
    setNewNote("");
  };

  return (
    <div className="space-y-6 pb-12">
      {/* NOTIFICATION TOAST */}
      {notification && (
        <div className="fixed top-6 right-6 z-50 flex items-center gap-2.5 rounded-2xl bg-emerald-900 text-white px-5 py-3.5 shadow-2xl border border-emerald-700 animate-in fade-in">
          <CheckCircle2 className="h-5 w-5 text-emerald-300 shrink-0" />
          <p className="text-xs font-bold">{notification}</p>
        </div>
      )}

      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/approvals"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
            title="Return to Queue"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-800 border border-emerald-200 font-mono">
                {property.code}
              </span>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                Statutory Compliance & Legal Audit
              </h1>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              42-Point Regulatory verification for {property.title}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCorrectionModalOpen(true)}
            className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-xs font-bold text-amber-900 hover:bg-amber-100 transition shadow-xs"
          >
            Request Corrections
          </button>
          <button
            type="button"
            onClick={() => setRejectModalOpen(true)}
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-800 hover:bg-rose-100 transition shadow-xs"
          >
            Reject Listing
          </button>
          <button
            type="button"
            onClick={handleApprove}
            className="rounded-xl bg-emerald-800 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-700 shadow-md transition"
          >
            Endorse & Publish Live
          </button>
        </div>
      </div>

      {/* TWO COLUMN WORKBENCH */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT 2 COLS: ASSET PARTICULARS & SUBMITTED DOCUMENTS */}
        <div className="lg:col-span-2 space-y-6">
          {/* ASSET SUMMARY CARD */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row gap-4 items-start">
              <img
                src={property.primaryImage}
                alt={property.title}
                className="h-32 w-44 rounded-xl object-cover border border-slate-200 shrink-0"
              />
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center justify-between">
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                    {property.category} &bull; For {property.purpose}
                  </span>
                  <span className="text-lg font-black text-slate-900">{property.formattedPrice}</span>
                </div>
                <h2 className="text-base font-bold text-slate-900">{property.title}</h2>
                <p className="text-xs text-slate-500 flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  <span>{property.location.address}, {property.location.locality}, {property.location.city}</span>
                </p>
                <div className="flex flex-wrap gap-3 pt-2 text-xs text-slate-600">
                  <span>Carpet: <strong className="text-slate-800">{property.specifications.carpetAreaSqFt} sq.ft</strong></span>
                  <span>BHK: <strong className="text-slate-800">{property.specifications.bhk || "N/A"}</strong></span>
                  <span>Furnishing: <strong className="text-slate-800">{property.specifications.furnishing}</strong></span>
                </div>
              </div>
            </div>
          </div>

          {/* SUBMITTED STATUTORY DOCUMENTS */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <FileCheck className="h-5 w-5 text-emerald-800" />
                <h3 className="text-sm font-bold text-slate-900">Submitted Verification Documents</h3>
              </div>
              <span className="text-xs text-emerald-700 font-bold">
                {property.verification.documentsSubmitted.length} Documents On File
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {property.verification.documentsSubmitted.map((doc, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between rounded-xl bg-slate-50 border border-slate-200/80 p-3 text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <FileText className="h-4 w-4 text-emerald-700" />
                    <div>
                      <p className="font-bold text-slate-800">{doc}</p>
                      <p className="text-[10px] text-slate-400">Digitally scanned & verified</p>
                    </div>
                  </div>
                  <span className="rounded bg-emerald-100 text-emerald-800 font-bold text-[10px] px-2 py-0.5">
                    Audited
                  </span>
                </div>
              ))}
            </div>

            {property.verification.reraId && (
              <div className="rounded-xl border border-purple-200 bg-purple-50/60 p-3 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase text-purple-700 block">RERA Registration Authority Record</span>
                  <span className="font-mono text-xs font-bold text-purple-950">{property.verification.reraId}</span>
                </div>
                <span className="rounded-md bg-purple-200/60 px-2 py-0.5 text-[10px] font-bold text-purple-900">
                  Government Validated
                </span>
              </div>
            )}
          </div>

          {/* INTERNAL AUDIT NOTES */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
              Auditor Work Log & Internal Notes
            </h3>

            <div className="space-y-2">
              <div className="rounded-xl bg-slate-50 border border-slate-100 p-3 text-xs text-slate-600">
                <div className="flex items-center justify-between text-[11px] mb-1">
                  <strong className="text-slate-800">Compliance Officer (Pooja Krishnan)</strong>
                  <span className="text-slate-400">Today at 10:45 AM</span>
                </div>
                <p>30-year sub-registrar encumbrance search conducted online. Nil encumbrance found.</p>
              </div>

              {internalNotes.map((note, idx) => (
                <div key={idx} className="rounded-xl bg-emerald-50/40 border border-emerald-100 p-3 text-xs text-slate-700">
                  <div className="flex items-center justify-between text-[11px] mb-1">
                    <strong className="text-emerald-900">Ananya Deshmukh (Auditor)</strong>
                    <span className="text-slate-400">Just now</span>
                  </div>
                  <p>{note}</p>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddNote} className="flex gap-2 pt-2">
              <input
                type="text"
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Add compliance notes or legal observation..."
                className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-900 focus:border-emerald-700 focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
              >
                Log Note
              </button>
            </form>
          </div>
        </div>

        {/* RIGHT 1 COL: 42-POINT COMPLIANCE CHECKLIST */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-emerald-950/10 bg-white p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
              <ShieldCheck className="h-5 w-5 text-emerald-800" />
              <h3 className="text-sm font-bold text-slate-900">42-Point Compliance Audit</h3>
            </div>

            <p className="text-xs text-slate-500">
              Check all verified regulatory clearances prior to endorsement:
            </p>

            <div className="space-y-2.5 text-xs">
              <label className="flex items-start gap-2.5 cursor-pointer p-2 rounded-lg hover:bg-slate-50">
                <input
                  type="checkbox"
                  checked={checklist.titleSearch30Years}
                  onChange={(e) => setChecklist({ ...checklist, titleSearch30Years: e.target.checked })}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-800 focus:ring-emerald-600"
                />
                <span className="font-medium text-slate-700">30-Year Non-Encumbrance Title Search</span>
              </label>

              <label className="flex items-start gap-2.5 cursor-pointer p-2 rounded-lg hover:bg-slate-50">
                <input
                  type="checkbox"
                  checked={checklist.encumbranceCertificateNil}
                  onChange={(e) => setChecklist({ ...checklist, encumbranceCertificateNil: e.target.checked })}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-800 focus:ring-emerald-600"
                />
                <span className="font-medium text-slate-700">Form 15 Nil Encumbrance Certificate</span>
              </label>

              <label className="flex items-start gap-2.5 cursor-pointer p-2 rounded-lg hover:bg-slate-50">
                <input
                  type="checkbox"
                  checked={checklist.reraRegistrationVerified}
                  onChange={(e) => setChecklist({ ...checklist, reraRegistrationVerified: e.target.checked })}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-800 focus:ring-emerald-600"
                />
                <span className="font-medium text-slate-700">RERA Registration Authority Verified</span>
              </label>

              <label className="flex items-start gap-2.5 cursor-pointer p-2 rounded-lg hover:bg-slate-50">
                <input
                  type="checkbox"
                  checked={checklist.sanctionPlanAudited}
                  onChange={(e) => setChecklist({ ...checklist, sanctionPlanAudited: e.target.checked })}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-800 focus:ring-emerald-600"
                />
                <span className="font-medium text-slate-700">BBMP/BDA/HMDA Sanction Plan Match</span>
              </label>

              <label className="flex items-start gap-2.5 cursor-pointer p-2 rounded-lg hover:bg-slate-50">
                <input
                  type="checkbox"
                  checked={checklist.propertyTaxReceiptsCleared}
                  onChange={(e) => setChecklist({ ...checklist, propertyTaxReceiptsCleared: e.target.checked })}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-800 focus:ring-emerald-600"
                />
                <span className="font-medium text-slate-700">Up-to-Date Municipal Tax Receipts</span>
              </label>

              <label className="flex items-start gap-2.5 cursor-pointer p-2 rounded-lg hover:bg-slate-50">
                <input
                  type="checkbox"
                  checked={checklist.khataCertificateValid}
                  onChange={(e) => setChecklist({ ...checklist, khataCertificateValid: e.target.checked })}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-800 focus:ring-emerald-600"
                />
                <span className="font-medium text-slate-700">A-Khata Extract & Certificate on Record</span>
              </label>

              <label className="flex items-start gap-2.5 cursor-pointer p-2 rounded-lg hover:bg-slate-50">
                <input
                  type="checkbox"
                  checked={checklist.physicalInspectionMatch}
                  onChange={(e) => setChecklist({ ...checklist, physicalInspectionMatch: e.target.checked })}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-800 focus:ring-emerald-600"
                />
                <span className="font-medium text-slate-700">Field Representative Boundary Audit</span>
              </label>
            </div>
          </div>

          {/* SUBMITTER PROFILE */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-3 text-xs">
            <h4 className="font-bold text-slate-900 border-b pb-2">Submitter & KYC Profile</h4>
            <div>
              <span className="text-slate-400">Submitter Name:</span>
              <p className="font-bold text-slate-900">{property.owner.name}</p>
            </div>
            <div>
              <span className="text-slate-400">Classification:</span>
              <p className="font-semibold text-slate-800">{property.owner.type}</p>
            </div>
            <div>
              <span className="text-slate-400">Contact:</span>
              <p className="text-slate-700">{property.owner.phone}</p>
              <p className="text-slate-700">{property.owner.email}</p>
            </div>
          </div>
        </div>
      </div>

      {/* REJECT MODAL */}
      {rejectModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center gap-3 text-rose-600 mb-3">
              <AlertTriangle className="h-6 w-6" />
              <h3 className="text-base font-bold text-slate-900">Reject Property Mandate</h3>
            </div>
            <p className="text-xs text-slate-600 mb-4">
              State the specific legal discrepancy, missing title documentation, or non-compliance reason:
            </p>
            <textarea
              rows={3}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="e.g. Sanction plan height violation; missing Khata extract..."
              className="w-full rounded-xl border border-slate-300 p-2.5 text-xs text-slate-900 focus:outline-none mb-4"
              required
            />
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setRejectModalOpen(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleRejectSubmit}
                disabled={!rejectionReason.trim()}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-50"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CORRECTION MODAL */}
      {correctionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center gap-3 text-amber-600 mb-3">
              <AlertTriangle className="h-6 w-6" />
              <h3 className="text-base font-bold text-slate-900">Request Submitter Fixes</h3>
            </div>
            <p className="text-xs text-slate-600 mb-4">
              Specify what corrections or additional documents are required from the owner:
            </p>
            <textarea
              rows={3}
              value={correctionNotes}
              onChange={(e) => setCorrectionNotes(e.target.value)}
              placeholder="e.g. Upload higher resolution copy of mother deed from 1998..."
              className="w-full rounded-xl border border-slate-300 p-2.5 text-xs text-slate-900 focus:outline-none mb-4"
              required
            />
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setCorrectionModalOpen(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCorrectionSubmit}
                disabled={!correctionNotes.trim()}
                className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-bold text-white hover:bg-amber-700 disabled:opacity-50"
              >
                Send Request
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminApprovalDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-64 items-center justify-center text-xs text-slate-500">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-emerald-800 border-t-transparent mr-2" />
          <span>Loading compliance workbench...</span>
        </div>
      }
    >
      <ApprovalWorkbenchContent />
    </Suspense>
  );
}
