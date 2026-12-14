/**
 * Brick Enterprise Administration Platform
 * MongoDB Atlas Idempotent Data Seeding & Migration Utility
 *
 * Usage:
 *   node dist_seed/scripts/seed-mongodb.js --dry-run
 *   node dist_seed/scripts/seed-mongodb.js
 */

import fs from "fs";
import path from "path";
import mongoose from "mongoose";

// Load .env.local manually if not in environment
const envPath = path.resolve(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, "utf-8");
  envContent.split("\n").forEach((line) => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith("#")) {
      const [key, ...vals] = trimmed.split("=");
      if (key && vals.length > 0) {
        process.env[key.trim()] = vals.join("=").trim();
      }
    }
  });
}

// Import models
import { User } from "../models/User";
import { Property, PropertyCategory, IPropertySpecifications } from "../models/Property";
import { Project, ProjectStatus, ProjectCategory } from "../models/Project";
import { Enquiry } from "../models/Enquiry";
import { Customer } from "../models/Customer";
import { Agent } from "../models/Agent";
import { Developer } from "../models/Developer";
import { Owner } from "../models/Owner";
import { Notification } from "../models/Notification";
import { ActivityLog } from "../models/ActivityLog";

// Import demo source data
import {
  initialAdminProperties,
  initialAdminProjects,
  initialAdminEnquiries,
  initialAdminCustomers,
  initialAdminAgents,
  initialAdminDevelopers,
  initialAdminOwners,
  initialAdminNotifications,
  initialAdminActivityLogs,
} from "../lib/admin-data";
import { DEMO_ADMIN_ACCOUNTS } from "../lib/admin-auth";
import { SAMPLE_PROPERTIES } from "../data/properties";
import { SAMPLE_PROJECTS } from "../data/projects";

const isDryRun = process.argv.includes("--dry-run");

function sanitizeUri(rawUri?: string): string {
  if (!rawUri) return "UNDEFINED";
  return rawUri.replace(/\/\/[^:]+:[^@]+@/, "//***:***@");
}

interface CollectionStats {
  collection: string;
  beforeCount: number;
  beforeDemo: number;
  beforeGenuine: number;
  sourceCount: number;
  inserted: number;
  updated: number;
  skipped: number;
  failed: number;
  afterCount: number;
}

async function runSeed() {
  const uri = process.env.MONGODB_URI;

  console.log("================================================================================");
  console.log("          BRICK REAL ESTATE – MONGODB ATLAS PRODUCTION MIGRATION            ");
  console.log("================================================================================");
  console.log(`Execution Mode : ${isDryRun ? "🧪 DRY RUN (Validation only - no writes)" : "⚡ LIVE PRODUCTION WRITE"}`);
  console.log(`Target Database: ${process.env.MONGODB_DB || "brick"}`);
  console.log(`Cluster URI    : ${sanitizeUri(uri)}`);
  console.log("--------------------------------------------------------------------------------\n");

  if (!uri) {
    console.error("❌ MONGODB_URI is not defined in .env.local");
    process.exit(1);
  }

  const startTime = Date.now();

  try {
    console.log("Connecting to MongoDB Atlas cluster...");
    await mongoose.connect(uri, {
      bufferCommands: false,
      serverSelectionTimeoutMS: 10000,
    });
    console.log("✅ Database connection established.\n");

    // -------------------------------------------------------------------------
    // PRE-MIGRATION INSPECTION
    // -------------------------------------------------------------------------
    console.log("🔍 Checking existing collections before migration...");
    const stats: Record<string, CollectionStats> = {
      users: { collection: "users", beforeCount: 0, beforeDemo: 0, beforeGenuine: 0, sourceCount: 0, inserted: 0, updated: 0, skipped: 0, failed: 0, afterCount: 0 },
      developers: { collection: "developers", beforeCount: 0, beforeDemo: 0, beforeGenuine: 0, sourceCount: 0, inserted: 0, updated: 0, skipped: 0, failed: 0, afterCount: 0 },
      agents: { collection: "agents", beforeCount: 0, beforeDemo: 0, beforeGenuine: 0, sourceCount: 0, inserted: 0, updated: 0, skipped: 0, failed: 0, afterCount: 0 },
      owners: { collection: "owners", beforeCount: 0, beforeDemo: 0, beforeGenuine: 0, sourceCount: 0, inserted: 0, updated: 0, skipped: 0, failed: 0, afterCount: 0 },
      customers: { collection: "customers", beforeCount: 0, beforeDemo: 0, beforeGenuine: 0, sourceCount: 0, inserted: 0, updated: 0, skipped: 0, failed: 0, afterCount: 0 },
      properties: { collection: "properties", beforeCount: 0, beforeDemo: 0, beforeGenuine: 0, sourceCount: 0, inserted: 0, updated: 0, skipped: 0, failed: 0, afterCount: 0 },
      projects: { collection: "projects", beforeCount: 0, beforeDemo: 0, beforeGenuine: 0, sourceCount: 0, inserted: 0, updated: 0, skipped: 0, failed: 0, afterCount: 0 },
      enquiries: { collection: "enquiries", beforeCount: 0, beforeDemo: 0, beforeGenuine: 0, sourceCount: 0, inserted: 0, updated: 0, skipped: 0, failed: 0, afterCount: 0 },
      notifications: { collection: "notifications", beforeCount: 0, beforeDemo: 0, beforeGenuine: 0, sourceCount: 0, inserted: 0, updated: 0, skipped: 0, failed: 0, afterCount: 0 },
      activitylogs: { collection: "activitylogs", beforeCount: 0, beforeDemo: 0, beforeGenuine: 0, sourceCount: 0, inserted: 0, updated: 0, skipped: 0, failed: 0, afterCount: 0 },
    };

    stats.users.beforeCount = await User.countDocuments();
    stats.users.beforeDemo = await User.countDocuments({ isDemo: true });
    stats.users.beforeGenuine = await User.countDocuments({ isDemo: false });

    stats.developers.beforeCount = await Developer.countDocuments();
    stats.developers.beforeDemo = await Developer.countDocuments({ isDemo: true });
    stats.developers.beforeGenuine = await Developer.countDocuments({ isDemo: false });

    stats.agents.beforeCount = await Agent.countDocuments();
    stats.agents.beforeDemo = await Agent.countDocuments({ isDemo: true });
    stats.agents.beforeGenuine = await Agent.countDocuments({ isDemo: false });

    stats.owners.beforeCount = await Owner.countDocuments();
    stats.owners.beforeDemo = await Owner.countDocuments({ isDemo: true });
    stats.owners.beforeGenuine = await Owner.countDocuments({ isDemo: false });

    stats.customers.beforeCount = await Customer.countDocuments();
    stats.customers.beforeDemo = await Customer.countDocuments({ isDemo: true });
    stats.customers.beforeGenuine = await Customer.countDocuments({ isDemo: false });

    stats.properties.beforeCount = await Property.countDocuments();
    stats.properties.beforeDemo = await Property.countDocuments({ isDemo: true });
    stats.properties.beforeGenuine = await Property.countDocuments({ isDemo: false });

    stats.projects.beforeCount = await Project.countDocuments();
    stats.projects.beforeDemo = await Project.countDocuments({ isDemo: true });
    stats.projects.beforeGenuine = await Project.countDocuments({ isDemo: false });

    stats.enquiries.beforeCount = await Enquiry.countDocuments();
    stats.enquiries.beforeDemo = await Enquiry.countDocuments({ isDemo: true });
    stats.enquiries.beforeGenuine = await Enquiry.countDocuments({ isDemo: false });

    stats.notifications.beforeCount = await Notification.countDocuments();
    stats.notifications.beforeDemo = await Notification.countDocuments({ isDemo: true });
    stats.notifications.beforeGenuine = await Notification.countDocuments({ isDemo: false });

    stats.activitylogs.beforeCount = await ActivityLog.countDocuments();
    stats.activitylogs.beforeDemo = await ActivityLog.countDocuments({ isDemo: true });
    stats.activitylogs.beforeGenuine = await ActivityLog.countDocuments({ isDemo: false });

    console.log("┌───────────────────────┬──────────────┬──────────────┬──────────────┐");
    console.log("│ Collection            │ Total Before │ Demo Records │ Live Genuine │");
    console.log("├───────────────────────┼──────────────┼──────────────┼──────────────┤");
    for (const k of Object.keys(stats)) {
      const s = stats[k];
      console.log(`│ ${s.collection.padEnd(21)} │ ${String(s.beforeCount).padStart(12)} │ ${String(s.beforeDemo).padStart(12)} │ ${String(s.beforeGenuine).padStart(12)} │`);
    }
    console.log("└───────────────────────┴──────────────┴──────────────┴──────────────┘\n");

    // -------------------------------------------------------------------------
    // 1. ADMIN USERS SEEDING
    // -------------------------------------------------------------------------
    const adminUsersToMigrate = DEMO_ADMIN_ACCOUNTS.map((acc) => ({
      name: acc.user.name,
      email: acc.user.email.toLowerCase(),
      phone: acc.user.phone,
      role: acc.user.role,
      department: acc.user.department,
      status: acc.user.status,
      avatar: acc.user.avatar || "",
      isDemo: true,
    }));
    stats.users.sourceCount = adminUsersToMigrate.length;

    for (const u of adminUsersToMigrate) {
      try {
        const existing = await User.findOne({ email: u.email });
        if (existing && !existing.isDemo) {
          stats.users.skipped++;
        } else if (!isDryRun) {
          const res = await User.updateOne({ email: u.email }, { $set: u }, { upsert: true });
          if (res.upsertedCount > 0) stats.users.inserted++;
          else stats.users.updated++;
        } else {
          stats.users.inserted++;
        }
      } catch {
        stats.users.failed++;
      }
    }

    // -------------------------------------------------------------------------
    // 2. DEVELOPERS SEEDING
    // -------------------------------------------------------------------------
    const developersToMigrate = initialAdminDevelopers.map((d) => ({
      name: d.name,
      legalEntityName: d.legalEntityName,
      headquarters: d.headquarters,
      establishedYear: d.establishedYear,
      totalProjects: d.totalProjects,
      ongoingProjects: d.ongoingProjects,
      completedProjects: d.completedProjects,
      reraRegistrationNumber: d.reraRegistrationNumber,
      contactPerson: d.contactPerson,
      contactEmail: d.contactEmail,
      contactPhone: d.contactPhone,
      websiteUrl: d.websiteUrl || d.website,
      status: d.status,
      tier: d.tier || "ENTERPRISE",
      isDemo: true,
    }));
    stats.developers.sourceCount = developersToMigrate.length;

    for (const dev of developersToMigrate) {
      try {
        const existing = await Developer.findOne({ reraRegistrationNumber: dev.reraRegistrationNumber });
        if (existing && !existing.isDemo) {
          stats.developers.skipped++;
        } else if (!isDryRun) {
          const res = await Developer.updateOne(
            { reraRegistrationNumber: dev.reraRegistrationNumber },
            { $set: dev },
            { upsert: true }
          );
          if (res.upsertedCount > 0) stats.developers.inserted++;
          else stats.developers.updated++;
        } else {
          stats.developers.inserted++;
        }
      } catch {
        stats.developers.failed++;
      }
    }

    // -------------------------------------------------------------------------
    // 3. AGENTS SEEDING
    // -------------------------------------------------------------------------
    const agentsToMigrate = initialAdminAgents.map((a) => ({
      name: a.name,
      email: a.email.toLowerCase(),
      phone: a.phone,
      agencyName: a.agencyName || "Independent Premium Broker",
      licenseNumber: a.licenseNumber,
      operatingCities: a.operatingCities,
      city: a.city || "Bengaluru",
      specialization: a.specialization || ["Luxury Residential"],
      rating: a.rating,
      status: a.status,
      activeListingsCount: a.activeListingsCount,
      closedDealsCount: a.closedDealsCount,
      isDemo: true,
    }));
    stats.agents.sourceCount = agentsToMigrate.length;

    for (const ag of agentsToMigrate) {
      try {
        const existing = await Agent.findOne({ licenseNumber: ag.licenseNumber });
        if (existing && !existing.isDemo) {
          stats.agents.skipped++;
        } else if (!isDryRun) {
          const res = await Agent.updateOne({ licenseNumber: ag.licenseNumber }, { $set: ag }, { upsert: true });
          if (res.upsertedCount > 0) stats.agents.inserted++;
          else stats.agents.updated++;
        } else {
          stats.agents.inserted++;
        }
      } catch {
        stats.agents.failed++;
      }
    }

    // -------------------------------------------------------------------------
    // 4. OWNERS SEEDING
    // -------------------------------------------------------------------------
    const ownersToMigrate = initialAdminOwners.map((o) => ({
      name: o.name,
      email: o.email.toLowerCase(),
      phone: o.phone,
      ownerType: o.ownerType,
      city: o.city,
      propertiesCount: o.propertiesCount,
      totalPortfolioValue: o.totalPortfolioValue,
      kycVerified: o.kycVerified,
      status: o.status,
      isDemo: true,
    }));
    stats.owners.sourceCount = ownersToMigrate.length;

    for (const own of ownersToMigrate) {
      try {
        const existing = await Owner.findOne({ email: own.email, phone: own.phone });
        if (existing && !existing.isDemo) {
          stats.owners.skipped++;
        } else if (!isDryRun) {
          const res = await Owner.updateOne({ email: own.email, phone: own.phone }, { $set: own }, { upsert: true });
          if (res.upsertedCount > 0) stats.owners.inserted++;
          else stats.owners.updated++;
        } else {
          stats.owners.inserted++;
        }
      } catch {
        stats.owners.failed++;
      }
    }

    // -------------------------------------------------------------------------
    // 5. CUSTOMERS SEEDING
    // -------------------------------------------------------------------------
    const customersToMigrate = initialAdminCustomers.map((c) => ({
      name: c.name,
      email: c.email.toLowerCase(),
      phone: c.phone,
      city: c.city,
      customerType: c.customerType,
      status: c.status,
      totalEnquiries: c.totalEnquiries,
      enquiriesCount: c.enquiriesCount || c.totalEnquiries,
      savedProperties: [],
      isDemo: true,
    }));
    stats.customers.sourceCount = customersToMigrate.length;

    for (const cust of customersToMigrate) {
      try {
        const existing = await Customer.findOne({ email: cust.email });
        if (existing && !existing.isDemo) {
          stats.customers.skipped++;
        } else if (!isDryRun) {
          const res = await Customer.updateOne({ email: cust.email }, { $set: cust }, { upsert: true });
          if (res.upsertedCount > 0) stats.customers.inserted++;
          else stats.customers.updated++;
        } else {
          stats.customers.inserted++;
        }
      } catch {
        stats.customers.failed++;
      }
    }

    // -------------------------------------------------------------------------
    // 6. PROPERTIES SEEDING (Unified Admin & Public Demo Data)
    // -------------------------------------------------------------------------
    const seenCodes = new Set<string>();
    const propertiesToMigrate = [];

    // Admin properties
    for (const p of initialAdminProperties) {
      seenCodes.add(p.code);
      propertiesToMigrate.push({
        code: p.code,
        title: p.title,
        slug: p.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + `-${p.code.toLowerCase()}`,
        category: p.category,
        purpose: p.purpose,
        price: p.price,
        formattedPrice: p.formattedPrice,
        pricePerSqFt: p.pricePerSqFt,
        location: {
          address: p.location.address || "",
          locality: p.location.locality,
          city: p.location.city,
          state: p.location.state || "Karnataka",
          pincode: p.location.pincode || "560001",
        },
        specifications: {
          bhk: p.specifications.bhk,
          bedrooms: p.specifications.bedrooms || p.specifications.bhk,
          bathrooms: p.specifications.bathrooms,
          balconies: p.specifications.balconies || 0,
          carpetAreaSqFt: p.specifications.carpetAreaSqFt,
          superBuiltUpAreaSqFt: p.specifications.superBuiltUpAreaSqFt,
          furnishing: p.specifications.furnishing,
          floor: p.specifications.floor,
          totalFloors: p.specifications.totalFloors,
          facing: p.specifications.facing,
          parking: p.specifications.parking,
          possessionDate: p.specifications.possessionDate,
        },
        pricingDetails: {
          maintenancePerMonth: p.pricingDetails?.maintenancePerMonth || 0,
          securityDeposit: p.pricingDetails?.securityDeposit || 0,
          bookingAmount: p.pricingDetails?.bookingAmount || 0,
          isNegotiable: p.pricingDetails?.isNegotiable ?? true,
        },
        amenities: p.amenities,
        description: p.description,
        primaryImage: p.primaryImage,
        images: p.images,
        verification: {
          reraId: p.verification.reraId,
          isReraApproved: p.verification.isReraApproved,
          documentsSubmitted: p.verification.documentsSubmitted,
          encumbranceChecked: p.verification.encumbranceChecked,
          legalClearanceCertificate: p.verification.legalClearanceCertificate,
        },
        owner: {
          name: p.owner.name,
          email: p.owner.email,
          phone: p.owner.phone,
          type: p.owner.type,
        },
        approvalStatus: p.approvalStatus,
        lifeStatus: p.lifeStatus,
        featured: p.featured,
        verified: p.verification.isReraApproved,
        isDemo: true,
      });
    }

    // Public sample properties
    for (const sp of SAMPLE_PROPERTIES) {
      if (!seenCodes.has(sp.code)) {
        seenCodes.add(sp.code);
        propertiesToMigrate.push({
          code: sp.code,
          title: sp.title,
          slug: sp.slug,
          category: (sp.type === "Office" ? "Commercial" : sp.type) as PropertyCategory,
          purpose: sp.purpose,
          price: sp.price,
          formattedPrice: `₹${sp.price >= 10000000 ? (sp.price / 10000000).toFixed(2) + " Cr" : (sp.price / 100000).toFixed(2) + " L"}`,
          pricePerSqFt: sp.areaSqFt > 0 ? Math.round(sp.price / sp.areaSqFt) : 0,
          location: {
            address: sp.location,
            locality: sp.locality,
            city: sp.city,
            state: "Karnataka",
            pincode: "560001",
          },
          specifications: {
            bhk: sp.beds,
            bedrooms: sp.beds,
            bathrooms: sp.baths,
            carpetAreaSqFt: sp.areaSqFt,
            furnishing: sp.furnishing || "Semi-Furnished",
            facing: sp.facing as IPropertySpecifications["facing"],
            floor: sp.floor,
            possessionDate: sp.possession,
          },
          pricingDetails: {
            securityDeposit: sp.securityDeposit || 0,
            maintenancePerMonth: sp.maintenance || 0,
            isNegotiable: true,
          },
          amenities: sp.amenities,
          description: sp.description,
          primaryImage: sp.image,
          images: sp.gallery && sp.gallery.length > 0 ? sp.gallery : [sp.image],
          verification: {
            reraId: sp.sampleReraRef,
            isReraApproved: sp.verified || false,
            documentsSubmitted: ["Title Deed"],
            encumbranceChecked: true,
            legalClearanceCertificate: true,
          },
          owner: {
            name: "Brick Premium Seller",
            email: "seller@brick.in",
            phone: "+91 80 4000 8000",
            type: "Individual Owner",
          },
          approvalStatus: "APPROVED",
          lifeStatus: "Active",
          featured: sp.featured || false,
          verified: sp.verified || false,
          isDemo: true,
        });
      }
    }
    stats.properties.sourceCount = propertiesToMigrate.length;

    for (const prop of propertiesToMigrate) {
      try {
        const existing = await Property.findOne({ code: prop.code });
        if (existing && !existing.isDemo) {
          stats.properties.skipped++;
        } else if (!isDryRun) {
          const res = await Property.updateOne({ code: prop.code }, { $set: prop }, { upsert: true });
          if (res.upsertedCount > 0) stats.properties.inserted++;
          else stats.properties.updated++;
        } else {
          stats.properties.inserted++;
        }
      } catch {
        stats.properties.failed++;
      }
    }

    // -------------------------------------------------------------------------
    // 7. PROJECTS SEEDING
    // -------------------------------------------------------------------------
    const seenProjectCodes = new Set<string>();
    const projectsToMigrate = [];

    for (const p of initialAdminProjects) {
      seenProjectCodes.add(p.code);
      projectsToMigrate.push({
        code: p.code,
        name: p.name,
        slug: p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
        developerName: p.developerName,
        location: {
          locality: p.location.locality,
          city: p.location.city,
          state: p.location.state,
        },
        category: p.category,
        status: p.status,
        startingPrice: p.startingPrice,
        startingPriceValue: p.startingPriceValue,
        priceRange: p.priceRange,
        totalUnits: p.totalUnits,
        availableUnits: p.availableUnits,
        launchDate: p.launchDate,
        expectedCompletion: p.expectedCompletion,
        reraId: p.reraId,
        description: p.description,
        amenities: p.amenities,
        image: p.image,
        gallery: p.gallery,
        published: p.published,
        featured: p.featured,
        isDemo: true,
      });
    }

    for (const sp of SAMPLE_PROJECTS) {
      const code = `GPP-${sp.city.substring(0, 3).toUpperCase()}-${Math.abs(sp.name.split("").reduce((a, b) => (a << 5) - a + b.charCodeAt(0), 0)) % 900 + 100}`;
      if (!seenProjectCodes.has(code)) {
        seenProjectCodes.add(code);
        projectsToMigrate.push({
          code,
          name: sp.name,
          slug: sp.slug,
          developerName: sp.developer,
          location: {
            locality: sp.location.split(",")[0].trim(),
            city: sp.city,
            state: "Karnataka",
          },
          category: (sp.type === "Commercial" ? "Commercial Tech Park" : "Residential Luxury") as ProjectCategory,
          status: sp.status as ProjectStatus,
          startingPrice: sp.priceStarting,
          startingPriceValue: sp.priceNumber,
          priceRange: `${sp.priceStarting} onwards`,
          configurations: sp.configurations,
          totalUnits: parseInt(sp.unitsCount.replace(/[^0-9]/g, "") || "350", 10),
          availableUnits: Math.floor(parseInt(sp.unitsCount.replace(/[^0-9]/g, "") || "350", 10) * 0.35),
          launchDate: "2024-01-01",
          expectedCompletion: sp.completionYear,
          reraId: sp.sampleReraRef,
          description: sp.description,
          amenities: sp.highlights,
          image: sp.image,
          gallery: [sp.image],
          published: true,
          featured: sp.featured || false,
          isDemo: true,
        });
      }
    }
    stats.projects.sourceCount = projectsToMigrate.length;

    for (const pr of projectsToMigrate) {
      try {
        const existing = await Project.findOne({ code: pr.code });
        if (existing && !existing.isDemo) {
          stats.projects.skipped++;
        } else if (!isDryRun) {
          const res = await Project.updateOne({ code: pr.code }, { $set: pr }, { upsert: true });
          if (res.upsertedCount > 0) stats.projects.inserted++;
          else stats.projects.updated++;
        } else {
          stats.projects.inserted++;
        }
      } catch {
        stats.projects.failed++;
      }
    }

    // -------------------------------------------------------------------------
    // 8. ENQUIRIES SEEDING
    // -------------------------------------------------------------------------
    const enquiriesToMigrate = initialAdminEnquiries.map((e) => ({
      referenceNumber: e.referenceNumber,
      customerName: e.customerName,
      customerEmail: e.customerEmail.toLowerCase(),
      customerPhone: e.customerPhone,
      propertyCode: e.propertyCode,
      propertyTitle: e.propertyTitle,
      projectName: e.projectName,
      enquiryType: e.enquiryType,
      status: e.status,
      priority: e.priority,
      budgetRange: e.budgetRange,
      preferredCity: e.preferredCity,
      message: e.message,
      source: e.source || "WEB",
      assignedAgentName: e.assignedAgentName,
      notes: e.notes.map((n) => ({
        author: n.author,
        note: n.note,
        timestamp: new Date(n.timestamp),
      })),
      isDemo: true,
    }));
    stats.enquiries.sourceCount = enquiriesToMigrate.length;

    for (const enq of enquiriesToMigrate) {
      try {
        const existing = await Enquiry.findOne({ referenceNumber: enq.referenceNumber });
        if (existing && !existing.isDemo) {
          stats.enquiries.skipped++;
        } else if (!isDryRun) {
          const res = await Enquiry.updateOne({ referenceNumber: enq.referenceNumber }, { $set: enq }, { upsert: true });
          if (res.upsertedCount > 0) stats.enquiries.inserted++;
          else stats.enquiries.updated++;
        } else {
          stats.enquiries.inserted++;
        }
      } catch {
        stats.enquiries.failed++;
      }
    }

    // -------------------------------------------------------------------------
    // 9. NOTIFICATIONS SEEDING
    // -------------------------------------------------------------------------
    const notificationsToMigrate = initialAdminNotifications.map((n) => ({
      title: n.title,
      description: n.description,
      category: n.category,
      type: n.type,
      severity: n.severity || "NORMAL",
      read: n.read,
      href: n.href,
      isDemo: true,
    }));
    stats.notifications.sourceCount = notificationsToMigrate.length;

    for (const notif of notificationsToMigrate) {
      try {
        const existing = await Notification.findOne({ title: notif.title });
        if (existing && !existing.isDemo) {
          stats.notifications.skipped++;
        } else if (!isDryRun) {
          const res = await Notification.updateOne({ title: notif.title }, { $set: notif }, { upsert: true });
          if (res.upsertedCount > 0) stats.notifications.inserted++;
          else stats.notifications.updated++;
        } else {
          stats.notifications.inserted++;
        }
      } catch {
        stats.notifications.failed++;
      }
    }

    // -------------------------------------------------------------------------
    // 10. ACTIVITY LOGS SEEDING
    // -------------------------------------------------------------------------
    const activityLogsToMigrate = initialAdminActivityLogs.map((l) => ({
      actor: l.actor,
      action: l.action,
      entityType: l.entityType,
      entityId: l.entityId,
      entityTitle: l.entityTitle,
      details: l.details,
      status: l.status,
      ipAddress: l.ipAddress || "127.0.0.1",
      timestamp: new Date(l.timestamp),
      isDemo: true,
    }));
    stats.activitylogs.sourceCount = activityLogsToMigrate.length;

    for (const log of activityLogsToMigrate) {
      try {
        if (!isDryRun) {
          const existing = await ActivityLog.collection.findOne({
            action: log.action,
            entityId: log.entityId,
            timestamp: log.timestamp,
          });
          if (existing && !existing.isDemo) {
            stats.activitylogs.skipped++;
          } else {
            const res = await ActivityLog.collection.updateOne(
              { action: log.action, entityId: log.entityId, timestamp: log.timestamp },
              { $set: log },
              { upsert: true }
            );
            if (res.upsertedCount > 0) stats.activitylogs.inserted++;
            else stats.activitylogs.updated++;
          }
        } else {
          stats.activitylogs.inserted++;
        }
      } catch {
        stats.activitylogs.failed++;
      }
    }

    // -------------------------------------------------------------------------
    // POST-MIGRATION RELATIONSHIP POPULATION & LINKAGE (Live Mode Only)
    // -------------------------------------------------------------------------
    if (!isDryRun) {
      console.log("\n🔗 Resolving and linking relational ObjectIds...");

      // Link Developer to Projects
      const developers = await Developer.find({});
      for (const dev of developers) {
        await Project.updateMany({ developerName: dev.name }, { $set: { developerId: dev._id } });
      }

      // Link Agents to Properties & Enquiries
      const agents = await Agent.find({});
      for (const ag of agents) {
        await Property.updateMany({ "owner.phone": ag.phone }, { $set: { assignedAgentId: ag._id } });
        await Enquiry.updateMany({ assignedAgentName: ag.name }, { $set: { assignedAgentId: ag._id } });
      }

      // Link Owners to Properties
      const owners = await Owner.find({});
      for (const own of owners) {
        await Property.updateMany({ "owner.email": own.email }, { $set: { ownerId: own._id } });
      }

      // Link Customers & Properties to Enquiries
      const properties = await Property.find({});
      for (const prop of properties) {
        await Enquiry.updateMany({ propertyCode: prop.code }, { $set: { propertyId: prop._id, propertyTitle: prop.title } });
      }

      const projects = await Project.find({});
      for (const pr of projects) {
        await Enquiry.updateMany({ projectName: pr.name }, { $set: { projectId: pr._id } });
      }

      console.log("✅ Cross-collection relationships linked successfully.");
    }

    // -------------------------------------------------------------------------
    // POST-MIGRATION VERIFICATION
    // -------------------------------------------------------------------------
    stats.users.afterCount = await User.countDocuments();
    stats.developers.afterCount = await Developer.countDocuments();
    stats.agents.afterCount = await Agent.countDocuments();
    stats.owners.afterCount = await Owner.countDocuments();
    stats.customers.afterCount = await Customer.countDocuments();
    stats.properties.afterCount = await Property.countDocuments();
    stats.projects.afterCount = await Project.countDocuments();
    stats.enquiries.afterCount = await Enquiry.countDocuments();
    stats.notifications.afterCount = await Notification.countDocuments();
    stats.activitylogs.afterCount = await ActivityLog.countDocuments();

    const duration = Date.now() - startTime;

    console.log("\n================================================================================");
    console.log("                     MIGRATION EXECUTION & AUDIT REPORT                         ");
    console.log("================================================================================");
    console.log("┌──────────────────────┬─────────┬──────────┬─────────┬─────────┬────────┬──────────┐");
    console.log("│ Collection           │ Source  │ Inserted │ Updated │ Skipped │ Failed │ After    │");
    console.log("├──────────────────────┼─────────┼──────────┼─────────┼─────────┼────────┼──────────┤");

    let totalSource = 0;
    let totalInserted = 0;
    let totalUpdated = 0;
    let totalSkipped = 0;
    let totalFailed = 0;
    let totalAfter = 0;

    for (const k of Object.keys(stats)) {
      const s = stats[k];
      totalSource += s.sourceCount;
      totalInserted += s.inserted;
      totalUpdated += s.updated;
      totalSkipped += s.skipped;
      totalFailed += s.failed;
      totalAfter += s.afterCount;

      console.log(
        `│ ${s.collection.padEnd(20)} │ ${String(s.sourceCount).padStart(7)} │ ${String(s.inserted).padStart(8)} │ ${String(s.updated).padStart(7)} │ ${String(s.skipped).padStart(7)} │ ${String(s.failed).padStart(6)} │ ${String(s.afterCount).padStart(8)} │`
      );
    }
    console.log("└──────────────────────┴─────────┴──────────┴─────────┴─────────┴────────┴──────────┘");
    console.log(`\nTotals: Source=${totalSource} | Inserted=${totalInserted} | Updated=${totalUpdated} | Skipped=${totalSkipped} | Failed=${totalFailed} | Database Records=${totalAfter}`);
    console.log(`Elapsed Time: ${duration}ms`);

    // -------------------------------------------------------------------------
    // DUPLICATE & INTEGRITY CHECKS
    // -------------------------------------------------------------------------
    console.log("\n🔍 Running Data Integrity & Duplicate Checks...");
    const duplicatePropertyCodes = await Property.aggregate([
      { $group: { _id: "$code", count: { $sum: 1 } } },
      { $match: { count: { $gt: 1 } } },
    ]);
    const duplicateProjectCodes = await Project.aggregate([
      { $group: { _id: "$code", count: { $sum: 1 } } },
      { $match: { count: { $gt: 1 } } },
    ]);
    const duplicateEnquiryRefs = await Enquiry.aggregate([
      { $group: { _id: "$referenceNumber", count: { $sum: 1 } } },
      { $match: { count: { $gt: 1 } } },
    ]);

    console.log(`- Duplicate Property Codes: ${duplicatePropertyCodes.length} (Expected: 0)`);
    console.log(`- Duplicate Project Codes : ${duplicateProjectCodes.length} (Expected: 0)`);
    console.log(`- Duplicate Enquiry Refs  : ${duplicateEnquiryRefs.length} (Expected: 0)`);

    if (
      duplicatePropertyCodes.length === 0 &&
      duplicateProjectCodes.length === 0 &&
      duplicateEnquiryRefs.length === 0
    ) {
      console.log("✅ Zero duplicate keys detected. Data integrity verified.");
    } else {
      console.error("⚠️ Duplicate records found! Please review aggregation results.");
    }

    if (isDryRun) {
      console.log("\n🧪 Dry run completed. No data was modified.");
    } else {
      console.log("\n🎉 LIVE MIGRATION SUCCESSFUL: Demo data is permanently seeded in MongoDB Atlas!");
    }

    await mongoose.disconnect();
    process.exit(0);
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : String(error);
    console.error("❌ Migration error occurred:", errMessage);
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
    process.exit(1);
  }
}

runSeed();
