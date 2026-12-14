"use client";

import React, { useEffect, useCallback } from "react";
import { X, ChevronLeft, ChevronRight, Maximize2, ShieldCheck, ArrowRight } from "lucide-react";

interface ArchitecturalLightboxProps {
  isOpen: boolean;
  onClose: () => void;
  images: string[];
  currentIndex: number;
  onIndexChange: (idx: number) => void;
  title?: string;
  code?: string;
  location?: string;
  onRequestViewing?: () => void;
}

export default function ArchitecturalLightbox({
  isOpen,
  onClose,
  images,
  currentIndex,
  onIndexChange,
  title,
  code,
  location,
  onRequestViewing,
}: ArchitecturalLightboxProps) {
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onIndexChange((currentIndex + 1) % images.length);
      if (e.key === "ArrowLeft") onIndexChange((currentIndex - 1 + images.length) % images.length);
    },
    [isOpen, currentIndex, images.length, onClose, onIndexChange]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    if (isOpen) {
      document.body.style.overflow = "hidden";
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, handleKeyDown]);

  if (!isOpen || images.length === 0) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-between bg-[#171916]/95 backdrop-blur-2xl text-white animate-in fade-in duration-300">
      {/* TOP BAR */}
      <div className="flex items-center justify-between px-6 py-5 border-b border-white/10 z-20">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#C5A46D] text-[#171916] font-bold text-xs">
            G
          </div>
          <div>
            <h3 className="font-serif text-lg font-normal text-white truncate max-w-sm sm:max-w-md">
              {title || "Architectural Estate Dossier"}
            </h3>
            <p className="text-[11px] text-[#B7AA98]">
              {location ? `${location} · ` : ""}Docket #{code || "MANDATE"} · Image {currentIndex + 1} of {images.length}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {onRequestViewing && (
            <button
              type="button"
              onClick={onRequestViewing}
              className="hidden sm:inline-flex items-center gap-2 rounded-full bg-[#C5A46D] px-5 py-2 text-xs uppercase tracking-wider font-semibold text-[#171916] hover:bg-white transition"
            >
              <span>Schedule Inspection</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-white hover:text-[#171916] transition"
            aria-label="Close Lightbox"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* CENTER STAGE PHOTOGRAPHY */}
      <div className="relative flex-1 flex items-center justify-center p-4 sm:p-10 overflow-hidden">
        {/* Navigation Arrows */}
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => onIndexChange((currentIndex - 1 + images.length) % images.length)}
              className="absolute left-6 z-20 flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-[#171916]/80 text-white backdrop-blur-md hover:bg-[#C5A46D] hover:text-[#171916] transition"
              aria-label="Previous photograph"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>

            <button
              type="button"
              onClick={() => onIndexChange((currentIndex + 1) % images.length)}
              className="absolute right-6 z-20 flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-[#171916]/80 text-white backdrop-blur-md hover:bg-[#C5A46D] hover:text-[#171916] transition"
              aria-label="Next photograph"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </>
        )}

        {/* Main Photo with smooth animation */}
        <div className="relative max-h-full max-w-full rounded-2xl overflow-hidden border border-white/15 shadow-2xl">
          <img
            key={currentIndex}
            src={images[currentIndex]}
            alt={`Dossier photograph ${currentIndex + 1}`}
            className="max-h-[70vh] sm:max-h-[76vh] w-auto object-contain transition-all duration-500 animate-in zoom-in-95"
          />
        </div>
      </div>

      {/* BOTTOM FILMSTRIP THUMBNAILS */}
      <div className="border-t border-white/10 bg-[#171916] px-6 py-4 z-20">
        <div className="mx-auto max-w-2xl flex items-center justify-center gap-3 overflow-x-auto py-1">
          {images.map((img, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => onIndexChange(idx)}
              className={`relative h-14 w-20 shrink-0 rounded-lg overflow-hidden border transition-all duration-300 ${
                currentIndex === idx
                  ? "border-[#C5A46D] scale-105 ring-2 ring-[#C5A46D]/60"
                  : "border-white/20 opacity-60 hover:opacity-100"
              }`}
            >
              <img src={img} alt={`Thumb ${idx + 1}`} className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
