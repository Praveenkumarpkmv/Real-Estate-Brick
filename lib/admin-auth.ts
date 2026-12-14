import { AdminUser, AdminRole } from "../types/admin";

export const DEMO_ADMIN_ACCOUNTS: { user: AdminUser; passwordHash: string; label: string }[] = [
  {
    user: {
      id: "usr_super_01",
      name: "Rajeshwar Sengupta",
      email: "admin@brick.com",
      role: "SUPER_ADMIN",
      department: "Executive Leadership",
      phone: "+91 98450 12001",
      status: "ACTIVE",
      lastLogin: "2026-11-20T09:15:00.000Z",
      createdAt: "2024-01-15T00:00:00.000Z",
    },
    passwordHash: "BrickAdmin@2026",
    label: "Super Admin (Full Root Access)",
  },
  {
    user: {
      id: "usr_pm_02",
      name: "Ananya Deshmukh",
      email: "properties@brick.com",
      role: "PROPERTY_MANAGER",
      department: "Listing & Approvals",
      phone: "+91 98200 45012",
      status: "ACTIVE",
      lastLogin: "2026-11-20T08:30:00.000Z",
      createdAt: "2024-03-10T00:00:00.000Z",
    },
    passwordHash: "PropertyOps@2026",
    label: "Property Manager (Listings & Approvals)",
  },
  {
    user: {
      id: "usr_sales_03",
      name: "Vikramaditya Nair",
      email: "sales@brick.com",
      role: "SALES_LEAD",
      department: "CRM & Transaction Advisory",
      phone: "+91 97110 88921",
      status: "ACTIVE",
      lastLogin: "2026-11-19T17:45:00.000Z",
      createdAt: "2024-04-01T00:00:00.000Z",
    },
    passwordHash: "SalesLead@2026",
    label: "Sales Lead (Leads & Customer Relations)",
  },
  {
    user: {
      id: "usr_comp_04",
      name: "Pooja Krishnan",
      email: "compliance@brick.com",
      role: "COMPLIANCE_OFFICER",
      department: "Legal & RERA Audit",
      phone: "+91 99400 33419",
      status: "ACTIVE",
      lastLogin: "2026-11-20T07:50:00.000Z",
      createdAt: "2024-05-20T00:00:00.000Z",
    },
    passwordHash: "Compliance@2026",
    label: "Compliance Officer (RERA & Title Verification)",
  },
];

export const ADMIN_SESSION_COOKIE = "brick_admin_session";

export interface AdminSession {
  user: AdminUser;
  token: string;
  expiresAt: string;
}

export function getRoleBadgeClass(role: AdminRole): string {
  switch (role) {
    case "SUPER_ADMIN":
      return "bg-purple-100 text-purple-800 border-purple-200";
    case "PROPERTY_MANAGER":
      return "bg-emerald-100 text-emerald-800 border-emerald-200";
    case "SALES_LEAD":
      return "bg-blue-100 text-blue-800 border-blue-200";
    case "COMPLIANCE_OFFICER":
      return "bg-amber-100 text-amber-800 border-amber-200";
    default:
      return "bg-slate-100 text-slate-800 border-slate-200";
  }
}

export function formatRoleLabel(role: AdminRole): string {
  switch (role) {
    case "SUPER_ADMIN":
      return "Super Administrator";
    case "PROPERTY_MANAGER":
      return "Property Manager";
    case "SALES_LEAD":
      return "Sales & CRM Lead";
    case "COMPLIANCE_OFFICER":
      return "Compliance & Legal Officer";
    default:
      return role;
  }
}
