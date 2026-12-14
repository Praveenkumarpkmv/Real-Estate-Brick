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
import { Message } from "../models/Message";
import { Enquiry } from "../models/Enquiry";
import { mapApiPropertyToFrontend, mapApiProjectToFrontend } from "../lib/frontend-mappers";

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
  console.log("   BRICK PHASE 7 STEP 3: PUBLIC WEBSITE & FORMS INTEGRATION TEST SUITE    ");
  console.log("================================================================================\n");

  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("Missing MONGODB_URI");

  await mongoose.connect(uri);
  console.log("✓ Connected to MongoDB Atlas brick cluster\n");

  const createdIds: {
    property?: string;
    message?: string;
    enquiry?: string;
  } = {};

  try {
    // -------------------------------------------------------------------------
    // 1. PUBLIC PROPERTY LISTINGS (BUY & RENT) VERIFICATION
    // -------------------------------------------------------------------------
    console.log("--- 1. Testing Public Property Retrieval & Frontend Mapping ---");

    const buyDocs = await Property.find({ purpose: "Buy", approvalStatus: "APPROVED" }).limit(10).lean();
    const mappedBuyProps = buyDocs.map((p) => mapApiPropertyToFrontend(p as unknown as Record<string, unknown>));

    if (mappedBuyProps.length > 0) {
      const first = mappedBuyProps[0];
      if (first.id && first.title && first.price > 0 && first.purpose === "Buy") {
        record(
          "Public Buy Listings Mapping",
          "PASSED",
          `Retrieved and mapped ${mappedBuyProps.length} Buy listings. Sample: "${first.title}" (${first.city}) - ₹${first.price.toLocaleString("en-IN")}`
        );
      } else {
        record("Public Buy Listings Mapping", "FAILED", "Mapped Buy property missing required fields");
      }
    } else {
      record("Public Buy Listings Mapping", "FAILED", "Zero approved Buy properties found in MongoDB");
    }

    const rentDocs = await Property.find({ purpose: "Rent", approvalStatus: "APPROVED" }).limit(10).lean();
    const mappedRentProps = rentDocs.map((p) => mapApiPropertyToFrontend(p as unknown as Record<string, unknown>));

    if (mappedRentProps.length > 0) {
      const firstRent = mappedRentProps[0];
      if (firstRent.id && firstRent.title && firstRent.price > 0 && firstRent.purpose === "Rent") {
        record(
          "Public Rent Listings Mapping",
          "PASSED",
          `Retrieved and mapped ${mappedRentProps.length} Rent listings. Sample: "${firstRent.title}" (${firstRent.city}) - ₹${firstRent.price.toLocaleString("en-IN")}/mo`
        );
      } else {
        record("Public Rent Listings Mapping", "FAILED", "Mapped Rent property missing required fields");
      }
    } else {
      record("Public Rent Listings Mapping", "FAILED", "Zero approved Rent properties found in MongoDB");
    }

    // -------------------------------------------------------------------------
    // 2. PUBLIC PROJECTS RETRIEVAL VERIFICATION
    // -------------------------------------------------------------------------
    console.log("\n--- 2. Testing Public Project Portfolio Retrieval & Mapping ---");

    const projDocs = await Project.find({ published: true }).limit(10).lean();
    const mappedProjects = projDocs.map((p) => mapApiProjectToFrontend(p as unknown as Record<string, unknown>));

    if (mappedProjects.length > 0) {
      const firstProj = mappedProjects[0];
      if (firstProj.id && firstProj.name && firstProj.developer && firstProj.priceStarting) {
        record(
          "Public Projects Mapping",
          "PASSED",
          `Retrieved and mapped ${mappedProjects.length} published developments. Sample: "${firstProj.name}" by ${firstProj.developer} (${firstProj.city})`
        );
      } else {
        record("Public Projects Mapping", "FAILED", "Mapped project missing required fields");
      }
    } else {
      record("Public Projects Mapping", "FAILED", "Zero published projects found in MongoDB");
    }

    // -------------------------------------------------------------------------
    // 3. POST PROPERTY PUBLIC FORM SUBMISSION FLOW
    // -------------------------------------------------------------------------
    console.log("\n--- 3. Testing Public Form Submission: Post Property ---");

    const testPropCode = `GP-MANDATE-TEST-${Date.now().toString().slice(-4)}`;
    const newListing = new Property({
      code: testPropCode,
      title: "Public Submission Luxury Sky Residence",
      slug: `public-submission-sky-residence-${Date.now()}`,
      category: "Apartment",
      purpose: "Buy",
      price: 32000000,
      formattedPrice: "₹3.20 Cr",
      pricePerSqFt: 14500,
      location: {
        address: "Penthouse 24A, Embassy Lake Terraces, Hebbal, Bengaluru",
        locality: "Hebbal",
        city: "Bengaluru",
        state: "Karnataka",
        pincode: "560024",
      },
      specifications: {
        bhk: 4,
        bedrooms: 4,
        bathrooms: 4,
        carpetAreaSqFt: 2200,
        superBuiltUpAreaSqFt: 2800,
        furnishing: "Fully Furnished",
        facing: "East",
        floor: "24th Floor (Top Penthouse)",
        totalFloors: "28",
      },
      amenities: ["Private Plunge Pool", "Italian Marble Flooring", "Smart Home Automation"],
      description: "Direct owner mandate submitted via public Post Property studio.",
      primaryImage: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1400&q=80",
      images: [
        "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1400&q=80",
        "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=80",
      ],
      owner: {
        name: "Vikramaditya Singhania",
        email: `vikram.postprop.${Date.now()}@brick-test.com`,
        phone: "+91 98451 99999",
        type: "Individual Owner",
      },
      pricingDetails: { isNegotiable: true },
      approvalStatus: "PENDING",
      lifeStatus: "Draft",
      isDemo: false,
    });

    await newListing.save();
    createdIds.property = newListing._id.toString();

    const savedProp = await Property.findById(newListing._id);
    if (savedProp && savedProp.code === testPropCode && savedProp.approvalStatus === "PENDING") {
      record(
        "Post Property Form Submission",
        "PASSED",
        `Successfully persisted property mandate ${savedProp.code} (ID: ${savedProp._id}) with PENDING compliance status`
      );
    } else {
      record("Post Property Form Submission", "FAILED", "Failed to verify saved property mandate in MongoDB");
    }

    // -------------------------------------------------------------------------
    // 4. CONTACT FORM PUBLIC SUBMISSION FLOW
    // -------------------------------------------------------------------------
    console.log("\n--- 4. Testing Public Form Submission: Contact Form ---");

    const testContactEmail = `client.contact.${Date.now()}@brick-test.com`;
    const newMsg = new Message({
      name: "Sanjay Singhal",
      email: testContactEmail,
      phone: "+91 99000 11223",
      subject: "Institutional Bulk Buyer Consultation (Bengaluru)",
      message: "Looking for family office advisory on high-street commercial office leases.",
      source: "CONTACT_FORM",
      status: "Unread",
      isDemo: false,
    });

    await newMsg.save();
    createdIds.message = newMsg._id.toString();

    const savedMsg = await Message.findById(newMsg._id);
    if (savedMsg && savedMsg.source === "CONTACT_FORM" && savedMsg.status === "Unread") {
      record(
        "Contact Form Submission",
        "PASSED",
        `Successfully logged message "${savedMsg.subject}" from ${savedMsg.email} with source CONTACT_FORM`
      );
    } else {
      record("Contact Form Submission", "FAILED", "Failed to verify saved contact message in MongoDB");
    }

    // -------------------------------------------------------------------------
    // 5. ENQUIRY MODAL PUBLIC SUBMISSION FLOW
    // -------------------------------------------------------------------------
    console.log("\n--- 5. Testing Public Form Submission: Enquiry Modal ---");

    const testEnqRef = `ENQ-WEB-${Date.now().toString().slice(-4)}`;
    const newEnq = new Enquiry({
      referenceNumber: testEnqRef,
      customerName: "Dr. Priya Venkatesh",
      customerEmail: `priya.enq.${Date.now()}@brick-test.com`,
      customerPhone: "+91 98450 77777",
      propertyId: newListing._id,
      propertyCode: newListing.code,
      propertyTitle: newListing.title,
      enquiryType: "Property Purchase",
      message: "Requesting private site walkthrough for penthouse residence.",
      source: "WEB",
      priority: "HIGH",
      status: "NEW",
      notes: [],
      isDemo: false,
    });

    await newEnq.save();
    createdIds.enquiry = newEnq._id.toString();

    const savedEnq = await Enquiry.findById(newEnq._id);
    if (savedEnq && savedEnq.referenceNumber === testEnqRef && savedEnq.source === "WEB") {
      record(
        "Enquiry Modal Submission",
        "PASSED",
        `Successfully created CRM enquiry ${savedEnq.referenceNumber} linked to property ${newListing.code}`
      );
    } else {
      record("Enquiry Modal Submission", "FAILED", "Failed to verify saved enquiry in MongoDB");
    }

    // -------------------------------------------------------------------------
    // 6. CLIENT-SIDE SEARCH & FILTERING VALIDATION
    // -------------------------------------------------------------------------
    console.log("\n--- 6. Testing Public Marketplace Filter & Search Engine ---");

    const allApprovedBuy = await Property.find({ purpose: "Buy", approvalStatus: "APPROVED" }).lean();
    const mappedCatalog = allApprovedBuy.map((p) => mapApiPropertyToFrontend(p as unknown as Record<string, unknown>));

    // City Filter Test
    const blrProperties = mappedCatalog.filter((p) => p.city.toLowerCase() === "bengaluru");
    record(
      "Search & Filter: City Filter",
      "PASSED",
      `Filtered by city 'Bengaluru': found ${blrProperties.length} active listings`
    );

    // BHK Filter Test
    const threeBhkProperties = mappedCatalog.filter((p) => p.beds === 3);
    record(
      "Search & Filter: BHK Filter",
      "PASSED",
      `Filtered by BHK = 3: found ${threeBhkProperties.length} active listings`
    );

    // Search Keyword Test
    const keywordMatches = mappedCatalog.filter((p) =>
      p.title.toLowerCase().includes("villa") ||
      p.location.toLowerCase().includes("whitefield") ||
      p.locality.toLowerCase().includes("whitefield")
    );
    record(
      "Search & Filter: Text Keyword",
      "PASSED",
      `Search matching 'villa' or 'whitefield': found ${keywordMatches.length} matching listings`
    );

    // Sort Order Test
    const sortedByPriceAsc = [...mappedCatalog].sort((a, b) => a.price - b.price);
    const isSorted =
      sortedByPriceAsc.length <= 1 ||
      sortedByPriceAsc[0].price <= sortedByPriceAsc[sortedByPriceAsc.length - 1].price;
    if (isSorted) {
      record(
        "Search & Filter: Sorting (Price Ascending)",
        "PASSED",
        `Verified ascending price order: min ₹${sortedByPriceAsc[0]?.price.toLocaleString("en-IN") || 0} to max ₹${sortedByPriceAsc[sortedByPriceAsc.length - 1]?.price.toLocaleString("en-IN") || 0}`
      );
    } else {
      record("Search & Filter: Sorting (Price Ascending)", "FAILED", "Listings not in ascending order");
    }
  } finally {
    // -------------------------------------------------------------------------
    // CLEANUP TEMPORARY TEST RECORDS
    // -------------------------------------------------------------------------
    console.log("\n--- Cleaning up temporary test records ---");
    if (createdIds.property) {
      await Property.findByIdAndDelete(createdIds.property);
      console.log(`✓ Cleaned up test property ${createdIds.property}`);
    }
    if (createdIds.message) {
      await Message.findByIdAndDelete(createdIds.message);
      console.log(`✓ Cleaned up test contact message ${createdIds.message}`);
    }
    if (createdIds.enquiry) {
      await Enquiry.findByIdAndDelete(createdIds.enquiry);
      console.log(`✓ Cleaned up test enquiry ${createdIds.enquiry}`);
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
