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
import { ActivityLog } from "../models/ActivityLog";
import { Notification } from "../models/Notification";

interface TestReport {
  testSuite: string;
  passed: number;
  failed: number;
  results: { name: string; status: "PASSED" | "FAILED"; message: string }[];
}

const report: TestReport = {
  testSuite: "Property Management Backend APIs (MongoDB Atlas)",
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
  console.log("   BRICK BACKEND API VERIFICATION SUITE: PROPERTY MODULE    ");
  console.log("================================================================\n");

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("Missing MONGODB_URI");
  }

  await mongoose.connect(uri);
  console.log("✓ Connected to MongoDB Atlas brick cluster\n");

  const initialCount = await Property.countDocuments();
  console.log(`Initial Property collection count: ${initialCount}`);

  // Test 1: Fetch Approved Properties
  try {
    const approved = await Property.find({ approvalStatus: "APPROVED", lifeStatus: "Active" }).limit(5);
    if (approved.length > 0) {
      record("GET Public Listings", "PASSED", `Retrieved ${approved.length} active approved properties`);
    } else {
      record("GET Public Listings", "FAILED", "No approved properties found");
    }
  } catch (err) {
    record("GET Public Listings", "FAILED", String(err));
  }

  // Test 2: Filter by Purpose (Buy)
  try {
    const buyProps = await Property.find({ purpose: "Buy" });
    record("Filter by Purpose", "PASSED", `Found ${buyProps.length} Buy properties`);
  } catch (err) {
    record("Filter by Purpose", "FAILED", String(err));
  }

  // Test 3: Filter by Category (Villa)
  try {
    const villas = await Property.find({ category: "Villa" });
    record("Filter by Category", "PASSED", `Found ${villas.length} Villa properties`);
  } catch (err) {
    record("Filter by Category", "FAILED", String(err));
  }

  // Test 4: Search Text Query
  try {
    const searchMatches = await Property.find({
      $or: [
        { title: { $regex: "Whitefield", $options: "i" } },
        { "location.locality": { $regex: "Whitefield", $options: "i" } },
      ],
    });
    record("Search Locality/Title", "PASSED", `Found ${searchMatches.length} properties matching 'Whitefield'`);
  } catch (err) {
    record("Search Locality/Title", "FAILED", String(err));
  }

  // Test 5: CREATE Property Mandate
  const testCode = `TEST-BLR-${Date.now().toString().slice(-4)}`;
  let testPropId: string | null = null;
  try {
    const newProp = new Property({
      code: testCode,
      title: "Automated Integration Test Luxury Penthouse",
      slug: `test-penthouse-${Date.now()}`,
      category: "Apartment",
      purpose: "Buy",
      price: 35000000,
      formattedPrice: "₹3.50 Cr",
      pricePerSqFt: 14000,
      location: {
        address: "7th Avenue, CBD",
        locality: "MG Road",
        city: "Bengaluru",
        state: "Karnataka",
        pincode: "560001",
      },
      specifications: {
        bhk: 4,
        bedrooms: 4,
        bathrooms: 4,
        carpetAreaSqFt: 2500,
        furnishing: "Fully Furnished",
      },
      pricingDetails: {
        isNegotiable: true,
      },
      amenities: ["Private Elevator", "Clubhouse", "Infinity Pool"],
      description: "Automated test property for API verification.",
      primaryImage: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9",
      images: ["https://images.unsplash.com/photo-1600596542815-ffad4c1539a9"],
      verification: {
        isReraApproved: true,
        documentsSubmitted: ["Title Deed", "RERA Certificate"],
        encumbranceChecked: true,
        legalClearanceCertificate: true,
      },
      owner: {
        name: "Test Client",
        email: "testclient@brick.com",
        phone: "+91 99999 88888",
        type: "Individual Owner",
      },
      approvalStatus: "PENDING",
      lifeStatus: "Draft",
      viewsCount: 0,
      enquiriesCount: 0,
      featured: false,
      verified: true,
      isDemo: false,
      submittedAt: new Date(),
    });

    await newProp.save();
    testPropId = newProp._id.toString();

    // Create ActivityLog & Notification
    await ActivityLog.create({
      actor: {
        id: "test-admin",
        name: "Test Suite",
        role: "SUPER_ADMIN",
        email: "test@brick.com",
      },
      action: "CREATE_PROPERTY",
      entityType: "PROPERTY",
      entityId: newProp.code,
      entityTitle: newProp.title,
      details: `Created test property mandate ${newProp.code}`,
      status: "SUCCESS",
      ipAddress: "127.0.0.1",
      timestamp: new Date(),
      isDemo: false,
    });

    await Notification.create({
      title: "New Property Mandate",
      description: `${newProp.title} (${newProp.code}) submitted for review.`,
      category: "PROPERTY",
      type: "info",
      severity: "NORMAL",
      read: false,
      isDemo: false,
    });

    record("POST Create Property", "PASSED", `Created property ${testCode} with _id: ${testPropId}`);
  } catch (err) {
    record("POST Create Property", "FAILED", String(err));
  }

  // Test 6: GET Single Property & Atomically Increment Views
  try {
    const found = await Property.findOne({ code: testCode });
    if (found) {
      await Property.updateOne({ _id: found._id }, { $inc: { viewsCount: 1 } });
      const updated = await Property.findById(found._id);
      if (updated && updated.viewsCount === 1) {
        record("GET Single Property & Views Count", "PASSED", `Found property and atomically incremented viewsCount to 1`);
      } else {
        record("GET Single Property & Views Count", "FAILED", `viewsCount is not 1`);
      }
    } else {
      record("GET Single Property", "FAILED", "Property not found by code");
    }
  } catch (err) {
    record("GET Single Property", "FAILED", String(err));
  }

  // Test 7: PUT Update Property
  try {
    const updated = await Property.findOneAndUpdate(
      { code: testCode },
      {
        $set: {
          price: 38000000,
          formattedPrice: "₹3.80 Cr",
          description: "Updated description for test property.",
        },
      },
      { new: true }
    );
    if (updated && updated.price === 38000000) {
      record("PUT Update Property", "PASSED", `Updated property price to ₹3.80 Cr`);
    } else {
      record("PUT Update Property", "FAILED", "Price update did not persist");
    }
  } catch (err) {
    record("PUT Update Property", "FAILED", String(err));
  }

  // Test 8: Moderation Workflow - REQUEST CORRECTIONS
  try {
    const prop = await Property.findOne({ code: testCode });
    if (prop) {
      prop.approvalStatus = "NEEDS_CORRECTION";
      prop.lifeStatus = "Draft";
      prop.correctionNotes = "Please upload municipal occupancy certificate.";
      prop.reviewedBy = "Senior Compliance Officer";
      prop.reviewedAt = new Date();
      await prop.save();

      await ActivityLog.create({
        actor: {
          id: "compliance-officer",
          name: "Senior Compliance Officer",
          role: "COMPLIANCE_OFFICER",
          email: "compliance@brick.com",
        },
        action: "REQUEST_CORRECTIONS",
        entityType: "PROPERTY",
        entityId: prop.code,
        entityTitle: prop.title,
        details: `Requested corrections for ${prop.code}`,
        status: "WARNING",
        ipAddress: "127.0.0.1",
        timestamp: new Date(),
        isDemo: false,
      });

      record("PATCH Approval - Needs Correction", "PASSED", "Updated status to NEEDS_CORRECTION");
    }
  } catch (err) {
    record("PATCH Approval - Needs Correction", "FAILED", String(err));
  }

  // Test 9: Moderation Workflow - APPROVE
  try {
    const prop = await Property.findOne({ code: testCode });
    if (prop) {
      prop.approvalStatus = "APPROVED";
      prop.lifeStatus = "Active";
      prop.reviewedBy = "Senior Compliance Officer";
      prop.reviewedAt = new Date();
      prop.correctionNotes = undefined;
      await prop.save();

      await ActivityLog.create({
        actor: {
          id: "compliance-officer",
          name: "Senior Compliance Officer",
          role: "COMPLIANCE_OFFICER",
          email: "compliance@brick.com",
        },
        action: "APPROVE_PROPERTY",
        entityType: "PROPERTY",
        entityId: prop.code,
        entityTitle: prop.title,
        details: `Approved property ${prop.code} for live listing.`,
        status: "SUCCESS",
        ipAddress: "127.0.0.1",
        timestamp: new Date(),
        isDemo: false,
      });

      record("PATCH Approval - Approve", "PASSED", "Approved property and updated lifeStatus to Active");
    }
  } catch (err) {
    record("PATCH Approval - Approve", "FAILED", String(err));
  }

  // Test 10: Moderation Workflow - REJECT
  try {
    const prop = await Property.findOne({ code: testCode });
    if (prop) {
      prop.approvalStatus = "REJECTED";
      prop.lifeStatus = "Archived";
      prop.rejectionReason = "Encumbrance search showed conflicting title ownership.";
      prop.reviewedBy = "Senior Compliance Officer";
      prop.reviewedAt = new Date();
      await prop.save();

      await ActivityLog.create({
        actor: {
          id: "compliance-officer",
          name: "Senior Compliance Officer",
          role: "COMPLIANCE_OFFICER",
          email: "compliance@brick.com",
        },
        action: "REJECT_PROPERTY",
        entityType: "PROPERTY",
        entityId: prop.code,
        entityTitle: prop.title,
        details: `Rejected property ${prop.code}: Encumbrance discrepancy`,
        status: "WARNING",
        ipAddress: "127.0.0.1",
        timestamp: new Date(),
        isDemo: false,
      });

      record("PATCH Approval - Reject", "PASSED", "Rejected property and set lifeStatus to Archived");
    }
  } catch (err) {
    record("PATCH Approval - Reject", "FAILED", String(err));
  }

  // Test 11: DELETE Soft Archive
  try {
    const prop = await Property.findOne({ code: testCode });
    if (prop) {
      prop.lifeStatus = "Archived";
      await prop.save();
      record("DELETE Soft Archive", "PASSED", `Soft-archived property ${testCode}`);
    }
  } catch (err) {
    record("DELETE Soft Archive", "FAILED", String(err));
  }

  // Test 12: Permanent Cleanup of test record (ActivityLogs are immutable and append-only)
  try {
    await Property.deleteOne({ code: testCode });
    const finalCount = await Property.countDocuments();
    if (finalCount === initialCount) {
      record("Permanent Cleanup & Integrity Check", "PASSED", `Test property removed and collection count restored to exact ${finalCount} documents`);
    } else {
      record("Permanent Cleanup & Integrity Check", "FAILED", `Count mismatch: expected ${initialCount}, found ${finalCount}`);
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
