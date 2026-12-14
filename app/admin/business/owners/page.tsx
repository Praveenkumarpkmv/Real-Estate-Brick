"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAdminStore } from "@/context/AdminContext";
import { AdminOwner } from "@/types/admin";
import {
  UserCheck,
  Search,
  Phone,
  Mail,
  Building2,
  MapPin,
  ShieldCheck,
  Plus,
  Download,
  ExternalLink,
  X,
  AlertCircle,
} from "lucide-react";

export default function AdminOwnersPage() {
  const { owners, addOwner, properties } = useAdminStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState<string>("All");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    city: "Bangalore",
    ownerType: "Individual Owner" as AdminOwner["ownerType"],
    kycVerified: true,
  });

  const filtered = owners.filter((o) => {
    const matchesSearch =
      searchQuery === "" ||
      o.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.phone.includes(searchQuery) ||
      o.city.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesType = selectedType === "All" || o.ownerType === selectedType;

    return matchesSearch && matchesType;
  });

  const handleCreateOwner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) {
      alert("Owner name and phone number are required.");
      return;
    }

    addOwner({
      name: formData.name,
      email: formData.email || `${formData.name.toLowerCase().replace(/\s+/g, ".")}@owner.in`,
      phone: formData.phone,
      city: formData.city,
      ownerType: formData.ownerType,
      propertiesCount: 0,
      totalPortfolioValue: "₹0",
      kycVerified: formData.kycVerified,
      status: "ACTIVE",
    });

    setIsAddModalOpen(false);
    setFormData({
      name: "",
      email: "",
      phone: "",
      city: "Bangalore",
      ownerType: "Individual Owner",
      kycVerified: true,
    });
  };

  const handleExportCSV = () => {
    const headers = ["ID", "Owner Name", "Phone", "Email", "City", "Type", "KYC Status", "Properties Count", "Registered Date"];
    const rows = filtered.map((o) => [
      o.id,
      `"${o.name}"`,
      `"${o.phone}"`,
      `"${o.email}"`,
      `"${o.city}"`,
      `"${o.ownerType}"`,
      o.kycVerified ? "VERIFIED" : "PENDING",
      o.propertiesCount,
      o.registeredDate,
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `brick_owners_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Private Property Owners Roster
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Individual homeowners, builders, and asset holders with listings cataloged on Brick.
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
            <span>Add Property Owner</span>
          </button>
        </div>
      </div>

      {/* SEARCH BAR & FILTERS */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search owners by name, phone, email, or city..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2 pl-10 pr-3 text-xs sm:text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
            <span className="text-xs font-bold text-slate-500 whitespace-nowrap">Category:</span>
            {["All", "Individual Owner", "Builder", "Channel Partner", "NRI Investor"].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setSelectedType(t)}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition whitespace-nowrap ${
                  selectedType === t
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* OWNERS TABLE */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50/80 font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="py-3.5 px-4">Owner Name</th>
                <th className="py-3.5 px-4">Classification</th>
                <th className="py-3.5 px-4">Contact</th>
                <th className="py-3.5 px-4">Location</th>
                <th className="py-3.5 px-4">KYC Compliance</th>
                <th className="py-3.5 px-4">Portfolio Holdings</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((o) => {
                // compute live properties listed by this owner
                const ownerProps = properties.filter(
                  (p) => p.owner.name.toLowerCase() === o.name.toLowerCase() || p.owner.phone === o.phone
                );
                const livePropCount = ownerProps.length > 0 ? ownerProps.length : o.propertiesCount;

                return (
                  <tr key={o.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-900 text-white font-bold text-xs">
                          {o.name.charAt(0)}
                        </div>
                        <div>
                          <Link
                            href={`/admin/business/owners/${o.id}`}
                            className="font-bold text-slate-900 text-sm hover:text-emerald-800 transition"
                          >
                            {o.name}
                          </Link>
                          <span className="text-[10px] text-slate-400 font-mono block">ID: {o.id}</span>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                        {o.ownerType}
                      </span>
                    </td>

                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-800">{o.phone}</p>
                      <p className="text-[11px] text-slate-400">{o.email}</p>
                    </td>

                    <td className="py-3 px-4">
                      <span className="font-semibold text-slate-700 flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-slate-400" />
                        <span>{o.city}</span>
                      </span>
                    </td>

                    <td className="py-3 px-4">
                      {o.kycVerified ? (
                        <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800 border border-emerald-200">
                          <ShieldCheck className="h-3 w-3 text-emerald-600" />
                          <span>KYC Verified</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800 border border-amber-200">
                          <AlertCircle className="h-3 w-3 text-amber-600" />
                          <span>Docs Pending</span>
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <Building2 className="h-3.5 w-3.5 text-emerald-700" />
                        <span className="font-extrabold text-slate-900">{livePropCount} Properties</span>
                      </div>
                    </td>

                    <td className="py-3 px-4 text-right">
                      <Link
                        href={`/admin/business/owners/${o.id}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-slate-700 hover:border-emerald-700 hover:text-emerald-800 transition shadow-xs"
                      >
                        <span>Owner Dossier</span>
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

      {/* ADD OWNER MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <UserCheck className="h-5 w-5 text-emerald-800" />
                <h3 className="font-bold text-slate-900 text-base">Register Property Owner</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateOwner} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700">Owner Full Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Suresh Chandrasekhar"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-2 text-xs font-medium text-slate-900 focus:outline-none focus:border-emerald-700"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-700">Phone *</label>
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
                  <label className="text-[11px] font-bold text-slate-700">Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="owner@client.in"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-2 text-xs font-medium text-slate-900 focus:outline-none focus:border-emerald-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-700">City</label>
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
                  <label className="text-[11px] font-bold text-slate-700">Owner Category</label>
                  <select
                    value={formData.ownerType}
                    onChange={(e) => setFormData({ ...formData, ownerType: e.target.value as AdminOwner["ownerType"] })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-2 text-xs font-medium text-slate-900 focus:outline-none focus:border-emerald-700"
                  >
                    <option value="Individual Owner">Individual Owner</option>
                    <option value="Builder">Builder / Developer</option>
                    <option value="Channel Partner">Channel Partner</option>
                    <option value="NRI Investor">NRI Investor</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="kycVerified"
                  checked={formData.kycVerified}
                  onChange={(e) => setFormData({ ...formData, kycVerified: e.target.checked })}
                  className="rounded text-emerald-800 focus:ring-emerald-700"
                />
                <label htmlFor="kycVerified" className="text-xs font-bold text-slate-700">
                  Aadhaar / PAN verification document verified
                </label>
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
                  Enroll Property Owner
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
