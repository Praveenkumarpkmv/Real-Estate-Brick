"use client";

import React from "react";
import Link from "next/link";

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer
      id="contact"
      className="w-full bg-[#EDE6D6] px-4 py-8 md:px-8 md:py-12 text-[#2A2725]"
    >
      <div className="mx-auto max-w-[1440px] rounded-[20px] md:rounded-[30px] border border-[#2A2725]/20 px-5 py-6 md:px-10 md:py-10">
        {/* Top Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs md:text-sm uppercase">
          <span className="font-semibold tracking-[0.08em]">BRICK / HOMES</span>
          <span className="tracking-[0.12em] text-[#2A2725]/75">SPACE, CONSIDERED.</span>
        </div>

        {/* Hairline Divider */}
        <div className="my-6 md:my-8 h-px w-full bg-[#2A2725]/20" />

        {/* Middle 2-Column Editorial Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-12 py-4 md:py-8">
          {/* Left Display Headline */}
          <div className="space-y-4">
            <h2 className="font-serif text-[clamp(3rem,11vw,6.5rem)] leading-[0.88] tracking-[-0.03em] text-[#2A2725]">
              Space,
              <br />
              considered.
            </h2>
            <p className="max-w-md text-sm md:text-xl leading-snug text-[#2A2725]/80">
              Residences shaped by architecture, light, and material.
            </p>
          </div>

          {/* Right Link Columns */}
          <div className="grid grid-cols-2 gap-12 sm:gap-20 text-sm">
            <div className="space-y-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2A2725]/55">
                EXPLORE
              </p>
              <ul className="space-y-2 text-[#2A2725]">
                <li>
                  <Link href="/properties/buy" className="hover:opacity-60 transition-opacity">
                    Residences
                  </Link>
                </li>
                <li>
                  <Link href="/properties/rent" className="hover:opacity-60 transition-opacity">
                    Stays &amp; Leases
                  </Link>
                </li>
                <li>
                  <Link href="/projects" className="hover:opacity-60 transition-opacity">
                    Developments
                  </Link>
                </li>
                <li>
                  <Link href="/post-property" className="hover:opacity-60 transition-opacity">
                    List Property
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2A2725]/55">
                CONNECT
              </p>
              <ul className="space-y-2 text-[#2A2725]">
                <li>
                  <Link href="/about" className="hover:opacity-60 transition-opacity">
                    About Brick
                  </Link>
                </li>
                <li>
                  <Link href="/faq" className="hover:opacity-60 transition-opacity">
                    FAQ
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:opacity-60 transition-opacity">
                    Contact
                  </Link>
                </li>
                <li>
                  <Link href="/login" className="hover:opacity-60 transition-opacity">
                    Client Portal
                  </Link>
                </li>
                <li>
                  <Link href="/admin/login" className="hover:opacity-60 transition-opacity">
                    Admin Desk
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Hairline Divider */}
        <div className="my-6 md:my-8 h-px w-full bg-[#2A2725]/20" />

        {/* Bottom Meta Bar */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-[11px] uppercase tracking-[0.1em] text-[#2A2725]/70">
          <div className="space-y-1">
            <p className="font-semibold text-[#2A2725]">&copy; BRICK / HOMES 2026</p>
            <p>CURATED PRIVATE RESIDENCES &amp; ARCHITECTURAL ESTATES</p>
            <div className="flex items-center gap-2 pt-1 normal-case tracking-normal text-xs text-[#2A2725]/80">
              <span className="h-2 w-2 rounded-full bg-emerald-500 inline-block" />
              <span>Private viewings open</span>
            </div>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className="self-start sm:self-end font-semibold tracking-[0.14em] text-[#2A2725] hover:opacity-60 transition-opacity cursor-pointer"
          >
            BACK TO TOP ↑
          </button>
        </div>
      </div>
    </footer>
  );
}
