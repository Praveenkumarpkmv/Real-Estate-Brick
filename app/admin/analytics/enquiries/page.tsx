"use client";

import { redirect } from "next/navigation";
import { useEffect } from "react";

export default function AnalyticsEnquiriesRedirect() {
  useEffect(() => {
    window.location.href = "/admin/analytics?tab=enquiries";
  }, []);

  return <div className="p-8 text-center text-xs text-slate-400">Loading Enquiry Reports...</div>;
}
