"use client";

import React, { useState, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAdminStore } from "@/context/AdminContext";
import { LeadStatus, LeadPriority } from "@/types/admin";
import { formatDateTime } from "@/lib/date-utils";
import {
  MessageSquare,
  ArrowLeft,
  Phone,
  Mail,
  User,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  Building2,
  Layers,
  Send,
  Plus,
  ChevronRight,
  ShieldCheck,
  UserCheck,
  FileText,
  Tag,
  Check,
  MapPin,
  IndianRupee,
} from "lucide-react";

function EnquiryDossierContent() {
  const params = useParams();
  const router = useRouter();
  const {
    getEnquiryById,
    updateEnquiryStatus,
    assignAgentToEnquiry,
    addEnquiryNote,
    agents,
  } = useAdminStore();

  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const enquiry = getEnquiryById(id || "");

  const [notification, setNotification] = useState<string | null>(null);
  const [newNote, setNewNote] = useState("");
  const [selectedAgentId, setSelectedAgentId] = useState("");
  const [followupDate, setFollowupDate] = useState("");
  const [followupTime, setFollowupTime] = useState("");
  const [followupModalOpen, setFollowupModalOpen] = useState(false);

  const showToast = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  if (!enquiry) {
    return (
      <div className="mx-auto max-w-xl py-16 text-center">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <MessageSquare className="h-12 w-12 text-slate-300 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-slate-800">Lead Record Not Found</h2>
          <p className="text-xs text-slate-500 mt-1">
            No enquiry matching identifier &ldquo;{id}&rdquo; was found in the CRM pipeline.
          </p>
          <div className="mt-6">
            <Link
              href="/admin/enquiries"
              className="rounded-xl bg-emerald-800 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
            >
              Return to Enquiries CRM
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const stages: { key: LeadStatus; label: string }[] = [
    { key: "NEW", label: "1. New Intake" },
    { key: "CONTACTED", label: "2. Contacted" },
    { key: "SITE_VISIT_SCHEDULED", label: "3. Site Visit" },
    { key: "NEGOTIATION", label: "4. Negotiation" },
    { key: "CLOSED_WON", label: "5. Closed / Acquired" },
  ];

  const handleStageChange = (newStatus: LeadStatus) => {
    updateEnquiryStatus(enquiry.id, newStatus);
    showToast(`Lead stage updated to ${newStatus}`);
  };

  const handleAssignAgent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAgentId) return;
    const agent = agents.find((a) => a.id === selectedAgentId);
    if (agent) {
      assignAgentToEnquiry(enquiry.id, agent.id, agent.name);
      showToast(`Lead assigned to ${agent.name}`);
    }
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    addEnquiryNote(enquiry.id, newNote.trim(), "Ananya Deshmukh (CRM Lead)");
    setNewNote("");
    showToast("Internal note logged.");
  };

  const handleScheduleFollowup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!followupDate) return;
    addEnquiryNote(
      enquiry.id,
      `Scheduled client follow-up call on ${followupDate} at ${followupTime || "11:00 AM"}.`,
      "System Reminder"
    );
    setFollowupModalOpen(false);
    showToast("Follow-up reminder set.");
  };

  const getPriorityBadge = (p: LeadPriority) => {
    switch (p) {
      case "HIGH":
        return "bg-rose-100 text-rose-800 border-rose-200";
      case "MEDIUM":
        return "bg-amber-100 text-amber-800 border-amber-200";
      default:
        return "bg-slate-100 text-slate-800 border-slate-200";
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* TOAST */}
      {notification && (
        <div className="fixed top-6 right-6 z-50 flex items-center gap-2.5 rounded-2xl bg-emerald-900 text-white px-5 py-3.5 shadow-2xl border border-emerald-700 animate-in fade-in">
          <CheckCircle2 className="h-5 w-5 text-emerald-300 shrink-0" />
          <p className="text-xs font-bold">{notification}</p>
        </div>
      )}

      {/* HEADER & TOP ACTIONS */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/enquiries"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
            title="Return to Enquiries"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-800 border border-emerald-200 font-mono">
                {enquiry.referenceNumber}
              </span>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                {enquiry.customerName}
              </h1>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold border ${getPriorityBadge(
                  enquiry.priority
                )}`}
              >
                {enquiry.priority} Priority
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Category: <strong className="text-slate-700">{enquiry.enquiryType}</strong> &bull; Received <span suppressHydrationWarning>{formatDateTime(enquiry.createdAt)}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFollowupModalOpen(true)}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition shadow-xs"
          >
            <Calendar className="h-4 w-4 text-slate-500" />
            <span>Schedule Follow-up</span>
          </button>

          <a
            href={`tel:${enquiry.customerPhone}`}
            className="flex items-center gap-1.5 rounded-xl bg-emerald-800 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition shadow-md"
          >
            <Phone className="h-4 w-4" />
            <span>Call Customer</span>
          </a>
        </div>
      </div>

      {/* PIPELINE STAGE STEPPER */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-xs">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-3">
          Deal Progression Stage
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {stages.map((st) => {
            const isCurrent = enquiry.status === st.key;
            return (
              <button
                key={st.key}
                type="button"
                onClick={() => handleStageChange(st.key)}
                className={`flex items-center justify-center p-2.5 rounded-xl text-xs font-bold transition text-center ${
                  isCurrent
                    ? "bg-emerald-800 text-white shadow-sm ring-2 ring-emerald-500/20"
                    : "bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-200/60"
                }`}
              >
                <span>{st.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TWO COLUMN CRM DETAILS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT 2 COLS: CUSTOMER PROFILE & TIMELINE */}
        <div className="lg:col-span-2 space-y-6">
          {/* INQUIRED ASSET CARD */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-3">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
              Interested Real Estate Asset
            </h3>

            {enquiry.propertyCode ? (
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="font-mono text-xs font-bold text-emerald-800 block">
                      {enquiry.propertyCode}
                    </span>
                    <h4 className="text-xs font-bold text-slate-900 line-clamp-1">
                      {enquiry.propertyTitle || "Exclusive Mandate"}
                    </h4>
                  </div>
                </div>

                <Link
                  href={`/admin/properties`}
                  className="rounded-lg bg-emerald-800 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  View Property
                </Link>
              </div>
            ) : enquiry.projectName ? (
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-purple-50/60 border border-purple-100">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-100 text-purple-900">
                    <Layers className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-purple-700 block">
                      Master Township Development
                    </span>
                    <h4 className="text-xs font-bold text-slate-900">{enquiry.projectName}</h4>
                  </div>
                </div>

                <Link
                  href={`/admin/projects`}
                  className="rounded-lg bg-purple-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-purple-800"
                >
                  View Project
                </Link>
              </div>
            ) : (
              <p className="text-xs text-slate-500">General Consultation Mandate</p>
            )}

            <div className="rounded-xl bg-slate-50/80 p-3.5 border border-slate-100 text-xs text-slate-600">
              <span className="text-slate-400 font-bold block mb-1">Customer Inquiry Message:</span>
              <p className="leading-relaxed italic">&ldquo;{enquiry.message}&rdquo;</p>
            </div>
          </div>

          {/* CRM COMMUNICATION LOG & NOTES */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-emerald-800" />
                <h3 className="text-sm font-bold text-slate-900">Communication Log & Internal Notes</h3>
              </div>
              <span className="text-xs text-slate-400">{enquiry.notes.length} log entries</span>
            </div>

            <div className="space-y-3">
              {enquiry.notes.map((n) => (
                <div key={n.id} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 text-xs space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <strong className="text-slate-800">{n.author}</strong>
                    <span suppressHydrationWarning className="text-slate-400">{formatDateTime(n.timestamp)}</span>
                  </div>
                  <p className="text-slate-600 leading-relaxed">{n.note}</p>
                </div>
              ))}
            </div>

            {/* ADD NOTE FORM */}
            <form onSubmit={handleAddNote} className="flex gap-2 pt-2 border-t border-slate-100">
              <input
                type="text"
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Log customer call summary, site visit details, or transaction offer..."
                className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-900 focus:border-emerald-700 focus:outline-none"
              />
              <button
                type="submit"
                className="flex items-center gap-1.5 rounded-xl bg-emerald-800 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Log Note</span>
              </button>
            </form>
          </div>
        </div>

        {/* RIGHT 1 COL: CUSTOMER CARD & AGENT ASSIGNMENT */}
        <div className="space-y-6">
          {/* CUSTOMER CONTACT CARD */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4 text-xs">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
              Client Contact Information
            </h3>

            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700 font-bold">
                  {enquiry.customerName.charAt(0)}
                </div>
                <div>
                  <p className="font-bold text-slate-900 text-sm">{enquiry.customerName}</p>
                  <span className="text-slate-400 text-[11px]">Verified Buyer Lead</span>
                </div>
              </div>

              <div className="pt-2 space-y-2 border-t border-slate-100">
                <div className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  <a href={`tel:${enquiry.customerPhone}`} className="text-emerald-800 font-semibold hover:underline">
                    {enquiry.customerPhone}
                  </a>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  <a href={`mailto:${enquiry.customerEmail}`} className="text-slate-700 hover:underline">
                    {enquiry.customerEmail}
                  </a>
                </div>
                {enquiry.preferredCity && (
                  <div className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span className="text-slate-700">{enquiry.preferredCity}</span>
                  </div>
                )}
                {enquiry.budgetRange && (
                  <div className="flex items-center gap-2">
                    <IndianRupee className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span className="text-slate-700 font-bold">Budget: {enquiry.budgetRange}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ASSIGNED RELATIONSHIP MANAGER */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="text-sm font-bold text-slate-900">Assigned Broker / Agent</h3>
              {enquiry.assignedAgentName && (
                <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                  Assigned
                </span>
              )}
            </div>

            {enquiry.assignedAgentName ? (
              <div className="rounded-xl bg-slate-50 border border-slate-100 p-3 space-y-1">
                <p className="font-bold text-slate-900 text-sm">{enquiry.assignedAgentName}</p>
                <p className="text-slate-400 text-[11px]">Primary Client Relationship Manager</p>
              </div>
            ) : (
              <p className="text-amber-800 bg-amber-50 p-2.5 rounded-xl border border-amber-200 text-xs">
                No broker currently assigned to this lead.
              </p>
            )}

            <form onSubmit={handleAssignAgent} className="space-y-2 pt-2">
              <label className="block text-[11px] font-bold text-slate-700">
                Reassign to Certified Agent:
              </label>
              <select
                value={selectedAgentId}
                onChange={(e) => setSelectedAgentId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-emerald-700 focus:outline-none"
              >
                <option value="">Select Agent from Directory...</option>
                {agents.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name} ({a.operatingCities.join(", ")})
                  </option>
                ))}
              </select>
              <button
                type="submit"
                disabled={!selectedAgentId}
                className="w-full rounded-xl bg-slate-900 py-2 text-xs font-bold text-white hover:bg-slate-800 transition disabled:opacity-50"
              >
                Confirm Agent Assignment
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* SCHEDULE FOLLOWUP MODAL */}
      {followupModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center gap-3 text-emerald-800 mb-3">
              <Calendar className="h-6 w-6" />
              <h3 className="text-base font-bold text-slate-900">Schedule Client Follow-up</h3>
            </div>
            <form onSubmit={handleScheduleFollowup} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Follow-up Date</label>
                <input
                  type="date"
                  value={followupDate}
                  onChange={(e) => setFollowupDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 p-2 text-xs text-slate-900 focus:outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Preferred Time</label>
                <input
                  type="time"
                  value={followupTime}
                  onChange={(e) => setFollowupTime(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 p-2 text-xs text-slate-900 focus:outline-none"
                />
              </div>
              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setFollowupModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-800 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  Save Reminder
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminEnquiryDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-64 items-center justify-center text-xs text-slate-500">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-emerald-800 border-t-transparent mr-2" />
          <span>Loading CRM lead dossier...</span>
        </div>
      }
    >
      <EnquiryDossierContent />
    </Suspense>
  );
}
