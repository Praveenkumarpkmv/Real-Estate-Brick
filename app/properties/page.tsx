"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";

function PropertiesRedirect() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const qs = searchParams.toString();
    router.replace(qs ? `/properties/buy?${qs}` : "/properties/buy");
  }, [router, searchParams]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#0B1020] text-xs font-mono text-[#83DEFF] gap-3">
      <Loader2 className="h-6 w-6 animate-spin text-[#83DEFF]" />
      <span>INITIALIZING QUANTUM PROPERTY PORTFOLIO...</span>
    </div>
  );
}

export default function PropertiesIndexPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#0B1020] text-xs font-mono text-[#83DEFF] gap-3">
          <Loader2 className="h-6 w-6 animate-spin text-[#83DEFF]" />
          <span>INITIALIZING 3D SPATIAL ENGINE...</span>
        </div>
      }
    >
      <PropertiesRedirect />
    </Suspense>
  );
}
