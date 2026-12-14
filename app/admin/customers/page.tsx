"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAdminStore } from "@/context/AdminContext";
import { AdminCustomer } from "@/types/admin";
import {
  Users,
  Search,
  Mail,
  Phone,
  MapPin,
  Heart,
  MessageSquare,
  ShieldCheck,
  Calendar,
  Sparkles,
  Download,
  Plus,
  ExternalLink,
  X,
  UserCheck,
} from "lucide-react";

export default function AdminCustomersPage() {
  const { customers, addCustomer, enquiries } = useAdminStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPersona, setSelectedPersona] = useState<string>("All");
  const [selectedTier, setSelectedTier] = useState<string>("All");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    city: "Bangalore",
    customerType: "BUYER" as AdminCustomer["customerType"],
    status: "ACTIVE" as AdminCustomer["status"],
  });

  const filtered = customers.filter((c) => {
    const matchesSearch =
      searchQuery === "" ||
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.phone.includes(searchQuery) ||
      c.city.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesPersona = selectedPersona === "All" || c.customerType === selectedPersona;
    const matchesTier = selectedTier === "All" || c.status === selectedTier;

    return matchesSearch && matchesPersona && matchesTier;
  });

  const handleExportCSV = () => {
    const headers = ["ID", "Name", "Phone", "Email", "City", "Persona", "Status", "Registered Date", "Enquiries Count"];
    const rows = filtered.map((c) => [
      c.id,
      `"${c.name}"`,
      `"${c.phone}"`,
      `"${c.email}"`,
      `"${c.city}"`,
      c.customerType,
      c.status,
      c.registeredDate,
      c.enquiriesCount ?? c.totalEnquiries,
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `brick_customers_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCreateCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) {
      alert("Name and phone are required.");
      return;
    }

    addCustomer({
      name: formData.name,
      email: formData.email || `${formData.name.toLowerCase().replace(/\s+/g, ".")}@investor.in`,
      phone: formData.phone,
      city: formData.city,
      customerType: formData.customerType,
      status: formData.status,
      savedPropertiesCount: 0,
      totalEnquiries: 0,
      enquiriesCount: 0,
    });

    setIsAddModalOpen(false);
    setFormData({
      name: "",
      email: "",
      phone: "",
      city: "Bangalore",
      customerType: "BUYER",
      status: "ACTIVE",
    });
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Registered Customers & Client Roster
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Directory of qualified property buyers, high-net-worth investors, and prospective corporate tenants.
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
            <span>Add Customer</span>
          </button>
        </div>
      </div>

      {/* SEARCH & FILTERS BAR */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search customers by name, email, or city..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2 pl-10 pr-3 text-xs sm:text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
            <span className="text-xs font-bold text-slate-500 whitespace-nowrap">Persona:</span>
            {["All", "INVESTOR", "BUYER", "TENANT"].map((persona) => (
              <button
                key={persona}
                type="button"
                onClick={() => setSelectedPersona(persona)}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition whitespace-nowrap ${
                  selectedPersona === persona
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {persona}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 pt-2 border-t border-slate-100 text-xs">
          <span className="font-semibold text-slate-500">Tier Status:</span>
          {["All", "VIP", "ACTIVE", "INACTIVE"].map((tier) => (
            <button
              key={tier}
              type="button"
              onClick={() => setSelectedTier(tier)}
              className={`px-2.5 py-1 rounded-lg font-semibold transition ${
                selectedTier === tier
                  ? "bg-emerald-900 text-white"
                  : "bg-slate-50 text-slate-600 hover:bg-slate-100"
              }`}
            >
              {tier}
            </button>
          ))}
          <span className="ml-auto text-xs text-slate-400 font-semibold">
            Showing {filtered.length} of {customers.length}
          </span>
        </div>
      </div>

      {/* CUSTOMERS TABLE */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50/80 font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="py-3.5 px-4">Client</th>
                <th className="py-3.5 px-4">Contact</th>
                <th className="py-3.5 px-4">Location</th>
                <th className="py-3.5 px-4">Persona</th>
                <th className="py-3.5 px-4">Tier Status</th>
                <th className="py-3.5 px-4">Engagement</th>
                <th className="py-3.5 px-4">Joined Date</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((c) => {
                // compute live enquiries count if any
                const customerEnquiries = enquiries.filter(
                  (e) => e.customerPhone === c.phone || e.customerEmail === c.email
                );
                const enqCount = customerEnquiries.length > 0 ? customerEnquiries.length : (c.enquiriesCount ?? c.totalEnquiries);

                return (
                  <tr key={c.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-900 text-white font-bold text-xs">
                          {c.name.charAt(0)}
                        </div>
                        <div>
                          <Link
                            href={`/admin/customers/${c.id}`}
                            className="font-bold text-slate-900 text-sm hover:text-emerald-800 transition"
                          >
                            {c.name}
                          </Link>
                          <span className="text-[10px] text-slate-400 font-mono block">ID: {c.id}</span>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-slate-800">{c.phone}</p>
                      <p className="text-[11px] text-slate-400">{c.email}</p>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-slate-700 flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-slate-400" />
                        <span>{c.city}</span>
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="rounded bg-slate-100 px-2 py-0.5 font-bold text-slate-700">
                        {c.customerType}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                          c.status === "VIP"
                            ? "bg-purple-100 text-purple-800 border border-purple-200"
                            : "bg-emerald-100 text-emerald-800 border border-emerald-200"
                        }`}
                      >
                        {c.status}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3 text-slate-600">
                        <span className="flex items-center gap-1" title="Inquiries submitted">
                          <MessageSquare className="h-3.5 w-3.5 text-slate-400" />
                          <span className="font-bold">{enqCount}</span>
                        </span>
                        <span className="flex items-center gap-1" title="Saved properties">
                          <Heart className="h-3.5 w-3.5 text-slate-400" />
                          <span className="font-bold">{c.savedPropertiesCount}</span>
                        </span>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-slate-500 font-medium">
                      {c.registeredDate}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <Link
                        href={`/admin/customers/${c.id}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-slate-700 hover:border-emerald-700 hover:text-emerald-800 transition shadow-xs"
                      >
                        <span>Profile 360</span>
                        <ExternalLink className="h-3 w-3" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADD CUSTOMER MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <UserCheck className="h-5 w-5 text-emerald-800" />
                <h3 className="font-bold text-slate-900 text-base">Add New Customer</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateCustomer} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700">Full Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Anand Mahindra"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-2 text-xs font-medium text-slate-900 focus:outline-none focus:border-emerald-700"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-700">Phone Number *</label>
                  <input
                    type="text"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-2 text-xs font-medium text-slate-900 focus:outline-none focus:border-emerald-700"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-700">Email Address</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="client@corporate.in"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-2 text-xs font-medium text-slate-900 focus:outline-none focus:border-emerald-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-700">Location City</label>
                  <select
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-2 text-xs font-medium text-slate-900 focus:outline-none focus:border-emerald-700"
                  >
                    <option value="Bangalore">Bangalore</option>
                    <option value="Mumbai">Mumbai</option>
                    <option value="Hyderabad">Hyderabad</option>
                    <option value="Delhi NCR">Delhi NCR</option>
                    <option value="Pune">Pune</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-700">Client Persona</label>
                  <select
                    value={formData.customerType}
                    onChange={(e) => setFormData({ ...formData, customerType: e.target.value as AdminCustomer["customerType"] })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-2 text-xs font-medium text-slate-900 focus:outline-none focus:border-emerald-700"
                  >
                    <option value="BUYER">End-User Buyer</option>
                    <option value="INVESTOR">HNW Investor</option>
                    <option value="TENANT">Corporate Tenant</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700">Initial Tier</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as AdminCustomer["status"] })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-2 text-xs font-medium text-slate-900 focus:outline-none focus:border-emerald-700"
                >
                  <option value="ACTIVE">ACTIVE Account</option>
                  <option value="VIP">VIP Priority Client</option>
                  <option value="INACTIVE">INACTIVE</option>
                </select>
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
                  Enroll Customer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
