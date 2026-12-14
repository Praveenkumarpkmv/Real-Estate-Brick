"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAdminStore } from "@/context/AdminContext";
import { AdminDeveloper } from "@/types/admin";
import {
  HardHat,
  Search,
  Building,
  Phone,
  Mail,
  ExternalLink,
  ShieldCheck,
  Calendar,
  Plus,
  Download,
  X,
  Layers,
} from "lucide-react";

export default function AdminDevelopersPage() {
  const { developers, addDeveloper, projects } = useAdminStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedHQ, setSelectedHQ] = useState<string>("All");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    legalEntityName: "",
    headquarters: "Bangalore",
    establishedYear: 2005,
    reraRegistrationNumber: "",
    contactPerson: "",
    contactEmail: "",
    contactPhone: "",
    websiteUrl: "",
    tier: "ENTERPRISE" as const,
  });

  const filtered = developers.filter((d) => {
    const matchesSearch =
      searchQuery === "" ||
      d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.headquarters.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.reraRegistrationNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.legalEntityName.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesHQ = selectedHQ === "All" || d.headquarters === selectedHQ;

    return matchesSearch && matchesHQ;
  });

  const handleCreateDeveloper = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.reraRegistrationNumber) {
      alert("Developer name and corporate RERA number are required.");
      return;
    }

    addDeveloper({
      name: formData.name,
      legalEntityName: formData.legalEntityName || `${formData.name} Realty Limited`,
      headquarters: formData.headquarters,
      establishedYear: Number(formData.establishedYear),
      reraRegistrationNumber: formData.reraRegistrationNumber,
      totalProjects: 0,
      ongoingProjects: 0,
      completedProjects: 0,
      status: "VERIFIED",
      contactPerson: formData.contactPerson || "Corporate Affairs Officer",
      contactEmail: formData.contactEmail || `contact@${formData.name.toLowerCase().replace(/\s+/g, "")}.com`,
      contactPhone: formData.contactPhone || "+91 80 4000 0000",
      websiteUrl: formData.websiteUrl || `https://www.${formData.name.toLowerCase().replace(/\s+/g, "")}.com`,
      tier: formData.tier,
    });

    setIsAddModalOpen(false);
    setFormData({
      name: "",
      legalEntityName: "",
      headquarters: "Bangalore",
      establishedYear: 2005,
      reraRegistrationNumber: "",
      contactPerson: "",
      contactEmail: "",
      contactPhone: "",
      websiteUrl: "",
      tier: "ENTERPRISE",
    });
  };

  const handleExportCSV = () => {
    const headers = ["ID", "Name", "Legal Entity", "RERA Registration", "Headquarters", "Total Projects", "Status"];
    const rows = filtered.map((d) => [
      d.id,
      `"${d.name}"`,
      `"${d.legalEntityName}"`,
      `"${d.reraRegistrationNumber}"`,
      `"${d.headquarters}"`,
      d.totalProjects,
      d.status,
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `brick_developers_${new Date().toISOString().split("T")[0]}.csv`);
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
            Institutional Real Estate Developers
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Corporate partner credentials, track records, and corporate RERA master registrations.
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
            <span>Add Developer</span>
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
              placeholder="Search developers by name or entity..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2 pl-10 pr-3 text-xs sm:text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
            <span className="text-xs font-bold text-slate-500 whitespace-nowrap">Headquarters:</span>
            {["All", "Bangalore", "Mumbai", "Hyderabad", "Delhi NCR"].map((hq) => (
              <button
                key={hq}
                type="button"
                onClick={() => setSelectedHQ(hq)}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition whitespace-nowrap ${
                  selectedHQ === hq
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {hq}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* DEVELOPERS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((dev) => {
          // compute live projects for this developer
          const devProjects = projects.filter((p) => p.developerName.toLowerCase() === dev.name.toLowerCase());
          const liveProjectCount = devProjects.length > 0 ? devProjects.length : dev.totalProjects;

          return (
            <div
              key={dev.id}
              className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs hover:border-emerald-700/40 transition flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div>
                    <Link
                      href={`/admin/business/developers/${dev.id}`}
                      className="font-extrabold text-slate-900 text-base hover:text-emerald-800 transition"
                    >
                      {dev.name}
                    </Link>
                    <p className="text-xs text-slate-500">{dev.legalEntityName}</p>
                  </div>
                  <span className="rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800 border border-emerald-200">
                    {dev.status}
                  </span>
                </div>

                <div className="mt-4 rounded-xl bg-slate-50 border border-slate-100 p-3 text-xs space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Headquarters:</span>
                    <strong className="text-slate-800">{dev.headquarters}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Established:</span>
                    <strong className="text-slate-800">{dev.establishedYear}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Corporate RERA:</span>
                    <strong className="font-mono text-slate-800 text-[10px]">{dev.reraRegistrationNumber}</strong>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl border border-slate-100 p-2">
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">Total</span>
                    <span className="text-sm font-black text-slate-900">{liveProjectCount}</span>
                  </div>
                  <div className="rounded-xl border border-slate-100 p-2">
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">Ongoing</span>
                    <span className="text-sm font-black text-emerald-800">{dev.ongoingProjects}</span>
                  </div>
                  <div className="rounded-xl border border-slate-100 p-2">
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">Completed</span>
                    <span className="text-sm font-black text-purple-900">{dev.completedProjects}</span>
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3 flex items-center justify-between text-xs">
                <span className="text-slate-400 text-[11px] truncate max-w-[160px]">{dev.contactPerson}</span>
                <Link
                  href={`/admin/business/developers/${dev.id}`}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-800 px-2.5 py-1 text-xs font-bold text-white hover:bg-emerald-900 transition shadow-xs"
                >
                  <span>Portfolio Dossier</span>
                  <ExternalLink className="h-3 w-3" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* ADD DEVELOPER MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <HardHat className="h-5 w-5 text-emerald-800" />
                <h3 className="font-bold text-slate-900 text-base">Onboard Institutional Developer</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateDeveloper} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700">Brand Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Prestige Estates Projects"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-2 text-xs font-medium text-slate-900 focus:outline-none focus:border-emerald-700"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700">Legal Registered Entity Name</label>
                <input
                  type="text"
                  value={formData.legalEntityName}
                  onChange={(e) => setFormData({ ...formData, legalEntityName: e.target.value })}
                  placeholder="e.g. Prestige Estates Projects Limited"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-2 text-xs font-medium text-slate-900 focus:outline-none focus:border-emerald-700"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-700">Headquarters</label>
                  <select
                    value={formData.headquarters}
                    onChange={(e) => setFormData({ ...formData, headquarters: e.target.value })}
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
                  <label className="text-[11px] font-bold text-slate-700">Established Year</label>
                  <input
                    type="number"
                    value={formData.establishedYear}
                    onChange={(e) => setFormData({ ...formData, establishedYear: Number(e.target.value) })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-2 text-xs font-medium text-slate-900 focus:outline-none focus:border-emerald-700"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700">Corporate RERA Registration *</label>
                <input
                  type="text"
                  required
                  value={formData.reraRegistrationNumber}
                  onChange={(e) => setFormData({ ...formData, reraRegistrationNumber: e.target.value })}
                  placeholder="PRM/KA/RERA/1251/..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-2 text-xs font-medium text-slate-900 focus:outline-none focus:border-emerald-700"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-700">Contact Officer</label>
                  <input
                    type="text"
                    value={formData.contactPerson}
                    onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                    placeholder="e.g. Ramesh Nair (VP)"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-2 text-xs font-medium text-slate-900 focus:outline-none focus:border-emerald-700"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-700">Contact Phone</label>
                  <input
                    type="text"
                    value={formData.contactPhone}
                    onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                    placeholder="+91 80 4000 0000"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-2 text-xs font-medium text-slate-900 focus:outline-none focus:border-emerald-700"
                  />
                </div>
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
                  Confirm Developer Onboarding
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
