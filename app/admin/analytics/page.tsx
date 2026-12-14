"use client";

import React, { useState, useEffect, Suspense, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import {
  BarChart3,
  TrendingUp,
  Download,
  FileSpreadsheet,
  RefreshCw,
} from "lucide-react";

// ─── Types ───────────────────────────────────────────────────────────────────
interface OverviewMetrics {
  grossAssetValueFormatted: string;
  averageListingValuationFormatted: string;
  totalPropertiesListed: number;
  totalEnquiries: number;
  totalCustomers: number;
  leadToSiteVisitRate: number;
  closedWonConversionRate: number;
  timeframeSelected: string;
}

interface CityBreakdown {
  city: string;
  count: number;
  totalValue: number;
  totalValueFormatted: string;
  avgValue: number;
  avgValueFormatted: string;
}

interface StatusBreakdown {
  status: string;
  count: number;
}

interface MonthlyTrend {
  label: string;
  count: number;
}

interface AnalyticsData {
  overview: OverviewMetrics;
  propertyMetrics: {
    byCity: CityBreakdown[];
    byCategory: { category: string; count: number; totalValue: number }[];
    byPurpose: { purpose: string; count: number; totalValue: number }[];
  };
  enquiryMetrics: {
    byStatus: StatusBreakdown[];
    bySource: StatusBreakdown[];
    monthlyTrends: MonthlyTrend[];
  };
  agentPerformance: { id: string; name: string; email: string; assignedEnquiriesCount: number }[];
}

// ─── Inner component (needs useSearchParams) ──────────────────────────────────
function AnalyticsContent() {
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const defaultTab = tabParam === "properties" || tabParam === "enquiries" ? tabParam : "overview";
  const [selectedTab, setSelectedTab] = useState<"overview" | "properties" | "enquiries" | null>(null);
  const activeTab = selectedTab ?? defaultTab;
  const [timeRange, setTimeRange] = useState("6M");

  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalytics = useCallback(async (range: string) => {
    // kept for manual refresh button
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/analytics?timeframe=${range}`);
      if (!res.ok) throw new Error(`Request failed: ${res.status}`);
      const json = await res.json();
      setAnalyticsData(json.data || json);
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
        const res = await fetch(`/api/admin/analytics?timeframe=${timeRange}`);
        if (!res.ok) throw new Error(`Request failed: ${res.status}`);
        const json = await res.json();
        if (active) setAnalyticsData(json.data || json);
      } catch (e: unknown) {
        if (active) setError(e instanceof Error ? e.message : "Unknown error");
      } finally {
        if (active) setLoading(false);
      }
    };
    hydrate();
    return () => { active = false; };
  }, [timeRange]);

  const handleExportCSV = () => {
    if (!analyticsData) return;
    const ov = analyticsData.overview;
    const csvContent =
      "data:text/csv;charset=utf-8," +
      "Metric,Value\n" +
      `Gross Asset Value Listed,${ov.grossAssetValueFormatted}\n` +
      `Average Listing Valuation,${ov.averageListingValuationFormatted}\n` +
      `Total Properties Listed,${ov.totalPropertiesListed}\n` +
      `Total Enquiries,${ov.totalEnquiries}\n` +
      `Total Customers,${ov.totalCustomers}\n` +
      `Lead to Site Visit Rate,${ov.leadToSiteVisitRate}%\n` +
      `Closed Won Conversion Rate,${ov.closedWonConversionRate}%\n`;

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `brick_analytics_export_${Date.now()}.csv`);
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
            Enterprise Business Intelligence &amp; Performance
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Real-time analytics across marketplace inventory, asset valuations, and enquiry conversion rates.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex rounded-xl border border-slate-200 bg-white p-1">
            {["1M", "3M", "6M", "1Y"].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setTimeRange(r)}
                className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                  timeRange === r
                    ? "bg-emerald-800 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleExportCSV}
            disabled={!analyticsData}
            className="flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 shadow-sm transition disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* TABS SELECTOR */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          type="button"
          onClick={() => setSelectedTab("overview")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === "overview"
              ? "bg-emerald-800 text-white shadow-sm"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          <BarChart3 className="h-4 w-4" />
          <span>Business Overview</span>
        </button>

        <button
          type="button"
          onClick={() => setSelectedTab("properties")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === "properties"
              ? "bg-emerald-800 text-white shadow-sm"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          <TrendingUp className="h-4 w-4" />
          <span>Property Performance</span>
        </button>

        <button
          type="button"
          onClick={() => setSelectedTab("enquiries")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === "enquiries"
              ? "bg-emerald-800 text-white shadow-sm"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          <FileSpreadsheet className="h-4 w-4" />
          <span>Enquiry &amp; CRM Reports</span>
        </button>
      </div>

      {/* LOADING / ERROR */}
      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-2xl border border-slate-200 bg-white p-5 h-24 animate-pulse" />
          ))}
        </div>
      )}

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-700 flex items-center justify-between">
          <span className="text-sm font-semibold">{error}</span>
          <button
            type="button"
            onClick={() => fetchAnalytics(timeRange)}
            className="inline-flex items-center gap-2 rounded-xl bg-rose-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-800"
          >
            <RefreshCw className="h-4 w-4" /> Retry
          </button>
        </div>
      )}

      {/* TAB CONTENT: OVERVIEW */}
      {!loading && !error && analyticsData && activeTab === "overview" && (
        <div className="space-y-6">
          {/* LIVE METRIC CARDS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                Gross Asset Value Listed
              </span>
              <p className="text-2xl font-black text-slate-900 mt-1">
                {analyticsData.overview.grossAssetValueFormatted}
              </p>
              <span className="text-xs font-bold text-emerald-700 mt-2 block">
                {analyticsData.overview.totalPropertiesListed} listings across India
              </span>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                Average Listing Valuation
              </span>
              <p className="text-2xl font-black text-slate-900 mt-1">
                {analyticsData.overview.averageListingValuationFormatted}
              </p>
              <span className="text-xs font-bold text-emerald-700 mt-2 block">
                High-Net-Worth bracket
              </span>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                Lead to Site Visit Rate
              </span>
              <p className="text-2xl font-black text-slate-900 mt-1">
                {analyticsData.overview.leadToSiteVisitRate}%
              </p>
              <span className="text-xs font-bold text-emerald-700 mt-2 block">
                Top 5% in Indian PropTech
              </span>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                Closed Won Conversion
              </span>
              <p className="text-2xl font-black text-slate-900 mt-1">
                {analyticsData.overview.closedWonConversionRate}%
              </p>
              <span className="text-xs font-bold text-emerald-700 mt-2 block">
                RERA Verified SLA
              </span>
            </div>
          </div>

          {/* GEOGRAPHIC BREAKDOWN (live city data) */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-6">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Regional Marketplace Performance Breakdown
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Asset volume and listing count across Tier-1 metropolitan markets
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                {(analyticsData.propertyMetrics.byCity || []).slice(0, 6).map((item, idx) => {
                  const maxVal = analyticsData.propertyMetrics.byCity[0]?.totalValue || 1;
                  const share = Math.round((item.totalValue / maxVal) * 100);
                  return (
                    <div key={item.city || idx}>
                      <div className="flex justify-between text-xs font-bold text-slate-800 mb-1">
                        <span>{item.city} ({item.totalValueFormatted || `₹${(item.totalValue / 10000000).toFixed(1)} Cr`})</span>
                        <span className="text-emerald-800">{item.count} listings</span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full bg-emerald-800 rounded-full"
                          style={{ width: `${Math.max(share, 4)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
                {(analyticsData.propertyMetrics.byCity || []).length === 0 && (
                  <p className="text-xs text-slate-400">No city data available</p>
                )}
              </div>

              <div className="rounded-2xl bg-emerald-50/60 border border-emerald-100 p-5 flex flex-col justify-between">
                <div>
                  <h4 className="text-sm font-bold text-emerald-950">Core Investment Thesis Summary</h4>
                  <p className="text-xs text-emerald-800/90 leading-relaxed mt-2">
                    Bengaluru Outer Ring Road and Whitefield corridors represent the highest liquidity velocity, with an average site-visit-to-closing cycle of 14.2 days. Hyderabad Financial District showcases the highest gross rental yields for Grade-A commercial floors.
                  </p>
                </div>
                <div className="pt-4 border-t border-emerald-200/60 flex justify-between items-center text-xs text-emerald-900">
                  <span className="font-semibold">Total Enquiries ({timeRange}):</span>
                  <strong className="font-mono">{analyticsData.overview.totalEnquiries}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: PROPERTY PERFORMANCE */}
      {!loading && !error && analyticsData && activeTab === "properties" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <span className="text-xs font-bold text-slate-400 uppercase">Total Listed</span>
              <p className="text-2xl font-black text-slate-900 mt-1">
                {analyticsData.overview.totalPropertiesListed} Properties
              </p>
              <span className="text-xs font-semibold text-emerald-700 mt-1 block">Live across all cities</span>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <span className="text-xs font-bold text-slate-400 uppercase">Avg Valuation</span>
              <p className="text-2xl font-black text-slate-900 mt-1">
                {analyticsData.overview.averageListingValuationFormatted}
              </p>
              <span className="text-xs font-semibold text-slate-500 mt-1 block">Per listing</span>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <span className="text-xs font-bold text-slate-400 uppercase">Closed Won Rate</span>
              <p className="text-2xl font-black text-emerald-800 mt-1">
                {analyticsData.overview.closedWonConversionRate}%
              </p>
              <span className="text-xs font-semibold text-emerald-700 mt-1 block">Conversion efficiency</span>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h3 className="text-base font-bold text-slate-900 mb-2">Category Performance Index</h3>
            <p className="text-xs text-slate-500 mb-4">Inventory count by property category</p>
            <div className="space-y-3">
              {(analyticsData.propertyMetrics.byCategory || []).slice(0, 6).map((row, idx) => {
                const max = analyticsData.propertyMetrics.byCategory[0]?.count || 1;
                const share = Math.round((row.count / max) * 100);
                return (
                  <div key={row.category || idx} className="rounded-xl border border-slate-100 p-3 bg-slate-50/50">
                    <div className="flex justify-between text-xs font-bold text-slate-800 mb-1">
                      <span>{row.category || "Uncategorised"}</span>
                      <span className="text-emerald-800">{row.count} listings</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                      <div className="h-full bg-emerald-700 rounded-full" style={{ width: `${Math.max(share, 4)}%` }} />
                    </div>
                  </div>
                );
              })}
              {(analyticsData.propertyMetrics.byCategory || []).length === 0 && (
                <p className="text-xs text-slate-400">No category data available</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: ENQUIRY REPORTS */}
      {!loading && !error && analyticsData && activeTab === "enquiries" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <span className="text-xs font-bold text-slate-400 uppercase">Total Enquiries</span>
              <p className="text-2xl font-black text-slate-900 mt-1">
                {analyticsData.overview.totalEnquiries}
              </p>
              <span className="text-xs font-semibold text-emerald-700 mt-1 block">In selected period</span>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <span className="text-xs font-bold text-slate-400 uppercase">Site Visit Rate</span>
              <p className="text-2xl font-black text-slate-900 mt-1">
                {analyticsData.overview.leadToSiteVisitRate}%
              </p>
              <span className="text-xs font-semibold text-slate-500 mt-1 block">Lead progression</span>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <span className="text-xs font-bold text-slate-400 uppercase">Closed Won Rate</span>
              <p className="text-2xl font-black text-emerald-800 mt-1">
                {analyticsData.overview.closedWonConversionRate}%
              </p>
              <span className="text-xs font-semibold text-emerald-700 mt-1 block">Closed &amp; won deals</span>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h3 className="text-base font-bold text-slate-900 mb-2">Enquiry Status Breakdown</h3>
            <p className="text-xs text-slate-500 mb-4">Live CRM pipeline distribution</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-center">
              {(analyticsData.enquiryMetrics.byStatus || []).map((row) => (
                <div key={row.status} className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                  <span className="text-[10px] uppercase font-bold text-slate-400">{row.status}</span>
                  <p className="text-lg font-black text-slate-900 mt-1">{row.count}</p>
                </div>
              ))}
              {(analyticsData.enquiryMetrics.byStatus || []).length === 0 && (
                <p className="col-span-3 text-xs text-slate-400 text-center">No enquiry data available</p>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h3 className="text-base font-bold text-slate-900 mb-2">Monthly Enquiry Trends</h3>
            <p className="text-xs text-slate-500 mb-4">Volume of inbound leads per month</p>
            <div className="flex items-end gap-2 overflow-x-auto pb-2">
              {(analyticsData.enquiryMetrics.monthlyTrends || []).map((m) => {
                const max = Math.max(...(analyticsData.enquiryMetrics.monthlyTrends || []).map((x) => x.count), 1);
                const h = Math.round((m.count / max) * 80);
                return (
                  <div key={m.label} className="flex flex-col items-center gap-1 min-w-[40px]">
                    <span className="text-[10px] font-bold text-slate-700">{m.count}</span>
                    <div
                      className="w-8 bg-emerald-700 rounded-t-md"
                      style={{ height: `${Math.max(h, 4)}px` }}
                      title={`${m.label}: ${m.count}`}
                    />
                    <span className="text-[9px] text-slate-400 text-center whitespace-nowrap">{m.label}</span>
                  </div>
                );
              })}
              {(analyticsData.enquiryMetrics.monthlyTrends || []).length === 0 && (
                <p className="text-xs text-slate-400">No trend data available for this period</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminAnalyticsPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-400 animate-pulse">
          Loading analytics...
        </div>
      }
    >
      <AnalyticsContent />
    </Suspense>
  );
}
