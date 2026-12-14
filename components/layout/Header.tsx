"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCurrency, CurrencyCode } from "@/context/CurrencyContext";

const NAV_ITEMS = [
  { label: "RESIDENCES", href: "/properties/buy" },
  { label: "STAYS", href: "/properties/rent" },
  { label: "DEVELOPMENTS", href: "/projects" },
  { label: "LIST PROPERTY", href: "/post-property" },
  { label: "ABOUT", href: "/about" },
  { label: "CONTACT", href: "/contact" },
  { label: "PORTAL", href: "/login" },
];

export default function Header() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolledPastHero, setScrolledPastHero] = useState(false);
  const { currency, setCurrency } = useCurrency();

  const isHome = pathname === "/";

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleScroll = () => {
      if (!isHome) {
        setScrolledPastHero(true);
        return;
      }
      setScrolledPastHero(window.scrollY > window.innerHeight * 0.72);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isHome]);

  const useLightBar = !isHome || scrolledPastHero;

  return (
    <header
      className={`fixed left-0 top-0 z-50 w-full px-6 py-4 md:px-10 transition-colors duration-300 ${
        useLightBar
          ? "bg-[#EDE6D6]/90 backdrop-blur-md border-b border-[#2A2725]/10 text-[#2A2725]"
          : "bg-gradient-to-b from-black/55 via-black/25 to-transparent text-white"
      }`}
    >
      <div className="flex items-start justify-between">
        {/* Left Brand Mark */}
        <Link
          href="/"
          className={`text-lg md:text-xl font-semibold leading-none tracking-[-0.02em] uppercase hover:opacity-80 transition-opacity ${
            useLightBar ? "text-[#2A2725]" : "text-white drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)]"
          }`}
        >
          BRICK / HOMES
        </Link>

        {/* Right Menu Trigger & Bright Dropdown */}
        <div className="relative flex flex-col items-end">
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-label="Toggle navigation menu"
            onClick={() => setMenuOpen((prev) => !prev)}
            className={`flex items-center gap-2.5 text-sm md:text-base font-bold leading-none tracking-tight uppercase cursor-pointer hover:opacity-80 transition-opacity ${
              useLightBar ? "text-[#2A2725]" : "text-white drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)]"
            }`}
          >
            <span>{menuOpen ? "CLOSE" : "MENU"}</span>
            <span
              className={`grid grid-cols-2 gap-[2px] transition-transform duration-300 ${
                menuOpen ? "rotate-45" : "rotate-0"
              }`}
              aria-hidden="true"
            >
              <span className="h-[3.5px] w-[3.5px] rounded-full bg-current" />
              <span className="h-[3.5px] w-[3.5px] rounded-full bg-current" />
              <span className="h-[3.5px] w-[3.5px] rounded-full bg-current" />
              <span className="h-[3.5px] w-[3.5px] rounded-full bg-current" />
            </span>
          </button>

          {menuOpen && (
            <nav
              aria-label="Primary navigation"
              className="mt-3 flex flex-col items-end gap-2 rounded-2xl bg-[#2A2725]/95 backdrop-blur-md border border-white/15 px-6 py-5 text-right text-white shadow-2xl"
            >
              {NAV_ITEMS.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href !== "/" && pathname?.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className={`text-sm md:text-base font-bold uppercase leading-[1.25] tracking-tight transition-colors ${
                      isActive
                        ? "text-white underline underline-offset-4"
                        : "text-white/95 hover:text-[#EDE6D6]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}

              {/* Currency Switcher */}
              <div className="pt-3 mt-1 border-t border-white/15 flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.12em] uppercase">
                {(["INR", "USD", "AED", "GBP", "EUR"] as CurrencyCode[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setCurrency(code)}
                    className={`cursor-pointer transition-colors ${
                      currency === code
                        ? "text-white underline underline-offset-4"
                        : "text-white/65 hover:text-white"
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>
            </nav>
          )}
        </div>
      </div>
    </header>
  );
}
