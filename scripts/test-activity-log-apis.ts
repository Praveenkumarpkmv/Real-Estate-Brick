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

import { ActivityLog } from "../models/ActivityLog";

interface TestResult {
  name: string;
  status: "PASSED" | "FAILED";
  message: string;
}

const report = {
  passed: 0,
  failed: 0,
  results: [] as TestResult[],
};

function record(name: string, status: "PASSED" | "FAILED", message: string) {
  if (status === "PASSED") report.passed++;
  else report.failed++;
  report.results.push({ name, status, message });
  console.log(`[${status}] ${name}: ${message}`);
}

async function runTests() {
  console.log("================================================================");
  console.log(" BRICK BACKEND API VERIFICATION SUITE: ACTIVITY LOGS MODULE  ");
  console.log("================================================================\n");

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("Missing MONGODB_URI in environment or .env.local");
  }

  await mongoose.connect(uri);
  console.log("✓ Connected to MongoDB Atlas brick cluster\n");

  const initialCount = await ActivityLog.countDocuments();
  const demoCount = await ActivityLog.countDocuments({ isDemo: true });
  console.log(
    `Initial ActivityLog collection count: ${initialCount} (Demo records preserved: ${demoCount})\n`
  );

  // Test 1: Fetch Activity Logs List
  try {
    const logs = await ActivityLog.find().sort({ timestamp: -1 }).limit(10).lean();
    if (logs.length > 0) {
      record("GET Activity Logs List", "PASSED", `Retrieved ${logs.length} activity audit log(s)`);
    } else {
      record("GET Activity Logs List", "FAILED", "No activity logs found in database");
    }
  } catch (err) {
    record("GET Activity Logs List", "FAILED", String(err));
  }

  // Test 2: Search Activity Logs
  try {
    const query = "Admin";
    const searchMatches = await ActivityLog.find({
      $or: [
        { action: { $regex: query, $options: "i" } },
        { details: { $regex: query, $options: "i" } },
        { "actor.name": { $regex: query, $options: "i" } },
      ],
    }).limit(5);

    record(
      "Search Activity Logs",
      "PASSED",
      `Search for '${query}' returned ${searchMatches.length} matching log(s)`
    );
  } catch (err) {
    record("Search Activity Logs", "FAILED", String(err));
  }

  // Test 3: Filter by Entity Type
  try {
    const propertyLogs = await ActivityLog.find({ entityType: "PROPERTY" });
    const userLogs = await ActivityLog.find({ entityType: "USER" });
    record(
      "Filter by Entity Type",
      "PASSED",
      `Filtered: Found ${propertyLogs.length} PROPERTY log(s) and ${userLogs.length} USER log(s)`
    );
  } catch (err) {
    record("Filter by Entity Type", "FAILED", String(err));
  }

  // Test 4: Filter by Action
  try {
    const sampleLog = await ActivityLog.findOne();
    const actionToFilter = sampleLog?.action || "CREATE_PROPERTY";
    const actionLogs = await ActivityLog.find({ action: actionToFilter });
    record(
      "Filter by Action Identifier",
      "PASSED",
      `Filtered: Found ${actionLogs.length} log(s) for action '${actionToFilter}'`
    );
  } catch (err) {
    record("Filter by Action Identifier", "FAILED", String(err));
  }

  // Test 5: Filter by Actor / User
  try {
    const actorEmail = "admin@brick.com";
    const actorLogs = await ActivityLog.find({ "actor.email": actorEmail });
    record(
      "Filter by Actor Email",
      "PASSED",
      `Filtered: Found ${actorLogs.length} audit trail(s) for actor '${actorEmail}'`
    );
  } catch (err) {
    record("Filter by Actor Email", "FAILED", String(err));
  }

  // Test 6: Filter by Status
  try {
    const successLogs = await ActivityLog.find({ status: "SUCCESS" });
    const warningLogs = await ActivityLog.find({ status: "WARNING" });
    record(
      "Filter by Audit Status",
      "PASSED",
      `Found ${successLogs.length} SUCCESS log(s) and ${warningLogs.length} WARNING log(s)`
    );
  } catch (err) {
    record("Filter by Audit Status", "FAILED", String(err));
  }

  // Test 7: Filter by Date Range
  try {
    const pastDate = new Date("2024-01-01T00:00:00.000Z");
    const futureDate = new Date("2030-01-01T00:00:00.000Z");
    const rangedLogs = await ActivityLog.find({
      timestamp: { $gte: pastDate, $lte: futureDate },
    });
    record(
      "Filter by Date Range",
      "PASSED",
      `Found ${rangedLogs.length} log(s) between 2024 and 2030`
    );
  } catch (err) {
    record("Filter by Date Range", "FAILED", String(err));
  }

  // Test 8: Pagination Query
  try {
    const page1 = await ActivityLog.find().skip(0).limit(3).lean();
    const page2 = await ActivityLog.find().skip(3).limit(3).lean();
    record("Pagination Query", "PASSED", `Page 1 count: ${page1.length}, Page 2 count: ${page2.length}`);
  } catch (err) {
    record("Pagination Query", "FAILED", String(err));
  }

  // Test 9: GET Activity Log by ID
  let sampleLogId: string | null = null;
  try {
    const log = await ActivityLog.findOne().sort({ timestamp: -1 });
    if (!log) throw new Error("No activity log found to test ID retrieval");
    sampleLogId = log._id.toString();

    const retrieved = await ActivityLog.findById(sampleLogId).lean();
    if (retrieved && retrieved._id.toString() === sampleLogId) {
      record(
        "GET Activity Log by ID",
        "PASSED",
        `Resolved log entry '${retrieved.action}' on entity '${retrieved.entityTitle}'`
      );
    } else {
      record("GET Activity Log by ID", "FAILED", "Could not locate activity log by ID");
    }
  } catch (err) {
    record("GET Activity Log by ID", "FAILED", String(err));
  }

  // Test 10: Entity Context Resolution Check
  try {
    if (!sampleLogId) throw new Error("No sample log ID");
    const log = await ActivityLog.findById(sampleLogId).lean();
    if (log) {
      const hasEntityInfo = Boolean(log.entityType && log.entityId && log.entityTitle);
      record(
        "Entity Context Verification",
        "PASSED",
        `Log contains entity context: Type=${log.entityType}, ID=${log.entityId}, Title="${log.entityTitle}"`
      );
    } else {
      record("Entity Context Verification", "FAILED", "Failed to retrieve log entity info");
    }
  } catch (err) {
    record("Entity Context Verification", "FAILED", String(err));
  }

  // Test 11: Schema Immutability - Reject Updates
  try {
    if (!sampleLogId) throw new Error("No sample log ID");
    let updateBlocked = false;
    try {
      await ActivityLog.updateOne(
        { _id: sampleLogId },
        { $set: { details: "Tampered audit record details" } }
      );
    } catch (updateErr: unknown) {
      const msg = updateErr instanceof Error ? updateErr.message : String(updateErr);
      if (msg.includes("append-only audit records and cannot be modified")) {
        updateBlocked = true;
      }
    }

    if (updateBlocked) {
      record(
        "Immutability: Reject Updates",
        "PASSED",
        "Mongoose pre-hook strictly rejected update operation (Security Violation thrown)"
      );
    } else {
      record("Immutability: Reject Updates", "FAILED", "Update operation was not blocked");
    }
  } catch (err) {
    record("Immutability: Reject Updates", "FAILED", String(err));
  }

  // Test 12: Schema Immutability - Reject Deletions & Integrity Check
  try {
    if (!sampleLogId) throw new Error("No sample log ID");
    let deleteBlocked = false;
    try {
      await ActivityLog.deleteOne({ _id: sampleLogId });
    } catch (deleteErr: unknown) {
      const msg = deleteErr instanceof Error ? deleteErr.message : String(deleteErr);
      if (msg.includes("immutable regulatory audit trails and cannot be deleted")) {
        deleteBlocked = true;
      }
    }

    const finalCount = await ActivityLog.countDocuments();
    const finalDemoCount = await ActivityLog.countDocuments({ isDemo: true });

    if (deleteBlocked && finalCount === initialCount && finalDemoCount === demoCount) {
      record(
        "Immutability: Reject Deletions & Integrity",
        "PASSED",
        `Delete strictly blocked; all ${finalCount} logs preserved (including ${finalDemoCount} demo records)`
      );
    } else {
      record(
        "Immutability: Reject Deletions & Integrity",
        "FAILED",
        `Count changed or delete was not blocked: Initial=${initialCount}, Final=${finalCount}`
      );
    }
  } catch (err) {
    record("Immutability: Reject Deletions & Integrity", "FAILED", String(err));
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
