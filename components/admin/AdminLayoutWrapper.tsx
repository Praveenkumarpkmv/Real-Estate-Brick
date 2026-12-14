"use client";

import React, { Suspense } from "react";
import { usePathname } from "next/navigation";
import AdminLayoutShell from "./AdminLayoutShell";
import { PropertyProvider } from "@/context/PropertyContext";

function AdminLayoutInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // If on login page, render clean auth canvas without dashboard chrome
  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  return (
    <PropertyProvider>
      <AdminLayoutShell>{children}</AdminLayoutShell>
    </PropertyProvider>
  );
}

export default function AdminLayoutWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0d241f]" />}>
      <AdminLayoutInner>{children}</AdminLayoutInner>
    </Suspense>
  );
}
