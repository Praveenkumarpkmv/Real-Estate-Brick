"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAdminStore } from "@/context/AdminContext";
import { AdminEnquiry, LeadStatus, LeadPriority } from "@/types/admin";
import { formatDate, formatTime } from "@/lib/date-utils";
import {
  MessageSquare,
  Search,
  Filter,
  Phone,
  Mail,
  User,
  Clock,
  Calendar,
  CheckCircle2,
  XCircle,
  Plus,
  Send,
  Building2,
  ChevronRight,
  AlertCircle,
  Tag,
  X,
  Download,
  ExternalLink,
  ShieldCheck,
  UserPlus,
} from "lucide-react";

function EnquiriesContent() {
  const searchParams = useSearchParams();
  const typeParam = searchParams.get("type");
  const projectParam = searchParams.get("project");

  const {
    enquiries,
    updateEnquiryStatus,
    addEnquiryNote,
    assignAgentToEnquiry,
    addEnquiry,
    agents,
  } = useAdminStore();

  const [searchQuery, setSearchQuery] = useState(projectParam || "");
  const [selectedStatus, setSelectedStatus] = useState<string>("All");
  const [selectedPriority, setSelectedPriority] = useState<string>("All");
  const [selectedType, setSelectedType] = useState<string>(typeParam || "All");
  const [selectedEnquiryId, setSelectedEnquiryId] = useState<string | null>(null);
  const [newNote, setNewNote] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form state for adding new enquiry
  const [formData, setFormData] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    enquiryType: "BUY" as const,
    message: "",
    propertyCode: "",
    projectName: "",
    priority: "HIGH" as LeadPriority,
    source: "PHONE" as const,
    assignedAgentId: "",
  });

  const selectedEnquiry = enquiries.find((e) => e.id === selectedEnquiryId) || enquiries[0] || null;

  const filteredEnquiries = enquiries.filter((e) => {
    const matchesSearch =
      searchQuery === "" ||
      e.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.customerPhone.includes(searchQuery) ||
      e.customerEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (e.propertyCode && e.propertyCode.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (e.projectName && e.projectName.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesStatus = selectedStatus === "All" || e.status === selectedStatus;
    const matchesPriority = selectedPriority === "All" || e.priority === selectedPriority;
    const matchesType =
      selectedType === "All" ||
      (selectedType === "Project" ? Boolean(e.projectId || e.projectName) : e.enquiryType.includes(selectedType));

    return matchesSearch && matchesStatus && matchesPriority && matchesType;
  });

  const getStatusBadge = (status: LeadStatus) => {
    switch (status) {
      case "NEW":
        return "bg-emerald-100 text-emerald-800 border-emerald-200";
      case "CONTACTED":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "SITE_VISIT_SCHEDULED":
        return "bg-purple-100 text-purple-800 border-purple-200";
      case "NEGOTIATION":
        return "bg-amber-100 text-amber-800 border-amber-200";
      case "CLOSED_WON":
        return "bg-emerald-700 text-white border-emerald-800";
      case "CLOSED_LOST":
        return "bg-rose-100 text-rose-800 border-rose-200";
      default:
        return "bg-slate-100 text-slate-800 border-slate-200";
    }
  };

  const handleStatusChange = (enquiryId: string, newStatus: LeadStatus) => {
    updateEnquiryStatus(enquiryId, newStatus);
  };

  const handleAddNote = (enquiryId: string) => {
    if (!newNote.trim()) return;
    addEnquiryNote(enquiryId, newNote, "Rohit Verma (Senior Advisor)");
    setNewNote("");
  };

  const handleExportCSV = () => {
    const headers = ["Reference", "Customer Name", "Phone", "Email", "Asset", "Type", "Priority", "Status", "Created Date"];
    const rows = filteredEnquiries.map((e) => [
      e.referenceNumber,
      `"${e.customerName}"`,
      `"${e.customerPhone}"`,
      `"${e.customerEmail}"`,
      `"${e.propertyCode || e.projectName || "General"}"`,
      e.enquiryType,
      e.priority,
      e.status,
      formatDate(e.createdAt),
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `brick_enquiries_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCreateEnquiry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.customerName || !formData.customerPhone) {
      alert("Please provide the customer name and phone number.");
      return;
    }

    const assignedAgent = agents.find((a) => a.id === formData.assignedAgentId);

    const created = addEnquiry({
      customerName: formData.customerName,
      customerEmail: formData.customerEmail || `${formData.customerName.toLowerCase().replace(/\s+/g, ".")}@client.in`,
      customerPhone: formData.customerPhone,
      enquiryType: formData.enquiryType,
      message: formData.message || "Prospective client contacted desk inquiring about premium availability.",
      propertyCode: formData.propertyCode || undefined,
      projectName: formData.projectName || undefined,
      priority: formData.priority,
      source: formData.source,
      status: "NEW",
      assignedAgentId: formData.assignedAgentId || undefined,
      assignedAgentName: assignedAgent ? assignedAgent.name : undefined,
      notes: [
        {
          id: `note-${Date.now()}`,
          author: "Admin Intake Officer",
          note: "Lead generated via administrative intake console.",
          timestamp: new Date().toISOString(),
        },
      ],
    });

    setSelectedEnquiryId(created.id);
    setIsAddModalOpen(false);
    setFormData({
      customerName: "",
      customerEmail: "",
      customerPhone: "",
      enquiryType: "BUY",
      message: "",
      propertyCode: "",
      projectName: "",
      priority: "HIGH",
      source: "PHONE",
      assignedAgentId: "",
    });
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Client Inquiries & CRM Pipeline
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Track prospective purchaser engagements, schedule site visits, and manage high-value deal pipeline.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition shadow-xs"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-900 transition shadow-xs"
          >
            <Plus className="h-4 w-4" />
            <span>New Lead</span>
          </button>
        </div>
      </div>

      {/* FILTER & PIPELINE STAGES BAR */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, phone, code or project..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2 pl-10 pr-3 text-xs sm:text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none"
            />
          </div>

          {/* Status Tabs */}
          <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
            {["All", "NEW", "CONTACTED", "SITE_VISIT_SCHEDULED", "NEGOTIATION", "CLOSED_WON", "CLOSED_LOST"].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setSelectedStatus(status)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition whitespace-nowrap ${
                  selectedStatus === status
                    ? "bg-emerald-800 text-white shadow-xs"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {status.replace(/_/g, " ")}
              </button>
            ))}
          </div>
        </div>

        {/* Priority & Type Filters */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-xs">
          <span className="font-semibold text-slate-500">Priority:</span>
          {["All", "URGENT", "HIGH", "MEDIUM", "LOW"].map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setSelectedPriority(p)}
              className={`px-2.5 py-1 rounded-lg font-semibold transition ${
                selectedPriority === p
                  ? "bg-slate-900 text-white"
                  : "bg-slate-50 text-slate-600 hover:bg-slate-100"
              }`}
            >
              {p}
            </button>
          ))}

          <span className="ml-4 font-semibold text-slate-500">Asset Type:</span>
          {["All", "Project", "BUY", "RENT", "COMMERCIAL"].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setSelectedType(t)}
              className={`px-2.5 py-1 rounded-lg font-semibold transition ${
                selectedType === t
                  ? "bg-emerald-900 text-white"
                  : "bg-slate-50 text-slate-600 hover:bg-slate-100"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* ENQUIRIES LIST & DETAIL SPLIT */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEADS LIST */}
        <div className="lg:col-span-2 space-y-3">
          {filteredEnquiries.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center">
              <MessageSquare className="h-10 w-10 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-bold text-slate-800">No client leads match criteria.</p>
              <p className="text-xs text-slate-400 mt-1">Try resetting the status or priority filters.</p>
            </div>
          ) : (
            filteredEnquiries.map((lead) => {
              const isSelected = selectedEnquiry?.id === lead.id;
              return (
                <div
                  key={lead.id}
                  onClick={() => setSelectedEnquiryId(lead.id)}
                  className={`cursor-pointer rounded-2xl border bg-white p-5 shadow-xs transition hover:border-emerald-600/50 ${
                    isSelected ? "border-emerald-700 ring-2 ring-emerald-700/10" : "border-slate-200/80"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-sm text-slate-900">{lead.customerName}</span>
                        <span className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${getStatusBadge(lead.status)}`}>
                          {lead.status.replace(/_/g, " ")}
                        </span>
                        <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                          lead.priority === "URGENT"
                            ? "bg-rose-100 text-rose-800"
                            : lead.priority === "HIGH"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-slate-100 text-slate-600"
                        }`}>
                          {lead.priority}
                        </span>
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                        <span className="flex items-center gap-1">
                          <Phone className="h-3 w-3 text-slate-400" />
                          <span>{lead.customerPhone}</span>
                        </span>
                        <span className="flex items-center gap-1">
                          <Mail className="h-3 w-3 text-slate-400" />
                          <span>{lead.customerEmail}</span>
                        </span>
                      </div>
                    </div>

                    <span suppressHydrationWarning className="text-[10px] text-slate-400 whitespace-nowrap">
                      {formatDate(lead.createdAt)}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-2 mt-2 bg-slate-50/70 p-2.5 rounded-xl border border-slate-100">
                    &ldquo;{lead.message}&rdquo;
                  </p>

                  <div className="mt-3 flex items-center justify-between text-xs border-t border-slate-100 pt-2.5">
                    <span className="font-semibold text-slate-700">
                      Asset: <strong className="text-emerald-800">{lead.propertyCode || lead.projectName || "General Enquiry"}</strong>
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="text-slate-400 font-medium">
                        {lead.assignedAgentName ? `Agent: ${lead.assignedAgentName}` : "Unassigned"}
                      </span>
                      <Link
                        href={`/admin/enquiries/${lead.id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="font-bold text-emerald-800 hover:text-emerald-950 flex items-center gap-0.5"
                      >
                        <span>Dossier</span>
                        <ExternalLink className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* LEAD DETAILS & ADVISORY NOTES PANE */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs h-fit space-y-4">
          {selectedEnquiry ? (
            <>
              <div className="border-b pb-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Ref: {selectedEnquiry.referenceNumber}
                  </span>
                  <Link
                    href={`/admin/enquiries/${selectedEnquiry.id}`}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-800 px-2.5 py-1 text-xs font-bold text-white hover:bg-emerald-900 transition shadow-xs"
                  >
                    <span>Full CRM Dossier</span>
                    <ExternalLink className="h-3 w-3" />
                  </Link>
                </div>
                <h3 className="text-lg font-black text-slate-900 mt-1">
                  {selectedEnquiry.customerName}
                </h3>
                <p className="text-xs text-slate-500">{selectedEnquiry.customerPhone} &bull; {selectedEnquiry.customerEmail}</p>
              </div>

              {/* Status Update Actions */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Update Lead Stage
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {(["CONTACTED", "SITE_VISIT_SCHEDULED", "NEGOTIATION", "CLOSED_WON"] as LeadStatus[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => handleStatusChange(selectedEnquiry.id, st)}
                      className={`rounded-lg px-2.5 py-1.5 text-xs font-bold text-left border transition ${
                        selectedEnquiry.status === st
                          ? "border-emerald-700 bg-emerald-50 text-emerald-900"
                          : "border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
                      }`}
                    >
                      {st.replace(/_/g, " ")}
                    </button>
                  ))}
                </div>
              </div>

              {/* Agent Assignment Dropdown */}
              <div className="space-y-1.5 pt-2 border-t border-slate-100">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Assigned Transaction Broker
                </label>
                <select
                  value={selectedEnquiry.assignedAgentId || ""}
                  onChange={(e) => {
                    const agentId = e.target.value;
                    const ag = agents.find((a) => a.id === agentId);
                    assignAgentToEnquiry(selectedEnquiry.id, agentId, ag?.name || "");
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-2 text-xs font-bold text-slate-800 focus:outline-none focus:border-emerald-700"
                >
                  <option value="">Unassigned Broker</option>
                  {agents.map((ag) => (
                    <option key={ag.id} value={ag.id}>
                      {ag.name} ({ag.city}) &bull; {ag.rating}&#9733;
                    </option>
                  ))}
                </select>
              </div>

              {/* Client Original Inquiry */}
              <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-200/80">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Inbound Client Requirement
                </p>
                <p className="text-xs text-slate-700 italic">
                  &ldquo;{selectedEnquiry.message}&rdquo;
                </p>
              </div>

              {/* Internal Notes History */}
              <div className="space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Advisory Activity & Notes ({selectedEnquiry.notes.length})
                </p>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {selectedEnquiry.notes.map((n) => (
                    <div key={n.id} className="rounded-xl border border-slate-100 bg-slate-50/50 p-2.5 text-xs">
                      <div className="flex items-center justify-between text-[10px] text-slate-400 font-semibold mb-0.5">
                        <span className="text-emerald-800 font-bold">{n.author}</span>
                        <span suppressHydrationWarning>{formatTime(n.timestamp)}</span>
                      </div>
                      <p className="text-slate-700">{n.note}</p>
                    </div>
                  ))}
                </div>

                {/* Add Note Input */}
                <div className="pt-2">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleAddNote(selectedEnquiry.id);
                      }}
                      placeholder="Add an internal CRM note..."
                      className="flex-1 rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-1.5 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-700"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddNote(selectedEnquiry.id)}
                      className="rounded-xl bg-emerald-800 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-900 transition shrink-0"
                    >
                      <Send className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="text-center py-12">
              <p className="text-sm font-bold text-slate-700">No Lead Selected</p>
              <p className="text-xs text-slate-400 mt-1">Select an inquiry on the left to review details.</p>
            </div>
          )}
        </div>
      </div>

      {/* CREATE NEW LEAD MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <UserPlus className="h-5 w-5 text-emerald-800" />
                <h3 className="font-bold text-slate-900 text-base">Log New Client Lead</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateEnquiry} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-700">Customer Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.customerName}
                    onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                    placeholder="e.g. Vikram Malhotra"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-2 text-xs font-medium text-slate-900 focus:outline-none focus:border-emerald-700"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-700">Customer Phone *</label>
                  <input
                    type="text"
                    required
                    value={formData.customerPhone}
                    onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-2 text-xs font-medium text-slate-900 focus:outline-none focus:border-emerald-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-700">Customer Email</label>
                  <input
                    type="email"
                    value={formData.customerEmail}
                    onChange={(e) => setFormData({ ...formData, customerEmail: e.target.value })}
                    placeholder="client@example.com"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-2 text-xs font-medium text-slate-900 focus:outline-none focus:border-emerald-700"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-700">Priority</label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value as LeadPriority })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-2 text-xs font-medium text-slate-900 focus:outline-none focus:border-emerald-700"
                  >
                    <option value="URGENT">URGENT (Hot Lead)</option>
                    <option value="HIGH">HIGH Priority</option>
                    <option value="MEDIUM">MEDIUM Priority</option>
                    <option value="LOW">LOW Priority</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-700">Property Code (Optional)</label>
                  <input
                    type="text"
                    value={formData.propertyCode}
                    onChange={(e) => setFormData({ ...formData, propertyCode: e.target.value })}
                    placeholder="e.g. GP-BLR-B101"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-2 text-xs font-medium text-slate-900 focus:outline-none focus:border-emerald-700"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-700">Assign Broker</label>
                  <select
                    value={formData.assignedAgentId}
                    onChange={(e) => setFormData({ ...formData, assignedAgentId: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-2 text-xs font-medium text-slate-900 focus:outline-none focus:border-emerald-700"
                  >
                    <option value="">Leave Unassigned</option>
                    {agents.map((ag) => (
                      <option key={ag.id} value={ag.id}>
                        {ag.name} ({ag.city})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700">Client Requirement / Inquiry *</label>
                <textarea
                  rows={3}
                  required
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Detail the budget, preferred localities, BHK requirements, or specific requests..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-2.5 text-xs font-medium text-slate-900 focus:outline-none focus:border-emerald-700"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-800 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-900 transition shadow-xs"
                >
                  Log & Dispatch Lead
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminEnquiriesPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-slate-400">Loading Client Leads CRM...</div>}>
      <EnquiriesContent />
    </Suspense>
  );
}
