"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Header from "../../components/layout/Header";
import Footer from "../../components/layout/Footer";
import ProjectCard from "../../components/shared/ProjectCard";
import { SAMPLE_PROJECTS } from "../../data/projects";
import { Project } from "../../types/project";
import { mapApiProjectToFrontend, ApiProjectRecord } from "../../lib/frontend-mappers";
import { Building, Search, ArrowRight, ShieldCheck, Sparkles } from "lucide-react";

const statuses = [
  "All Projects",
  "New Launch",
  "Under Construction",
  "Ready to Move",
];

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>(SAMPLE_PROJECTS);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState("All Projects");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    let active = true;
    async function loadProjects() {
      try {
        const res = await fetch("/api/projects?limit=100");
        const json = await res.json();
        if (active && json.success && Array.isArray(json.data) && json.data.length > 0) {
          setProjects(json.data.map((p: ApiProjectRecord) => mapApiProjectToFrontend(p)));
        }
      } catch (err) {
        console.warn("Using cached project portfolio:", err);
      } finally {
        if (active) setIsLoading(false);
      }
    }
    loadProjects();
    return () => {
      active = false;
    };
  }, []);

  const filteredProjects = projects.filter((project) => {
    if (selectedStatus !== "All Projects" && project.status !== selectedStatus) {
      return false;
    }
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      const matches =
        project.name.toLowerCase().includes(q) ||
        project.location.toLowerCase().includes(q) ||
        project.city.toLowerCase().includes(q) ||
        project.configurations.toLowerCase().includes(q);
      if (!matches) return false;
    }
    return true;
  });

  return (
    <div className="flex min-h-screen flex-col bg-[#EDE6D6] text-[#2A2725] font-sans">
      <Header />

      <main className="flex-1 pt-28 pb-20">
        {/* 1. EDITORIAL HEADER */}
        <section className="mx-auto w-full max-w-[1440px] px-4 sm:px-8 md:px-10 pb-12 border-b border-[#2A2725]/20">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="max-w-3xl space-y-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#2A2725]/65">
                BRICK / HOMES &middot; MASTER DEVELOPMENTS
              </p>
              <h1 className="font-serif text-[clamp(2.75rem,6vw,5rem)] font-normal leading-[0.94] tracking-[-0.02em] text-[#2A2725]">
                Architectural Masterpieces &amp; Developments.
              </h1>
              <p className="text-sm sm:text-base text-[#2A2725]/80 leading-relaxed max-w-2xl">
                Master-planned communities from premier institutional developers, from inaugural releases to ready-to-move estates with Occupancy Certificates.
              </p>
            </div>

            <div className="flex items-center gap-8 border-t lg:border-t-0 lg:border-l border-[#2A2725]/20 pt-5 lg:pt-0 lg:pl-8">
              <div>
                <p className="font-serif text-3xl sm:text-4xl font-normal text-[#2A2725]">{projects.length}</p>
                <p className="text-[10px] uppercase tracking-[0.14em] text-[#2A2725]/60 mt-1">Developments</p>
              </div>
              <div className="border-l border-[#2A2725]/20 pl-8">
                <p className="font-serif text-3xl sm:text-4xl font-normal text-[#2A2725]">3 Stages</p>
                <p className="text-[10px] uppercase tracking-[0.14em] text-[#2A2725]/60 mt-1">Lifecycle</p>
              </div>
              <div className="border-l border-[#2A2725]/20 pl-8">
                <p className="font-serif text-3xl sm:text-4xl font-normal text-[#2A2725]">6 Metros</p>
                <p className="text-[10px] uppercase tracking-[0.14em] text-[#2A2725]/60 mt-1">Corridors</p>
              </div>
            </div>
          </div>
        </section>

        {/* 2. FILTER & GRID */}
        <section className="mx-auto w-full max-w-[1440px] px-4 py-12 sm:px-8 md:px-10 space-y-10">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div className="space-y-1">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#2A2725]/60">
                DEVELOPMENT PORTFOLIO
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-normal text-[#2A2725]">
                Featured Communities
              </h2>
              <p className="text-xs sm:text-sm text-[#2A2725]/70">
                Showing {filteredProjects.length} curated developments with milestone audits.
              </p>
            </div>

            <div className="relative w-full md:w-80">
              <Search className="absolute left-3.5 top-3 h-4 w-4 text-[#2A2725]/45" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search project or city..."
                className="w-full rounded-full border border-[#2A2725]/20 bg-[#F5F1E8] py-2.5 pl-10 pr-4 text-sm text-[#2A2725] placeholder-[#2A2725]/45 outline-none transition focus:border-[#2A2725]"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {statuses.map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setSelectedStatus(status)}
                className={`rounded-full px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] transition cursor-pointer ${
                  selectedStatus === status
                    ? "bg-[#2A2725] text-[#EDE6D6]"
                    : "border border-[#2A2725]/20 bg-[#F5F1E8] text-[#2A2725] hover:border-[#2A2725]/50"
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          {isLoading && projects.length === 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-96 rounded-[24px] bg-[#F5F1E8] animate-pulse border border-[#2A2725]/15" />
              ))}
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="rounded-[28px] border border-[#2A2725]/20 bg-[#F5F1E8] p-14 text-center">
              <Building className="mx-auto h-8 w-8 text-[#2A2725]" />
              <h3 className="mt-4 font-serif text-3xl font-normal text-[#2A2725]">No Projects Match Your Query</h3>
              <p className="mt-2 text-xs sm:text-sm text-[#2A2725]/70">Try clearing the search box or selecting &ldquo;All Projects&rdquo;.</p>
              <button
                type="button"
                onClick={() => {
                  setSelectedStatus("All Projects");
                  setSearchTerm("");
                }}
                className="mt-6 rounded-full bg-[#2A2725] px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#EDE6D6] hover:bg-[#1C398E] hover:text-white transition cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredProjects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          )}
        </section>

        {/* 3. ADVISORY CTA BANNER */}
        <section className="mx-auto w-full max-w-[1440px] px-4 sm:px-8 md:px-10">
          <div className="rounded-[28px] bg-[#2A2725] text-[#EDE6D6] p-8 sm:p-12 flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="max-w-2xl space-y-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#EDE6D6]/60">
                INSTITUTIONAL DEVELOPER DESK
              </p>
              <h3 className="font-serif text-3xl sm:text-4xl font-normal leading-tight text-white">
                Seeking early-stage inaugural allocations or penthouse releases?
              </h3>
              <p className="text-xs sm:text-sm text-[#EDE6D6]/80 leading-relaxed">
                Speak with our developer desk to explore milestone payment plans, exclusive inventory availability, and RERA approval dossiers.
              </p>
            </div>

            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-full bg-[#EDE6D6] px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#2A2725] hover:bg-white transition shrink-0"
            >
              <span>Connect with Developer Desk</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
