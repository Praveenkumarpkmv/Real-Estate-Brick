"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AdminUser } from "@/types/admin";
import { DEMO_ADMIN_ACCOUNTS, getRoleBadgeClass, formatRoleLabel } from "@/lib/admin-auth";
import { useAdminStore } from "@/context/AdminContext";
import { formatTime } from "@/lib/date-utils";
import {
  Menu,
  Search,
  Bell,
  Plus,
  ChevronDown,
  User,
  LogOut,
  Shield,
  Building2,
  Layers,
  MessageSquare,
  CheckCircle2,
  AlertTriangle,
  Clock,
  X,
  Settings,
} from "lucide-react";

interface AdminTopNavProps {
  collapsed: boolean;
  onOpenMobile: () => void;
  currentUser?: AdminUser | null;
  onLogout?: () => void;
}

export default function AdminTopNav({
  collapsed,
  onOpenMobile,
  currentUser = DEMO_ADMIN_ACCOUNTS[0].user,
  onLogout,
}: AdminTopNavProps) {
  const pathname = usePathname();
  const router = useRouter();

  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [quickActionsOpen, setQuickActionsOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const quickRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotificationsOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
      if (quickRef.current && !quickRef.current.contains(event.target as Node)) {
        setQuickActionsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Keyboard shortcut for ⌘K
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchModalOpen((prev) => !prev);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Compute breadcrumbs from pathname
  const pathSegments = pathname.split("/").filter(Boolean);
  const breadcrumbs = pathSegments.map((segment, index) => {
    const url = "/" + pathSegments.slice(0, index + 1).join("/");
    const label =
      segment === "admin"
        ? "Admin"
        : segment
            .split("-")
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(" ");
    return { label, url, isLast: index === pathSegments.length - 1 };
  });

  const {
    notifications,
    unreadNotificationsCount,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    properties,
    projects,
    customers,
    enquiries,
    agents,
    developers,
  } = useAdminStore();

  return (
    <header
      className={`sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 sm:px-6 lg:px-8 backdrop-blur transition-all duration-300 ${
        collapsed ? "lg:pl-24" : "lg:pl-76"
      }`}
    >
      {/* LEFT: Mobile Menu Button & Breadcrumbs */}
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={onOpenMobile}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex flex-col">
          <nav className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
            {breadcrumbs.map((crumb, idx) => (
              <React.Fragment key={crumb.url}>
                {idx > 0 && <span>/</span>}
                {crumb.isLast ? (
                  <span className="text-emerald-800 font-bold">{crumb.label}</span>
                ) : (
                  <Link href={crumb.url} className="hover:text-slate-600 transition">
                    {crumb.label}
                  </Link>
                )}
              </React.Fragment>
            ))}
          </nav>
          <h1 className="text-base font-bold text-slate-900 tracking-tight">
            {breadcrumbs[breadcrumbs.length - 1]?.label || "Dashboard"}
          </h1>
        </div>
      </div>

      {/* RIGHT: Search, Notifications, Quick Actions, Profile */}
      <div className="flex items-center gap-2.5 sm:gap-3.5">
        {/* Global Search Trigger */}
        <div className="relative hidden md:block">
          <button
            type="button"
            onClick={() => setSearchModalOpen(true)}
            className="flex h-9 w-60 items-center justify-between rounded-xl border border-slate-200 bg-slate-50/80 px-3 text-xs text-slate-400 hover:border-emerald-600/40 hover:bg-white transition shadow-xs"
          >
            <div className="flex items-center gap-2">
              <Search className="h-3.5 w-3.5 text-slate-400" />
              <span>Search properties, leads...</span>
            </div>
            <kbd className="hidden rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 sm:inline-block">
              ⌘K
            </kbd>
          </button>
        </div>

        {/* Quick Add Button & Dropdown */}
        <div className="relative" ref={quickRef}>
          <button
            type="button"
            onClick={() => setQuickActionsOpen(!quickActionsOpen)}
            className="flex h-9 items-center gap-1.5 rounded-xl bg-emerald-800 px-3 text-xs font-semibold text-white shadow-xs hover:bg-emerald-700 transition"
          >
            <Plus className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Create</span>
            <ChevronDown className="h-3 w-3 opacity-80" />
          </button>

          {quickActionsOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl ring-1 ring-black/5 z-50">
              <Link
                href="/admin/properties/add"
                onClick={() => setQuickActionsOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-900 transition"
              >
                <Building2 className="h-4 w-4 text-emerald-700" />
                <span>Add New Property</span>
              </Link>
              <Link
                href="/admin/projects/add"
                onClick={() => setQuickActionsOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-900 transition"
              >
                <Layers className="h-4 w-4 text-emerald-700" />
                <span>Add Development Project</span>
              </Link>
              <Link
                href="/admin/enquiries"
                onClick={() => setQuickActionsOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-900 transition"
              >
                <MessageSquare className="h-4 w-4 text-emerald-700" />
                <span>Record Client Enquiry</span>
              </Link>
            </div>
          )}
        </div>

        {/* Notifications Popover */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setNotificationsOpen(!notificationsOpen)}
            className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition"
            title="Notifications"
          >
            <Bell className="h-4 w-4" />
            {unreadNotificationsCount > 0 && (
              <span className="absolute top-1.5 right-1.5 flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-600"></span>
              </span>
            )}
          </button>

          {notificationsOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-slate-200 bg-white shadow-2xl ring-1 ring-black/5 z-50 overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/80 px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900 text-sm">Notifications</span>
                  {unreadNotificationsCount > 0 && (
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800">
                      {unreadNotificationsCount} New
                    </span>
                  )}
                </div>
                {unreadNotificationsCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllNotificationsAsRead}
                    className="text-xs font-semibold text-emerald-700 hover:text-emerald-900"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                {notifications.slice(0, 6).map((item) => (
                  <Link
                    key={item.id}
                    href={item.link || item.href || "/admin/notifications"}
                    onClick={() => {
                      markNotificationAsRead(item.id);
                      setNotificationsOpen(false);
                    }}
                    className={`flex items-start gap-3 p-3.5 transition ${
                      item.read ? "hover:bg-slate-50/80" : "bg-emerald-50/30 hover:bg-emerald-50/60"
                    }`}
                  >
                    <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800">
                      {item.category === "APPROVAL" ? (
                        <Clock className="h-4 w-4 text-purple-600" />
                      ) : item.category === "ENQUIRY" ? (
                        <MessageSquare className="h-4 w-4 text-blue-600" />
                      ) : item.severity === "CRITICAL" || item.type === "error" ? (
                        <AlertTriangle className="h-4 w-4 text-rose-600" />
                      ) : (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-bold text-slate-900 flex items-center justify-between">
                        <span>{item.title}</span>
                        {!item.read && <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />}
                      </p>
                      <p className="text-xs text-slate-500 line-clamp-2 mt-0.5">
                        {item.message || item.description}
                      </p>
                      <span suppressHydrationWarning className="text-[10px] font-semibold text-slate-400 mt-1 block">
                        {formatTime(item.timestamp)}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>

              <div className="border-t border-slate-100 bg-slate-50/50 p-2.5 flex items-center justify-between px-4">
                <Link
                  href="/admin/notifications"
                  onClick={() => setNotificationsOpen(false)}
                  className="text-xs font-bold text-emerald-800 hover:text-emerald-950"
                >
                  View All Notifications &rarr;
                </Link>
                <Link
                  href="/admin/activity-logs"
                  onClick={() => setNotificationsOpen(false)}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800"
                >
                  Audit Trail
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Profile Dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-3 rounded-xl border border-slate-200 p-1.5 hover:bg-slate-50 transition"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-900 font-bold text-white text-xs">
              {currentUser?.name?.charAt(0) || "A"}
            </div>
            <div className="hidden text-left xl:block">
              <p className="text-xs font-bold text-slate-900 leading-tight">
                {currentUser?.name || "Rajeshwar Sengupta"}
              </p>
              <p className="text-[11px] font-medium text-slate-500 leading-tight">
                {currentUser?.role ? formatRoleLabel(currentUser.role) : "Super Administrator"}
              </p>
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-slate-400 hidden xl:block" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl ring-1 ring-black/5 z-50">
              <div className="border-b border-slate-100 p-3">
                <p className="text-sm font-bold text-slate-900">{currentUser?.name}</p>
                <p className="text-xs text-slate-500">{currentUser?.email}</p>
                <div className="mt-2 flex items-center gap-2">
                  <span
                    className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${
                      currentUser?.role
                        ? getRoleBadgeClass(currentUser.role)
                        : "bg-purple-100 text-purple-800 border-purple-200"
                    }`}
                  >
                    {currentUser?.role ? formatRoleLabel(currentUser.role) : "Super Administrator"}
                  </span>
                  <span className="text-[10px] text-slate-400 font-medium">
                    {currentUser?.department || "Executive"}
                  </span>
                </div>
              </div>

              <div className="py-1">
                <Link
                  href="/admin/users"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 transition"
                >
                  <User className="h-4 w-4 text-slate-400" />
                  <span>Admin User Directory</span>
                </Link>
                <Link
                  href="/admin/roles"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 transition"
                >
                  <Shield className="h-4 w-4 text-slate-400" />
                  <span>Roles & Access Matrix</span>
                </Link>
                <Link
                  href="/admin/settings"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 transition"
                >
                  <Settings className="h-4 w-4 text-slate-400" />
                  <span>System Settings</span>
                </Link>
              </div>

              <div className="border-t border-slate-100 pt-1">
                <button
                  type="button"
                  onClick={async () => {
                    setProfileOpen(false);
                    if (onLogout) {
                      onLogout();
                    } else {
                      await fetch("/api/admin/auth/logout", { method: "POST" });
                      router.push("/admin/login");
                    }
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 transition"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign Out of Administration</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Global Search Modal */}
      {searchModalOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-4 pt-20 backdrop-blur-xs">
          <div className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl ring-1 ring-black/10 overflow-hidden">
            <div className="flex items-center border-b border-slate-200 px-4 py-3">
              <Search className="h-5 w-5 text-slate-400 mr-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search properties, projects, customer leads by code or title..."
                className="w-full text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
                autoFocus
              />
              <button
                type="button"
                onClick={() => setSearchModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-4 max-h-96 overflow-y-auto space-y-3">
              {searchQuery.trim() ? (
                <div className="space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Search Results for &ldquo;{searchQuery}&rdquo;
                  </p>

                  <div className="space-y-1.5">
                    {/* Matching properties */}
                    {properties
                      .filter(
                        (p) =>
                          p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.location.locality.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.location.city.toLowerCase().includes(searchQuery.toLowerCase())
                      )
                      .slice(0, 4)
                      .map((p) => (
                        <Link
                          key={p.id}
                          href={`/admin/properties/${p.id}`}
                          onClick={() => setSearchModalOpen(false)}
                          className="flex items-center justify-between p-2 rounded-xl border border-slate-100 hover:border-emerald-600 hover:bg-emerald-50/50 transition text-xs"
                        >
                          <div className="flex items-center gap-2">
                            <span className="rounded bg-emerald-50 px-1.5 py-0.5 font-mono font-bold text-emerald-800 border border-emerald-200">
                              {p.code}
                            </span>
                            <span className="font-semibold text-slate-800 line-clamp-1">{p.title}</span>
                          </div>
                          <span className="font-bold text-slate-900 whitespace-nowrap">{p.formattedPrice}</span>
                        </Link>
                      ))}

                    {/* Matching projects */}
                    {projects
                      .filter(
                        (proj) =>
                          proj.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          proj.developerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          proj.location.city.toLowerCase().includes(searchQuery.toLowerCase())
                      )
                      .slice(0, 3)
                      .map((proj) => (
                        <Link
                          key={proj.id}
                          href={`/admin/projects/${proj.id}`}
                          onClick={() => setSearchModalOpen(false)}
                          className="flex items-center justify-between p-2 rounded-xl border border-slate-100 hover:border-emerald-600 hover:bg-emerald-50/50 transition text-xs"
                        >
                          <div className="flex items-center gap-2">
                            <span className="rounded bg-purple-50 px-1.5 py-0.5 font-bold text-purple-800 border border-purple-200">
                              Project
                            </span>
                            <span className="font-semibold text-slate-800">{proj.name}</span>
                          </div>
                          <span className="text-slate-400">{proj.developerName}</span>
                        </Link>
                      ))}

                    {/* Matching customers */}
                    {customers
                      .filter(
                        (c) =>
                          c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          c.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          c.phone.includes(searchQuery)
                      )
                      .slice(0, 3)
                      .map((c) => (
                        <Link
                          key={c.id}
                          href={`/admin/customers/${c.id}`}
                          onClick={() => setSearchModalOpen(false)}
                          className="flex items-center justify-between p-2 rounded-xl border border-slate-100 hover:border-blue-600 hover:bg-blue-50/50 transition text-xs"
                        >
                          <div className="flex items-center gap-2">
                            <span className="rounded bg-blue-50 px-1.5 py-0.5 font-bold text-blue-800 border border-blue-200">
                              Customer
                            </span>
                            <span className="font-semibold text-slate-800">{c.name}</span>
                          </div>
                          <span className="text-slate-400">{c.city}</span>
                        </Link>
                      ))}

                    {/* Matching enquiries */}
                    {enquiries
                      .filter(
                        (e) =>
                          e.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          e.customerPhone.includes(searchQuery) ||
                          (e.propertyCode && e.propertyCode.toLowerCase().includes(searchQuery.toLowerCase()))
                      )
                      .slice(0, 3)
                      .map((e) => (
                        <Link
                          key={e.id}
                          href={`/admin/enquiries/${e.id}`}
                          onClick={() => setSearchModalOpen(false)}
                          className="flex items-center justify-between p-2 rounded-xl border border-slate-100 hover:border-amber-600 hover:bg-amber-50/50 transition text-xs"
                        >
                          <div className="flex items-center gap-2">
                            <span className="rounded bg-amber-50 px-1.5 py-0.5 font-bold text-amber-800 border border-amber-200">
                              Lead
                            </span>
                            <span className="font-semibold text-slate-800">{e.customerName}</span>
                          </div>
                          <span className="text-slate-400 font-mono text-[11px]">{e.status}</span>
                        </Link>
                      ))}

                    {/* Matching agents */}
                    {agents
                      .filter(
                        (a) =>
                          a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (a.agencyName && a.agencyName.toLowerCase().includes(searchQuery.toLowerCase()))
                      )
                      .slice(0, 2)
                      .map((a) => (
                        <Link
                          key={a.id}
                          href={`/admin/business/agents`}
                          onClick={() => setSearchModalOpen(false)}
                          className="flex items-center justify-between p-2 rounded-xl border border-slate-100 hover:border-emerald-600 hover:bg-emerald-50/50 transition text-xs"
                        >
                          <div className="flex items-center gap-2">
                            <span className="rounded bg-emerald-50 px-1.5 py-0.5 font-bold text-emerald-800 border border-emerald-200">
                              Agent
                            </span>
                            <span className="font-semibold text-slate-800">{a.name}</span>
                          </div>
                          <span className="text-slate-400">{a.city || a.operatingCities[0]}</span>
                        </Link>
                      ))}
                  </div>
                </div>
              ) : (
                <>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Quick Shortcuts
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      href="/admin/properties"
                      onClick={() => setSearchModalOpen(false)}
                      className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 hover:border-emerald-700 hover:bg-emerald-50/50 transition text-xs font-semibold text-slate-800"
                    >
                      <Building2 className="h-4 w-4 text-emerald-700" />
                      <span>View Properties ({properties.length})</span>
                    </Link>
                    <Link
                      href="/admin/approvals"
                      onClick={() => setSearchModalOpen(false)}
                      className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 hover:border-amber-600 hover:bg-amber-50/50 transition text-xs font-semibold text-slate-800"
                    >
                      <Clock className="h-4 w-4 text-amber-600" />
                      <span>Pending Approvals ({properties.filter(p => p.approvalStatus === "PENDING").length})</span>
                    </Link>
                    <Link
                      href="/admin/projects"
                      onClick={() => setSearchModalOpen(false)}
                      className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 hover:border-emerald-700 hover:bg-emerald-50/50 transition text-xs font-semibold text-slate-800"
                    >
                      <Layers className="h-4 w-4 text-emerald-700" />
                      <span>Development Projects ({projects.length})</span>
                    </Link>
                    <Link
                      href="/admin/enquiries"
                      onClick={() => setSearchModalOpen(false)}
                      className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 hover:border-emerald-700 hover:bg-emerald-50/50 transition text-xs font-semibold text-slate-800"
                    >
                      <MessageSquare className="h-4 w-4 text-emerald-700" />
                      <span>Customer Leads ({enquiries.length})</span>
                    </Link>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
