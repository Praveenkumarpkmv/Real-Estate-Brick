"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAdminStore } from "@/context/AdminContext";
import { AdminAgent } from "@/types/admin";
import {
  BadgeCheck,
  Search,
  Phone,
  Mail,
  Building2,
  Award,
  Star,
  MapPin,
  ShieldCheck,
  Plus,
  ExternalLink,
  Download,
  X,
  UserPlus,
} from "lucide-react";

export default function AdminAgentsPage() {
  const { agents, addAgent, properties } = useAdminStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState<string>("All");
  const [selectedStatus, setSelectedStatus] = useState<string>("All");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    agencyName: "",
    licenseNumber: "",
    city: "Bangalore",
    operatingCities: "Bangalore",
    specialization: ["Luxury Residential", "Villas"],
  });

  const filtered = agents.filter((a) => {
    const matchesSearch =
      searchQuery === "" ||
      a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.licenseNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (a.agencyName && a.agencyName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (a.city && a.city.toLowerCase().includes(searchQuery.toLowerCase())) ||
      a.operatingCities.some((c) => c.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCity = selectedCity === "All" || a.city === selectedCity || a.operatingCities.includes(selectedCity);
    const matchesStatus = selectedStatus === "All" || a.status === selectedStatus;

    return matchesSearch && matchesCity && matchesStatus;
  });

  const handleCreateAgent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || !formData.licenseNumber) {
      alert("Name, phone, and RERA license number are required.");
      return;
    }

    addAgent({
      name: formData.name,
      email: formData.email || `${formData.name.toLowerCase().replace(/\s+/g, ".")}@realty.in`,
      phone: formData.phone,
      agencyName: formData.agencyName || "Independent Premium Broker",
      licenseNumber: formData.licenseNumber,
      city: formData.city,
      operatingCities: formData.operatingCities.split(",").map((c) => c.trim()),
      specialization: formData.specialization,
      rating: 4.8,
      status: "VERIFIED",
      activeListingsCount: 0,
      closedDealsCount: 0,
    });

    setIsAddModalOpen(false);
    setFormData({
      name: "",
      email: "",
      phone: "",
      agencyName: "",
      licenseNumber: "",
      city: "Bangalore",
      operatingCities: "Bangalore",
      specialization: ["Luxury Residential", "Villas"],
    });
  };

  const handleExportCSV = () => {
    const headers = ["ID", "Name", "Agency", "License", "City", "Rating", "Active Listings", "Closed Deals", "Status"];
    const rows = filtered.map((a) => [
      a.id,
      `"${a.name}"`,
      `"${a.agencyName || "Independent"}"`,
      `"${a.licenseNumber}"`,
      `"${a.city}"`,
      a.rating,
      a.activeListingsCount,
      a.closedDealsCount,
      a.status,
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `brick_agents_${new Date().toISOString().split("T")[0]}.csv`);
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
            Certified Real Estate Agents
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Roster of certified RERA channel partners and authorized transactional brokers.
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
            <span>Add Agent</span>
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
              placeholder="Search agents by name, license, agency..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2 pl-10 pr-3 text-xs sm:text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
            <span className="text-xs font-bold text-slate-500 whitespace-nowrap">City:</span>
            {["All", "Bangalore", "Mumbai", "Hyderabad", "Delhi NCR", "Pune"].map((city) => (
              <button
                key={city}
                type="button"
                onClick={() => setSelectedCity(city)}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition whitespace-nowrap ${
                  selectedCity === city
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {city}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 pt-2 border-t border-slate-100 text-xs">
          <span className="font-semibold text-slate-500">Status:</span>
          {["All", "ACTIVE", "PENDING_VERIFICATION", "SUSPENDED"].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setSelectedStatus(st)}
              className={`px-2.5 py-1 rounded-lg font-semibold transition ${
                selectedStatus === st
                  ? "bg-emerald-900 text-white"
                  : "bg-slate-50 text-slate-600 hover:bg-slate-100"
              }`}
            >
              {st.replace(/_/g, " ")}
            </button>
          ))}
          <span className="ml-auto text-xs text-slate-400 font-semibold">
            Showing {filtered.length} of {agents.length}
          </span>
        </div>
      </div>

      {/* AGENTS ROSTER GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((agent) => {
          // compute live properties assigned to this agent
          const assignedProps = properties.filter((p) => p.assignedAgent?.id === agent.id || p.assignedAgentId === agent.id);
          const liveListingsCount = assignedProps.length > 0 ? assignedProps.length : agent.activeListingsCount;

          return (
            <div
              key={agent.id}
              className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs hover:border-emerald-700/40 transition space-y-4 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-900 text-white font-extrabold text-base">
                      {agent.name.charAt(0)}
                    </div>
                    <div>
                      <Link
                        href={`/admin/business/agents/${agent.id}`}
                        className="font-extrabold text-slate-900 text-sm hover:text-emerald-800 transition"
                      >
                        {agent.name}
                      </Link>
                      <p className="text-xs text-slate-500">{agent.agencyName}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-800 border border-amber-200">
                    <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                    <span>{agent.rating}</span>
                  </div>
                </div>

                <div className="mt-4 rounded-xl bg-slate-50 border border-slate-100 p-3 text-xs space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-slate-400">RERA License:</span>
                    <strong className="font-mono text-slate-900 text-[10px]">{agent.licenseNumber}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Markets:</span>
                    <strong className="text-slate-800">{agent.operatingCities.join(", ")}</strong>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 text-center">
                  <div className="rounded-xl border border-slate-100 p-2.5">
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">Active Listings</span>
                    <span className="text-lg font-black text-slate-900">{liveListingsCount}</span>
                  </div>
                  <div className="rounded-xl border border-slate-100 p-2.5">
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">Closed Deals</span>
                    <span className="text-lg font-black text-emerald-800">{agent.closedDealsCount}</span>
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3 flex items-center justify-between text-xs">
                <span className="text-slate-500 font-semibold">{agent.phone}</span>
                <Link
                  href={`/admin/business/agents/${agent.id}`}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-800 px-2.5 py-1 text-xs font-bold text-white hover:bg-emerald-900 transition shadow-xs"
                >
                  <span>Dossier</span>
                  <ExternalLink className="h-3 w-3" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* ADD AGENT MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <UserPlus className="h-5 w-5 text-emerald-800" />
                <h3 className="font-bold text-slate-900 text-base">Register Certified Agent</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateAgent} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700">Agent Full Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Sameer Kulkarni"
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
                  <label className="text-[11px] font-bold text-slate-700">Email Address</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="agent@agency.in"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-2 text-xs font-medium text-slate-900 focus:outline-none focus:border-emerald-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-700">Agency / Brokerage</label>
                  <input
                    type="text"
                    value={formData.agencyName}
                    onChange={(e) => setFormData({ ...formData, agencyName: e.target.value })}
                    placeholder="e.g. Prestige Realty Partners"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-2 text-xs font-medium text-slate-900 focus:outline-none focus:border-emerald-700"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-700">RERA License No *</label>
                  <input
                    type="text"
                    required
                    value={formData.licenseNumber}
                    onChange={(e) => setFormData({ ...formData, licenseNumber: e.target.value })}
                    placeholder="PRM/KA/RERA/1251/..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-2 text-xs font-medium text-slate-900 focus:outline-none focus:border-emerald-700"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700">Primary City</label>
                <select
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value, operatingCities: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-2 text-xs font-medium text-slate-900 focus:outline-none focus:border-emerald-700"
                >
                  <option value="Bangalore">Bangalore</option>
                  <option value="Mumbai">Mumbai</option>
                  <option value="Hyderabad">Hyderabad</option>
                  <option value="Delhi NCR">Delhi NCR</option>
                  <option value="Pune">Pune</option>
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
                  Authorize Agent
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
