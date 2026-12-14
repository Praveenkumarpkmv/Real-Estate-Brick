"use client";

import { redirect } from "next/navigation";
import { useEffect } from "react";

export default function AnalyticsPropertiesRedirect() {
  useEffect(() => {
    window.location.href = "/admin/analytics?tab=properties";
  }, []);

  return <div className="p-8 text-center text-xs text-slate-400">Loading Property Analytics...</div>;
}
