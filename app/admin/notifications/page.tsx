"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { formatDateTime } from "@/lib/date-utils";
import {
  Bell,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Info,
  ShieldAlert,
  Building2,
  MessageSquare,
  ExternalLink,
  RefreshCw,
} from "lucide-react";

interface Notification {
  _id: string;
  id?: string;
  title: string;
  message?: string;
  description?: string;
  type?: string;
  category?: string;
  severity?: string;
  read: boolean;
  link?: string;
  href?: string;
  timestamp?: string;
  createdAt?: string;
}

export default function AdminNotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"ALL" | "UNREAD" | "APPROVAL" | "ENQUIRY" | "PROPERTY" | "SYSTEM">("ALL");
  const [marking, setMarking] = useState(false);

  const fetchNotifications = useCallback(async () => {
    // kept for refresh button
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/notifications?limit=100&sortBy=createdAt&sortOrder=desc");
      if (!res.ok) throw new Error(`Failed: ${res.status}`);
      const json = await res.json();
      const list = json.data?.notifications || json.data || json.notifications || [];
      setNotifications(list);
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
        const res = await fetch("/api/notifications?limit=100&sortBy=createdAt&sortOrder=desc");
        if (!res.ok) throw new Error(`Failed: ${res.status}`);
        const json = await res.json();
        const list = json.data?.notifications || json.data || json.notifications || [];
        if (active) setNotifications(list);
      } catch (e: unknown) {
        if (active) setError(e instanceof Error ? e.message : "Unknown error");
      } finally {
        if (active) setLoading(false);
      }
    };
    hydrate();
    return () => { active = false; };
  }, []);

  const getId = (n: Notification) => n._id || n.id || "";

  const unreadCount = notifications.filter((n) => !n.read).length;

  const filtered = notifications.filter((n) => {
    if (activeTab === "UNREAD") return !n.read;
    if (activeTab === "APPROVAL") return n.category === "APPROVAL";
    if (activeTab === "ENQUIRY") return n.category === "ENQUIRY";
    if (activeTab === "PROPERTY") return n.category === "PROPERTY";
    if (activeTab === "SYSTEM") return n.category === "SYSTEM";
    return true;
  });

  const markAsRead = async (nId: string) => {
    try {
      await fetch(`/api/notifications/${nId}/read`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ read: true }),
      });
      setNotifications((prev) =>
        prev.map((n) => (getId(n) === nId ? { ...n, read: true } : n))
      );
    } catch {
      // silent
    }
  };

  const markAllRead = async () => {
    setMarking(true);
    try {
      await fetch("/api/notifications/read-all", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch {
      alert("Failed to mark all as read");
    } finally {
      setMarking(false);
    }
  };

  const getIcon = (category?: string, severity?: string) => {
    if (severity === "CRITICAL") return <ShieldAlert className="h-4 w-4 text-rose-600" />;
    if (severity === "WARNING") return <AlertTriangle className="h-4 w-4 text-amber-600" />;
    switch (category) {
      case "APPROVAL": return <Clock className="h-4 w-4 text-purple-600" />;
      case "ENQUIRY": return <MessageSquare className="h-4 w-4 text-blue-600" />;
      case "PROPERTY": return <Building2 className="h-4 w-4 text-emerald-600" />;
      default: return <Info className="h-4 w-4 text-slate-600" />;
    }
  };

  const getBadgeClass = (severity?: string) => {
    switch (severity) {
      case "CRITICAL": return "bg-rose-100 text-rose-800 border-rose-200";
      case "WARNING": return "bg-amber-100 text-amber-800 border-amber-200";
      default: return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  const tabs: { key: typeof activeTab; label: string }[] = [
    { key: "ALL", label: `All (${notifications.length})` },
    { key: "UNREAD", label: `Unread (${unreadCount})` },
    { key: "APPROVAL", label: "Approvals & RERA" },
    { key: "ENQUIRY", label: "CRM Leads" },
    { key: "PROPERTY", label: "Properties" },
    { key: "SYSTEM", label: "System" },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800">
              <Bell className="h-4 w-4" />
            </span>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Notification Centre</h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Real-time operational alerts, RERA compliance notices, customer leads, and system events.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchNotifications}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition shadow-xs"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllRead}
              disabled={marking}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100 transition shadow-xs disabled:opacity-60"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>{marking ? "Marking…" : "Mark All Read"}</span>
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto text-xs">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`px-3 py-1.5 rounded-lg font-bold transition whitespace-nowrap ${
              activeTab === tab.key
                ? "bg-[#0d241f] text-white shadow-xs"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Loading */}
      {loading && (
        <div className="space-y-2.5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-2xl border border-slate-200 bg-white p-4 h-20 animate-pulse" />
          ))}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-700 text-sm font-semibold">
          {error}
        </div>
      )}

      {/* Notifications List */}
      {!loading && !error && (
        <div className="space-y-2.5">
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-xs">
              <Bell className="mx-auto h-8 w-8 text-slate-300" />
              <h3 className="mt-3 text-sm font-bold text-slate-900">No notifications found</h3>
              <p className="mt-1 text-xs text-slate-500">
                There are no notifications matching your selected category.
              </p>
            </div>
          ) : (
            filtered.map((item) => {
              const nId = getId(item);
              return (
                <div
                  key={nId}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl border transition shadow-xs ${
                    item.read
                      ? "bg-white border-slate-200/80 hover:border-slate-300"
                      : "bg-emerald-50/40 border-emerald-200 hover:border-emerald-300 ring-1 ring-emerald-500/10"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white border border-slate-200 shadow-xs">
                      {getIcon(item.category, item.severity)}
                    </div>

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-slate-900">{item.title}</span>
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider border ${getBadgeClass(item.severity)}`}
                        >
                          {item.severity || item.type}
                        </span>
                        {!item.read && (
                          <span className="h-2 w-2 rounded-full bg-emerald-500" title="Unread" />
                        )}
                      </div>
                      <p className="text-xs text-slate-600 max-w-2xl">{item.message || item.description}</p>
                      <p suppressHydrationWarning className="text-[11px] font-medium text-slate-400">
                        {formatDateTime(item.timestamp || item.createdAt || "")}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    {!item.read && (
                      <button
                        type="button"
                        onClick={() => markAsRead(nId)}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition"
                      >
                        Mark Read
                      </button>
                    )}

                    {(item.link || item.href) && (
                      <Link
                        href={item.link || item.href || "/admin/dashboard"}
                        onClick={() => markAsRead(nId)}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-800 px-2.5 py-1 text-xs font-bold text-white hover:bg-emerald-900 transition shadow-xs"
                      >
                        <span>View</span>
                        <ExternalLink className="h-3 w-3" />
                      </Link>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
