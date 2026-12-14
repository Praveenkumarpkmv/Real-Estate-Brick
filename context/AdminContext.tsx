"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import {
  AdminProperty,
  AdminProject,
  AdminEnquiry,
  AdminCustomer,
  AdminAgent,
  AdminDeveloper,
  AdminOwner,
  AdminActivityLog,
  AdminNotification,
  AdminSettings,
  LeadStatus,
  ApprovalStatus,
  PropertyLifeStatus,
} from "@/types/admin";
import {
  initialAdminProperties,
  initialAdminProjects,
  initialAdminEnquiries,
  initialAdminCustomers,
  initialAdminAgents,
  initialAdminDevelopers,
  initialAdminOwners,
  initialAdminActivityLogs,
  initialAdminNotifications,
  initialAdminSettings,
} from "@/lib/admin-data";

type ApiRecord = Record<string, unknown> & {
  _id?: string;
  id?: string;
  code?: string;
  referenceNumber?: string;
  createdAt?: string;
  updatedAt?: string;
  submittedAt?: string;
  joinedAt?: string;
  registeredDate?: string;
  lastActive?: string;
  notes?: Array<{ id?: string; _id?: string; author?: string; note?: string; timestamp?: string }>;
  images?: string[];
  galleryImages?: string[];
  developer?: { name?: string };
  price?: { startingPrice?: string; priceRange?: string };
  location?: { city?: string; locality?: string };
  savedProperties?: unknown[];
};

interface AdminContextType {
  // PROPERTIES
  properties: AdminProperty[];
  getPropertyById: (id: string) => AdminProperty | undefined;
  addProperty: (property: Omit<AdminProperty, "id" | "code" | "submittedAt" | "updatedAt" | "viewsCount" | "enquiriesCount">) => AdminProperty;
  updateProperty: (id: string, updates: Partial<AdminProperty>) => boolean;
  deleteProperty: (id: string) => boolean;
  approveProperty: (id: string, adminName?: string) => boolean;
  rejectProperty: (id: string, reason: string, adminName?: string) => boolean;
  requestCorrections: (id: string, notes: string, adminName?: string) => boolean;

  // PROJECTS
  projects: AdminProject[];
  getProjectById: (id: string) => AdminProject | undefined;
  addProject: (project: Omit<AdminProject, "id" | "code" | "createdAt" | "updatedAt" | "enquiriesCount">) => AdminProject;
  updateProject: (id: string, updates: Partial<AdminProject>) => boolean;
  deleteProject: (id: string) => boolean;
  toggleProjectPublish: (id: string) => boolean;

  // ENQUIRIES (CRM)
  enquiries: AdminEnquiry[];
  getEnquiryById: (id: string) => AdminEnquiry | undefined;
  addEnquiry: (enquiry: Omit<AdminEnquiry, "id" | "referenceNumber" | "createdAt" | "updatedAt">) => AdminEnquiry;
  updateEnquiryStatus: (id: string, status: LeadStatus) => boolean;
  assignAgentToEnquiry: (enquiryId: string, agentId: string, agentName: string) => boolean;
  addEnquiryNote: (enquiryId: string, note: string, author?: string) => boolean;

  // CUSTOMERS
  customers: AdminCustomer[];
  getCustomerById: (id: string) => AdminCustomer | undefined;
  addCustomer: (customer: Omit<AdminCustomer, "id" | "registeredDate" | "lastActive">) => AdminCustomer;
  updateCustomer: (id: string, updates: Partial<AdminCustomer>) => boolean;
  toggleCustomerStatus: (id: string) => boolean;

  // AGENTS
  agents: AdminAgent[];
  getAgentById: (id: string) => AdminAgent | undefined;
  addAgent: (agent: Omit<AdminAgent, "id" | "joinedAt">) => AdminAgent;
  updateAgent: (id: string, updates: Partial<AdminAgent>) => boolean;
  toggleAgentStatus: (id: string) => boolean;

  // DEVELOPERS
  developers: AdminDeveloper[];
  getDeveloperById: (id: string) => AdminDeveloper | undefined;
  addDeveloper: (developer: Omit<AdminDeveloper, "id">) => AdminDeveloper;
  updateDeveloper: (id: string, updates: Partial<AdminDeveloper>) => boolean;
  toggleDeveloperStatus: (id: string) => boolean;

  // OWNERS
  owners: AdminOwner[];
  getOwnerById: (id: string) => AdminOwner | undefined;
  addOwner: (owner: Omit<AdminOwner, "id" | "registeredDate">) => AdminOwner;
  updateOwner: (id: string, updates: Partial<AdminOwner>) => boolean;

  // NOTIFICATIONS
  notifications: AdminNotification[];
  unreadNotificationsCount: number;
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
  addNotification: (notif: Omit<AdminNotification, "id" | "timestamp" | "read">) => void;
  clearNotifications: () => void;

  // ACTIVITY LOGS
  activityLogs: AdminActivityLog[];
  logActivity: (
    action: string,
    entityType: AdminActivityLog["entityType"],
    entityId: string,
    entityTitle: string,
    details: string,
    status?: AdminActivityLog["status"]
  ) => void;

  // SETTINGS
  settings: AdminSettings;
  updateSettings: (updates: Partial<AdminSettings>) => void;

  // GLOBAL STATE HELPERS
  isLoading?: boolean;
  refreshData?: () => Promise<void>;
  resetAllToDefault: () => void;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

// Storage Keys for immediate offline / SSR fallback
const KEYS = {
  PROPERTIES: "brick_admin_properties_v2",
  PROJECTS: "brick_admin_projects_v1",
  ENQUIRIES: "brick_admin_enquiries_v1",
  CUSTOMERS: "brick_admin_customers_v1",
  AGENTS: "brick_admin_agents_v1",
  DEVELOPERS: "brick_admin_developers_v1",
  OWNERS: "brick_admin_owners_v1",
  NOTIFICATIONS: "brick_admin_notifications_v1",
  ACTIVITY_LOGS: "brick_admin_activity_logs_v1",
  SETTINGS: "brick_admin_settings_v1",
};

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const isFetchingRef = useRef(false);

  // PROPERTIES STATE
  const [properties, setProperties] = useState<AdminProperty[]>(() => {
    if (typeof window === "undefined") return initialAdminProperties;
    try {
      const s = localStorage.getItem(KEYS.PROPERTIES);
      if (s) {
        const p = JSON.parse(s);
        if (Array.isArray(p) && p.length > 0) return p;
      }
    } catch {}
    return initialAdminProperties;
  });

  // PROJECTS STATE
  const [projects, setProjects] = useState<AdminProject[]>(() => {
    if (typeof window === "undefined") return initialAdminProjects;
    try {
      const s = localStorage.getItem(KEYS.PROJECTS);
      if (s) {
        const p = JSON.parse(s);
        if (Array.isArray(p) && p.length > 0) return p;
      }
    } catch {}
    return initialAdminProjects;
  });

  // ENQUIRIES STATE
  const [enquiries, setEnquiries] = useState<AdminEnquiry[]>(() => {
    if (typeof window === "undefined") return initialAdminEnquiries;
    try {
      const s = localStorage.getItem(KEYS.ENQUIRIES);
      if (s) {
        const p = JSON.parse(s);
        if (Array.isArray(p) && p.length > 0) return p;
      }
    } catch {}
    return initialAdminEnquiries;
  });

  // CUSTOMERS STATE
  const [customers, setCustomers] = useState<AdminCustomer[]>(() => {
    if (typeof window === "undefined") return initialAdminCustomers;
    try {
      const s = localStorage.getItem(KEYS.CUSTOMERS);
      if (s) {
        const p = JSON.parse(s);
        if (Array.isArray(p) && p.length > 0) return p;
      }
    } catch {}
    return initialAdminCustomers;
  });

  // AGENTS STATE
  const [agents, setAgents] = useState<AdminAgent[]>(() => {
    if (typeof window === "undefined") return initialAdminAgents;
    try {
      const s = localStorage.getItem(KEYS.AGENTS);
      if (s) {
        const p = JSON.parse(s);
        if (Array.isArray(p) && p.length > 0) return p;
      }
    } catch {}
    return initialAdminAgents;
  });

  // DEVELOPERS STATE
  const [developers, setDevelopers] = useState<AdminDeveloper[]>(() => {
    if (typeof window === "undefined") return initialAdminDevelopers;
    try {
      const s = localStorage.getItem(KEYS.DEVELOPERS);
      if (s) {
        const p = JSON.parse(s);
        if (Array.isArray(p) && p.length > 0) return p;
      }
    } catch {}
    return initialAdminDevelopers;
  });

  // OWNERS STATE
  const [owners, setOwners] = useState<AdminOwner[]>(() => {
    if (typeof window === "undefined") return initialAdminOwners;
    try {
      const s = localStorage.getItem(KEYS.OWNERS);
      if (s) {
        const p = JSON.parse(s);
        if (Array.isArray(p) && p.length > 0) return p;
      }
    } catch {}
    return initialAdminOwners;
  });

  // NOTIFICATIONS STATE
  const [notifications, setNotifications] = useState<AdminNotification[]>(() => {
    if (typeof window === "undefined") return initialAdminNotifications;
    try {
      const s = localStorage.getItem(KEYS.NOTIFICATIONS);
      if (s) {
        const p = JSON.parse(s);
        if (Array.isArray(p) && p.length > 0) return p;
      }
    } catch {}
    return initialAdminNotifications;
  });

  // ACTIVITY LOGS STATE
  const [activityLogs, setActivityLogs] = useState<AdminActivityLog[]>(() => {
    if (typeof window === "undefined") return initialAdminActivityLogs;
    try {
      const s = localStorage.getItem(KEYS.ACTIVITY_LOGS);
      if (s) {
        const p = JSON.parse(s);
        if (Array.isArray(p) && p.length > 0) return p;
      }
    } catch {}
    return initialAdminActivityLogs;
  });

  // SETTINGS STATE
  const [settings, setSettings] = useState<AdminSettings>(() => {
    if (typeof window === "undefined") return initialAdminSettings;
    try {
      const s = localStorage.getItem(KEYS.SETTINGS);
      if (s) {
        const p = JSON.parse(s);
        if (p && typeof p === "object") return p;
      }
    } catch {}
    return initialAdminSettings;
  });

  // PERSISTENCE EFFECTS
  useEffect(() => {
    try {
      localStorage.setItem(KEYS.PROPERTIES, JSON.stringify(properties));
    } catch {}
  }, [properties]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.PROJECTS, JSON.stringify(projects));
    } catch {}
  }, [projects]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.ENQUIRIES, JSON.stringify(enquiries));
    } catch {}
  }, [enquiries]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.CUSTOMERS, JSON.stringify(customers));
    } catch {}
  }, [customers]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.AGENTS, JSON.stringify(agents));
    } catch {}
  }, [agents]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.DEVELOPERS, JSON.stringify(developers));
    } catch {}
  }, [developers]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.OWNERS, JSON.stringify(owners));
    } catch {}
  }, [owners]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.NOTIFICATIONS, JSON.stringify(notifications));
    } catch {}
  }, [notifications]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.ACTIVITY_LOGS, JSON.stringify(activityLogs));
    } catch {}
  }, [activityLogs]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
    } catch {}
  }, [settings]);

  // =========================================================================
  // BACKEND API SYNCHRONIZATION (HYDRATION FROM MONGODB ATLAS)
  // =========================================================================
  const refreshData = useCallback(async () => {
    if (isFetchingRef.current) return;
    isFetchingRef.current = true;

    try {
      const [
        propsRes,
        projsRes,
        enqsRes,
        custsRes,
        agentsRes,
        devsRes,
        ownersRes,
        notifsRes,
        logsRes,
      ] = await Promise.allSettled([
        fetch("/api/properties?all=true&limit=100").then((r) => r.json()),
        fetch("/api/projects?limit=100").then((r) => r.json()),
        fetch("/api/enquiries?limit=100").then((r) => r.json()),
        fetch("/api/customers?limit=100").then((r) => r.json()),
        fetch("/api/agents?limit=100").then((r) => r.json()),
        fetch("/api/developers?limit=100").then((r) => r.json()),
        fetch("/api/owners?limit=100").then((r) => r.json()),
        fetch("/api/notifications?limit=100").then((r) => r.json()),
        fetch("/api/activity-logs?limit=100").then((r) => r.json()),
      ]);

      // 1. Properties
      if (propsRes.status === "fulfilled" && propsRes.value?.success && Array.isArray(propsRes.value?.data)) {
        const raw = propsRes.value.data;
        if (raw.length > 0) {
          const mapped: AdminProperty[] = raw.map((p: ApiRecord) => ({
            ...(p as unknown as AdminProperty),
            id: (p.id as string) || p._id?.toString() || (p.code as string),
            submittedAt: p.submittedAt ? new Date(p.submittedAt as string).toISOString() : (p.createdAt ? new Date(p.createdAt as string).toISOString() : new Date().toISOString()),
            updatedAt: p.updatedAt ? new Date(p.updatedAt as string).toISOString() : new Date().toISOString(),
            viewsCount: Number(p.viewsCount) || 0,
            enquiriesCount: Number(p.enquiriesCount) || 0,
          }));
          setProperties(mapped);
        }
      }

      // 2. Projects
      if (projsRes.status === "fulfilled" && projsRes.value?.success && Array.isArray(projsRes.value?.data)) {
        const raw = projsRes.value.data;
        if (raw.length > 0) {
          const mapped: AdminProject[] = raw.map((proj: ApiRecord) => ({
            ...(proj as unknown as AdminProject),
            id: (proj.id as string) || proj._id?.toString() || (proj.code as string),
            developerName: (proj.developerName as string) || proj.developer?.name || "Independent Builder",
            startingPrice: (proj.startingPrice as string) || proj.price?.startingPrice || "₹1.50 Cr",
            priceRange: (proj.priceRange as string) || proj.price?.priceRange || "₹1.50 Cr - ₹5.00 Cr",
            featuredImage: (proj.featuredImage as string) || proj.images?.[0] || "",
            galleryImages: (proj.galleryImages as string[]) || proj.images || [],
            enquiriesCount: Number(proj.enquiriesCount) || 0,
            createdAt: proj.createdAt ? new Date(proj.createdAt as string).toISOString() : new Date().toISOString(),
            updatedAt: proj.updatedAt ? new Date(proj.updatedAt as string).toISOString() : new Date().toISOString(),
          }));
          setProjects(mapped);
        }
      }

      // 3. Enquiries
      if (enqsRes.status === "fulfilled" && enqsRes.value?.success && Array.isArray(enqsRes.value?.data)) {
        const raw = enqsRes.value.data;
        if (raw.length > 0) {
          const mapped: AdminEnquiry[] = raw.map((enq: ApiRecord) => ({
            ...(enq as unknown as AdminEnquiry),
            id: (enq.id as string) || enq._id?.toString() || (enq.referenceNumber as string),
            referenceNumber: (enq.referenceNumber as string) || (enq.code as string) || "ENQ-GEN",
            status: ((enq.status || enq.leadStatus || "NEW") as string) as LeadStatus,
            createdAt: enq.createdAt ? new Date(enq.createdAt as string).toISOString() : new Date().toISOString(),
            updatedAt: enq.updatedAt ? new Date(enq.updatedAt as string).toISOString() : new Date().toISOString(),
            notes: Array.isArray(enq.notes)
              ? enq.notes.map((n) => ({
                  id: (n.id as string) || n._id?.toString() || `note-${Date.now()}`,
                  author: (n.author as string) || "Advisory Lead",
                  note: (n.note as string) || "",
                  timestamp: n.timestamp ? new Date(n.timestamp as string).toISOString() : new Date().toISOString(),
                }))
              : [],
          }));
          setEnquiries(mapped);
        }
      }

      // 4. Customers
      if (custsRes.status === "fulfilled" && custsRes.value?.success && Array.isArray(custsRes.value?.data)) {
        const raw = custsRes.value.data;
        if (raw.length > 0) {
          const mapped: AdminCustomer[] = raw.map((c: ApiRecord) => ({
            ...(c as unknown as AdminCustomer),
            id: (c.id as string) || c._id?.toString() || "",
            registeredDate: (c.registeredDate as string) || (c.createdAt ? new Date(c.createdAt as string).toLocaleDateString("en-IN") : "Recent"),
            lastActive: (c.lastActive as string) || (c.updatedAt ? new Date(c.updatedAt as string).toLocaleDateString("en-IN") : "Today"),
            totalEnquiries: Number(c.totalEnquiries) || 0,
            savedPropertiesCount: Array.isArray(c.savedProperties) ? c.savedProperties.length : 0,
          }));
          setCustomers(mapped);
        }
      }

      // 5. Agents
      if (agentsRes.status === "fulfilled" && agentsRes.value?.success && Array.isArray(agentsRes.value?.data)) {
        const raw = agentsRes.value.data;
        if (raw.length > 0) {
          const mapped: AdminAgent[] = raw.map((a: ApiRecord) => ({
            ...(a as unknown as AdminAgent),
            id: (a.id as string) || a._id?.toString() || "",
            joinedAt: (a.joinedAt as string) || (a.createdAt ? new Date(a.createdAt as string).toLocaleDateString("en-IN") : "2024"),
          }));
          setAgents(mapped);
        }
      }

      // 6. Developers
      if (devsRes.status === "fulfilled" && devsRes.value?.success && Array.isArray(devsRes.value?.data)) {
        const raw = devsRes.value.data;
        if (raw.length > 0) {
          const mapped: AdminDeveloper[] = raw.map((d: ApiRecord) => ({
            ...(d as unknown as AdminDeveloper),
            id: (d.id as string) || d._id?.toString() || "",
          }));
          setDevelopers(mapped);
        }
      }

      // 7. Owners
      if (ownersRes.status === "fulfilled" && ownersRes.value?.success && Array.isArray(ownersRes.value?.data)) {
        const raw = ownersRes.value.data;
        if (raw.length > 0) {
          const mapped: AdminOwner[] = raw.map((o: ApiRecord) => ({
            ...(o as unknown as AdminOwner),
            id: (o.id as string) || o._id?.toString() || "",
            registeredDate: (o.registeredDate as string) || (o.createdAt ? new Date(o.createdAt as string).toLocaleDateString("en-IN") : "Recent"),
          }));
          setOwners(mapped);
        }
      }

      // 8. Notifications
      if (notifsRes.status === "fulfilled" && notifsRes.value?.success && Array.isArray(notifsRes.value?.data)) {
        const raw = notifsRes.value.data;
        if (raw.length > 0) {
          const mapped: AdminNotification[] = raw.map((n: ApiRecord) => ({
            ...(n as unknown as AdminNotification),
            id: (n.id as string) || n._id?.toString() || "",
            timestamp: (n.formattedDate as string) || (n.createdAt ? new Date(n.createdAt as string).toLocaleDateString("en-IN") : "Just now"),
          }));
          setNotifications(mapped);
        }
      }

      // 9. Activity Logs
      if (logsRes.status === "fulfilled" && logsRes.value?.success && Array.isArray(logsRes.value?.data)) {
        const raw = logsRes.value.data;
        if (raw.length > 0) {
          const mapped: AdminActivityLog[] = raw.map((l: ApiRecord) => ({
            ...(l as unknown as AdminActivityLog),
            id: (l.id as string) || l._id?.toString() || "",
            timestamp: l.timestamp ? new Date(l.timestamp as string).toISOString() : new Date().toISOString(),
          }));
          setActivityLogs(mapped);
        }
      }
    } catch (err) {
      console.warn("MongoDB API synchronization notice: working with cached admin state", err);
    } finally {
      setIsLoading(false);
      isFetchingRef.current = false;
    }
  }, []);

  useEffect(() => {
    let active = true;
    const hydrate = async () => {
      if (active) {
        await refreshData();
      }
    };
    hydrate();
    return () => {
      active = false;
    };
  }, [refreshData]);

  // LOG ACTIVITY HELPER
  const logActivity = (
    action: string,
    entityType: AdminActivityLog["entityType"],
    entityId: string,
    entityTitle: string,
    details: string,
    status: AdminActivityLog["status"] = "SUCCESS"
  ) => {
    const entry: AdminActivityLog = {
      id: `act-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
      actor: {
        id: "usr_admin_01",
        name: "Ananya Deshmukh",
        role: "Super Administrator",
        email: "ananya.deshmukh@brick.com",
      },
      action,
      entityType,
      entityId,
      entityTitle,
      details,
      status,
      ipAddress: "127.0.0.1",
    };
    setActivityLogs((prev) => [entry, ...prev]);
  };

  // NOTIFICATION HELPERS
  const addNotification = (
    notif: Omit<AdminNotification, "id" | "timestamp" | "read">
  ) => {
    const created: AdminNotification = {
      ...notif,
      id: `notif-${Date.now()}`,
      timestamp: "Just now",
      read: false,
    };
    setNotifications((prev) => [created, ...prev]);

    // Dispatch real backend API call
    fetch("/api/notifications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: notif.title,
        description: notif.description,
        category: notif.category,
        type: notif.type,
        severity: notif.severity || "NORMAL",
        href: notif.href,
      }),
    }).catch((e) => console.error("Failed to persist notification via API:", e));
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );

    // Dispatch real backend API call
    fetch(`/api/notifications/${id}/read`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ read: true }),
    }).catch((e) => console.error("Failed to mark notification as read via API:", e));
  };

  const markAllNotificationsAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));

    // Dispatch real backend API call
    fetch("/api/notifications/read-all", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    }).catch((e) => console.error("Failed to mark all notifications as read via API:", e));
  };

  const clearNotifications = () => {
    markAllNotificationsAsRead();
  };

  const unreadNotificationsCount = notifications.filter((n) => !n.read).length;

  // =========================================================================
  // PROPERTY ACTIONS WITH REAL API BACKING
  // =========================================================================
  const getPropertyById = (id: string) => {
    return properties.find((p) => p.id === id || p.code === id);
  };

  const addProperty = (
    newPropData: Omit<AdminProperty, "id" | "code" | "submittedAt" | "updatedAt" | "viewsCount" | "enquiriesCount">
  ): AdminProperty => {
    const timestamp = Date.now();
    const cityCode = newPropData.location?.city
      ? newPropData.location.city.substring(0, 3).toUpperCase()
      : "IND";
    const randomCode = Math.floor(100 + Math.random() * 900);
    const code = `GP-${cityCode}-${randomCode}`;

    const created: AdminProperty = {
      ...newPropData,
      id: `prop-${timestamp}`,
      code,
      submittedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      viewsCount: 0,
      enquiriesCount: 0,
    };

    // Optimistic local state update
    setProperties((prev) => [created, ...prev]);

    // Dispatch real backend POST /api/properties
    fetch("/api/properties", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newPropData),
    })
      .then((r) => r.json())
      .then((res) => {
        if (res.success && res.data) {
          const apiProp = res.data;
          setProperties((prev) =>
            prev.map((p) =>
              p.id === created.id
                ? {
                    ...p,
                    id: apiProp.id || apiProp._id?.toString() || p.id,
                    code: apiProp.code || p.code,
                  }
                : p
            )
          );
        }
      })
      .catch((e) => console.error("Failed to persist property via API:", e));

    return created;
  };

  const updateProperty = (id: string, updates: Partial<AdminProperty>): boolean => {
    let updated = false;
    setProperties((prev) =>
      prev.map((p) => {
        if (p.id === id || p.code === id) {
          updated = true;
          return {
            ...p,
            ...updates,
            updatedAt: new Date().toISOString(),
          };
        }
        return p;
      })
    );

    // Dispatch real backend PUT /api/properties/[id]
    fetch(`/api/properties/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    }).catch((e) => console.error("Failed to update property via API:", e));

    return updated;
  };

  const deleteProperty = (id: string): boolean => {
    let deleted = false;
    setProperties((prev) =>
      prev.filter((p) => {
        if (p.id === id || p.code === id) {
          deleted = true;
          return false;
        }
        return true;
      })
    );

    // Dispatch real backend DELETE /api/properties/[id]
    fetch(`/api/properties/${id}`, {
      method: "DELETE",
    }).catch((e) => console.error("Failed to delete property via API:", e));

    return deleted;
  };

  const approveProperty = (id: string, adminName: string = "Compliance Officer"): boolean => {
    let approved = false;
    setProperties((prev) =>
      prev.map((p) => {
        if (p.id === id || p.code === id) {
          approved = true;
          return {
            ...p,
            approvalStatus: "APPROVED" as ApprovalStatus,
            lifeStatus: "Active" as PropertyLifeStatus,
            reviewedBy: adminName,
            reviewedAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
        }
        return p;
      })
    );

    // Dispatch real backend PATCH /api/properties/[id]/approval
    fetch(`/api/properties/${id}/approval`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "APPROVE",
        reviewedBy: adminName,
        actor: { name: adminName },
      }),
    }).catch((e) => console.error("Failed to approve property via API:", e));

    return approved;
  };

  const rejectProperty = (id: string, reason: string, adminName: string = "Compliance Officer"): boolean => {
    let rejected = false;
    setProperties((prev) =>
      prev.map((p) => {
        if (p.id === id || p.code === id) {
          rejected = true;
          return {
            ...p,
            approvalStatus: "REJECTED" as ApprovalStatus,
            lifeStatus: "Draft" as PropertyLifeStatus,
            rejectionReason: reason,
            reviewedBy: adminName,
            reviewedAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
        }
        return p;
      })
    );

    // Dispatch real backend PATCH /api/properties/[id]/approval
    fetch(`/api/properties/${id}/approval`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "REJECT",
        reason,
        reviewedBy: adminName,
        actor: { name: adminName },
      }),
    }).catch((e) => console.error("Failed to reject property via API:", e));

    return rejected;
  };

  const requestCorrections = (id: string, notes: string, adminName: string = "Compliance Officer"): boolean => {
    let requested = false;
    setProperties((prev) =>
      prev.map((p) => {
        if (p.id === id || p.code === id) {
          requested = true;
          return {
            ...p,
            approvalStatus: "NEEDS_CORRECTION" as ApprovalStatus,
            correctionNotes: notes,
            reviewedBy: adminName,
            reviewedAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
        }
        return p;
      })
    );

    // Dispatch real backend PATCH /api/properties/[id]/approval
    fetch(`/api/properties/${id}/approval`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "REQUEST_CORRECTIONS",
        notes,
        reviewedBy: adminName,
        actor: { name: adminName },
      }),
    }).catch((e) => console.error("Failed to request corrections via API:", e));

    return requested;
  };

  // =========================================================================
  // PROJECT ACTIONS WITH REAL API BACKING
  // =========================================================================
  const getProjectById = (id: string) => {
    return projects.find((p) => p.id === id || p.code === id);
  };

  const addProject = (
    newProjData: Omit<AdminProject, "id" | "code" | "createdAt" | "updatedAt" | "enquiriesCount">
  ): AdminProject => {
    const timestamp = Date.now();
    const cityCode = newProjData.location?.city
      ? newProjData.location.city.substring(0, 3).toUpperCase()
      : "IND";
    const randomCode = Math.floor(100 + Math.random() * 900);
    const code = `DEV-${cityCode}-${randomCode}`;

    const created: AdminProject = {
      ...newProjData,
      id: `proj-${timestamp}`,
      code,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      enquiriesCount: 0,
    };

    setProjects((prev) => [created, ...prev]);

    // Dispatch real backend POST /api/projects
    fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newProjData),
    })
      .then((r) => r.json())
      .then((res) => {
        if (res.success && res.data) {
          const apiProj = res.data;
          setProjects((prev) =>
            prev.map((p) =>
              p.id === created.id
                ? {
                    ...p,
                    id: apiProj.id || apiProj._id?.toString() || p.id,
                    code: apiProj.code || p.code,
                  }
                : p
            )
          );
        }
      })
      .catch((e) => console.error("Failed to persist project via API:", e));

    return created;
  };

  const updateProject = (id: string, updates: Partial<AdminProject>): boolean => {
    let updated = false;
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id === id || p.code === id) {
          updated = true;
          return {
            ...p,
            ...updates,
            updatedAt: new Date().toISOString(),
          };
        }
        return p;
      })
    );

    // Dispatch real backend PUT /api/projects/[id]
    fetch(`/api/projects/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    }).catch((e) => console.error("Failed to update project via API:", e));

    return updated;
  };

  const deleteProject = (id: string): boolean => {
    let deleted = false;
    setProjects((prev) =>
      prev.filter((p) => {
        if (p.id === id || p.code === id) {
          deleted = true;
          return false;
        }
        return true;
      })
    );

    // Dispatch real backend DELETE /api/projects/[id]
    fetch(`/api/projects/${id}`, {
      method: "DELETE",
    }).catch((e) => console.error("Failed to delete project via API:", e));

    return deleted;
  };

  const toggleProjectPublish = (id: string): boolean => {
    let toggled = false;
    let nextPublished = false;

    setProjects((prev) =>
      prev.map((p) => {
        if (p.id === id || p.code === id) {
          toggled = true;
          nextPublished = !p.published;
          return {
            ...p,
            published: nextPublished,
            updatedAt: new Date().toISOString(),
          };
        }
        return p;
      })
    );

    // Dispatch real backend PATCH /api/projects/[id]/publish
    fetch(`/api/projects/${id}/publish`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ published: nextPublished }),
    }).catch((e) => console.error("Failed to toggle project publish status via API:", e));

    return toggled;
  };

  // =========================================================================
  // ENQUIRY (CRM) ACTIONS WITH REAL API BACKING
  // =========================================================================
  const getEnquiryById = (id: string) => {
    return enquiries.find((e) => e.id === id || e.referenceNumber === id);
  };

  const addEnquiry = (
    newEnqData: Omit<AdminEnquiry, "id" | "referenceNumber" | "createdAt" | "updatedAt">
  ): AdminEnquiry => {
    const timestamp = Date.now();
    const ref = `ENQ-${Math.floor(1000 + Math.random() * 9000)}`;

    const created: AdminEnquiry = {
      ...newEnqData,
      id: `enq-${timestamp}`,
      referenceNumber: ref,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setEnquiries((prev) => [created, ...prev]);

    // Dispatch real backend POST /api/enquiries
    fetch("/api/enquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newEnqData),
    })
      .then((r) => r.json())
      .then((res) => {
        if (res.success && res.data) {
          const apiEnq = res.data;
          setEnquiries((prev) =>
            prev.map((e) =>
              e.id === created.id
                ? {
                    ...e,
                    id: apiEnq.id || apiEnq._id?.toString() || e.id,
                    referenceNumber: apiEnq.referenceNumber || e.referenceNumber,
                  }
                : e
            )
          );
        }
      })
      .catch((e) => console.error("Failed to persist enquiry via API:", e));

    return created;
  };

  const updateEnquiryStatus = (id: string, status: LeadStatus): boolean => {
    let updated = false;
    setEnquiries((prev) =>
      prev.map((e) => {
        if (e.id === id || e.referenceNumber === id) {
          updated = true;
          return {
            ...e,
            status,
            updatedAt: new Date().toISOString(),
          };
        }
        return e;
      })
    );

    // Dispatch real backend PATCH /api/enquiries/[id]/status
    fetch(`/api/enquiries/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    }).catch((e) => console.error("Failed to update enquiry status via API:", e));

    return updated;
  };

  const assignAgentToEnquiry = (enquiryId: string, agentId: string, agentName: string): boolean => {
    let assigned = false;
    setEnquiries((prev) =>
      prev.map((e) => {
        if (e.id === enquiryId || e.referenceNumber === enquiryId) {
          assigned = true;
          return {
            ...e,
            assignedAgentId: agentId,
            assignedAgentName: agentName,
            updatedAt: new Date().toISOString(),
          };
        }
        return e;
      })
    );

    // Dispatch real backend PATCH /api/enquiries/[id]/assign
    fetch(`/api/enquiries/${enquiryId}/assign`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ agentId, agentName }),
    }).catch((e) => console.error("Failed to assign agent to enquiry via API:", e));

    return assigned;
  };

  const addEnquiryNote = (enquiryId: string, note: string, author: string = "Ananya Deshmukh"): boolean => {
    let added = false;
    const noteEntry = {
      id: `note-${Date.now()}`,
      author,
      note,
      timestamp: new Date().toISOString(),
    };

    setEnquiries((prev) =>
      prev.map((e) => {
        if (e.id === enquiryId || e.referenceNumber === enquiryId) {
          added = true;
          return {
            ...e,
            notes: [...(e.notes || []), noteEntry],
            updatedAt: new Date().toISOString(),
          };
        }
        return e;
      })
    );

    // Dispatch real backend PATCH /api/enquiries/[id]/notes
    fetch(`/api/enquiries/${enquiryId}/notes`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ note, author }),
    }).catch((e) => console.error("Failed to add enquiry note via API:", e));

    return added;
  };

  // =========================================================================
  // CUSTOMER ACTIONS WITH REAL API BACKING
  // =========================================================================
  const getCustomerById = (id: string) => {
    return customers.find((c) => c.id === id);
  };

  const addCustomer = (data: Omit<AdminCustomer, "id" | "registeredDate" | "lastActive">): AdminCustomer => {
    const timestamp = Date.now();
    const created: AdminCustomer = {
      ...data,
      id: `cust-${timestamp}`,
      registeredDate: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
      lastActive: "Just now",
    };

    setCustomers((prev) => [created, ...prev]);

    // Dispatch real backend POST /api/customers
    fetch("/api/customers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })
      .then((r) => r.json())
      .then((res) => {
        if (res.success && res.data) {
          const apiCust = res.data;
          setCustomers((prev) =>
            prev.map((c) =>
              c.id === created.id
                ? {
                    ...c,
                    id: apiCust.id || apiCust._id?.toString() || c.id,
                  }
                : c
            )
          );
        }
      })
      .catch((e) => console.error("Failed to persist customer via API:", e));

    return created;
  };

  const updateCustomer = (id: string, updates: Partial<AdminCustomer>): boolean => {
    let updated = false;
    setCustomers((prev) =>
      prev.map((c) => {
        if (c.id === id) {
          updated = true;
          return { ...c, ...updates };
        }
        return c;
      })
    );

    // Dispatch real backend PUT /api/customers/[id]
    fetch(`/api/customers/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    }).catch((e) => console.error("Failed to update customer via API:", e));

    return updated;
  };

  const toggleCustomerStatus = (id: string): boolean => {
    let toggled = false;
    let nextStatus: AdminCustomer["status"] = "ACTIVE";

    setCustomers((prev) =>
      prev.map((c) => {
        if (c.id === id) {
          toggled = true;
          nextStatus = c.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
          return { ...c, status: nextStatus };
        }
        return c;
      })
    );

    // Dispatch real backend PATCH /api/customers/[id]/status
    fetch(`/api/customers/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    }).catch((e) => console.error("Failed to toggle customer status via API:", e));

    return toggled;
  };

  // =========================================================================
  // AGENT ACTIONS WITH REAL API BACKING
  // =========================================================================
  const getAgentById = (id: string) => {
    return agents.find((a) => a.id === id);
  };

  const addAgent = (data: Omit<AdminAgent, "id" | "joinedAt">): AdminAgent => {
    const timestamp = Date.now();
    const created: AdminAgent = {
      ...data,
      id: `agn-${timestamp}`,
      joinedAt: new Date().toLocaleDateString("en-IN", { month: "short", year: "numeric" }),
    };

    setAgents((prev) => [created, ...prev]);

    // Dispatch real backend POST /api/agents
    fetch("/api/agents", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })
      .then((r) => r.json())
      .then((res) => {
        if (res.success && res.data) {
          const apiAgent = res.data;
          setAgents((prev) =>
            prev.map((a) =>
              a.id === created.id
                ? {
                    ...a,
                    id: apiAgent.id || apiAgent._id?.toString() || a.id,
                  }
                : a
            )
          );
        }
      })
      .catch((e) => console.error("Failed to persist agent via API:", e));

    return created;
  };

  const updateAgent = (id: string, updates: Partial<AdminAgent>): boolean => {
    let updated = false;
    setAgents((prev) =>
      prev.map((a) => {
        if (a.id === id) {
          updated = true;
          return { ...a, ...updates };
        }
        return a;
      })
    );

    // Dispatch real backend PUT /api/agents/[id]
    fetch(`/api/agents/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    }).catch((e) => console.error("Failed to update agent via API:", e));

    return updated;
  };

  const toggleAgentStatus = (id: string): boolean => {
    let toggled = false;
    let nextStatus: AdminAgent["status"] = "VERIFIED";

    setAgents((prev) =>
      prev.map((a) => {
        if (a.id === id) {
          toggled = true;
          nextStatus = a.status === "VERIFIED" ? "SUSPENDED" : "VERIFIED";
          return { ...a, status: nextStatus };
        }
        return a;
      })
    );

    // Dispatch real backend PATCH /api/agents/[id]/status
    fetch(`/api/agents/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    }).catch((e) => console.error("Failed to toggle agent status via API:", e));

    return toggled;
  };

  // =========================================================================
  // DEVELOPER ACTIONS WITH REAL API BACKING
  // =========================================================================
  const getDeveloperById = (id: string) => {
    return developers.find((d) => d.id === id);
  };

  const addDeveloper = (data: Omit<AdminDeveloper, "id">): AdminDeveloper => {
    const timestamp = Date.now();
    const created: AdminDeveloper = {
      ...data,
      id: `dev-${timestamp}`,
    };

    setDevelopers((prev) => [created, ...prev]);

    // Dispatch real backend POST /api/developers
    fetch("/api/developers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })
      .then((r) => r.json())
      .then((res) => {
        if (res.success && res.data) {
          const apiDev = res.data;
          setDevelopers((prev) =>
            prev.map((d) =>
              d.id === created.id
                ? {
                    ...d,
                    id: apiDev.id || apiDev._id?.toString() || d.id,
                  }
                : d
            )
          );
        }
      })
      .catch((e) => console.error("Failed to persist developer via API:", e));

    return created;
  };

  const updateDeveloper = (id: string, updates: Partial<AdminDeveloper>): boolean => {
    let updated = false;
    setDevelopers((prev) =>
      prev.map((d) => {
        if (d.id === id) {
          updated = true;
          return { ...d, ...updates };
        }
        return d;
      })
    );

    // Dispatch real backend PUT /api/developers/[id]
    fetch(`/api/developers/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    }).catch((e) => console.error("Failed to update developer via API:", e));

    return updated;
  };

  const toggleDeveloperStatus = (id: string): boolean => {
    let toggled = false;
    let nextStatus: AdminDeveloper["status"] = "VERIFIED";

    setDevelopers((prev) =>
      prev.map((d) => {
        if (d.id === id) {
          toggled = true;
          nextStatus = d.status === "VERIFIED" ? "PENDING" : "VERIFIED";
          return { ...d, status: nextStatus };
        }
        return d;
      })
    );

    // Dispatch real backend PATCH /api/developers/[id]/status
    fetch(`/api/developers/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    }).catch((e) => console.error("Failed to toggle developer status via API:", e));

    return toggled;
  };

  // =========================================================================
  // OWNER ACTIONS WITH REAL API BACKING
  // =========================================================================
  const getOwnerById = (id: string) => {
    return owners.find((o) => o.id === id);
  };

  const addOwner = (data: Omit<AdminOwner, "id" | "registeredDate">): AdminOwner => {
    const timestamp = Date.now();
    const created: AdminOwner = {
      ...data,
      id: `own-${timestamp}`,
      registeredDate: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
    };

    setOwners((prev) => [created, ...prev]);

    // Dispatch real backend POST /api/owners
    fetch("/api/owners", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })
      .then((r) => r.json())
      .then((res) => {
        if (res.success && res.data) {
          const apiOwner = res.data;
          setOwners((prev) =>
            prev.map((o) =>
              o.id === created.id
                ? {
                    ...o,
                    id: apiOwner.id || apiOwner._id?.toString() || o.id,
                  }
                : o
            )
          );
        }
      })
      .catch((e) => console.error("Failed to persist owner via API:", e));

    return created;
  };

  const updateOwner = (id: string, updates: Partial<AdminOwner>): boolean => {
    let updated = false;
    setOwners((prev) =>
      prev.map((o) => {
        if (o.id === id) {
          updated = true;
          return { ...o, ...updates };
        }
        return o;
      })
    );

    // Dispatch real backend PUT /api/owners/[id]
    fetch(`/api/owners/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    }).catch((e) => console.error("Failed to update owner via API:", e));

    return updated;
  };

  // SETTINGS
  const updateSettings = (updates: Partial<AdminSettings>) => {
    setSettings((prev) => ({ ...prev, ...updates }));
  };

  // GLOBAL RESET
  const resetAllToDefault = () => {
    setProperties(initialAdminProperties);
    setProjects(initialAdminProjects);
    setEnquiries(initialAdminEnquiries);
    setCustomers(initialAdminCustomers);
    setAgents(initialAdminAgents);
    setDevelopers(initialAdminDevelopers);
    setOwners(initialAdminOwners);
    setNotifications(initialAdminNotifications);
    setActivityLogs(initialAdminActivityLogs);
    setSettings(initialAdminSettings);

    try {
      localStorage.removeItem(KEYS.PROPERTIES);
      localStorage.removeItem(KEYS.PROJECTS);
      localStorage.removeItem(KEYS.ENQUIRIES);
      localStorage.removeItem(KEYS.CUSTOMERS);
      localStorage.removeItem(KEYS.AGENTS);
      localStorage.removeItem(KEYS.DEVELOPERS);
      localStorage.removeItem(KEYS.OWNERS);
      localStorage.removeItem(KEYS.NOTIFICATIONS);
      localStorage.removeItem(KEYS.ACTIVITY_LOGS);
      localStorage.removeItem(KEYS.SETTINGS);
    } catch {}

    refreshData();
  };

  const contextValue: AdminContextType = {
    // PROPERTIES
    properties,
    getPropertyById,
    addProperty,
    updateProperty,
    deleteProperty,
    approveProperty,
    rejectProperty,
    requestCorrections,

    // PROJECTS
    projects,
    getProjectById,
    addProject,
    updateProject,
    deleteProject,
    toggleProjectPublish,

    // ENQUIRIES (CRM)
    enquiries,
    getEnquiryById,
    addEnquiry,
    updateEnquiryStatus,
    assignAgentToEnquiry,
    addEnquiryNote,

    // CUSTOMERS
    customers,
    getCustomerById,
    addCustomer,
    updateCustomer,
    toggleCustomerStatus,

    // AGENTS
    agents,
    getAgentById,
    addAgent,
    updateAgent,
    toggleAgentStatus,

    // DEVELOPERS
    developers,
    getDeveloperById,
    addDeveloper,
    updateDeveloper,
    toggleDeveloperStatus,

    // OWNERS
    owners,
    getOwnerById,
    addOwner,
    updateOwner,

    // NOTIFICATIONS
    notifications,
    unreadNotificationsCount,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    addNotification,
    clearNotifications,

    // ACTIVITY LOGS
    activityLogs,
    logActivity,

    // SETTINGS
    settings,
    updateSettings,

    // HELPERS & REFRESH
    isLoading,
    refreshData,
    resetAllToDefault,
  };

  return (
    <AdminContext.Provider value={contextValue}>
      {children}
    </AdminContext.Provider>
  );
}

export function useAdminStore() {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error("useAdminStore must be used within an AdminProvider");
  }
  return context;
}

// Seamless alias for backwards compatibility with useProperties
export function useProperties() {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error("useProperties must be used within an AdminProvider");
  }
  return {
    properties: context.properties,
    getPropertyById: context.getPropertyById,
    addProperty: context.addProperty,
    updateProperty: context.updateProperty,
    deleteProperty: context.deleteProperty,
    approveProperty: context.approveProperty,
    rejectProperty: context.rejectProperty,
    requestCorrections: context.requestCorrections,
    resetToDefault: context.resetAllToDefault,
  };
}
