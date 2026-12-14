"use client";

import React, { useState, useMemo, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useProperties } from "@/context/PropertyContext";
import { AdminProperty, PropertyCategory, PropertyListingPurpose, ApprovalStatus } from "@/types/admin";
import {
  Building2,
  Plus,
  Search,
  Filter,
  Eye,
  Edit,
  Trash2,
  CheckCircle2,
  Clock,
  Ban,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  MapPin,
  ExternalLink,
  Download,
  X,
  ArrowUpDown,
  FileText,
  ShieldCheck,
  Check,
} from "lucide-react";

interface AdminPropertiesManagerProps {
  fixedPurpose?: PropertyListingPurpose;
  fixedCategory?: PropertyCategory;
  fixedApprovalStatus?: ApprovalStatus | "PENDING_GROUP";
  pageTitle?: string;
  pageSubtitle?: string;
}

function PropertiesManagerContent({
  fixedPurpose,
  fixedCategory,
  fixedApprovalStatus,
  pageTitle = "Property Portfolio Management",
  pageSubtitle = "Browse, inspect, filter, verify, and curate real estate assets across all categories.",
}: AdminPropertiesManagerProps) {
  const searchParams = useSearchParams();
  const { properties, deleteProperty } = useProperties();

  const statusParam = searchParams.get("approvalStatus");
  const purposeParam = searchParams.get("purpose");
  const categoryParam = searchParams.get("type") || searchParams.get("category");

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPurpose, setSelectedPurpose] = useState<string>(fixedPurpose || purposeParam || "All");
  const [selectedCategory, setSelectedCategory] = useState<string>(fixedCategory || categoryParam || "All");
  const [selectedCity, setSelectedCity] = useState<string>("All");
  const [selectedApprovalStatus, setSelectedApprovalStatus] = useState<string>(
    fixedApprovalStatus === "PENDING_GROUP"
      ? "PENDING"
      : fixedApprovalStatus || statusParam || "All"
  );
  const [sortBy, setSortBy] = useState<"date" | "price_asc" | "price_desc" | "views">("date");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Selected property for viewing details modal
  const [viewProperty, setViewProperty] = useState<AdminProperty | null>(null);
  // Delete confirmation
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const filteredProperties = useMemo(() => {
    let result = properties.filter((p) => {
      const matchesSearch =
        searchQuery === "" ||
        p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.location.locality.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.location.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.owner.name.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesPurpose = selectedPurpose === "All" || p.purpose === selectedPurpose;
      const matchesCategory = selectedCategory === "All" || p.category === selectedCategory;
      const matchesCity = selectedCity === "All" || p.location.city === selectedCity;

      let matchesApproval = true;
      if (fixedApprovalStatus === "PENDING_GROUP") {
        matchesApproval =
          p.approvalStatus === "PENDING" ||
          p.approvalStatus === "UNDER_REVIEW" ||
          p.approvalStatus === "NEEDS_CORRECTION";
      } else if (fixedApprovalStatus) {
        matchesApproval = p.approvalStatus === fixedApprovalStatus;
      } else if (selectedApprovalStatus !== "All") {
        matchesApproval = p.approvalStatus === selectedApprovalStatus;
      }

      return matchesSearch && matchesPurpose && matchesCategory && matchesCity && matchesApproval;
    });

    if (sortBy === "price_asc") {
      result = [...result].sort((a, b) => a.price - b.price);
    } else if (sortBy === "price_desc") {
      result = [...result].sort((a, b) => b.price - a.price);
    } else if (sortBy === "views") {
      result = [...result].sort((a, b) => b.viewsCount - a.viewsCount);
    } else {
      result = [...result].sort(
        (a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
      );
    }

    return result;
  }, [
    properties,
    searchQuery,
    selectedPurpose,
    selectedCategory,
    selectedCity,
    selectedApprovalStatus,
    fixedApprovalStatus,
    sortBy,
  ]);

  const totalPages = Math.ceil(filteredProperties.length / itemsPerPage) || 1;
  const paginatedProperties = filteredProperties.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleDelete = (id: string) => {
    const success = deleteProperty(id);
    if (success) {
      showNotification("Listing removed permanently from portfolio.");
    }
    setDeleteId(null);
  };

  const getApprovalBadge = (status: ApprovalStatus) => {
    switch (status) {
      case "APPROVED":
        return "bg-emerald-100 text-emerald-800 border-emerald-200";
      case "PENDING":
        return "bg-amber-100 text-amber-800 border-amber-200";
      case "UNDER_REVIEW":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "REJECTED":
        return "bg-rose-100 text-rose-800 border-rose-200";
      case "NEEDS_CORRECTION":
        return "bg-orange-100 text-orange-800 border-orange-200";
      default:
        return "bg-slate-100 text-slate-800 border-slate-200";
    }
  };

  return (
    <div className="space-y-6">
      {/* NOTIFICATION TOAST */}
      {notification && (
        <div className="fixed top-24 right-8 z-50 flex items-center gap-2 rounded-xl bg-slate-900 text-white px-4 py-2.5 text-xs font-bold shadow-2xl border border-slate-700 animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>{notification}</span>
        </div>
      )}

      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">{pageTitle}</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">{pageSubtitle}</p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/admin/properties/add"
            className="flex items-center gap-2 rounded-xl bg-emerald-800 px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-md hover:bg-emerald-700 transition"
          >
            <Plus className="h-4 w-4" />
            <span>Add New Property</span>
          </Link>
        </div>
      </div>

      {/* QUICK STATS PILLS */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => {
            setSelectedApprovalStatus("All");
            if (!fixedPurpose) setSelectedPurpose("All");
            if (!fixedCategory) setSelectedCategory("All");
          }}
          className={`p-3.5 rounded-xl border text-left transition ${
            selectedApprovalStatus === "All" && !fixedApprovalStatus
              ? "border-emerald-700 bg-emerald-50/50 ring-1 ring-emerald-700/20"
              : "border-slate-200 bg-white hover:border-slate-300"
          }`}
        >
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            All Listings
          </span>
          <span className="text-xl font-black text-slate-900 mt-0.5 block">{properties.length}</span>
        </button>

        <button
          type="button"
          onClick={() => setSelectedApprovalStatus("APPROVED")}
          className={`p-3.5 rounded-xl border text-left transition ${
            selectedApprovalStatus === "APPROVED" || fixedApprovalStatus === "APPROVED"
              ? "border-emerald-700 bg-emerald-50/50 ring-1 ring-emerald-700/20"
              : "border-slate-200 bg-white hover:border-slate-300"
          }`}
        >
          <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider block">
            Approved & Active
          </span>
          <span className="text-xl font-black text-slate-900 mt-0.5 block">
            {properties.filter((p) => p.approvalStatus === "APPROVED").length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSelectedApprovalStatus("PENDING")}
          className={`p-3.5 rounded-xl border text-left transition ${
            selectedApprovalStatus === "PENDING" || fixedApprovalStatus === "PENDING_GROUP"
              ? "border-amber-600 bg-amber-50/50 ring-1 ring-amber-600/20"
              : "border-slate-200 bg-white hover:border-slate-300"
          }`}
        >
          <span className="text-[11px] font-bold text-amber-800 uppercase tracking-wider block">
            Pending Review
          </span>
          <span className="text-xl font-black text-slate-900 mt-0.5 block">
            {
              properties.filter(
                (p) =>
                  p.approvalStatus === "PENDING" ||
                  p.approvalStatus === "UNDER_REVIEW" ||
                  p.approvalStatus === "NEEDS_CORRECTION"
              ).length
            }
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSelectedApprovalStatus("REJECTED")}
          className={`p-3.5 rounded-xl border text-left transition ${
            selectedApprovalStatus === "REJECTED" || fixedApprovalStatus === "REJECTED"
              ? "border-rose-600 bg-rose-50/50 ring-1 ring-rose-600/20"
              : "border-slate-200 bg-white hover:border-slate-300"
          }`}
        >
          <span className="text-[11px] font-bold text-rose-800 uppercase tracking-wider block">
            Rejected
          </span>
          <span className="text-xl font-black text-slate-900 mt-0.5 block">
            {properties.filter((p) => p.approvalStatus === "REJECTED").length}
          </span>
        </button>
      </div>

      {/* FILTER CONTROLS BAR */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs space-y-3">
        <div className="flex flex-col lg:flex-row gap-3">
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by code, title, locality, city, or owner..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-10 pr-3 text-xs sm:text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:bg-white focus:outline-none"
            />
          </div>

          {/* Filter Selects */}
          <div className="flex flex-wrap items-center gap-2">
            {!fixedPurpose && (
              <select
                value={selectedPurpose}
                onChange={(e) => setSelectedPurpose(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50/50 py-2 px-3 text-xs font-semibold text-slate-700 focus:border-emerald-700 focus:outline-none"
              >
                <option value="All">All Purposes</option>
                <option value="Buy">For Sale (Buy)</option>
                <option value="Rent">For Lease (Rent)</option>
              </select>
            )}

            {!fixedCategory && (
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50/50 py-2 px-3 text-xs font-semibold text-slate-700 focus:border-emerald-700 focus:outline-none"
              >
                <option value="All">All Categories</option>
                <option value="Apartment">Apartment</option>
                <option value="Villa">Villa</option>
                <option value="Commercial">Commercial</option>
                <option value="Plots">Plots & Land</option>
              </select>
            )}

            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50/50 py-2 px-3 text-xs font-semibold text-slate-700 focus:border-emerald-700 focus:outline-none"
            >
              <option value="All">All Cities</option>
              <option value="Bengaluru">Bengaluru</option>
              <option value="Mumbai">Mumbai</option>
              <option value="Hyderabad">Hyderabad</option>
              <option value="Pune">Pune</option>
              <option value="Gurugram">Gurugram</option>
            </select>

            {!fixedApprovalStatus && (
              <select
                value={selectedApprovalStatus}
                onChange={(e) => setSelectedApprovalStatus(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50/50 py-2 px-3 text-xs font-semibold text-slate-700 focus:border-emerald-700 focus:outline-none"
              >
                <option value="All">All Approvals</option>
                <option value="APPROVED">Approved</option>
                <option value="PENDING">Pending</option>
                <option value="UNDER_REVIEW">Under Review</option>
                <option value="NEEDS_CORRECTION">Needs Correction</option>
                <option value="REJECTED">Rejected</option>
              </select>
            )}

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "date" | "price_asc" | "price_desc" | "views")}
              className="rounded-xl border border-slate-200 bg-slate-50/50 py-2 px-3 text-xs font-semibold text-slate-700 focus:border-emerald-700 focus:outline-none"
            >
              <option value="date">Sort: Latest Added</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="views">Most Viewed</option>
            </select>
          </div>
        </div>
      </div>

      {/* PROPERTIES DATA TABLE */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50/80 font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="py-3.5 px-4 whitespace-nowrap min-w-[130px]">Asset ID</th>
                <th className="py-3.5 px-4 min-w-[280px]">Property</th>
                <th className="py-3.5 px-4 whitespace-nowrap min-w-[140px]">Category / Intent</th>
                <th className="py-3.5 px-4 min-w-[150px]">Location</th>
                <th className="py-3.5 px-4 whitespace-nowrap min-w-[140px]">Price / Valuation</th>
                <th className="py-3.5 px-4 min-w-[150px]">Owner / Submitter</th>
                <th className="py-3.5 px-4 whitespace-nowrap min-w-[140px]">Approval Status</th>
                <th className="py-3.5 px-4 text-right whitespace-nowrap min-w-[140px]">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedProperties.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    <Building2 className="h-10 w-10 mx-auto text-slate-300 mb-2" />
                    <p className="text-sm font-semibold text-slate-600">No properties matched your filters.</p>
                    <p className="text-xs text-slate-400 mt-1">Try resetting the search terms or filters above.</p>
                  </td>
                </tr>
              ) : (
                paginatedProperties.map((prop) => (
                  <tr key={prop.id} className="hover:bg-slate-50/80 transition">
                    {/* Code */}
                    <td className="py-3 px-4 whitespace-nowrap min-w-[130px]">
                      <span className="inline-block whitespace-nowrap rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800 border border-emerald-200 font-mono tracking-tight shadow-xs min-w-[125px] text-center">
                        {prop.code}
                      </span>
                    </td>

                    {/* Image & Title */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={prop.primaryImage}
                          alt={prop.title}
                          className="h-11 w-11 rounded-lg object-cover border border-slate-200 shrink-0"
                        />
                        <div className="max-w-xs">
                          <Link
                            href={`/admin/properties/${prop.id}`}
                            className="font-bold text-slate-900 line-clamp-1 text-xs sm:text-sm hover:text-emerald-800 transition"
                          >
                            {prop.title}
                          </Link>
                          <span className="text-[11px] text-slate-400 font-medium">
                            {prop.specifications.carpetAreaSqFt} sq.ft &bull; {prop.specifications.furnishing}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Category & Purpose */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="space-y-0.5">
                        <span className="font-bold text-slate-800 block">{prop.category}</span>
                        <span
                          className={`inline-block rounded px-1.5 py-0.2 text-[10px] font-bold ${
                            prop.purpose === "Buy"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-blue-100 text-blue-800"
                          }`}
                        >
                          {prop.purpose === "Buy" ? "For Sale" : "For Lease"}
                        </span>
                      </div>
                    </td>

                    {/* Location */}
                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-800 flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-slate-400 shrink-0" />
                        <span>{prop.location.locality}</span>
                      </p>
                      <span className="text-[11px] text-slate-400">{prop.location.city}</span>
                    </td>

                    {/* Price */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="font-extrabold text-slate-900 text-xs sm:text-sm block">
                        {prop.formattedPrice}
                      </span>
                      {prop.pricePerSqFt && (
                        <span className="text-[10px] text-slate-400">
                          ₹{prop.pricePerSqFt.toLocaleString("en-IN")}/sq.ft
                        </span>
                      )}
                    </td>

                    {/* Owner */}
                    <td className="py-3 px-4">
                      <p className="font-bold text-slate-800">{prop.owner.name}</p>
                      <span className="text-[10px] text-slate-400 block">{prop.owner.type}</span>
                    </td>

                    {/* Approval Status */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-bold ${getApprovalBadge(
                          prop.approvalStatus
                        )}`}
                      >
                        {prop.approvalStatus.replace(/_/g, " ")}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          href={`/admin/properties/${prop.id}`}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-emerald-800 transition"
                          title="Full Property Preview Dossier"
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                        <Link
                          href={`/admin/properties/${prop.id}/edit`}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-blue-700 transition"
                          title="Edit Property Data"
                        >
                          <Edit className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setDeleteId(prop.id)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-700 transition"
                          title="Delete Listing"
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

        {/* PAGINATION FOOTER */}
        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50/50 px-4 py-3 text-xs text-slate-500">
          <span>
            Showing{" "}
            <strong className="text-slate-800">
              {filteredProperties.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1}
            </strong>{" "}
            to{" "}
            <strong className="text-slate-800">
              {Math.min(currentPage * itemsPerPage, filteredProperties.length)}
            </strong>{" "}
            of <strong className="text-slate-800">{filteredProperties.length}</strong> listings
          </span>

          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white disabled:opacity-40 hover:bg-slate-50"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="px-3 font-semibold text-slate-700">
              Page {currentPage} of {totalPages}
            </span>
            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white disabled:opacity-40 hover:bg-slate-50"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* DELETE CONFIRMATION DIALOG */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center gap-3 text-rose-600 mb-3">
              <AlertTriangle className="h-6 w-6" />
              <h3 className="text-base font-bold text-slate-900">Confirm Asset Removal</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed mb-6">
              Are you sure you want to permanently remove this property listing from the Brick
              database? This action updates your local admin session immediately.
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteId(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDelete(deleteId)}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700"
              >
                Delete Property
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminPropertiesManager(props: AdminPropertiesManagerProps) {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-400">
          Loading property directory...
        </div>
      }
    >
      <PropertiesManagerContent {...props} />
    </Suspense>
  );
}
