"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Property } from "../../types/property";
import { useCurrency } from "@/context/CurrencyContext";
import {
  Heart,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import EnquiryModal from "./EnquiryModal";

interface PropertyCardProps {
  property: Property;
  isSaved?: boolean;
  isCompared?: boolean;
  onToggleSave?: (id: string) => void;
  onToggleCompare?: (id: string) => void;
}

export default function PropertyCard({
  property,
  isSaved = false,
  onToggleSave,
}: PropertyCardProps) {
  const { formatPrice: formatCurrencyPrice } = useCurrency();
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  const images = [
    property.image,
    ...(property.gallery || []),
  ].filter(Boolean);

  const nextImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setActiveImageIdx((prev) => (prev + 1) % images.length);
  };

  const prevImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setActiveImageIdx((prev) => (prev - 1 + images.length) % images.length);
  };

  return (
    <>
      <article className="group flex flex-col justify-between rounded-[24px] border border-[#2A2725]/15 bg-[#F5F1E8] text-[#2A2725] overflow-hidden transition-all duration-500 hover:border-[#2A2725]/40">
        <div>
          {/* IMAGE CONTAINER */}
          <Link
            href={`/properties/${property.id}`}
            className="block relative h-64 sm:h-72 overflow-hidden bg-[#2A2725]/10"
          >
            <img
              src={images[activeImageIdx] || property.image}
              alt={property.title}
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/15 pointer-events-none" />

            {/* Top Micro Eyebrow */}
            <div className="absolute left-4 top-4 flex items-center gap-2">
              <span className="rounded-full bg-[#EDE6D6]/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#2A2725] backdrop-blur-xs">
                {property.type}
              </span>
            </div>

            {/* Save Button */}
            {onToggleSave && (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onToggleSave(property.id);
                }}
                aria-label="Save residence"
                className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-[#EDE6D6]/90 text-[#2A2725] backdrop-blur-xs transition hover:bg-[#EDE6D6] cursor-pointer"
              >
                <Heart
                  className={`h-4 w-4 ${
                    isSaved ? "fill-[#2A2725] text-[#2A2725]" : "text-[#2A2725]"
                  }`}
                />
              </button>
            )}

            {/* Carousel Controls */}
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={prevImage}
                  aria-label="Previous photo"
                  className="absolute left-3 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full bg-[#EDE6D6]/85 text-[#2A2725] opacity-0 group-hover:opacity-100 transition cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={nextImage}
                  aria-label="Next photo"
                  className="absolute right-3 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full bg-[#EDE6D6]/85 text-[#2A2725] opacity-0 group-hover:opacity-100 transition cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </>
            )}
          </Link>

          {/* EDITORIAL BODY */}
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.14em] text-[#2A2725]/60">
              <span>{property.locality}, {property.city}</span>
              <span>{property.code}</span>
            </div>

            <Link href={`/properties/${property.id}`} className="block space-y-1.5">
              <h3 className="font-serif text-2xl leading-[1.08] tracking-[-0.02em] text-[#2A2725] line-clamp-2 group-hover:opacity-75 transition-opacity">
                {property.title}
              </h3>
            </Link>

            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#2A2725]/70">
              {property.beds > 0 && <span>{property.beds} Bed</span>}
              {property.beds > 0 && <span>·</span>}
              {property.baths > 0 && <span>{property.baths} Bath</span>}
              {property.baths > 0 && <span>·</span>}
              <span>{property.areaSqFt.toLocaleString("en-IN")} sq ft</span>
            </div>
          </div>
        </div>

        {/* FOOTER STRIP */}
        <div className="px-6 pb-6 pt-3 border-t border-[#2A2725]/12 flex items-center justify-between gap-3">
          <div>
            <p className="text-[10px] uppercase tracking-[0.14em] text-[#2A2725]/55">
              Valuation
            </p>
            <p className="text-base font-semibold tracking-tight text-[#2A2725]">
              {formatCurrencyPrice(property.price)}
            </p>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setEnquiryOpen(true)}
              className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2A2725]/75 hover:text-[#2A2725] transition cursor-pointer"
            >
              Inquire
            </button>
            <Link
              href={`/properties/${property.id}`}
              className="rounded-full border border-[#2A2725]/30 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2A2725] hover:bg-[#2A2725] hover:text-[#EDE6D6] transition"
            >
              View →
            </Link>
          </div>
        </div>
      </article>

      <EnquiryModal
        isOpen={enquiryOpen}
        onClose={() => setEnquiryOpen(false)}
        propertyTitle={property.title}
        propertyCode={property.code}
        type="Buy"
      />
    </>
  );
}
