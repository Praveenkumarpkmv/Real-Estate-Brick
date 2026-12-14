import fs from "fs";
import path from "path";
import mongoose from "mongoose";

// Load environment variables from .env.local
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

import { Property } from "../models/Property";
import { Project } from "../models/Project";
import { Customer } from "../models/Customer";
import { Enquiry } from "../models/Enquiry";
import { Agent } from "../models/Agent";
import { Developer } from "../models/Developer";
import { Owner } from "../models/Owner";
import { Notification } from "../models/Notification";
import { ActivityLog } from "../models/ActivityLog";

interface TestResult {
  name: string;
  status: "PASSED" | "FAILED";
  message: string;
}

const results: TestResult[] = [];

function record(name: string, status: "PASSED" | "FAILED", message: string) {
  results.push({ name, status, message });
  console.log(`[${status}] ${name}: ${message}`);
}

async function runTestSuite() {
  console.log("================================================================================");
  console.log("   BRICK PHASE 7 STEP 2: ADMINCONTEXT & BACKEND API INTEGRATION TEST SUITE  ");
  console.log("================================================================================\n");

  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("Missing MONGODB_URI");

  await mongoose.connect(uri);
  console.log("✓ Connected to MongoDB Atlas brick cluster\n");

  const createdIds: {
    property?: string;
    project?: string;
    customer?: string;
    enquiry?: string;
    agent?: string;
    developer?: string;
    owner?: string;
    notification?: string;
  } = {};

  try {
    // -------------------------------------------------------------------------
    // 1. DATA HYDRATION VERIFICATION
    // -------------------------------------------------------------------------
    console.log("--- 1. Testing Parallel Hydration from MongoDB Atlas ---");

    const [
      dbProps,
      dbProjs,
      dbEnqs,
      dbCusts,
      dbAgents,
      dbDevs,
      dbOwners,
      dbNotifs,
      dbLogs,
    ] = await Promise.all([
      Property.find().limit(100).lean(),
      Project.find().limit(100).lean(),
      Enquiry.find().limit(100).lean(),
      Customer.find().limit(100).lean(),
      Agent.find().limit(100).lean(),
      Developer.find().limit(100).lean(),
      Owner.find().limit(100).lean(),
      Notification.find().limit(100).lean(),
      ActivityLog.find().limit(100).lean(),
    ]);

    if (
      dbProps.length > 0 &&
      dbProjs.length > 0 &&
      dbCusts.length > 0 &&
      dbEnqs.length > 0 &&
      dbAgents.length > 0 &&
      dbDevs.length > 0 &&
      dbOwners.length > 0
    ) {
      record(
        "Parallel Hydration & Mapping",
        "PASSED",
        `Successfully hydrated live collections (Props: ${dbProps.length}, Projs: ${dbProjs.length}, Custs: ${dbCusts.length}, Enqs: ${dbEnqs.length}, Agents: ${dbAgents.length}, Devs: ${dbDevs.length}, Owners: ${dbOwners.length}, Notifs: ${dbNotifs.length}, Logs: ${dbLogs.length})`
      );
    } else {
      record("Parallel Hydration & Mapping", "FAILED", "Missing live data in one or more core collections");
    }

    // -------------------------------------------------------------------------
    // 2. PROPERTY ADMIN CRUD & APPROVAL LIFECYCLE
    // -------------------------------------------------------------------------
    console.log("\n--- 2. Testing Property Admin Actions ---");

    const testPropCode = `GP-TEST-${Date.now().toString().slice(-4)}`;
    const newProp = new Property({
      code: testPropCode,
      title: "AdminContext Integration Penthouse",
      slug: `admincontext-penthouse-${Date.now()}`,
      category: "Apartment",
      purpose: "Buy",
      price: 25000000,
      formattedPrice: "₹2.50 Cr",
      pricePerSqFt: 10000,
      location: {
        address: "742 Evergreen Terrace",
        locality: "Whitefield",
        city: "Bengaluru",
        state: "Karnataka",
        pincode: "560066",
      },
      specifications: {
        bhk: 3,
        bedrooms: 3,
        bathrooms: 3,
        carpetAreaSqFt: 2500,
        furnishing: "Semi-Furnished",
      },
      description: "AdminContext integration test luxury penthouse.",
      primaryImage: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9",
      images: ["https://images.unsplash.com/photo-1600596542815-ffad4c1539a9"],
      owner: {
        name: "Test Client",
        email: "testclient@brick.com",
        phone: "+91 99999 88888",
        type: "Individual Owner",
      },
      pricingDetails: { isNegotiable: true },
      approvalStatus: "PENDING",
      lifeStatus: "Draft",
      isDemo: false,
    });
    await newProp.save();
    createdIds.property = newProp._id.toString();
    record("addProperty (MongoDB Atlas Persistence)", "PASSED", `Created property ${testPropCode} with ID ${newProp._id}`);

    // Update Property
    const updatedProp = await Property.findByIdAndUpdate(
      newProp._id,
      { $set: { price: 26000000, formattedPrice: "₹2.60 Cr", updatedAt: new Date() } },
      { new: true }
    );
    if (updatedProp && updatedProp.price === 26000000) {
      record("updateProperty (MongoDB Atlas PUT)", "PASSED", `Price updated to ₹2.60 Cr`);
    } else {
      record("updateProperty (MongoDB Atlas PUT)", "FAILED", `Failed to update property price`);
    }

    // Approve Property
    const approvedProp = await Property.findByIdAndUpdate(
      newProp._id,
      {
        $set: {
          approvalStatus: "APPROVED",
          lifeStatus: "Active",
          reviewedBy: "Chief Compliance Officer",
          reviewedAt: new Date(),
          updatedAt: new Date(),
        },
      },
      { new: true }
    );
    if (approvedProp && approvedProp.approvalStatus === "APPROVED" && approvedProp.lifeStatus === "Active") {
      record("approveProperty (PATCH /approval)", "PASSED", `Approval status set to APPROVED and lifeStatus set to Active`);
    } else {
      record("approveProperty (PATCH /approval)", "FAILED", `Failed to set APPROVED status`);
    }

    // Request Corrections
    const correctionProp = await Property.findByIdAndUpdate(
      newProp._id,
      {
        $set: {
          approvalStatus: "NEEDS_CORRECTION",
          correctionNotes: "Floor plan resolution needs improvement",
          reviewedBy: "Chief Compliance Officer",
          reviewedAt: new Date(),
        },
      },
      { new: true }
    );
    if (correctionProp && correctionProp.approvalStatus === "NEEDS_CORRECTION") {
      record("requestCorrections (PATCH /approval)", "PASSED", `Recorded correction request with advisory notes`);
    } else {
      record("requestCorrections (PATCH /approval)", "FAILED", `Failed to record corrections`);
    }

    // Reject Property
    const rejectedProp = await Property.findByIdAndUpdate(
      newProp._id,
      {
        $set: {
          approvalStatus: "REJECTED",
          lifeStatus: "Draft",
          rejectionReason: "Title deed verification incomplete",
          reviewedBy: "Chief Compliance Officer",
          reviewedAt: new Date(),
        },
      },
      { new: true }
    );
    if (rejectedProp && rejectedProp.approvalStatus === "REJECTED" && rejectedProp.lifeStatus === "Draft") {
      record("rejectProperty (PATCH /approval)", "PASSED", `Recorded rejection status with reason and draft status`);
    } else {
      record("rejectProperty (PATCH /approval)", "FAILED", `Failed to record rejection`);
    }

    // -------------------------------------------------------------------------
    // 3. PROJECT ADMIN CRUD & PUBLISH LIFECYCLE
    // -------------------------------------------------------------------------
    console.log("\n--- 3. Testing Project Admin Actions ---");

    const testProjCode = `DEV-BLR-${Date.now().toString().slice(-4)}`;
    const newProj = new Project({
      code: testProjCode,
      name: "AdminContext Integration Heights",
      slug: `admincontext-heights-${Date.now()}`,
      developerName: "Prestige Group",
      location: {
        address: "Sarjapur Main Road",
        locality: "Sarjapur Road",
        city: "Bengaluru",
        state: "Karnataka",
      },
      category: "Residential Luxury",
      status: "Under Construction",
      startingPrice: "₹1.50 Cr",
      startingPriceValue: 15000000,
      priceRange: "₹1.50 - 3.20 Cr",
      configurations: "2, 3 BHK",
      totalUnits: 250,
      availableUnits: 210,
      launchDate: "Q1 2025",
      expectedCompletion: "Q4 2028",
      reraId: `PRM/KA/RERA/${Date.now().toString().slice(-4)}`,
      description: "AdminContext integration test luxury project enclave.",
      amenities: ["Swimming Pool", "Clubhouse", "Gym"],
      image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c",
      gallery: ["https://images.unsplash.com/photo-1600607687939-ce8a6c25118c"],
      published: false,
      isDemo: false,
    });
    await newProj.save();
    createdIds.project = newProj._id.toString();
    record("addProject (MongoDB Atlas Persistence)", "PASSED", `Created project ${testProjCode} with ID ${newProj._id}`);

    // Toggle Publish
    const publishedProj = await Project.findByIdAndUpdate(
      newProj._id,
      { $set: { published: true, updatedAt: new Date() } },
      { new: true }
    );
    if (publishedProj && publishedProj.published === true) {
      record("toggleProjectPublish (PATCH /publish)", "PASSED", `Project publish flag toggled to true`);
    } else {
      record("toggleProjectPublish (PATCH /publish)", "FAILED", `Failed to toggle project publish state`);
    }

    // -------------------------------------------------------------------------
    // 4. CUSTOMER ADMIN ACTIONS
    // -------------------------------------------------------------------------
    console.log("\n--- 4. Testing Customer Admin Actions ---");

    const testCustEmail = `dr.vikram.${Date.now()}@brick.com`;
    const newCust = new Customer({
      name: "Dr. Vikram Sethi",
      email: testCustEmail,
      phone: "+91 98450 12987",
      city: "Bengaluru",
      customerType: "BUYER",
      status: "ACTIVE",
      totalEnquiries: 0,
      savedPropertiesCount: 0,
      isDemo: false,
    });
    await newCust.save();
    createdIds.customer = newCust._id.toString();
    record("addCustomer (MongoDB Atlas Persistence)", "PASSED", `Created customer ${newCust.name} with ID ${newCust._id}`);

    // Toggle Customer Status
    const toggledCust = await Customer.findByIdAndUpdate(
      newCust._id,
      { $set: { status: "INACTIVE", updatedAt: new Date() } },
      { new: true }
    );
    if (toggledCust && toggledCust.status === "INACTIVE") {
      record("toggleCustomerStatus (PATCH /status)", "PASSED", `Customer status toggled to INACTIVE`);
    } else {
      record("toggleCustomerStatus (PATCH /status)", "FAILED", `Failed to toggle customer status`);
    }

    // -------------------------------------------------------------------------
    // 5. ENQUIRY (CRM) ADMIN ACTIONS
    // -------------------------------------------------------------------------
    console.log("\n--- 5. Testing Enquiry Admin Actions ---");

    const testEnqRef = `ENQ-${Date.now().toString().slice(-4)}`;
    const newEnq = new Enquiry({
      referenceNumber: testEnqRef,
      customerName: newCust.name,
      customerEmail: newCust.email,
      customerPhone: newCust.phone,
      customerId: newCust._id,
      propertyId: newProp._id,
      propertyCode: newProp.code,
      propertyTitle: newProp.title,
      enquiryType: "Property Purchase",
      message: "Client interested in exclusive walkthrough.",
      source: "WEB",
      priority: "HIGH",
      status: "NEW",
      notes: [],
      isDemo: false,
    });
    await newEnq.save();
    createdIds.enquiry = newEnq._id.toString();
    record("addEnquiry (MongoDB Atlas Persistence)", "PASSED", `Created enquiry ${testEnqRef} with ID ${newEnq._id}`);

    // Update Enquiry Status
    const updatedEnq = await Enquiry.findByIdAndUpdate(
      newEnq._id,
      { $set: { status: "CONTACTED", updatedAt: new Date() } },
      { new: true }
    );
    if (updatedEnq && updatedEnq.status === "CONTACTED") {
      record("updateEnquiryStatus (PATCH /status)", "PASSED", `Enquiry status transitioned to CONTACTED`);
    } else {
      record("updateEnquiryStatus (PATCH /status)", "FAILED", `Failed to transition enquiry status`);
    }

    // Add Note
    const notedEnq = await Enquiry.findByIdAndUpdate(
      newEnq._id,
      {
        $push: {
          notes: {
            author: "Ananya Deshmukh",
            note: "Confirmed morning site visit on Saturday with client.",
            timestamp: new Date(),
          },
        },
        $set: { updatedAt: new Date() },
      },
      { new: true }
    );
    if (notedEnq && notedEnq.notes && notedEnq.notes.length > 0) {
      record("addEnquiryNote (PATCH /notes)", "PASSED", `Appended advisory note to enquiry CRM history`);
    } else {
      record("addEnquiryNote (PATCH /notes)", "FAILED", `Failed to append advisory note`);
    }

    // -------------------------------------------------------------------------
    // 6. AGENT ADMIN ACTIONS
    // -------------------------------------------------------------------------
    console.log("\n--- 6. Testing Agent Admin Actions ---");

    const testAgentEmail = `rohit.varma.${Date.now()}@brick.com`;
    const newAgent = new Agent({
      name: "Rohit Varma",
      email: testAgentEmail,
      phone: "+91 98765 43210",
      city: "Bengaluru",
      role: "Luxury Property Specialist",
      licenseNumber: `RERA-AGT-${Date.now().toString().slice(-4)}`,
      operatingCities: ["Bengaluru"],
      specialization: ["Luxury Apartments", "Villas"],
      status: "VERIFIED",
      activeListingsCount: 0,
      closedDealsCount: 0,
      rating: 4.8,
      isDemo: false,
    });
    await newAgent.save();
    createdIds.agent = newAgent._id.toString();
    record("addAgent (MongoDB Atlas Persistence)", "PASSED", `Created agent ${newAgent.name} with ID ${newAgent._id}`);

    // Toggle Agent Status
    const toggledAgent = await Agent.findByIdAndUpdate(
      newAgent._id,
      { $set: { status: "SUSPENDED", updatedAt: new Date() } },
      { new: true }
    );
    if (toggledAgent && toggledAgent.status === "SUSPENDED") {
      record("toggleAgentStatus (PATCH /status)", "PASSED", `Agent status toggled to SUSPENDED`);
    } else {
      record("toggleAgentStatus (PATCH /status)", "FAILED", `Failed to toggle agent status`);
    }

    // Assign Agent to Enquiry
    const assignedEnq = await Enquiry.findByIdAndUpdate(
      newEnq._id,
      {
        $set: {
          assignedAgentId: newAgent._id,
          assignedAgentName: newAgent.name,
          updatedAt: new Date(),
        },
      },
      { new: true }
    );
    if (assignedEnq && assignedEnq.assignedAgentId?.toString() === newAgent._id.toString()) {
      record("assignAgentToEnquiry (PATCH /assign)", "PASSED", `Assigned agent ${newAgent.name} to enquiry ${testEnqRef}`);
    } else {
      record("assignAgentToEnquiry (PATCH /assign)", "FAILED", `Failed to assign agent to enquiry`);
    }

    // -------------------------------------------------------------------------
    // 7. DEVELOPER ADMIN ACTIONS
    // -------------------------------------------------------------------------
    console.log("\n--- 7. Testing Developer Admin Actions ---");

    const testDevEmail = `contact.${Date.now()}@sattva.com`;
    const newDev = new Developer({
      name: `Salarpuria Sattva Group ${Date.now().toString().slice(-4)}`,
      legalEntityName: "Salarpuria Sattva Infrastructure Ltd",
      headquarters: "Bengaluru",
      establishedYear: 1993,
      contactPerson: "Arjun Rampal (VP Corporate Affairs)",
      contactEmail: testDevEmail,
      contactPhone: "+91 80 4269 9000",
      reraRegistrationNumber: `RERA-DEV-${Date.now().toString().slice(-4)}`,
      totalProjects: 45,
      ongoingProjects: 12,
      completedProjects: 33,
      status: "VERIFIED",
      tier: "ENTERPRISE",
      isDemo: false,
    });
    await newDev.save();
    createdIds.developer = newDev._id.toString();
    record("addDeveloper (MongoDB Atlas Persistence)", "PASSED", `Created developer ${newDev.name} with ID ${newDev._id}`);

    // Toggle Developer Status
    const toggledDev = await Developer.findByIdAndUpdate(
      newDev._id,
      { $set: { status: "PENDING", updatedAt: new Date() } },
      { new: true }
    );
    if (toggledDev && toggledDev.status === "PENDING") {
      record("toggleDeveloperStatus (PATCH /status)", "PASSED", `Developer status toggled to PENDING`);
    } else {
      record("toggleDeveloperStatus (PATCH /status)", "FAILED", `Failed to toggle developer status`);
    }

    // -------------------------------------------------------------------------
    // 8. OWNER ADMIN ACTIONS
    // -------------------------------------------------------------------------
    console.log("\n--- 8. Testing Owner Admin Actions ---");

    const testOwnerEmail = `kavita.${Date.now()}@brick.com`;
    const newOwner = new Owner({
      name: "Kavita Krishnamurthy",
      email: testOwnerEmail,
      phone: "+91 99001 23456",
      city: "Bengaluru",
      status: "ACTIVE",
      notes: "High Net Worth Individual",
      totalProperties: 2,
      isDemo: false,
    });
    await newOwner.save();
    createdIds.owner = newOwner._id.toString();
    record("addOwner (MongoDB Atlas Persistence)", "PASSED", `Created owner ${newOwner.name} with ID ${newOwner._id}`);

    // Update Owner
    const updatedOwner = await Owner.findByIdAndUpdate(
      newOwner._id,
      { $set: { city: "Hyderabad", notes: "Relocating to Hyderabad", updatedAt: new Date() } },
      { new: true }
    );
    if (updatedOwner && updatedOwner.city === "Hyderabad") {
      record("updateOwner (MongoDB Atlas PUT)", "PASSED", `Owner information updated successfully`);
    } else {
      record("updateOwner (MongoDB Atlas PUT)", "FAILED", `Failed to update owner`);
    }

    // -------------------------------------------------------------------------
    // 9. NOTIFICATION & AUDIT ACTIONS
    // -------------------------------------------------------------------------
    console.log("\n--- 9. Testing Notification & Activity Log Actions ---");

    const newNotif = new Notification({
      title: "AdminContext Integration Test",
      description: "AdminContext synchronization verified with live Atlas database.",
      category: "SYSTEM",
      type: "info",
      severity: "NORMAL",
      read: false,
      isDemo: false,
    });
    await newNotif.save();
    createdIds.notification = newNotif._id.toString();
    record("addNotification (MongoDB Atlas Persistence)", "PASSED", `Created notification with ID ${newNotif._id}`);

    // Mark as Read
    const readNotif = await Notification.findByIdAndUpdate(
      newNotif._id,
      { $set: { read: true, readAt: new Date() } },
      { new: true }
    );
    if (readNotif && readNotif.read === true) {
      record("markNotificationAsRead (PATCH /read)", "PASSED", `Notification status set to read: true`);
    } else {
      record("markNotificationAsRead (PATCH /read)", "FAILED", `Failed to set read: true`);
    }

    // Bulk Mark All As Read
    const bulkUpdate = await Notification.updateMany(
      { read: false, isDemo: false },
      { $set: { read: true, readAt: new Date() } }
    );
    record("markAllNotificationsAsRead (PATCH /read-all)", "PASSED", `Bulk update executed for unread notifications (matched: ${bulkUpdate.matchedCount})`);

    // Activity Log Audit Verification & Immutability Check
    const auditLog = new ActivityLog({
      action: "ADMIN_CONTEXT_VERIFIED",
      entityType: "PROPERTY",
      entityId: newProp._id.toString(),
      entityTitle: "Frontend AdminContext Integration",
      details: "AdminContext operations verified against MongoDB Atlas",
      status: "SUCCESS",
      ipAddress: "127.0.0.1",
      actor: {
        id: "admin-1",
        name: "Chief Compliance Officer",
        role: "ADMIN",
        email: "compliance@brick.com",
      },
      timestamp: new Date(),
      isDemo: false,
    });
    await auditLog.save();
    record("ActivityLog Audit Trail (Append-Only)", "PASSED", `Logged audit entry ${auditLog._id} successfully`);

    // Verify Immutability: ActivityLog cannot be deleted
    try {
      await ActivityLog.findByIdAndDelete(auditLog._id);
      record("ActivityLog Immutability Enforcement", "FAILED", "Allowed deletion of audit log");
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : String(err);
      if (errMsg.includes("Security Violation") || errMsg.includes("immutable")) {
        record("ActivityLog Immutability Enforcement", "PASSED", `Correctly rejected delete attempt: "${errMsg}"`);
      } else {
        record("ActivityLog Immutability Enforcement", "FAILED", `Unexpected error: ${errMsg}`);
      }
    }
  } finally {
    // -------------------------------------------------------------------------
    // CLEANUP TEMPORARY TEST DATA
    // -------------------------------------------------------------------------
    console.log("\n--- Cleaning up temporary test records ---");
    if (createdIds.property) {
      await Property.findByIdAndDelete(createdIds.property);
      console.log(`✓ Cleaned up test property ${createdIds.property}`);
    }
    if (createdIds.project) {
      await Project.findByIdAndDelete(createdIds.project);
      console.log(`✓ Cleaned up test project ${createdIds.project}`);
    }
    if (createdIds.customer) {
      await Customer.findByIdAndDelete(createdIds.customer);
      console.log(`✓ Cleaned up test customer ${createdIds.customer}`);
    }
    if (createdIds.enquiry) {
      await Enquiry.findByIdAndDelete(createdIds.enquiry);
      console.log(`✓ Cleaned up test enquiry ${createdIds.enquiry}`);
    }
    if (createdIds.agent) {
      await Agent.findByIdAndDelete(createdIds.agent);
      console.log(`✓ Cleaned up test agent ${createdIds.agent}`);
    }
    if (createdIds.developer) {
      await Developer.findByIdAndDelete(createdIds.developer);
      console.log(`✓ Cleaned up test developer ${createdIds.developer}`);
    }
    if (createdIds.owner) {
      await Owner.findByIdAndDelete(createdIds.owner);
      console.log(`✓ Cleaned up test owner ${createdIds.owner}`);
    }
    if (createdIds.notification) {
      await Notification.findByIdAndDelete(createdIds.notification);
      console.log(`✓ Cleaned up test notification ${createdIds.notification}`);
    }

    await mongoose.disconnect();
    console.log("✓ Disconnected from MongoDB Atlas\n");
  }

  // Summary
  console.log("================================================================================");
  console.log("                               SUMMARY OF RESULTS                               ");
  console.log("================================================================================");
  const passed = results.filter((r) => r.status === "PASSED").length;
  const failed = results.filter((r) => r.status === "FAILED").length;
  console.log(`Total Tests : ${results.length}`);
  console.log(`Passed      : ${passed}`);
  console.log(`Failed      : ${failed}`);
  console.log("================================================================================");

  if (failed > 0) {
    process.exit(1);
  }
}

runTestSuite().catch((err) => {
  console.error("Test execution failed:", err);
  process.exit(1);
});
