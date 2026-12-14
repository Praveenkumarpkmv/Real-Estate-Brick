"use client";

import React, { Suspense, useMemo, useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Header from "../../../components/layout/Header";
import Footer from "../../../components/layout/Footer";
import RentalCard from "../../../components/shared/RentalCard";
import { SAMPLE_PROPERTIES } from "../../../data/properties";
import { Property } from "../../../types/property";
import { mapApiPropertyToFrontend, ApiPropertyRecord } from "../../../lib/frontend-mappers";
import {
  Search,
  RotateCcw,
  Building,
} from "lucide-react";

function RentPropertiesContent() {
  const searchParams = useSearchParams();

  const [searchTerm, setSearchTerm] = useState(() => searchParams.get("q") || "");
  const [selectedCity, setSelectedCity] = useState(() => searchParams.get("city") || "All");
  const [selectedType, setSelectedType] = useState(() => searchParams.get("type") || "All");
  const [selectedBhk, setSelectedBhk] = useState("All");
  const [maxRent, setMaxRent] = useState(() => searchParams.get("budget") || "All");
  const [sortBy, setSortBy] = useState("featured");

  const [properties, setProperties] = useState<Property[]>(SAMPLE_PROPERTIES);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadProperties() {
      try {
        const res = await fetch("/api/properties?purpose=Rent&limit=100");
        const json = await res.json();
        if (active && json.success && Array.isArray(json.data) && json.data.length > 0) {
          setProperties(json.data.map((p: ApiPropertyRecord) => mapApiPropertyToFrontend(p)));
        }
      } catch (err) {
        console.warn("Using sample catalog for /properties/rent fallback:", err);
      } finally {
        if (active) setIsLoading(false);
      }
    }
    loadProperties();
    return () => {
      active = false;
    };
  }, []);

  const [savedIds, setSavedIds] = useState<string[]>([]);
  const handleToggleSave = (id: string) => {
    setSavedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const filteredProperties = useMemo(() => {
    return properties
      .filter((prop) => {
        // Rent purpose check
        if (prop.purpose && prop.purpose.toLowerCase() !== "rent") {
          return false;
        }

        if (searchTerm.trim() !== "") {
          const q = searchTerm.toLowerCase();
          const matches =
            prop.title.toLowerCase().includes(q) ||
            prop.location.toLowerCase().includes(q) ||
            prop.city.toLowerCase().includes(q) ||
            prop.type.toLowerCase().includes(q);
          if (!matches) return false;
        }

        if (selectedCity !== "All" && prop.city.toLowerCase() !== selectedCity.toLowerCase()) {
          return false;
        }

        if (selectedType !== "All" && prop.type.toLowerCase() !== selectedType.toLowerCase()) {
          return false;
        }

        if (selectedBhk !== "All") {
          const requiredBhk = parseInt(selectedBhk, 10);
          if (requiredBhk >= 4) {
            if (prop.beds < 4) return false;
          } else {
            if (prop.beds !== requiredBhk) return false;
          }
        }

        if (maxRent !== "All") {
          const ceiling = parseInt(maxRent, 10);
          if (prop.price > ceiling) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === "price-asc") return a.price - b.price;
        if (sortBy === "price-desc") return b.price - a.price;
        if (sortBy === "area-desc") return b.areaSqFt - a.areaSqFt;
        return 0;
      });
  }, [properties, searchTerm, selectedCity, selectedType, selectedBhk, maxRent, sortBy]);

  const hasActiveFilters =
    searchTerm !== "" ||
    selectedCity !== "All" ||
    selectedType !== "All" ||
    selectedBhk !== "All" ||
    maxRent !== "All";

  const resetFilters = () => {
    setSearchTerm("");
    setSelectedCity("All");
    setSelectedType("All");
    setSelectedBhk("All");
    setMaxRent("All");
    setSortBy("featured");
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#EDE6D6] text-[#2A2725] font-sans">
      <Header />

      <main className="flex-1 pt-28 pb-20">
        {/* 1. EDITORIAL HEADER */}
        <section className="mx-auto w-full max-w-[1440px] px-4 sm:px-8 md:px-10 pb-10 border-b border-[#2A2725]/20">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="max-w-3xl space-y-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#2A2725]/65">
                BRICK / HOMES &middot; STAYS &amp; LEASES
              </p>
              <h1 className="font-serif text-[clamp(2.75rem,6vw,5rem)] font-normal leading-[0.94] tracking-[-0.02em] text-[#2A2725]">
                Exceptional Homes for Rent.
              </h1>
              <p className="text-sm sm:text-base text-[#2A2725]/80 leading-relaxed max-w-2xl">
                Curated designer apartments, furnished corporate penthouses, and private estates available on structured verified leases.
              </p>
            </div>

            <div className="flex items-center gap-8 border-t lg:border-t-0 lg:border-l border-[#2A2725]/20 pt-5 lg:pt-0 lg:pl-8">
              <div>
                <p className="font-serif text-3xl sm:text-4xl font-normal text-[#2A2725]">{properties.length}</p>
                <p className="text-[10px] uppercase tracking-[0.14em] text-[#2A2725]/60 mt-1">Residences</p>
              </div>
              <div className="border-l border-[#2A2725]/20 pl-8">
                <p className="font-serif text-3xl sm:text-4xl font-normal text-[#2A2725]">Zero</p>
                <p className="text-[10px] uppercase tracking-[0.14em] text-[#2A2725]/60 mt-1">Disputes</p>
              </div>
              <div className="border-l border-[#2A2725]/20 pl-8">
                <p className="font-serif text-3xl sm:text-4xl font-normal text-[#2A2725]">100%</p>
                <p className="text-[10px] uppercase tracking-[0.14em] text-[#2A2725]/60 mt-1">Direct Lease</p>
              </div>
            </div>
          </div>
        </section>

        {/* 2. FILTER BAR */}
        <section className="sticky top-[64px] z-30 border-b border-[#2A2725]/15 bg-[#EDE6D6]/95 backdrop-blur-md">
          <div className="mx-auto w-full max-w-[1440px] px-4 py-4 sm:px-8 md:px-10">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-5 text-xs">
              <div className="relative md:col-span-2">
                <Search className="absolute left-3.5 top-3 h-4 w-4 text-[#2A2725]/45" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search city, area, or villa..."
                  className="w-full rounded-full border border-[#2A2725]/20 bg-[#F5F1E8] py-2.5 pl-10 pr-4 text-xs sm:text-sm text-[#2A2725] placeholder-[#2A2725]/45 outline-none transition focus:border-[#2A2725]"
                />
              </div>

              <div>
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="w-full rounded-full border border-[#2A2725]/20 bg-[#F5F1E8] px-4 py-2.5 text-xs sm:text-sm text-[#2A2725] outline-none transition focus:border-[#2A2725]"
                >
                  <option value="All">All Categories</option>
                  <option value="Apartment">Apartment</option>
                  <option value="Villa">Luxury Villa</option>
                  <option value="Commercial">Commercial Office</option>
                </select>
              </div>

              <div>
                <select
                  value={selectedBhk}
                  onChange={(e) => setSelectedBhk(e.target.value)}
                  className="w-full rounded-full border border-[#2A2725]/20 bg-[#F5F1E8] px-4 py-2.5 text-xs sm:text-sm text-[#2A2725] outline-none transition focus:border-[#2A2725]"
                >
                  <option value="All">Any Bedrooms</option>
                  <option value="2">2 BHK</option>
                  <option value="3">3 BHK</option>
                  <option value="4">4+ BHK</option>
                </select>
              </div>

              <div>
                <select
                  value={maxRent}
                  onChange={(e) => setMaxRent(e.target.value)}
                  className="w-full rounded-full border border-[#2A2725]/20 bg-[#F5F1E8] px-4 py-2.5 text-xs sm:text-sm text-[#2A2725] outline-none transition focus:border-[#2A2725]"
                >
                  <option value="All">Any Rent</option>
                  <option value="60000">Up to ₹60,000 / mo</option>
                  <option value="100000">Up to ₹1.0 Lakh / mo</option>
                  <option value="200000">Up to ₹2.0 Lakhs / mo</option>
                  <option value="350000">Up to ₹3.5 Lakhs / mo</option>
                  <option value="500000">Up to ₹5.0 Lakhs+ / mo</option>
                </select>
              </div>
            </div>

            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-[#2A2725]/70">
              <div>
                Showing <strong className="text-[#2A2725] font-semibold">{filteredProperties.length}</strong> rental residences
                {selectedType !== "All" && ` · ${selectedType}`}
              </div>

              <div className="flex items-center gap-5">
                <div className="flex items-center gap-1.5">
                  <span className="uppercase tracking-[0.12em] text-[10px]">Sort:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="bg-transparent text-[#2A2725] font-semibold outline-none cursor-pointer"
                  >
                    <option value="featured">Featured</option>
                    <option value="price-asc">Rent: Low to High</option>
                    <option value="price-desc">Rent: High to Low</option>
                    <option value="area-desc">Area: Largest</option>
                  </select>
                </div>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#2A2725] hover:opacity-65 cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Reset</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 3. LISTINGS GRID */}
        <section className="mx-auto w-full max-w-[1440px] px-4 py-10 sm:px-8 md:px-10">
          {isLoading && properties.length === 0 ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-96 rounded-[24px] bg-[#F5F1E8] animate-pulse border border-[#2A2725]/15" />
              ))}
            </div>
          ) : filteredProperties.length === 0 ? (
            <div className="rounded-[28px] border border-[#2A2725]/20 bg-[#F5F1E8] p-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#2A2725] text-[#EDE6D6]">
                <Building className="h-6 w-6" />
              </div>
              <h3 className="mt-5 font-serif text-3xl font-normal text-[#2A2725]">
                No Rental Residences Match Your Query
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#2A2725]/75">
                Try widening your budget range or selecting all categories.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-6 rounded-full bg-[#2A2725] px-7 py-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#EDE6D6] hover:bg-[#1C398E] hover:text-white transition cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredProperties.map((prop) => (
                <RentalCard
                  key={prop.id}
                  property={prop}
                  isSaved={savedIds.includes(prop.id)}
                  onToggleSave={handleToggleSave}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default function RentPropertiesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#EDE6D6] text-sm text-[#2A2725]">
          Loading residences...
        </div>
      }
    >
      <RentPropertiesContent />
    </Suspense>
  );
}
