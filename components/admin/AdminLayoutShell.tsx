"use client";

import React, { useState, useEffect } from "react";
import AdminSidebar from "./AdminSidebar";
import AdminTopNav from "./AdminTopNav";
import { AdminUser } from "@/types/admin";
import { DEMO_ADMIN_ACCOUNTS } from "@/lib/admin-auth";

interface AdminLayoutShellProps {
  children: React.ReactNode;
}

export default function AdminLayoutShell({ children }: AdminLayoutShellProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<AdminUser>(DEMO_ADMIN_ACCOUNTS[0].user);

  useEffect(() => {
    // Attempt to read session from API or cookie
    async function checkSession() {
      try {
        const res = await fetch("/api/admin/auth/session");
        if (res.ok) {
          const data = await res.json();
          if (data.user) {
            setCurrentUser(data.user);
          }
        }
      } catch {
        // Fallback to initial demo user
      }
    }
    checkSession();
  }, []);

  return (
    <div className="min-h-screen bg-[#f8faf9] text-slate-800">
      {/* PERSISTENT & MOBILE SIDEBAR */}
      <AdminSidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      {/* TOP NAVIGATION */}
      <AdminTopNav
        collapsed={sidebarCollapsed}
        onOpenMobile={() => setMobileSidebarOpen(true)}
        currentUser={currentUser}
      />

      {/* MAIN CONTENT AREA */}
      <main
        className={`min-h-[calc(100vh-5rem)] p-4 sm:p-6 lg:p-8 transition-all duration-300 ${
          sidebarCollapsed ? "lg:pl-24" : "lg:pl-76"
        }`}
      >
        <div className="mx-auto max-w-[1600px] space-y-8">
          {children}
        </div>
      </main>
    </div>
  );
}
