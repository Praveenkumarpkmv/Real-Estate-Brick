"use client";

// Re-export from centralized AdminContext to preserve 100% backward compatibility
export {
  AdminProvider as PropertyProvider,
  useProperties,
  useAdminStore,
} from "./AdminContext";
