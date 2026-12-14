"use client";

import React from "react";
import Link from "next/link";
import { useAdminStore } from "@/context/AdminContext";
import {
  Layers,
  Building2,
  Briefcase,
  Home,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  ChevronRight,
  TrendingUp,
} from "lucide-react";

export default function AdminProjectCategoriesPage() {
  const { projects } = useAdminStore();

  const categories = [
    {
      name: "Residential Luxury",
      description: "High-rise towers, penthouses, and premium gated communities with resort-style clubhouses.",
      icon: Home,
      accent: "text-emerald-700 bg-emerald-50 border-emerald-200",
      projects: projects.filter((p) => p.category === "Residential Luxury"),
    },
    {
      name: "Commercial Tech Park",
      description: "Grade-A LEED certified IT parks, corporate headquarters, and SEZ campuses.",
      icon: Briefcase,
      accent: "text-blue-700 bg-blue-50 border-blue-200",
      projects: projects.filter((p) => p.category === "Commercial Tech Park"),
    },
    {
      name: "Integrated Township",
      description: "Self-sustaining mixed-use developments with residential, retail, healthcare, and schools.",
      icon: Building2,
      accent: "text-purple-700 bg-purple-50 border-purple-200",
      projects: projects.filter((p) => p.category === "Integrated Township"),
    },
    {
      name: "Gated Enclave",
      description: "Low-density ultra-exclusive private villa communities with private golf greens and lakes.",
      icon: ShieldCheck,
      accent: "text-amber-700 bg-amber-50 border-amber-200",
      projects: projects.filter((p) => p.category === "Gated Enclave"),
    },
  ];

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/projects"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              Project Classifications & Asset Mix
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Structural portfolio allocation across major development categories.
            </p>
          </div>
        </div>

        <Link
          href="/admin/projects/add"
          className="rounded-xl bg-emerald-800 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition"
        >
          Add New Project
        </Link>
      </div>

      {/* CATEGORIES GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {categories.map((cat) => {
          const Icon = cat.icon;
          const totalUnits = cat.projects.reduce((acc, p) => acc + (p.totalUnits || 0), 0);
          const totalLeads = cat.projects.reduce((acc, p) => acc + (p.enquiriesCount || 0), 0);

          return (
            <div
              key={cat.name}
              className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-xl border ${cat.accent}`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
                    {cat.projects.length} Mandates
                  </span>
                </div>

                <h3 className="text-lg font-black text-slate-900 mt-4">{cat.name}</h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">{cat.description}</p>

                <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-slate-100">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-slate-400">Total Units</span>
                    <p className="text-sm font-black text-slate-800">{totalUnits.toLocaleString("en-IN")}</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase text-slate-400">Investor Leads</span>
                    <p className="text-sm font-black text-purple-700">{totalLeads}</p>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <Link
                  href={`/admin/projects`}
                  className="w-full flex items-center justify-between rounded-xl bg-slate-50 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 transition"
                >
                  <span>Explore {cat.name} Portfolio</span>
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
