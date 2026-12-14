"use client";

import React from "react";
import Link from "next/link";

interface BrickLogoProps {
  size?: "sm" | "md" | "lg";
  collapsed?: boolean;
  href?: string;
  variant?: "dark" | "light";
  className?: string;
}

export default function BrickLogo({
  size = "md",
  collapsed = false,
  href = "/admin/dashboard",
  variant = "dark",
  className = "",
}: BrickLogoProps) {
  const isDark = variant === "dark";

  const content = (
    <div className={`flex items-center gap-3 shrink-0 ${className}`}>
      {/* Brand Icon Mark */}
      <div
        className={`flex items-center justify-center rounded-xl font-heading font-black shadow-sm shrink-0 transition ${
          isDark
            ? "bg-gradient-to-tr from-purple-600 to-coral-400 text-white border border-purple-400/40 shadow-purple-950/50"
            : "bg-gradient-to-tr from-purple-600 to-coral-400 text-white border border-purple-200"
        } ${
          size === "sm"
            ? "h-9 w-9 text-lg"
            : size === "lg"
            ? "h-14 w-14 text-2xl"
            : "h-10 w-10 text-xl"
        }`}
      >
        B
      </div>

      {/* Brand Text Details (hidden when sidebar is collapsed) */}
      {!collapsed && (
        <div className="flex flex-col text-left shrink-0">
          <div className="flex items-center gap-2 whitespace-nowrap">
            <span
              className={`font-heading font-bold tracking-tight leading-none ${
                size === "lg" ? "text-2xl" : "text-xl"
              } ${isDark ? "text-white" : "text-[#20202A]"}`}
            >
              Brick<span className={isDark ? "text-coral-400" : "text-purple-700"}>.</span>
            </span>

            <span
              className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border leading-none font-sans ${
                isDark
                  ? "bg-purple-500/20 text-purple-200 border-purple-400/30"
                  : "bg-purple-100 text-purple-800 border-purple-200"
              }`}
            >
              Admin
            </span>
          </div>

          <span
            className={`text-[11px] font-medium tracking-wide mt-1 whitespace-nowrap font-sans ${
              isDark ? "text-slate-400" : "text-slate-500"
            }`}
          >
            Estates Pvt Ltd
          </span>
        </div>
      )}
    </div>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="inline-flex items-center focus:outline-none focus:ring-2 focus:ring-purple-500/30 rounded-xl transition"
      >
        {content}
      </Link>
    );
  }

  return content;
}
