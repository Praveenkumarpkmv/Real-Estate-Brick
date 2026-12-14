"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import BrickLogo from "./BrickLogo";
import { useAdminStore } from "@/context/AdminContext";
import {
  LayoutDashboard,
  Building2,
  Home,
  KeyRound,
  Briefcase,
  PlusCircle,
  Clock,
  Ban,
  Layers,
  Users,
  MessageSquare,
  Mail,
  HardHat,
  BadgeCheck,
  UserCheck,
  BarChart3,
  TrendingUp,
  FileSpreadsheet,
  ShieldAlert,
  ShieldCheck,
  History,
  Settings,
  Bell,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
} from "lucide-react";

interface AdminSidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  pendingApprovalsCount?: number;
  newLeadsCount?: number;
}

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  badge?: number | string;
  badgeColor?: string;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

function SidebarNavLink({
  item,
  collapsed,
  onCloseMobile,
  pathname,
}: {
  item: NavItem;
  collapsed: boolean;
  onCloseMobile: () => void;
  pathname: string;
}) {
  const searchParams = useSearchParams();
  const [itemPath, itemQuery] = item.href.split("?");

  let isActive = false;

  if (itemPath === "/admin/dashboard") {
    isActive = pathname === "/admin/dashboard" || pathname === "/admin";
  } else if (itemPath === "/admin/properties/pending") {
    isActive = pathname === "/admin/properties/pending" || pathname === "/admin/approvals";
  } else if (pathname === itemPath) {
    if (itemQuery) {
      // Must match specific query param (e.g. ?approvalStatus=REJECTED)
      const itemParams = new URLSearchParams(itemQuery);
      isActive = true;
      for (const [k, v] of itemParams.entries()) {
        if (searchParams.get(k) !== v) {
          isActive = false;
          break;
        }
      }
    } else {
      // If the link has NO query param, it should NOT be active if a specialized query param is present
      if (itemPath === "/admin/properties" && searchParams.get("approvalStatus")) {
        isActive = false;
      } else if (itemPath === "/admin/enquiries" && searchParams.get("type")) {
        isActive = false;
      } else if (itemPath === "/admin/analytics" && searchParams.get("tab")) {
        isActive = false;
      } else {
        isActive = true;
      }
    }
  }

  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      onClick={onCloseMobile}
      title={collapsed ? item.label : undefined}
      className={`group relative flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition-all ${
        isActive
          ? "bg-emerald-700/80 text-white shadow-sm font-semibold"
          : "text-slate-300 hover:bg-emerald-900/50 hover:text-white"
      } ${collapsed ? "justify-center px-2" : ""}`}
    >
      <Icon
        className={`shrink-0 transition-transform ${
          isActive
            ? "text-emerald-200"
            : "text-slate-400 group-hover:text-emerald-300"
        } ${collapsed ? "h-5 w-5" : "h-4 w-4"}`}
      />

      {!collapsed && <span className="flex-1 truncate">{item.label}</span>}

      {!collapsed && item.badge !== undefined && (
        <span
          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
            item.badgeColor || "bg-emerald-600 text-white"
          }`}
        >
          {item.badge}
        </span>
      )}

      {collapsed && item.badge !== undefined && (
        <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-emerald-400 ring-2 ring-[#0d241f]" />
      )}
    </Link>
  );
}

export default function AdminSidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  pendingApprovalsCount = 3,
  newLeadsCount = 4,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const { properties, enquiries, unreadNotificationsCount } = useAdminStore();
  const livePendingCount = properties.filter((p) => p.approvalStatus === "PENDING").length;
  const liveLeadsCount = enquiries.filter((e) => e.status === "NEW").length;

  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    DASHBOARD: true,
    "PROPERTY MANAGEMENT": true,
    "PROJECT MANAGEMENT": true,
    "CUSTOMER MANAGEMENT": true,
    "BUSINESS MANAGEMENT": false,
    ANALYTICS: false,
    ADMINISTRATION: false,
  });

  const toggleSection = (title: string) => {
    setOpenSections((prev) => ({
      ...prev,
      [title]: !prev[title],
    }));
  };

  const navSections: NavSection[] = [
    {
      title: "DASHBOARD",
      items: [
        {
          label: "Overview",
          href: "/admin/dashboard",
          icon: LayoutDashboard,
        },
      ],
    },
    {
      title: "PROPERTY MANAGEMENT",
      items: [
        {
          label: "All Properties",
          href: "/admin/properties",
          icon: Building2,
        },
        {
          label: "Buy Properties",
          href: "/admin/properties/buy",
          icon: Home,
        },
        {
          label: "Rent Properties",
          href: "/admin/properties/rent",
          icon: KeyRound,
        },
        {
          label: "Commercial Properties",
          href: "/admin/properties/commercial",
          icon: Briefcase,
        },
        {
          label: "Add New Property",
          href: "/admin/properties/add",
          icon: PlusCircle,
        },
        {
          label: "Pending Approvals",
          href: "/admin/properties/pending",
          icon: Clock,
          badge: livePendingCount,
          badgeColor: "bg-amber-500 text-white",
        },
        {
          label: "Rejected Listings",
          href: "/admin/properties/rejected",
          icon: Ban,
        },
      ],
    },
    {
      title: "PROJECT MANAGEMENT",
      items: [
        {
          label: "All Projects",
          href: "/admin/projects",
          icon: Layers,
        },
        {
          label: "Add New Project",
          href: "/admin/projects/add",
          icon: PlusCircle,
        },
        {
          label: "Project Categories",
          href: "/admin/projects/categories",
          icon: Briefcase,
        },
        {
          label: "Project Enquiries",
          href: "/admin/enquiries?type=Project",
          icon: MessageSquare,
        },
      ],
    },
    {
      title: "CUSTOMER MANAGEMENT",
      items: [
        {
          label: "All Customers",
          href: "/admin/customers",
          icon: Users,
        },
        {
          label: "Property Enquiries",
          href: "/admin/enquiries",
          icon: MessageSquare,
          badge: liveLeadsCount,
          badgeColor: "bg-emerald-600 text-white",
        },
        {
          label: "Customer Messages",
          href: "/admin/messages",
          icon: Mail,
        },
      ],
    },
    {
      title: "BUSINESS MANAGEMENT",
      items: [
        {
          label: "Developers",
          href: "/admin/business/developers",
          icon: HardHat,
        },
        {
          label: "Agents",
          href: "/admin/business/agents",
          icon: BadgeCheck,
        },
        {
          label: "Property Owners",
          href: "/admin/business/owners",
          icon: UserCheck,
        },
      ],
    },
    {
      title: "ANALYTICS",
      items: [
        {
          label: "Business Overview",
          href: "/admin/analytics",
          icon: BarChart3,
        },
        {
          label: "Property Performance",
          href: "/admin/analytics?tab=properties",
          icon: TrendingUp,
        },
        {
          label: "Enquiry Reports",
          href: "/admin/analytics?tab=enquiries",
          icon: FileSpreadsheet,
        },
      ],
    },
    {
      title: "ADMINISTRATION",
      items: [
        {
          label: "Notifications",
          href: "/admin/notifications",
          icon: Bell,
          badge: unreadNotificationsCount > 0 ? unreadNotificationsCount : undefined,
          badgeColor: "bg-rose-600 text-white",
        },
        {
          label: "Admin Users",
          href: "/admin/users",
          icon: ShieldAlert,
        },
        {
          label: "Roles & Permissions",
          href: "/admin/roles",
          icon: ShieldCheck,
        },
        {
          label: "Activity Logs",
          href: "/admin/activity-logs",
          icon: History,
        },
        {
          label: "Settings",
          href: "/admin/settings",
          icon: Settings,
        },
      ],
    },
  ];

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#0d241f] text-slate-300">
      {/* Brand Header */}
      <div className="flex h-20 items-center justify-between border-b border-emerald-900/60 px-4 py-3">
        <BrickLogo
          size={collapsed ? "sm" : "md"}
          collapsed={collapsed}
          variant="dark"
          className={collapsed ? "mx-auto" : ""}
        />

        {/* Desktop Collapse Toggle */}
        <button
          type="button"
          onClick={onToggleCollapse}
          className="hidden lg:flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-emerald-900/80 hover:text-white transition"
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      {/* Navigation Links Scroll Container */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6 scrollbar-thin scrollbar-thumb-emerald-950">
        <Suspense fallback={<div className="p-4 text-xs text-slate-500">Loading navigation...</div>}>
          {navSections.map((section) => {
            const isOpen = openSections[section.title] ?? true;

            return (
              <div key={section.title} className="space-y-1">
                {!collapsed && (
                  <button
                    type="button"
                    onClick={() => toggleSection(section.title)}
                    className="flex w-full items-center justify-between px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 hover:text-slate-200 transition"
                  >
                    <span>{section.title}</span>
                    <ChevronDown
                      className={`h-3 w-3 transition-transform duration-200 ${
                        isOpen ? "rotate-0" : "-rotate-90"
                      }`}
                    />
                  </button>
                )}

                {(collapsed || isOpen) && (
                  <div className="space-y-0.5">
                    {section.items.map((item) => (
                      <SidebarNavLink
                        key={item.href}
                        item={item}
                        collapsed={collapsed}
                        onCloseMobile={onCloseMobile}
                        pathname={pathname}
                      />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </Suspense>
      </div>

      {/* Bottom Footer Actions */}
      <div className="border-t border-emerald-900/60 p-3">
        <Link
          href="/"
          target="_blank"
          className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-slate-400 hover:bg-emerald-900/60 hover:text-emerald-200 transition ${
            collapsed ? "justify-center px-2" : ""
          }`}
          title="Visit Live Public Portal"
        >
          <ExternalLink className="h-4 w-4 shrink-0" />
          {!collapsed && <span>View Public Website</span>}
        </Link>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside
        className={`hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:flex lg:flex-col border-r border-emerald-900/80 transition-all duration-300 ${
          collapsed ? "lg:w-20" : "lg:w-72"
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Backdrop */}
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm lg:hidden transition-opacity"
        />
      )}

      {/* Mobile Sidebar Off-canvas */}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-72 transform transition-transform duration-300 ease-in-out lg:hidden ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {sidebarContent}
      </div>
    </>
  );
}
