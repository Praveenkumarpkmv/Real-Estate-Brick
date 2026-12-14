"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Building2,
  CheckCircle2,
  Clock,
  Ban,
  Layers,
  MessageSquare,
  Users,
  BadgeCheck,
  ArrowUpRight,
  Plus,
  Sparkles,
  RefreshCw,
} from "lucide-react";

interface DashboardKPIs {
  totalProperties: number;
  activeProperties: number;
  pendingApprovals: number;
  rejectedProperties: number;
  totalProjects: number;
  publishedProjects: number;
  totalCustomers: number;
  registeredAgents: number;
  totalDevelopers: number;
  totalOwners: number;
  totalEnquiries: number;
  newEnquiries: number;
  unreadNotifications: number;
  grossAssetValueFormatted: string;
  averageAssetValueFormatted: string;
  breakdownByPurpose: { residential: number; commercial: number; plots: number };
}

interface RecentActivity {
  id: string;
  action: string;
  description?: string;
  details?: string;
  entityType?: string;
  entityTitle?: string;
  formattedDate?: string;
  timestamp?: string;
}

interface RecentEnquiry {
  id: string;
  referenceNumber: string;
  customerName?: string;
  propertyTitle?: string;
  leadStatus?: string;
  formattedDate?: string;
}

interface DashboardData {
  kpis: DashboardKPIs;
  recentActivities: RecentActivity[];
  recentEnquiries: RecentEnquiry[];
  lastUpdated: string;
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchDashboard = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/dashboard");
      if (!res.ok) throw new Error(`Request failed: ${res.status}`);
      const json = await res.json();
      setData(json.data || json);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const hydrate = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/admin/dashboard");
        if (!res.ok) throw new Error(`Request failed: ${res.status}`);
        const json = await res.json();
        if (active) setData(json.data || json);
      } catch (e: unknown) {
        if (active) setError(e instanceof Error ? e.message : "Unknown error");
      } finally {
        if (active) setLoading(false);
      }
    };
    hydrate();
    return () => { active = false; };
  }, []);

  if (loading) {
    return (
      <div className="space-y-8">
        {/* Skeleton banner */}
        <div className="rounded-3xl bg-gradient-to-r from-[#0d241f] via-[#0b3328] to-[#044e3a] p-8 h-36 animate-pulse" />
        {/* Skeleton KPI cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="rounded-2xl border border-slate-200 bg-white p-5 h-28 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-rose-700">
        <h2 className="text-lg font-bold">Failed to load dashboard</h2>
        <p className="text-sm mt-1">{error}</p>
        <button
          type="button"
          onClick={() => fetchDashboard()}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-rose-700 px-4 py-2 text-xs font-bold text-white hover:bg-rose-800 transition"
        >
          <RefreshCw className="h-4 w-4" /> Retry
        </button>
      </div>
    );
  }

  if (!data) return null;

  const { kpis, recentActivities, recentEnquiries } = data;

  const kpiCards = [
    {
      title: "Total Properties",
      value: kpis.totalProperties,
      change: `${kpis.activeProperties} Active Listings`,
      trend: "up",
      icon: Building2,
      href: "/admin/properties",
      accent: "text-emerald-700 bg-emerald-50 border-emerald-100",
    },
    {
      title: "Active Properties",
      value: kpis.activeProperties,
      change: "Publicly visible",
      trend: "neutral",
      icon: CheckCircle2,
      href: "/admin/properties",
      accent: "text-blue-700 bg-blue-50 border-blue-100",
    },
    {
      title: "Pending Approvals",
      value: kpis.pendingApprovals,
      change: "Action required",
      trend: "urgent",
      icon: Clock,
      href: "/admin/properties/pending",
      accent: "text-amber-700 bg-amber-50 border-amber-100",
      highlight: kpis.pendingApprovals > 0,
    },
    {
      title: "Rejected Listings",
      value: kpis.rejectedProperties,
      change: "Non-compliant",
      trend: "down",
      icon: Ban,
      href: "/admin/properties/rejected",
      accent: "text-rose-700 bg-rose-50 border-rose-100",
    },
    {
      title: "Total Projects",
      value: kpis.totalProjects,
      change: `${kpis.publishedProjects} Live Developments`,
      trend: "up",
      icon: Layers,
      href: "/admin/projects",
      accent: "text-purple-700 bg-purple-50 border-purple-100",
    },
    {
      title: "Total Enquiries",
      value: kpis.totalEnquiries,
      change: `${kpis.newEnquiries} Unassigned Leads`,
      trend: "up",
      icon: MessageSquare,
      href: "/admin/enquiries",
      accent: "text-indigo-700 bg-indigo-50 border-indigo-100",
    },
    {
      title: "Total Customers",
      value: kpis.totalCustomers,
      change: "Registered buyers & tenants",
      trend: "up",
      icon: Users,
      href: "/admin/customers",
      accent: "text-teal-700 bg-teal-50 border-teal-100",
    },
    {
      title: "Registered Agents",
      value: kpis.registeredAgents,
      change: "RERA verified partners",
      trend: "up",
      icon: BadgeCheck,
      href: "/admin/business/agents",
      accent: "text-emerald-800 bg-emerald-50 border-emerald-100",
    },
  ];

  return (
    <div className="space-y-8">
      {/* EXECUTIVE HEADER BANNER */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0d241f] via-[#0b3328] to-[#044e3a] p-6 sm:p-8 text-white shadow-xl">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-200 border border-emerald-400/30">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Brick Real Estate Administration Platform</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">Executive Command Center</h1>
            <p className="text-xs sm:text-sm text-emerald-100/80 max-w-2xl leading-relaxed">
              Curated property listings, real-time customer leads, RERA compliance verification, and regional investment portfolio metrics.
            </p>
            <div className="flex flex-wrap gap-4 pt-1 text-xs text-emerald-200/80">
              <span>Gross AV: <strong className="text-white">{kpis.grossAssetValueFormatted}</strong></span>
              <span>Avg Asset: <strong className="text-white">{kpis.averageAssetValueFormatted}</strong></span>
              <span>Unread Alerts: <strong className="text-amber-300">{kpis.unreadNotifications}</strong></span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => fetchDashboard(true)}
              disabled={refreshing}
              className="flex items-center gap-2 rounded-xl bg-emerald-700/80 border border-emerald-500/40 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-emerald-600 transition disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
              <span>{refreshing ? "Refreshing…" : "Refresh"}</span>
            </button>
            <Link
              href="/admin/properties/add"
              className="flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs sm:text-sm font-bold text-[#0d241f] shadow-md hover:bg-emerald-50 transition"
            >
              <Plus className="h-4 w-4" />
              <span>Add Property</span>
            </Link>
            <Link
              href="/admin/approvals"
              className="flex items-center gap-2 rounded-xl bg-emerald-700/80 border border-emerald-500/40 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-emerald-600 transition"
            >
              <Clock className="h-4 w-4 text-amber-300" />
              <span>Review Approvals ({kpis.pendingApprovals})</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 8 EXECUTIVE KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.title}
              href={card.href}
              className={`group relative overflow-hidden rounded-2xl border bg-white p-5 shadow-xs transition hover:shadow-md hover:border-emerald-700/40 ${
                card.highlight ? "border-amber-300 bg-amber-50/20 ring-1 ring-amber-300/40" : "border-slate-200/80"
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{card.title}</p>
                  <p className="text-2xl font-black text-slate-900 mt-1">{card.value}</p>
                </div>
                <div className={`rounded-xl p-2.5 border ${card.accent}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between text-xs">
                <span className={`font-semibold ${card.trend === "urgent" ? "text-amber-700 font-bold" : "text-emerald-700 font-bold"}`}>
                  {card.change}
                </span>
                <span className="text-slate-400 group-hover:text-emerald-700 flex items-center gap-0.5 transition">
                  <span>Manage</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* RECENT ACTIVITY & ENQUIRIES */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <div className="rounded-2xl border border-slate-200/80 bg-white shadow-xs overflow-hidden">
          <div className="border-b border-slate-100 px-5 py-4 flex items-center justify-between">
            <h2 className="text-sm font-black text-slate-900">Recent Activity</h2>
            <Link href="/admin/activity-logs" className="text-xs font-bold text-emerald-700 hover:text-emerald-900">View All →</Link>
          </div>
          <div className="divide-y divide-slate-50">
            {recentActivities.length === 0 ? (
              <p className="p-6 text-xs text-slate-400 text-center">No recent activity</p>
            ) : (
              recentActivities.slice(0, 6).map((act) => (
                <div key={act.id} className="px-5 py-3 hover:bg-slate-50/60 transition">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-700">{act.action}</span>
                    <span className="text-[11px] text-slate-400 shrink-0">{act.formattedDate || act.timestamp?.slice(0, 10)}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-700 line-clamp-1">{act.description || act.details || act.entityTitle}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Enquiries */}
        <div className="rounded-2xl border border-slate-200/80 bg-white shadow-xs overflow-hidden">
          <div className="border-b border-slate-100 px-5 py-4 flex items-center justify-between">
            <h2 className="text-sm font-black text-slate-900">Recent Enquiries</h2>
            <Link href="/admin/enquiries" className="text-xs font-bold text-emerald-700 hover:text-emerald-900">View All →</Link>
          </div>
          <div className="divide-y divide-slate-50">
            {recentEnquiries.length === 0 ? (
              <p className="p-6 text-xs text-slate-400 text-center">No recent enquiries</p>
            ) : (
              recentEnquiries.slice(0, 6).map((enq) => (
                <div key={enq.id} className="px-5 py-3 hover:bg-slate-50/60 transition">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-bold text-indigo-700">{enq.referenceNumber}</span>
                    <span className="text-[11px] text-slate-400 shrink-0">{enq.formattedDate}</span>
                  </div>
                  <p className="mt-0.5 text-xs font-semibold text-slate-800">{enq.customerName || "—"}</p>
                  <p className="text-[11px] text-slate-500 line-clamp-1">{enq.propertyTitle || "No property linked"}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
