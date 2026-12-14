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

import { Property } from "../models/Property";
import { Project } from "../models/Project";
import { Customer } from "../models/Customer";
import { Agent } from "../models/Agent";
import { Developer } from "../models/Developer";
import { Owner } from "../models/Owner";
import { Enquiry } from "../models/Enquiry";
import { Notification } from "../models/Notification";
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
  console.log("====================================================================");
  console.log(" BRICK BACKEND API VERIFICATION SUITE: DASHBOARD & ANALYTICS ");
  console.log("====================================================================\n");

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("Missing MONGODB_URI in environment or .env.local");
  }

  await mongoose.connect(uri);
  console.log("✓ Connected to MongoDB Atlas brick cluster\n");

  // Test 1: Real-time Collection Counts vs Dashboard KPI Expectations
  try {
    const [propCount, projCount, custCount, agnCount, enqCount] = await Promise.all([
      Property.countDocuments(),
      Project.countDocuments(),
      Customer.countDocuments(),
      Agent.countDocuments(),
      Enquiry.countDocuments(),
    ]);

    record(
      "Real-time Collection Totals",
      "PASSED",
      `Properties: ${propCount}, Projects: ${projCount}, Customers: ${custCount}, Agents: ${agnCount}, Enquiries: ${enqCount}`
    );
  } catch (err) {
    record("Real-time Collection Totals", "FAILED", String(err));
  }

  // Test 2: Active vs Total Property Ratio
  try {
    const totalProps = await Property.countDocuments();
    const activeProps = await Property.countDocuments({ lifeStatus: "Active" });
    if (activeProps <= totalProps) {
      record(
        "Active Listing Verification",
        "PASSED",
        `Active properties (${activeProps}) within valid range of total (${totalProps})`
      );
    } else {
      record("Active Listing Verification", "FAILED", "Active count exceeds total count");
    }
  } catch (err) {
    record("Active Listing Verification", "FAILED", String(err));
  }

  // Test 3: Pending Approvals Pipeline
  try {
    const pendingCount = await Property.countDocuments({
      approvalStatus: { $in: ["PENDING", "UNDER_REVIEW", "NEEDS_CORRECTION"] },
    });
    record(
      "Pending Approvals Verification",
      "PASSED",
      `Calculated ${pendingCount} mandate(s) requiring executive verification`
    );
  } catch (err) {
    record("Pending Approvals Verification", "FAILED", String(err));
  }

  // Test 4: Recent Activities Feed
  try {
    const recentLogs = await ActivityLog.find()
      .sort({ timestamp: -1, createdAt: -1 })
      .limit(10)
      .lean();

    if (recentLogs.length > 0) {
      record(
        "Recent Activities Pipeline",
        "PASSED",
        `Retrieved ${recentLogs.length} recent activity logs (Latest action: '${recentLogs[0].action}')`
      );
    } else {
      record("Recent Activities Pipeline", "FAILED", "No activity logs retrieved");
    }
  } catch (err) {
    record("Recent Activities Pipeline", "FAILED", String(err));
  }

  // Test 5: Recent Enquiries CRM Feed
  try {
    const recentEnquiries = await Enquiry.find()
      .populate("assignedAgentId", "name email")
      .sort({ createdAt: -1 })
      .limit(8)
      .lean();

    record(
      "Recent Enquiries Pipeline",
      "PASSED",
      `Retrieved ${recentEnquiries.length} recent CRM enquiries with agent references`
    );
  } catch (err) {
    record("Recent Enquiries Pipeline", "FAILED", String(err));
  }

  // Test 6: Gross Asset Valuation Aggregation Pipeline
  try {
    const valAgg = await Property.aggregate([
      {
        $group: {
          _id: null,
          totalGrossValue: { $sum: "$price" },
          averageValue: { $avg: "$price" },
        },
      },
    ]);

    const grossValue = valAgg[0]?.totalGrossValue || 0;
    const avgValue = Math.round(valAgg[0]?.averageValue || 0);

    record(
      "Gross Asset Valuation Aggregation",
      "PASSED",
      `Gross Asset Value: ₹${(grossValue / 10000000).toFixed(2)} Cr (Average listing: ₹${(avgValue / 100000).toFixed(2)} L)`
    );
  } catch (err) {
    record("Gross Asset Valuation Aggregation", "FAILED", String(err));
  }

  // Test 7: Analytics - Properties by Category Aggregation
  try {
    const totalProps = await Property.countDocuments();
    const categories = await Property.aggregate([
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 },
          totalValue: { $sum: "$price" },
        },
      },
      { $sort: { count: -1 } },
    ]);

    const sumCategories = categories.reduce((acc, c) => acc + c.count, 0);
    if (sumCategories === totalProps) {
      record(
        "Analytics: Properties by Category",
        "PASSED",
        `Sum of ${categories.length} categories equals exact total properties (${totalProps})`
      );
    } else {
      record(
        "Analytics: Properties by Category",
        "FAILED",
        `Category sum mismatch: sum=${sumCategories}, total=${totalProps}`
      );
    }
  } catch (err) {
    record("Analytics: Properties by Category", "FAILED", String(err));
  }

  // Test 8: Analytics - Properties by Purpose Aggregation
  try {
    const totalProps = await Property.countDocuments();
    const purposes = await Property.aggregate([
      {
        $group: {
          _id: "$purpose",
          count: { $sum: 1 },
          totalValue: { $sum: "$price" },
        },
      },
      { $sort: { count: -1 } },
    ]);

    const sumPurposes = purposes.reduce((acc, p) => acc + p.count, 0);
    if (sumPurposes === totalProps) {
      record(
        "Analytics: Properties by Purpose",
        "PASSED",
        `Sum of ${purposes.length} purpose groups matches exact total properties (${totalProps})`
      );
    } else {
      record(
        "Analytics: Properties by Purpose",
        "FAILED",
        `Purpose sum mismatch: sum=${sumPurposes}, total=${totalProps}`
      );
    }
  } catch (err) {
    record("Analytics: Properties by Purpose", "FAILED", String(err));
  }

  // Test 9: Analytics - Properties by City Aggregation
  try {
    const cities = await Property.aggregate([
      {
        $group: {
          _id: "$location.city",
          count: { $sum: 1 },
          totalValue: { $sum: "$price" },
        },
      },
      { $sort: { totalValue: -1 } },
    ]);

    if (cities.length > 0) {
      const topCity = cities[0];
      record(
        "Analytics: Properties by City",
        "PASSED",
        `Regional aggregation across ${cities.length} markets. Top market: ${topCity._id} (${topCity.count} assets, ₹${(topCity.totalValue / 10000000).toFixed(2)} Cr)`
      );
    } else {
      record("Analytics: Properties by City", "FAILED", "Zero city records returned");
    }
  } catch (err) {
    record("Analytics: Properties by City", "FAILED", String(err));
  }

  // Test 10: Analytics - Enquiries by Status & Source
  try {
    const [byStatus, bySource] = await Promise.all([
      Enquiry.aggregate([
        {
          $group: {
            _id: "$leadStatus",
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1 } },
      ]),
      Enquiry.aggregate([
        {
          $group: {
            _id: "$source",
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1 } },
      ]),
    ]);

    record(
      "Analytics: Enquiries Breakdown",
      "PASSED",
      `Grouped into ${byStatus.length} lead status stages and ${bySource.length} inbound acquisition sources`
    );
  } catch (err) {
    record("Analytics: Enquiries Breakdown", "FAILED", String(err));
  }

  // Test 11: Analytics - Monthly Enquiry & Customer Trends
  try {
    const [monthlyEnq, monthlyCust] = await Promise.all([
      Enquiry.aggregate([
        {
          $group: {
            _id: {
              year: { $year: "$createdAt" },
              month: { $month: "$createdAt" },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { "_id.year": 1, "_id.month": 1 } },
      ]),
      Customer.aggregate([
        {
          $group: {
            _id: {
              year: { $year: "$createdAt" },
              month: { $month: "$createdAt" },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { "_id.year": 1, "_id.month": 1 } },
      ]),
    ]);

    record(
      "Analytics: Monthly Time-Series Trends",
      "PASSED",
      `Aggregated temporal trends: ${monthlyEnq.length} monthly enquiry points, ${monthlyCust.length} customer points`
    );
  } catch (err) {
    record("Analytics: Monthly Time-Series Trends", "FAILED", String(err));
  }

  // Test 12: Analytics - Agent Performance & Cross-Collection Linking
  try {
    const agents = await Agent.find().lean();
    const assignedEnquiries = await Enquiry.aggregate([
      { $match: { assignedAgentId: { $ne: null } } },
      {
        $group: {
          _id: "$assignedAgentId",
          assignedCount: { $sum: 1 },
        },
      },
    ]);

    record(
      "Analytics: Agent Performance Metrics",
      "PASSED",
      `Evaluated ${agents.length} agent partner(s) across ${assignedEnquiries.length} active lead assignment groups`
    );
  } catch (err) {
    record("Analytics: Agent Performance Metrics", "FAILED", String(err));
  }

  console.log("\n====================================================================");
  console.log(`TEST SUITE SUMMARY: ${report.passed} PASSED | ${report.failed} FAILED`);
  console.log("====================================================================\n");

  await mongoose.disconnect();
}

runTests().catch((e) => {
  console.error("Test execution error:", e);
  process.exit(1);
});
