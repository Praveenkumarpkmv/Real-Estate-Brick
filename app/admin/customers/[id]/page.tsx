"use client";

import React, { useState, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAdminStore } from "@/context/AdminContext";
import {
  Users,
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Heart,
  MessageSquare,
  ShieldCheck,
  Star,
  Clock,
  Plus,
  Send,
  Building2,
  ExternalLink,
  Edit3,
  CheckCircle2,
} from "lucide-react";

function CustomerProfileContent() {
  const params = useParams();
  const router = useRouter();
  const {
    getCustomerById,
    updateCustomer,
    toggleCustomerStatus,
    enquiries,
    properties,
  } = useAdminStore();

  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const customer = getCustomerById(id || "");

  const [newNote, setNewNote] = useState("");
  const [internalNotes, setInternalNotes] = useState<
    Array<{ id: string; author: string; text: string; date: string }>
  >([
    {
      id: "n-1",
      author: "Advisory Desk (Head of Private Wealth)",
      text: "Client completed initial KYC verification. Expressed interest in luxury sea-facing residential assets with budget > ₹15 Cr.",
      date: "2026-03-12",
    },
  ]);

  const [notification, setNotification] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  if (!customer) {
    return (
      <div className="mx-auto max-w-xl py-16 text-center">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <Users className="h-12 w-12 text-slate-300 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-slate-800">Customer Profile Not Found</h2>
          <p className="text-xs text-slate-500 mt-1">
            No client dossier matching identifier &ldquo;{id}&rdquo; was found in the database.
          </p>
          <div className="mt-6">
            <Link
              href="/admin/customers"
              className="rounded-xl bg-emerald-800 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
            >
              Return to Customer Directory
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Related enquiries
  const relatedEnquiries = enquiries.filter(
    (e) => e.customerPhone === customer.phone || e.customerEmail === customer.email
  );

  // Recommended / Wishlist properties (sample first 3 matching city or default)
  const wishlistProperties = properties
    .filter((p) => p.location.city.toLowerCase() === customer.city.toLowerCase() || p.featured)
    .slice(0, 3);

  const handleAddNote = () => {
    if (!newNote.trim()) return;
    setInternalNotes((prev) => [
      ...prev,
      {
        id: `note-${Date.now()}`,
        author: "Admin Wealth Specialist",
        text: newNote,
        date: new Date().toISOString().split("T")[0],
      },
    ]);
    setNewNote("");
    showToast("Internal note logged to customer profile.");
  };

  const handleStatusToggle = () => {
    const nextStatus = customer.status === "VIP" ? "ACTIVE" : customer.status === "ACTIVE" ? "VIP" : "ACTIVE";
    updateCustomer(customer.id, { status: nextStatus });
    showToast(`Client tier updated to ${nextStatus}.`);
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

      {/* Top Breadcrumb & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/customers"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition shadow-xs"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-slate-400">ID: {customer.id}</span>
              <span
                className={`rounded-md px-2 py-0.5 text-[10px] font-bold border ${
                  customer.status === "VIP"
                    ? "bg-purple-100 text-purple-800 border-purple-200"
                    : "bg-emerald-100 text-emerald-800 border-emerald-200"
                }`}
              >
                {customer.status} Client
              </span>
              <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700 border border-blue-200">
                {customer.customerType}
              </span>
            </div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight mt-0.5">
              {customer.name}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleStatusToggle}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition shadow-xs"
          >
            <Star className="h-4 w-4 text-amber-500" />
            <span>Toggle VIP Status</span>
          </button>

          <a
            href={`tel:${customer.phone}`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-900 transition shadow-xs"
          >
            <Phone className="h-4 w-4" />
            <span>Call Client</span>
          </a>
        </div>
      </div>

      {/* KPI METRIC CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Enquiries Logged</span>
            <MessageSquare className="h-4 w-4 text-emerald-700" />
          </div>
          <p className="mt-2 text-2xl font-black text-slate-900">
            {relatedEnquiries.length > 0 ? relatedEnquiries.length : (customer.enquiriesCount ?? customer.totalEnquiries)}
          </p>
          <span className="text-[11px] font-medium text-emerald-700">Active deal conversations</span>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Saved Wishlist</span>
            <Heart className="h-4 w-4 text-rose-500" />
          </div>
          <p className="mt-2 text-2xl font-black text-slate-900">{customer.savedPropertiesCount}</p>
          <span className="text-[11px] font-medium text-slate-500">Shortlisted luxury assets</span>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">KYC Compliance</span>
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-black text-emerald-800">Verified</p>
          <span className="text-[11px] font-medium text-emerald-700">Aadhaar / PAN on file</span>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Customer Since</span>
            <Calendar className="h-4 w-4 text-blue-600" />
          </div>
          <p className="mt-2 text-lg font-black text-slate-900">{customer.registeredDate}</p>
          <span className="text-[11px] font-medium text-slate-500">Active account</span>
        </div>
      </div>

      {/* 2-COLUMN MAIN CONTENT */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT 2 COLS: Profile Info + Enquiries History */}
        <div className="lg:col-span-2 space-y-6">
          {/* Client Details Box */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4">
            <h3 className="font-extrabold text-sm text-slate-900 border-b border-slate-100 pb-3">
              Client Dossier & Contact Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1">
                <span className="font-semibold text-slate-400">Primary Contact Phone</span>
                <p className="font-bold text-slate-900 flex items-center gap-1.5 text-sm">
                  <Phone className="h-3.5 w-3.5 text-emerald-700" />
                  <span>{customer.phone}</span>
                </p>
              </div>

              <div className="space-y-1">
                <span className="font-semibold text-slate-400">Email Address</span>
                <p className="font-bold text-slate-900 flex items-center gap-1.5 text-sm">
                  <Mail className="h-3.5 w-3.5 text-emerald-700" />
                  <span>{customer.email}</span>
                </p>
              </div>

              <div className="space-y-1">
                <span className="font-semibold text-slate-400">Primary Residence / Market</span>
                <p className="font-bold text-slate-900 flex items-center gap-1.5 text-sm">
                  <MapPin className="h-3.5 w-3.5 text-emerald-700" />
                  <span>{customer.city}, India</span>
                </p>
              </div>

              <div className="space-y-1">
                <span className="font-semibold text-slate-400">Assigned Relationship Manager</span>
                <p className="font-bold text-slate-900 flex items-center gap-1.5 text-sm">
                  <ShieldCheck className="h-3.5 w-3.5 text-purple-700" />
                  <span>Rohit Verma (VP Private Wealth)</span>
                </p>
              </div>
            </div>
          </div>

          {/* CRM Inquiries Associated */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-sm text-slate-900">
                Inbound Inquiries & Lead Pipeline ({relatedEnquiries.length})
              </h3>
              <Link
                href="/admin/enquiries"
                className="text-xs font-bold text-emerald-800 hover:underline flex items-center gap-1"
              >
                <span>View Full CRM</span>
                <ExternalLink className="h-3 w-3" />
              </Link>
            </div>

            {relatedEnquiries.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">
                No active inbound inquiries recorded for this client contact yet.
              </p>
            ) : (
              <div className="space-y-3">
                {relatedEnquiries.map((enq) => (
                  <div
                    key={enq.id}
                    className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-slate-700">{enq.referenceNumber}</span>
                        <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                          {enq.status}
                        </span>
                        <span className="text-slate-400">&bull; {enq.enquiryType}</span>
                      </div>
                      <p className="text-slate-600 line-clamp-1 italic">&ldquo;{enq.message}&rdquo;</p>
                    </div>

                    <Link
                      href={`/admin/enquiries/${enq.id}`}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-800 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-900 transition shrink-0"
                    >
                      <span>Open Dossier</span>
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Shortlisted / Recommended Properties */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4">
            <h3 className="font-extrabold text-sm text-slate-900 border-b border-slate-100 pb-3">
              Matched & Wishlist Properties
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {wishlistProperties.map((p) => (
                <div key={p.id} className="rounded-xl border border-slate-200/80 overflow-hidden bg-white shadow-xs">
                  <img
                    src={p.primaryImage}
                    alt={p.title}
                    className="h-28 w-full object-cover"
                  />
                  <div className="p-3 space-y-1">
                    <span className="font-mono text-[10px] font-bold text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded">
                      {p.code}
                    </span>
                    <p className="font-bold text-xs text-slate-900 line-clamp-1">{p.title}</p>
                    <p className="text-xs font-black text-emerald-900">{p.formattedPrice}</p>
                    <Link
                      href={`/admin/properties/${p.id}`}
                      className="mt-2 block text-center rounded-lg border border-slate-200 bg-slate-50 py-1 text-[11px] font-bold text-slate-700 hover:bg-emerald-800 hover:text-white transition"
                    >
                      View Asset
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Advisory Notes & Activity */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4">
            <h3 className="font-extrabold text-sm text-slate-900 border-b border-slate-100 pb-3">
              Internal Wealth Advisory Notes
            </h3>

            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
              {internalNotes.map((n) => (
                <div key={n.id} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs space-y-1">
                  <div className="flex items-center justify-between text-[10px] text-slate-400 font-semibold">
                    <span className="text-emerald-800 font-bold">{n.author}</span>
                    <span>{n.date}</span>
                  </div>
                  <p className="text-slate-700 leading-relaxed">{n.text}</p>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-slate-100 space-y-2">
              <textarea
                rows={3}
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Log consultation summary, meeting outcomes, or specific client requirements..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-2.5 text-xs font-medium text-slate-900 focus:outline-none focus:border-emerald-700"
              />
              <button
                type="button"
                onClick={handleAddNote}
                className="w-full rounded-xl bg-emerald-800 py-2 text-xs font-bold text-white hover:bg-emerald-900 transition flex items-center justify-center gap-1.5 shadow-xs"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Save Advisory Note</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminCustomerDetailPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-slate-400">Loading Customer Profile 360...</div>}>
      <CustomerProfileContent />
    </Suspense>
  );
}
