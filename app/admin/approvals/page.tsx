"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useProperties } from "@/context/PropertyContext";
import { AdminProperty, ApprovalStatus } from "@/types/admin";
import { formatDate } from "@/lib/date-utils";
import {
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Eye,
  ShieldCheck,
  FileCheck,
  MapPin,
  Building2,
  X,
  MessageSquare,
  HelpCircle,
} from "lucide-react";

export default function AdminApprovalsPage() {
  const { properties, approveProperty, rejectProperty, requestCorrections } = useProperties();
  const [selectedProperty, setSelectedProperty] = useState<AdminProperty | null>(null);

  // Rejection modal
  const [rejectModalProperty, setRejectModalProperty] = useState<AdminProperty | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");

  // Correction modal
  const [correctionModalProperty, setCorrectionModalProperty] = useState<AdminProperty | null>(null);
  const [correctionNotes, setCorrectionNotes] = useState("");

  const pendingList = properties.filter(
    (p) =>
      p.approvalStatus === "PENDING" ||
      p.approvalStatus === "UNDER_REVIEW" ||
      p.approvalStatus === "NEEDS_CORRECTION"
  );

  const pastDecisions = properties.filter(
    (p) => p.approvalStatus === "APPROVED" || p.approvalStatus === "REJECTED"
  );

  const handleApprove = (id: string) => {
    approveProperty(id, "Ananya Deshmukh");
    setSelectedProperty(null);
  };

  const handleRejectSubmit = () => {
    if (!rejectModalProperty || !rejectionReason.trim()) return;
    rejectProperty(rejectModalProperty.id, rejectionReason, "Pooja Krishnan");
    setRejectModalProperty(null);
    setRejectionReason("");
  };

  const handleCorrectionSubmit = () => {
    if (!correctionModalProperty || !correctionNotes.trim()) return;
    requestCorrections(correctionModalProperty.id, correctionNotes, "Ananya Deshmukh");
    setCorrectionModalProperty(null);
    setCorrectionNotes("");
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Listing Verification & Approvals Workflow
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Conduct multi-factor compliance audits, verify 30-year encumbrances, and endorse listings for publication.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900 border border-amber-200">
            {pendingList.length} Active in Verification
          </span>
        </div>
      </div>

      {/* ACTIVE VERIFICATION QUEUE */}
      <div className="space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
          <Clock className="h-4 w-4 text-amber-600" />
          <span>Under Assessment Queue</span>
        </h2>

        {pendingList.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center">
            <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto mb-2" />
            <h3 className="text-base font-bold text-slate-800">Clear Verification Queue</h3>
            <p className="text-xs text-slate-500 mt-1">All submitted properties have been reviewed and decided.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {pendingList.map((prop) => (
              <div
                key={prop.id}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs hover:border-emerald-600/40 transition flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
              >
                {/* Left: Thumbnail & Details */}
                <div className="flex items-start gap-4">
                  <img
                    src={prop.primaryImage}
                    alt={prop.title}
                    className="h-20 w-24 rounded-xl object-cover border border-slate-200 shrink-0"
                  />
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="inline-block whitespace-nowrap rounded bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-800 border border-emerald-200 font-mono tracking-tight">
                        {prop.code}
                      </span>
                      <span className="text-xs font-bold text-slate-900 whitespace-nowrap">{prop.formattedPrice}</span>
                      <span className="rounded bg-amber-100 text-amber-900 px-2 py-0.2 text-[10px] font-bold">
                        {prop.approvalStatus.replace(/_/g, " ")}
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-slate-900 line-clamp-1">
                      {prop.title}
                    </h3>

                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      <span>{prop.location.locality}, {prop.location.city}</span>
                      <span className="mx-1">&bull;</span>
                      <span>Owner: <strong className="text-slate-700">{prop.owner.name}</strong></span>
                    </p>

                    <div className="flex items-center gap-2 mt-2 text-[11px] text-slate-500">
                      <span className="flex items-center gap-1 font-semibold text-emerald-800">
                        <FileCheck className="h-3.5 w-3.5" />
                        <span>{prop.verification.documentsSubmitted.length} Docs Submitted</span>
                      </span>
                      {prop.verification.reraId && (
                        <span className="rounded bg-slate-100 px-1.5 py-0.2 font-mono text-[10px]">
                          RERA: {prop.verification.reraId}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right: Actions */}
                <div className="flex flex-wrap items-center gap-2 self-end md:self-center shrink-0">
                  <Link
                    href={`/admin/approvals/${prop.id}`}
                    className="rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-900 hover:bg-emerald-100 flex items-center gap-1.5 transition"
                    title="Open Full Compliance Workbench"
                  >
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
                    <span>Compliance Audit</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => setSelectedProperty(prop)}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Quick Preview</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setCorrectionModalProperty(prop)}
                    className="rounded-xl border border-orange-200 bg-orange-50 px-3 py-2 text-xs font-bold text-orange-900 hover:bg-orange-100 transition"
                  >
                    Request Fixes
                  </button>

                  <button
                    type="button"
                    onClick={() => setRejectModalProperty(prop)}
                    className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-800 hover:bg-rose-100 transition"
                  >
                    Reject
                  </button>

                  <button
                    type="button"
                    onClick={() => handleApprove(prop.id)}
                    className="rounded-xl bg-emerald-800 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 shadow-sm transition"
                  >
                    Approve Listing
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* RECENTLY DECIDED LISTINGS */}
      <div className="space-y-4 pt-4">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-700" />
          <span>Recently Decided Listings ({pastDecisions.length})</span>
        </h2>

        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50/80 font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="py-3 px-4">Code</th>
                <th className="py-3 px-4">Property</th>
                <th className="py-3 px-4">Valuation</th>
                <th className="py-3 px-4">Decision</th>
                <th className="py-3 px-4">Audited By</th>
                <th className="py-3 px-4">Decision Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pastDecisions.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/60">
                  <td className="py-3 px-4 font-bold text-slate-900 whitespace-nowrap font-mono">{p.code}</td>
                  <td className="py-3 px-4 font-semibold text-slate-800">{p.title}</td>
                  <td className="py-3 px-4 font-extrabold text-slate-900">{p.formattedPrice}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-block rounded px-2 py-0.5 text-[10px] font-bold ${
                        p.approvalStatus === "APPROVED"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-rose-100 text-rose-800"
                      }`}
                    >
                      {p.approvalStatus}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-600">{p.reviewedBy || "Compliance Officer"}</td>
                  <td suppressHydrationWarning className="py-3 px-4 text-slate-400">
                    {p.reviewedAt ? formatDate(p.reviewedAt) : "Historical"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* AUDIT DOSSIER MODAL */}
      {selectedProperty && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-2xl rounded-3xl bg-white p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <span className="rounded bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-800 border border-emerald-200">
                  {selectedProperty.code}
                </span>
                <h3 className="text-base font-bold text-slate-900 mt-1">{selectedProperty.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProperty(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="py-4 space-y-4">
              <img
                src={selectedProperty.primaryImage}
                alt={selectedProperty.title}
                className="h-52 w-full rounded-xl object-cover"
              />

              <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-950 flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-emerald-800" />
                  <span>Mandatory Documents Audit</span>
                </h4>
                <ul className="text-xs space-y-1 text-slate-700">
                  {selectedProperty.verification.documentsSubmitted.map((doc, idx) => (
                    <li key={idx} className="flex items-center gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
                      <span>{doc}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
                <p className="font-bold text-slate-800 mb-1">Owner Contact Mandate:</p>
                <p>{selectedProperty.owner.name} ({selectedProperty.owner.type}) &bull; {selectedProperty.owner.phone}</p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t pt-3">
              <button
                type="button"
                onClick={() => setSelectedProperty(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Close Audit
              </button>
              <button
                type="button"
                onClick={() => handleApprove(selectedProperty.id)}
                className="rounded-xl bg-emerald-800 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
              >
                Endorse & Approve
              </button>
            </div>
          </div>
        </div>
      )}

      {/* REJECTION REASON MODAL */}
      {rejectModalProperty && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900 mb-2">
              Reject Listing: {rejectModalProperty.code}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              A mandatory regulatory or compliance rejection justification is required for the audit record.
            </p>
            <textarea
              rows={3}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="e.g. Discrepancy in Khata certification, missing DTCP approval, or incorrect pricing claims..."
              className="w-full rounded-xl border border-slate-200 p-2.5 text-xs font-medium text-slate-900 focus:border-rose-600 focus:outline-none mb-4"
            />
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setRejectModalProperty(null);
                  setRejectionReason("");
                }}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!rejectionReason.trim()}
                onClick={handleRejectSubmit}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-50"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* REQUEST CORRECTIONS MODAL */}
      {correctionModalProperty && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900 mb-2">
              Request Corrections: {correctionModalProperty.code}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Specify what the owner or broker needs to amend or re-upload before this listing can be approved.
            </p>
            <textarea
              rows={3}
              value={correctionNotes}
              onChange={(e) => setCorrectionNotes(e.target.value)}
              placeholder="e.g. Please upload latest property tax receipt and high-resolution floor plan..."
              className="w-full rounded-xl border border-slate-200 p-2.5 text-xs font-medium text-slate-900 focus:border-orange-600 focus:outline-none mb-4"
            />
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setCorrectionModalProperty(null);
                  setCorrectionNotes("");
                }}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!correctionNotes.trim()}
                onClick={handleCorrectionSubmit}
                className="rounded-xl bg-orange-600 px-4 py-2 text-xs font-bold text-white hover:bg-orange-700 disabled:opacity-50"
              >
                Send Correction Request
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
