"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAdminStore } from "@/context/AdminContext";
import { AdminProject, ProjectStatus } from "@/types/admin";
import {
  Layers,
  Plus,
  Search,
  MapPin,
  Calendar,
  Building,
  CheckCircle2,
  Clock,
  Eye,
  Trash2,
  ExternalLink,
  ShieldCheck,
  Edit,
  Filter,
  LayoutGrid,
  List,
  AlertTriangle,
  ArrowUpRight,
  TrendingUp,
  X,
} from "lucide-react";

export default function AdminProjectsPage() {
  const { projects, deleteProject, toggleProjectPublish } = useAdminStore();

  const [viewMode, setViewMode] = useState<"table" | "grid">("table");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [cityFilter, setCityFilter] = useState<string>("All");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [deleteModalProject, setDeleteModalProject] = useState<AdminProject | null>(null);

  const filteredProjects = projects.filter((p) => {
    const matchesSearch =
      searchQuery === "" ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.developerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.location.locality.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.location.city.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === "All" || p.status === statusFilter;
    const matchesCity = cityFilter === "All" || p.location.city === cityFilter;
    const matchesCategory = categoryFilter === "All" || p.category === categoryFilter;

    return matchesSearch && matchesStatus && matchesCity && matchesCategory;
  });

  const getStatusBadge = (status: ProjectStatus) => {
    switch (status) {
      case "New Launch":
        return "bg-purple-100 text-purple-800 border-purple-200";
      case "Under Construction":
        return "bg-amber-100 text-amber-800 border-amber-200";
      case "Ready to Move":
        return "bg-emerald-100 text-emerald-800 border-emerald-200";
      case "Completed":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "On Hold":
        return "bg-rose-100 text-rose-800 border-rose-200";
      default:
        return "bg-slate-100 text-slate-800 border-slate-200";
    }
  };

  const handleDelete = () => {
    if (!deleteModalProject) return;
    deleteProject(deleteModalProject.id);
    setDeleteModalProject(null);
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              Major Development Projects
            </h1>
            <span className="rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-bold text-emerald-800 border border-emerald-200">
              {projects.length} Mandates
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Curate enterprise master-planned townships, high-rise luxury enclaves, and commercial grade-A tech parks.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/admin/projects/categories"
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition shadow-xs"
          >
            <Layers className="h-4 w-4 text-slate-500" />
            <span>Classifications</span>
          </Link>

          <Link
            href="/admin/projects/add"
            className="flex items-center gap-2 rounded-xl bg-emerald-800 px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-md hover:bg-emerald-700 transition"
          >
            <Plus className="h-4 w-4" />
            <span>Add Development Project</span>
          </Link>
        </div>
      </div>

      {/* KPI METRICS */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Projects</p>
          <p className="text-xl sm:text-2xl font-black text-slate-900 mt-1">{projects.length}</p>
          <span className="text-[10px] font-semibold text-emerald-700 mt-1 inline-block">100% RERA verified</span>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Under Construction</p>
          <p className="text-xl sm:text-2xl font-black text-amber-600 mt-1">
            {projects.filter((p) => p.status === "Under Construction").length}
          </p>
          <span className="text-[10px] font-semibold text-slate-500 mt-1 inline-block">Delivery 2026-2029</span>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Ready to Move</p>
          <p className="text-xl sm:text-2xl font-black text-emerald-700 mt-1">
            {projects.filter((p) => p.status === "Ready to Move" || p.status === "Completed").length}
          </p>
          <span className="text-[10px] font-semibold text-emerald-700 mt-1 inline-block">Immediate Handover</span>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Active Project Leads</p>
          <p className="text-xl sm:text-2xl font-black text-purple-700 mt-1">
            {projects.reduce((acc, p) => acc + (p.enquiriesCount || 0), 0)}
          </p>
          <span className="text-[10px] font-semibold text-purple-700 mt-1 inline-block">Across all mandates</span>
        </div>
      </div>

      {/* FILTER CONTROLS */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="flex flex-1 flex-wrap gap-2.5 items-center">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search projects by name, developer, city, ID..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2 pl-10 pr-3 text-xs font-semibold text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50/50 py-2 px-3 text-xs font-semibold text-slate-800 focus:border-emerald-700 focus:outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="New Launch">New Launch</option>
            <option value="Under Construction">Under Construction</option>
            <option value="Ready to Move">Ready to Move</option>
            <option value="Completed">Completed</option>
            <option value="On Hold">On Hold</option>
          </select>

          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50/50 py-2 px-3 text-xs font-semibold text-slate-800 focus:border-emerald-700 focus:outline-none"
          >
            <option value="All">All Cities</option>
            <option value="Bengaluru">Bengaluru</option>
            <option value="Mumbai">Mumbai</option>
            <option value="Hyderabad">Hyderabad</option>
            <option value="Delhi NCR">Delhi NCR</option>
            <option value="Pune">Pune</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50/50 py-2 px-3 text-xs font-semibold text-slate-800 focus:border-emerald-700 focus:outline-none"
          >
            <option value="All">All Categories</option>
            <option value="Residential Luxury">Residential Luxury</option>
            <option value="Commercial Tech Park">Commercial Tech Park</option>
            <option value="Integrated Township">Integrated Township</option>
            <option value="Gated Enclave">Gated Enclave</option>
          </select>
        </div>

        {/* VIEW TOGGLE */}
        <div className="flex items-center gap-1.5 self-end md:self-center border-l border-slate-200 pl-3">
          <button
            type="button"
            onClick={() => setViewMode("table")}
            className={`p-1.5 rounded-lg border transition ${
              viewMode === "table"
                ? "bg-emerald-800 text-white border-emerald-800 shadow-xs"
                : "border-slate-200 text-slate-500 hover:bg-slate-50"
            }`}
            title="Data Table View"
          >
            <List className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            className={`p-1.5 rounded-lg border transition ${
              viewMode === "grid"
                ? "bg-emerald-800 text-white border-emerald-800 shadow-xs"
                : "border-slate-200 text-slate-500 hover:bg-slate-50"
            }`}
            title="Card Grid View"
          >
            <LayoutGrid className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* CONTENT: TABLE OR GRID */}
      {viewMode === "table" ? (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50/80 font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="py-3.5 px-4 whitespace-nowrap min-w-[130px]">Project ID</th>
                  <th className="py-3.5 px-4 min-w-[260px]">Project Name & Developer</th>
                  <th className="py-3.5 px-4 whitespace-nowrap min-w-[150px]">Classification</th>
                  <th className="py-3.5 px-4 min-w-[150px]">Location</th>
                  <th className="py-3.5 px-4 whitespace-nowrap min-w-[140px]">Price Bracket</th>
                  <th className="py-3.5 px-4 whitespace-nowrap min-w-[140px]">Status</th>
                  <th className="py-3.5 px-4 whitespace-nowrap min-w-[130px]">Completion</th>
                  <th className="py-3.5 px-4 text-right whitespace-nowrap min-w-[140px]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProjects.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-slate-400">
                      <Layers className="h-10 w-10 mx-auto text-slate-300 mb-2" />
                      <p className="text-sm font-semibold text-slate-600">No projects match criteria.</p>
                      <p className="text-xs text-slate-400 mt-1">Try resetting search filters.</p>
                    </td>
                  </tr>
                ) : (
                  filteredProjects.map((proj) => (
                    <tr key={proj.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3 px-4 whitespace-nowrap min-w-[130px]">
                        <span className="inline-block whitespace-nowrap rounded-md bg-purple-50 px-2.5 py-1 text-xs font-bold text-purple-900 border border-purple-200 font-mono tracking-tight shadow-xs min-w-[125px] text-center">
                          {proj.code}
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={proj.image}
                            alt={proj.name}
                            className="h-11 w-11 rounded-lg object-cover border border-slate-200 shrink-0"
                          />
                          <div className="max-w-xs">
                            <Link
                              href={`/admin/projects/${proj.id}`}
                              className="font-bold text-slate-900 line-clamp-1 text-xs sm:text-sm hover:text-emerald-800 transition"
                            >
                              {proj.name}
                            </Link>
                            <span className="text-[11px] text-slate-400 font-medium">
                              By {proj.developerName} &bull; {proj.totalUnits} Units
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="font-semibold text-slate-700 block">{proj.category}</span>
                        <span className="text-[10px] text-slate-400">{proj.availableUnits} units available</span>
                      </td>

                      <td className="py-3 px-4">
                        <p className="font-semibold text-slate-800 flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-slate-400 shrink-0" />
                          <span>{proj.location.locality}</span>
                        </p>
                        <span className="text-[11px] text-slate-400">{proj.location.city}</span>
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="font-extrabold text-slate-900 block">{proj.startingPrice}</span>
                        <span className="text-[10px] text-slate-400">{proj.priceRange}</span>
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-bold ${getStatusBadge(
                            proj.status
                          )}`}
                        >
                          {proj.status}
                        </span>
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap text-slate-600 font-medium">
                        {proj.expectedCompletion}
                      </td>

                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            href={`/admin/projects/${proj.id}`}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-emerald-800 transition"
                            title="Inspect Project Dossier"
                          >
                            <Eye className="h-4 w-4" />
                          </Link>
                          <Link
                            href={`/admin/projects/${proj.id}/edit`}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-blue-700 transition"
                            title="Edit Project Data"
                          >
                            <Edit className="h-4 w-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => toggleProjectPublish(proj.id)}
                            className={`rounded-lg p-1.5 transition ${
                              proj.published
                                ? "text-emerald-700 hover:bg-emerald-50"
                                : "text-slate-400 hover:bg-slate-100"
                            }`}
                            title={proj.published ? "Live Published (Click to Unlist)" : "Unlisted (Click to Publish)"}
                          >
                            <CheckCircle2 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteModalProject(proj)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition"
                            title="Delete Project"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* GRID VIEW */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((proj) => (
            <div
              key={proj.id}
              className="group overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                <div className="relative h-48 w-full overflow-hidden bg-slate-100">
                  <img
                    src={proj.image}
                    alt={proj.name}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                  <span
                    className={`absolute top-3 left-3 rounded-md border px-2.5 py-0.5 text-[11px] font-bold shadow-xs backdrop-blur-md ${getStatusBadge(
                      proj.status
                    )}`}
                  >
                    {proj.status}
                  </span>
                  <span className="absolute bottom-3 right-3 rounded-md bg-black/70 px-2 py-0.5 text-[11px] font-bold text-white">
                    {proj.totalUnits} Units
                  </span>
                  <span className="absolute bottom-3 left-3 rounded-md bg-emerald-950/80 px-2 py-0.5 text-[10px] font-mono font-bold text-emerald-300">
                    {proj.code}
                  </span>
                </div>

                <div className="p-5 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-emerald-800">{proj.developerName}</span>
                    <span className="font-extrabold text-slate-900">{proj.startingPrice}</span>
                  </div>

                  <Link href={`/admin/projects/${proj.id}`}>
                    <h3 className="text-base font-black text-slate-900 line-clamp-1 hover:text-emerald-800 transition">
                      {proj.name}
                    </h3>
                  </Link>

                  <p className="text-xs text-slate-500 flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span>{proj.location.locality}, {proj.location.city}</span>
                  </p>

                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {proj.description}
                  </p>

                  <div className="rounded-xl bg-slate-50 border border-slate-100 p-2.5 text-[11px] text-slate-600 space-y-1">
                    <div className="flex justify-between">
                      <span className="text-slate-400">RERA Sanction:</span>
                      <strong className="font-mono text-slate-800 text-[10px]">{proj.reraId}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Expected Handover:</span>
                      <strong className="text-slate-800">{proj.expectedCompletion}</strong>
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-100 p-4 bg-slate-50/50 flex items-center justify-between">
                <span className="text-xs font-bold text-purple-700">
                  {proj.enquiriesCount} Active Leads
                </span>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/admin/projects/${proj.id}`}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
                  >
                    View Dossier
                  </Link>
                  <Link
                    href={`/admin/projects/${proj.id}/edit`}
                    className="rounded-lg bg-emerald-800 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 transition"
                  >
                    Edit
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteModalProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center gap-3 text-rose-600 mb-3">
              <AlertTriangle className="h-6 w-6" />
              <h3 className="text-base font-bold text-slate-900">Confirm Project Deletion</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed mb-6">
              Are you sure you want to permanently remove <strong className="text-slate-900">{deleteModalProject.name}</strong> ({deleteModalProject.code}) from the enterprise system?
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteModalProject(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700"
              >
                Delete Project
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
