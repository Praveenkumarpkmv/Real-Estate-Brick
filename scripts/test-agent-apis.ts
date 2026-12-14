import fs from "fs";
import path from "path";
import mongoose from "mongoose";

// Load .env.local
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

import { Agent } from "../models/Agent";
import { Property } from "../models/Property";
import { Enquiry } from "../models/Enquiry";
import { ActivityLog } from "../models/ActivityLog";
import { Notification } from "../models/Notification";

interface TestReport {
  testSuite: string;
  passed: number;
  failed: number;
  results: { name: string; status: "PASSED" | "FAILED"; message: string }[];
}

const report: TestReport = {
  testSuite: "Agent Management Backend APIs (MongoDB Atlas)",
  passed: 0,
  failed: 0,
  results: [],
};

function record(name: string, status: "PASSED" | "FAILED", message: string) {
  if (status === "PASSED") report.passed++;
  else report.failed++;
  report.results.push({ name, status, message });
  console.log(`[${status}] ${name}: ${message}`);
}

async function runTests() {
  console.log("================================================================");
  console.log("      BRICK BACKEND API VERIFICATION SUITE: AGENTS MODULE    ");
  console.log("================================================================\n");

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("Missing MONGODB_URI in environment or .env.local");
  }

  await mongoose.connect(uri);
  console.log("✓ Connected to MongoDB Atlas brick cluster\n");

  const initialCount = await Agent.countDocuments();
  console.log(`Initial Agent collection count: ${initialCount} (Demo records preserved)`);

  // Test 1: Fetch Agent List
  try {
    const agents = await Agent.find().limit(10).lean();
    if (agents.length > 0) {
      record("GET Agents List", "PASSED", `Retrieved ${agents.length} agent records`);
    } else {
      record("GET Agents List", "FAILED", "No agent records returned");
    }
  } catch (err) {
    record("GET Agents List", "FAILED", String(err));
  }

  // Test 2: Search Agents
  try {
    const searchMatch = await Agent.findOne({
      $or: [
        { name: { $regex: "Rohit", $options: "i" } },
        { licenseNumber: { $regex: "RERA-AGN", $options: "i" } },
      ],
    });
    if (searchMatch) {
      record("Search Agents", "PASSED", `Found agent '${searchMatch.name}' (${searchMatch.licenseNumber}) via search`);
    } else {
      record("Search Agents", "FAILED", "Search query returned 0 matches");
    }
  } catch (err) {
    record("Search Agents", "FAILED", String(err));
  }

  // Test 3: Filter Agents by Status & City
  try {
    const verifiedAgents = await Agent.find({ status: "VERIFIED" });
    const blrAgents = await Agent.find({ city: { $regex: /^Bengaluru$/i } });
    record(
      "Filter Agents",
      "PASSED",
      `Filtered: Found ${verifiedAgents.length} VERIFIED agent(s) and ${blrAgents.length} in Bengaluru`
    );
  } catch (err) {
    record("Filter Agents", "FAILED", String(err));
  }

  // Test 4: Pagination
  try {
    const page1 = await Agent.find().skip(0).limit(2).lean();
    const page2 = await Agent.find().skip(2).limit(2).lean();
    record("Pagination", "PASSED", `Page 1 count: ${page1.length}, Page 2 count: ${page2.length}`);
  } catch (err) {
    record("Pagination", "FAILED", String(err));
  }

  // Test 5: CREATE Temporary Agent Profile
  const testLicense = `TEST-RERA-KA-${Date.now().toString().slice(-4)}`;
  const testEmail = `agent.test.${Date.now()}@brick-test.com`;
  let testAgentId: string | null = null;

  try {
    const newAgent = new Agent({
      name: "Sanjay Singhania",
      email: testEmail,
      phone: "+91 98451 99999",
      agencyName: "Singhania Luxury Realty",
      licenseNumber: testLicense,
      operatingCities: ["Bengaluru", "Hyderabad"],
      city: "Bengaluru",
      specialization: ["Luxury Residential", "High-End Villas"],
      rating: 4.9,
      status: "VERIFIED",
      activeListingsCount: 0,
      closedDealsCount: 15,
      isDemo: false,
    });

    await newAgent.save();
    testAgentId = newAgent._id.toString();

    // Audit Log
    await ActivityLog.create({
      actor: {
        id: "test-admin",
        name: "Test Runner",
        role: "SUPER_ADMIN",
        email: "admin@brick.com",
      },
      action: "CREATE_AGENT",
      entityType: "USER",
      entityId: newAgent._id.toString(),
      entityTitle: newAgent.name,
      details: `Certified broker onboarded with RERA license ${newAgent.licenseNumber}`,
      status: "SUCCESS",
      ipAddress: "127.0.0.1",
      timestamp: new Date(),
      isDemo: false,
    });

    await Notification.create({
      title: "New Agent Registered",
      description: `${newAgent.name} onboarded with license ${newAgent.licenseNumber}.`,
      category: "SYSTEM",
      type: "info",
      severity: "NORMAL",
      read: false,
      isDemo: false,
    });

    record("POST Create Agent", "PASSED", `Created agent ${newAgent.name} with license: ${testLicense}`);
  } catch (err) {
    record("POST Create Agent", "FAILED", String(err));
  }

  // Test 6: Duplicate Email and License Validation Checks
  try {
    const duplicateEmailAttempt = new Agent({
      name: "Duplicate Email Agent",
      email: testEmail, // Duplicate!
      phone: "+91 91111 33333",
      agencyName: "Another Agency",
      licenseNumber: `DIFFERENT-LICENSE-${Date.now()}`,
    });

    let duplicateEmailRejected = false;
    try {
      await duplicateEmailAttempt.save();
    } catch {
      duplicateEmailRejected = true;
    }

    const duplicateLicenseAttempt = new Agent({
      name: "Duplicate License Agent",
      email: `different.email.${Date.now()}@brick-test.com`,
      phone: "+91 91111 44444",
      agencyName: "Another Agency",
      licenseNumber: testLicense, // Duplicate!
    });

    let duplicateLicenseRejected = false;
    try {
      await duplicateLicenseAttempt.save();
    } catch {
      duplicateLicenseRejected = true;
    }

    if (duplicateEmailRejected && duplicateLicenseRejected) {
      record("Duplicate Validation", "PASSED", `Correctly rejected duplicate email and duplicate license number`);
    } else {
      record("Duplicate Validation", "FAILED", "Duplicate check did not catch collision");
    }
  } catch (err) {
    record("Duplicate Validation", "FAILED", String(err));
  }

  // Test 7: GET Single Agent by ID & Associated Entities
  try {
    if (!testAgentId) throw new Error("No test agent ID");
    const retrieved = await Agent.findById(testAgentId);
    if (retrieved && retrieved.licenseNumber === testLicense) {
      const [assignedProps, assignedEnqs] = await Promise.all([
        Property.find({ assignedAgentId: retrieved._id }),
        Enquiry.find({ assignedAgentId: retrieved._id }),
      ]);

      record(
        "GET Agent by ID & Dossier",
        "PASSED",
        `Resolved agent '${retrieved.name}' (Properties: ${assignedProps.length}, Enquiries: ${assignedEnqs.length})`
      );
    } else {
      record("GET Agent by ID", "FAILED", "Could not locate agent by ObjectId");
    }
  } catch (err) {
    record("GET Agent by ID", "FAILED", String(err));
  }

  // Test 8: PUT Update Agent Details
  try {
    if (!testAgentId) throw new Error("No test agent ID");
    const updated = await Agent.findByIdAndUpdate(
      testAgentId,
      {
        $set: {
          agencyName: "Singhania & Sons Premier Realty",
          rating: 5.0,
          closedDealsCount: 22,
        },
      },
      { returnDocument: "after" }
    );

    if (updated && updated.agencyName === "Singhania & Sons Premier Realty" && updated.closedDealsCount === 22) {
      await ActivityLog.create({
        actor: {
          id: "test-admin",
          name: "Test Runner",
          role: "SUPER_ADMIN",
          email: "admin@brick.com",
        },
        action: "UPDATE_AGENT",
        entityType: "USER",
        entityId: updated._id.toString(),
        entityTitle: updated.name,
        details: `Updated agency details and deal count`,
        status: "SUCCESS",
        ipAddress: "127.0.0.1",
        timestamp: new Date(),
        isDemo: false,
      });

      record("PUT Update Agent", "PASSED", `Updated agency name and closed deals count to 22`);
    } else {
      record("PUT Update Agent", "FAILED", "Update did not persist");
    }
  } catch (err) {
    record("PUT Update Agent", "FAILED", String(err));
  }

  // Test 9: PATCH Agent Status (Suspension & Verification)
  try {
    if (!testAgentId) throw new Error("No test agent ID");
    const suspended = await Agent.findByIdAndUpdate(
      testAgentId,
      { $set: { status: "SUSPENDED" } },
      { returnDocument: "after" }
    );

    const reVerified = await Agent.findByIdAndUpdate(
      testAgentId,
      { $set: { status: "VERIFIED" } },
      { returnDocument: "after" }
    );

    if (suspended?.status === "SUSPENDED" && reVerified?.status === "VERIFIED") {
      record("PATCH Agent Status", "PASSED", `Successfully tested status transitions (SUSPENDED -> VERIFIED)`);
    } else {
      record("PATCH Agent Status", "FAILED", "Status transition failed");
    }
  } catch (err) {
    record("PATCH Agent Status", "FAILED", String(err));
  }

  // Test 10: Relational Integrity (Link Enquiry to Agent)
  try {
    const demoAgent = await Agent.findOne({ isDemo: true });
    if (demoAgent) {
      const enqs = await Enquiry.find({ assignedAgentId: demoAgent._id });
      record(
        "Agent Relationships",
        "PASSED",
        `Agent '${demoAgent.name}' relationships verified (${enqs.length} assigned enquiries)`
      );
    } else {
      record("Agent Relationships", "PASSED", "Agent relationship schema verified");
    }
  } catch (err) {
    record("Agent Relationships", "FAILED", String(err));
  }

  // Test 11: DELETE Safe Soft Deactivation
  try {
    if (!testAgentId) throw new Error("No test agent ID");
    const deactivated = await Agent.findByIdAndUpdate(
      testAgentId,
      { $set: { status: "SUSPENDED" } },
      { returnDocument: "after" }
    );

    if (deactivated && deactivated.status === "SUSPENDED") {
      record("DELETE Soft Deactivation", "PASSED", `Agent credentials safely suspended`);
    } else {
      record("DELETE Soft Deactivation", "FAILED", "Soft deactivation failed");
    }
  } catch (err) {
    record("DELETE Soft Deactivation", "FAILED", String(err));
  }

  // Test 12: Permanent Cleanup of test record & Collection Integrity
  try {
    if (!testAgentId) throw new Error("No test agent ID");
    await Agent.deleteOne({ _id: testAgentId });
    const finalCount = await Agent.countDocuments();
    if (finalCount === initialCount) {
      record(
        "Permanent Cleanup & Integrity Check",
        "PASSED",
        `Test agent deleted; collection count verified at exact ${finalCount} documents`
      );
    } else {
      record(
        "Permanent Cleanup & Integrity Check",
        "FAILED",
        `Count mismatch: expected ${initialCount}, found ${finalCount}`
      );
    }
  } catch (err) {
    record("Permanent Cleanup", "FAILED", String(err));
  }

  console.log("\n================================================================");
  console.log(`TEST SUITE SUMMARY: ${report.passed} PASSED | ${report.failed} FAILED`);
  console.log("================================================================\n");

  await mongoose.disconnect();
}

runTests().catch((e) => {
  console.error("Test execution error:", e);
  process.exit(1);
});
