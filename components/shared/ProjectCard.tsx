"use client";

import React, { useState } from "react";
import { Project } from "../../types/project";
import EnquiryModal from "./EnquiryModal";

interface ProjectCardProps {
  project: Project;
}

export default function ProjectCard({ project }: ProjectCardProps) {
  const [enquiryOpen, setEnquiryOpen] = useState(false);

  return (
    <>
      <article className="group flex flex-col justify-between rounded-[24px] border border-[#2A2725]/15 bg-[#F5F1E8] text-[#2A2725] overflow-hidden transition-all duration-500 hover:border-[#2A2725]/40">
        <div>
          <div className="relative h-64 sm:h-72 overflow-hidden bg-[#2A2725]/10">
            <img
              src={project.image}
              alt={project.name}
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/15 pointer-events-none" />

            <span className="absolute left-4 top-4 rounded-full bg-[#EDE6D6]/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#2A2725] backdrop-blur-xs">
              {project.status}
            </span>

            <span className="absolute bottom-4 right-4 rounded-full bg-[#2A2725]/80 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-[#EDE6D6] backdrop-blur-xs">
              {project.completionYear}
            </span>
          </div>

          <div className="p-6 space-y-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#2A2725]/60">
              {project.developer} &middot; {project.city}
            </p>

            <h3 className="font-serif text-2xl leading-[1.08] tracking-[-0.02em] text-[#2A2725] line-clamp-2">
              {project.name}
            </h3>

            <p className="text-xs leading-relaxed text-[#2A2725]/70 line-clamp-2">
              {project.description}
            </p>
          </div>
        </div>

        <div className="px-6 pb-6 pt-3 border-t border-[#2A2725]/12 flex items-center justify-between gap-3">
          <div>
            <p className="text-[10px] uppercase tracking-[0.14em] text-[#2A2725]/55">
              From
            </p>
            <p className="text-base font-semibold tracking-tight text-[#2A2725]">
              {project.priceStarting}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setEnquiryOpen(true)}
            className="rounded-full border border-[#2A2725]/30 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2A2725] hover:bg-[#2A2725] hover:text-[#EDE6D6] transition cursor-pointer"
          >
            Dossier →
          </button>
        </div>
      </article>

      <EnquiryModal
        isOpen={enquiryOpen}
        onClose={() => setEnquiryOpen(false)}
        propertyTitle={project.name}
        propertyCode={project.slug}
        type="Project"
      />
    </>
  );
}
