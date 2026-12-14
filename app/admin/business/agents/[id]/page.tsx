"use client";

import React, { useState, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAdminStore } from "@/context/AdminContext";
import {
  BadgeCheck,
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  Star,
  Building2,
  Calendar,
  ShieldCheck,
  Award,
  ExternalLink,
  MessageSquare,
  CheckCircle2,
  Clock,
  Briefcase,
} from "lucide-react";

function AgentDossierContent() {
  const params = useParams();
  const router = useRouter();
  const {
    getAgentById,
    updateAgent,
    toggleAgentStatus,
    properties,
    enquiries,
  } = useAdminStore();

  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const agent = getAgentById(id || "");

  const [notification, setNotification] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  if (!agent) {
    return (
      <div className="mx-auto max-w-xl py-16 text-center">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <BadgeCheck className="h-12 w-12 text-slate-300 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-slate-800">Agent Record Not Found</h2>
          <p className="text-xs text-slate-500 mt-1">
            No broker profile matching identifier &ldquo;{id}&rdquo; was found in the network registry.
          </p>
          <div className="mt-6">
            <Link
              href="/admin/business/agents"
              className="rounded-xl bg-emerald-800 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
            >
              Return to Agents Directory
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Live assigned properties
  const assignedProperties = properties.filter((p) => p.assignedAgent?.id === agent.id || p.assignedAgentId === agent.id);

  // Live assigned enquiries
  const assignedLeads = enquiries.filter((e) => e.assignedAgentId === agent.id);

  const handleToggleStatus = () => {
    toggleAgentStatus(agent.id);
    showToast(`Agent status toggled.`);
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
            href="/admin/business/agents"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition shadow-xs"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-slate-400">ID: {agent.id}</span>
              <span
                className={`rounded-md px-2 py-0.5 text-[10px] font-bold border ${
                  agent.status === "VERIFIED"
                    ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                    : "bg-amber-100 text-amber-800 border-amber-200"
                }`}
              >
                {agent.status}
              </span>
              <span className="flex items-center gap-1 rounded bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800 border border-amber-200">
                <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                <span>{agent.rating} Rating</span>
              </span>
            </div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight mt-0.5">
              {agent.name}
            </h1>
            <p className="text-xs text-slate-500">{agent.agencyName || "Independent Brokerage"}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleStatus}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition shadow-xs"
          >
            <ShieldCheck className="h-4 w-4 text-emerald-700" />
            <span>{agent.status === "VERIFIED" ? "Suspend License" : "Reactivate License"}</span>
          </button>

          <a
            href={`tel:${agent.phone}`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-900 transition shadow-xs"
          >
            <Phone className="h-4 w-4" />
            <span>Contact Broker</span>
          </a>
        </div>
      </div>

      {/* KPI METRICS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Active Mandates</span>
            <Building2 className="h-4 w-4 text-emerald-700" />
          </div>
          <p className="mt-2 text-2xl font-black text-slate-900">
            {assignedProperties.length > 0 ? assignedProperties.length : agent.activeListingsCount}
          </p>
          <span className="text-[11px] font-medium text-emerald-700">Exclusive sales listings</span>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Closed Transactions</span>
            <Award className="h-4 w-4 text-purple-600" />
          </div>
          <p className="mt-2 text-2xl font-black text-slate-900">{agent.closedDealsCount}</p>
          <span className="text-[11px] font-medium text-slate-500">Historical deals closed</span>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Assigned CRM Leads</span>
            <MessageSquare className="h-4 w-4 text-blue-600" />
          </div>
          <p className="mt-2 text-2xl font-black text-slate-900">{assignedLeads.length}</p>
          <span className="text-[11px] font-medium text-blue-700">Active purchaser conversations</span>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">RERA Compliance</span>
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-sm font-mono font-bold text-slate-900 truncate" title={agent.licenseNumber}>
            {agent.licenseNumber}
          </p>
          <span className="text-[11px] font-medium text-emerald-700">State Authority Verified</span>
        </div>
      </div>

      {/* 2-COLUMN DOSSIER */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT 2 COLS: Assigned Properties & Leads */}
        <div className="lg:col-span-2 space-y-6">
          {/* Active Mandated Properties */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-sm text-slate-900">
                Exclusive Property Mandates ({assignedProperties.length})
              </h3>
              <Link
                href="/admin/properties"
                className="text-xs font-bold text-emerald-800 hover:underline flex items-center gap-1"
              >
                <span>View All Properties</span>
                <ExternalLink className="h-3 w-3" />
              </Link>
            </div>

            {assignedProperties.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">
                No active property mandates directly assigned to this channel partner.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {assignedProperties.map((p) => (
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
                        Manage Property
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Assigned Leads */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-sm text-slate-900">
                Assigned Deal Pipeline & Client Leads ({assignedLeads.length})
              </h3>
              <Link
                href="/admin/enquiries"
                className="text-xs font-bold text-emerald-800 hover:underline flex items-center gap-1"
              >
                <span>Open CRM</span>
                <ExternalLink className="h-3 w-3" />
              </Link>
            </div>

            {assignedLeads.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">
                No CRM customer leads currently routed to this agent.
              </p>
            ) : (
              <div className="space-y-2.5">
                {assignedLeads.map((lead) => (
                  <div
                    key={lead.id}
                    className="p-3 rounded-xl border border-slate-200/80 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">{lead.customerName}</span>
                        <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                          {lead.status}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">{lead.propertyCode || "General"}</span>
                      </div>
                      <p className="text-slate-600 text-[11px] line-clamp-1 mt-0.5">&ldquo;{lead.message}&rdquo;</p>
                    </div>

                    <Link
                      href={`/admin/enquiries/${lead.id}`}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-800 px-3 py-1 text-xs font-bold text-white hover:bg-emerald-900 transition shrink-0"
                    >
                      <span>Dossier</span>
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Brokerage Profile & Operating Territories */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4 text-xs">
            <h3 className="font-extrabold text-sm text-slate-900 border-b border-slate-100 pb-3">
              Brokerage Profile & Verification
            </h3>

            <div className="space-y-3">
              <div>
                <span className="text-slate-400 block font-semibold">Direct Phone</span>
                <span className="text-slate-900 font-bold text-sm">{agent.phone}</span>
              </div>

              <div>
                <span className="text-slate-400 block font-semibold">Official Email</span>
                <span className="text-slate-900 font-bold">{agent.email}</span>
              </div>

              <div>
                <span className="text-slate-400 block font-semibold">Home Base City</span>
                <span className="text-slate-900 font-bold">{agent.city || agent.operatingCities[0]}</span>
              </div>

              <div>
                <span className="text-slate-400 block font-semibold">Operating Markets</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {agent.operatingCities.map((c) => (
                    <span key={c} className="rounded-md bg-slate-100 px-2 py-0.5 font-bold text-slate-700">
                      {c}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-slate-400 block font-semibold">Asset Specialization</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {(agent.specialization || ["Luxury Residential", "Villas"]).map((s: string) => (
                    <span key={s} className="rounded-md bg-emerald-50 px-2 py-0.5 font-bold text-emerald-800 border border-emerald-200">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminAgentDossierPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-slate-400">Loading Broker Dossier...</div>}>
      <AgentDossierContent />
    </Suspense>
  );
}
