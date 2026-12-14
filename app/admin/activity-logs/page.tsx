"use client";

import React, { useEffect, useState, useCallback } from "react";
import { formatDateTime } from "@/lib/date-utils";
import {
  Search,
  Download,
  RefreshCw,
} from "lucide-react";

interface ActivityLog {
  _id: string;
  id?: string;
  action: string;
  entityType?: string;
  entityTitle?: string;
  entityId?: string;
  description?: string;
  details?: string;
  timestamp?: string;
  createdAt?: string;
  ipAddress?: string;
  status?: string;
  user?: { name?: string; email?: string; role?: string };
  actor?: { name?: string; role?: string };
  performedBy?: string;
}

export default function AdminActivityLogsPage() {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedEntity, setSelectedEntity] = useState("All");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const PAGE_SIZE = 50;

  const fetchLogs = useCallback(async (p = 1, q = "", entity = "All") => {
    // kept for page/filter changes
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: String(p),
        limit: String(PAGE_SIZE),
        sortBy: "createdAt",
        sortOrder: "desc",
      });
      if (q) params.set("search", q);
      if (entity !== "All") params.set("entityType", entity);
      const res = await fetch(`/api/activity-logs?${params.toString()}`);
      if (!res.ok) throw new Error(`Failed: ${res.status}`);
      const json = await res.json();
      const list = json.data?.logs || json.data?.activityLogs || json.data || json.logs || [];
      setLogs(list);
      const pagination = json.data?.pagination || json.pagination;
      if (pagination?.totalPages) setTotalPages(pagination.totalPages);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const hydrate = async () => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: String(PAGE_SIZE),
          sortBy: "createdAt",
          sortOrder: "desc",
        });
        if (searchQuery) params.set("search", searchQuery);
        if (selectedEntity !== "All") params.set("entityType", selectedEntity);
        const res = await fetch(`/api/activity-logs?${params.toString()}`);
        if (!res.ok) throw new Error(`Failed: ${res.status}`);
        const json = await res.json();
        const list = json.data?.logs || json.data?.activityLogs || json.data || json.logs || [];
        if (active) {
          setLogs(list);
          const pagination = json.data?.pagination || json.pagination;
          if (pagination?.totalPages) setTotalPages(pagination.totalPages);
        }
      } catch (e: unknown) {
        if (active) setError(e instanceof Error ? e.message : "Unknown error");
      } finally {
        if (active) setLoading(false);
      }
    };
    hydrate();
    return () => { active = false; };
  }, [page, searchQuery, selectedEntity]);

  const handleSearch = (q: string) => {
    setSearchQuery(q);
    setPage(1);
  };

  const handleEntity = (ent: string) => {
    setSelectedEntity(ent);
    setPage(1);
  };

  const getActorName = (l: ActivityLog) =>
    l.actor?.name || l.user?.name || l.performedBy || "System";

  const getActorRole = (l: ActivityLog) =>
    l.actor?.role || l.user?.role || "";

  const getDetails = (l: ActivityLog) =>
    l.details || l.description || "";

  const getId = (l: ActivityLog) => l._id || l.id || "";

  const handleExportCSV = () => {
    const headers = ["Timestamp", "Operator", "Role", "Action", "Entity Type", "Entity", "Details", "IP Address", "Status"];
    const rows = logs.map((l) => [
      `"${l.timestamp || l.createdAt || ""}"`,
      `"${getActorName(l)}"`,
      `"${getActorRole(l)}"`,
      `"${l.action}"`,
      l.entityType || "",
      `"${l.entityTitle || ""}"`,
      `"${getDetails(l).replace(/"/g, '""')}"`,
      l.ipAddress || "",
      l.status || "",
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `brick_audit_trail_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const entityOptions = ["All", "PROPERTY", "PROJECT", "ENQUIRY", "CUSTOMER", "AGENT", "DEVELOPER", "OWNER", "MESSAGE", "SETTINGS", "AUTH"];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Security &amp; Audit Activity Trail
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Immutable chronological record of administrative actions, compliance changes, and user authentications.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCSV}
            disabled={logs.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition shadow-xs disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            <span>Export Audit Trail</span>
          </button>
          <button
            type="button"
            onClick={() => fetchLogs(page, searchQuery, selectedEntity)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition shadow-xs"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
          <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 border border-slate-200">
            SOC-2 &amp; GDPR Compliance Log
          </span>
        </div>
      </div>

      {/* SEARCH & FILTERS */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search audit records by actor or keyword..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2 pl-10 pr-3 text-xs sm:text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
            <span className="text-xs font-bold text-slate-500 whitespace-nowrap">Entity:</span>
            {entityOptions.map((ent) => (
              <button
                key={ent}
                type="button"
                onClick={() => handleEntity(ent)}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition whitespace-nowrap ${
                  selectedEntity === ent
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {ent}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
          <div className="animate-pulse divide-y divide-slate-100">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="px-4 py-3 h-12" />
            ))}
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-700 text-sm font-semibold">
          {error}
        </div>
      )}

      {/* LOGS TABLE */}
      {!loading && !error && (
        <>
          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50/80 font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="py-3.5 px-4">Timestamp</th>
                  <th className="py-3.5 px-4">Operator</th>
                  <th className="py-3.5 px-4">Action Key</th>
                  <th className="py-3.5 px-4">Entity Reference</th>
                  <th className="py-3.5 px-4">Audit Record Details</th>
                  <th className="py-3.5 px-4">IP Address</th>
                  <th className="py-3.5 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400 font-sans">
                      No audit records found
                    </td>
                  </tr>
                ) : (
                  logs.map((l) => (
                    <tr key={getId(l)} className="hover:bg-slate-50/70 transition font-sans">
                      <td suppressHydrationWarning className="py-3 px-4 font-mono text-slate-500 whitespace-nowrap">
                        {formatDateTime(l.timestamp || l.createdAt || "")}
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-900">
                        <p>{getActorName(l)}</p>
                        <span className="text-[10px] text-slate-400 font-normal">{getActorRole(l)}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="rounded bg-slate-100 px-2 py-0.5 font-mono font-bold text-slate-800 text-[10px]">
                          {l.action}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-bold text-slate-800 line-clamp-1">{l.entityTitle || "—"}</p>
                        <span className="text-[10px] text-slate-400">{l.entityType || ""}{l.entityId ? ` #${l.entityId}` : ""}</span>
                      </td>
                      <td className="py-3 px-4 text-slate-600 max-w-xs">{getDetails(l)}</td>
                      <td className="py-3 px-4 font-mono text-slate-400 text-[10px]">{l.ipAddress || "—"}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                            l.status === "SUCCESS"
                              ? "bg-emerald-100 text-emerald-800"
                              : l.status === "FAILED" || l.status === "ERROR"
                              ? "bg-rose-100 text-rose-800"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {l.status || "LOGGED"}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-40"
              >
                ← Previous
              </button>
              <span className="text-xs text-slate-500">
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-40"
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
