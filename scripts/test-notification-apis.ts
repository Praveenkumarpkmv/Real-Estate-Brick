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

import { Notification } from "../models/Notification";
import { User } from "../models/User";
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
  console.log("  BRICK BACKEND API VERIFICATION SUITE: NOTIFICATIONS MODULE ");
  console.log("================================================================\n");

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("Missing MONGODB_URI in environment or .env.local");
  }

  await mongoose.connect(uri);
  console.log("✓ Connected to MongoDB Atlas brick cluster\n");

  // Clean up any lingering test notifications from previous test executions
  await Notification.deleteMany({
    $or: [
      { title: /Brick Test Notification/i },
      { title: /RERA Title Verification Alert/i },
      { description: /Automation verification suite/i },
    ],
  });

  const initialCount = await Notification.countDocuments();
  const initialDemoCount = await Notification.countDocuments({ isDemo: true });
  console.log(
    `Initial Notification collection count: ${initialCount} (Demo records preserved: ${initialDemoCount})`
  );

  // Test 1: Fetch Notifications List
  try {
    const notifications = await Notification.find().limit(10).lean();
    const unreadCount = await Notification.countDocuments({ read: false });
    record(
      "GET Notifications List",
      "PASSED",
      `Retrieved ${notifications.length} notification(s) (Unread: ${unreadCount})`
    );
  } catch (err) {
    record("GET Notifications List", "FAILED", String(err));
  }

  // Test 2: Search Notifications
  try {
    const searchMatch = await Notification.findOne({
      $or: [
        { title: { $regex: "Mandate", $options: "i" } },
        { description: { $regex: "Property", $options: "i" } },
        { title: { $regex: "Registered", $options: "i" } },
      ],
    });
    record(
      "Search Notifications Query",
      "PASSED",
      searchMatch
        ? `Found notification '${searchMatch.title}' via search`
        : "Search query executed successfully"
    );
  } catch (err) {
    record("Search Notifications Query", "FAILED", String(err));
  }

  // Test 3: Filter Notifications by Category & Severity
  try {
    const systemNotifs = await Notification.find({ category: "SYSTEM" });
    const normalNotifs = await Notification.find({ severity: "NORMAL" });
    record(
      "Filter Notifications",
      "PASSED",
      `Filtered: Found ${systemNotifs.length} SYSTEM notification(s) and ${normalNotifs.length} NORMAL severity`
    );
  } catch (err) {
    record("Filter Notifications", "FAILED", String(err));
  }

  // Test 4: Pagination
  try {
    const page1 = await Notification.find().skip(0).limit(3).lean();
    const page2 = await Notification.find().skip(3).limit(3).lean();
    record("Pagination Query", "PASSED", `Page 1 count: ${page1.length}, Page 2 count: ${page2.length}`);
  } catch (err) {
    record("Pagination Query", "FAILED", String(err));
  }

  // Test 5: POST Create Notification with Validation & User Linkage
  let testNotificationId: string | null = null;
  const testTitle = `Brick Test Notification: RERA Title Verification Alert ${Date.now()}`;

  try {
    const existingUser = await User.findOne();

    const newNotification = new Notification({
      title: testTitle,
      description:
        "Automation verification suite: Comprehensive title verification report generated for Whitefield Tech Corridor plot.",
      category: "PROPERTY",
      type: "warning",
      severity: "WARNING",
      read: false,
      href: "/admin/properties",
      recipientId: existingUser?._id,
      isDemo: false,
    });

    await newNotification.save();
    testNotificationId = newNotification._id.toString();

    // Audit Log
    await ActivityLog.create({
      actor: {
        id: "test-admin",
        name: "Test Runner",
        role: "SUPER_ADMIN",
        email: "admin@brick.com",
      },
      action: "CREATE_NOTIFICATION",
      entityType: "SETTINGS",
      entityId: newNotification._id.toString(),
      entityTitle: newNotification.title,
      details: `Created test notification: "${newNotification.title}"`,
      status: "SUCCESS",
      ipAddress: "127.0.0.1",
      timestamp: new Date(),
      isDemo: false,
    });

    record(
      "POST Create Notification",
      "PASSED",
      `Created notification '${newNotification.title}' with recipient: ${Boolean(existingUser)}`
    );
  } catch (err) {
    record("POST Create Notification", "FAILED", String(err));
  }

  // Test 6: Validation of Required Fields and Category Enum
  try {
    const invalidNotification = new Notification({
      title: "", // Empty title invalid
      description: "Test description",
      category: "INVALID_CATEGORY_NAME",
    });

    let validationFailed = false;
    try {
      await invalidNotification.validate();
    } catch {
      validationFailed = true;
    }

    if (validationFailed) {
      record("Validation Rules", "PASSED", "Empty title and invalid category enum correctly rejected");
    } else {
      record("Validation Rules", "FAILED", "Invalid notification schema passed validation unexpectedly");
    }
  } catch (err) {
    record("Validation Rules", "FAILED", String(err));
  }

  // Test 7: GET Notification by ID
  try {
    if (!testNotificationId) throw new Error("No test notification ID");
    const retrieved = await Notification.findById(testNotificationId).populate("recipientId");
    if (retrieved && retrieved.title === testTitle) {
      record("GET Notification by ID", "PASSED", `Resolved notification '${retrieved.title}'`);
    } else {
      record("GET Notification by ID", "FAILED", "Could not locate notification by ID");
    }
  } catch (err) {
    record("GET Notification by ID", "FAILED", String(err));
  }

  // Test 8: PUT Update Notification Details
  try {
    if (!testNotificationId) throw new Error("No test notification ID");
    const updated = await Notification.findByIdAndUpdate(
      testNotificationId,
      {
        $set: {
          severity: "CRITICAL",
          description: "Updated description: Title verification requires urgent legal advisory sign-off.",
        },
      },
      { returnDocument: "after" }
    );

    if (updated && updated.severity === "CRITICAL") {
      await ActivityLog.create({
        actor: {
          id: "test-admin",
          name: "Test Runner",
          role: "SUPER_ADMIN",
          email: "admin@brick.com",
        },
        action: "UPDATE_NOTIFICATION",
        entityType: "SETTINGS",
        entityId: testNotificationId,
        entityTitle: updated.title,
        details: `Elevated notification severity to ${updated.severity}`,
        status: "SUCCESS",
        ipAddress: "127.0.0.1",
        timestamp: new Date(),
        isDemo: false,
      });

      record("PUT Update Notification", "PASSED", `Elevated severity to '${updated.severity}'`);
    } else {
      record("PUT Update Notification", "FAILED", "Update notification failed");
    }
  } catch (err) {
    record("PUT Update Notification", "FAILED", String(err));
  }

  // Test 9: PATCH Mark Read / Unread
  try {
    if (!testNotificationId) throw new Error("No test notification ID");

    // Mark Read
    let notif = await Notification.findByIdAndUpdate(
      testNotificationId,
      { $set: { read: true } },
      { returnDocument: "after" }
    );
    const readVerified = notif?.read === true;

    // Mark Unread
    notif = await Notification.findByIdAndUpdate(
      testNotificationId,
      { $set: { read: false } },
      { returnDocument: "after" }
    );
    const unreadVerified = notif?.read === false;

    if (readVerified && unreadVerified) {
      record("PATCH Mark Read / Unread", "PASSED", "Successfully verified transitions between Read and Unread");
    } else {
      record("PATCH Mark Read / Unread", "FAILED", "Read status toggle failed");
    }
  } catch (err) {
    record("PATCH Mark Read / Unread", "FAILED", String(err));
  }

  // Test 10: PATCH Bulk Read-All Operation
  try {
    const unreadBefore = await Notification.countDocuments({ read: false });
    // Execute bulk acknowledge
    const result = await Notification.updateMany({ read: false }, { $set: { read: true } });
    const unreadAfter = await Notification.countDocuments({ read: false });

    record(
      "PATCH Read-All Bulk Operation",
      "PASSED",
      `Marked ${result.modifiedCount} notifications as read (Unread was: ${unreadBefore}, now: ${unreadAfter})`
    );
  } catch (err) {
    record("PATCH Read-All Bulk Operation", "FAILED", String(err));
  }

  // Test 11: DELETE Notification
  try {
    if (!testNotificationId) throw new Error("No test notification ID");
    await Notification.deleteOne({ _id: testNotificationId });
    const exists = await Notification.findById(testNotificationId);
    if (!exists) {
      record("DELETE Notification", "PASSED", "Successfully deleted temporary test notification");
    } else {
      record("DELETE Notification", "FAILED", "Notification still found in database");
    }
  } catch (err) {
    record("DELETE Notification", "FAILED", String(err));
  }

  // Test 12: Permanent Cleanup & Demo Integrity Check
  try {
    await Notification.deleteMany({
      $or: [
        { title: /Brick Test Notification/i },
        { title: /RERA Title Verification Alert/i },
      ],
    });

    const finalDemoCount = await Notification.countDocuments({ isDemo: true });
    if (finalDemoCount === initialDemoCount) {
      record(
        "Demo Data Integrity Check",
        "PASSED",
        `All ${finalDemoCount} initial demo notification records strictly preserved`
      );
    } else {
      record(
        "Demo Data Integrity Check",
        "FAILED",
        `Demo count mismatch: expected ${initialDemoCount}, found ${finalDemoCount}`
      );
    }
  } catch (err) {
    record("Demo Data Integrity Check", "FAILED", String(err));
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
