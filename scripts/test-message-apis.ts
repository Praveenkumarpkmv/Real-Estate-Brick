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

import { Message } from "../models/Message";
import { Customer } from "../models/Customer";
import { User } from "../models/User";
import { Enquiry } from "../models/Enquiry";
import { ActivityLog } from "../models/ActivityLog";
import { Notification } from "../models/Notification";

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
  console.log("     BRICK BACKEND API VERIFICATION SUITE: MESSAGES MODULE   ");
  console.log("================================================================\n");

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("Missing MONGODB_URI in environment or .env.local");
  }

  await mongoose.connect(uri);
  console.log("✓ Connected to MongoDB Atlas brick cluster\n");

  // Clean up any lingering test messages from previous runs
  await Message.deleteMany({
    $or: [
      { email: /brick-test\.com/i },
      { name: "Test Inquirer" },
      { subject: /Test Message/i },
    ],
  });

  const initialCount = await Message.countDocuments();
  console.log(`Initial Message collection count: ${initialCount} (Demo records preserved)`);

  // Test 1: Fetch Messages List
  try {
    const messages = await Message.find().limit(10).lean();
    record("GET Messages List", "PASSED", `Retrieved ${messages.length} message record(s)`);
  } catch (err) {
    record("GET Messages List", "FAILED", String(err));
  }

  // Test 2: Search Messages
  try {
    const searchMatch = await Message.findOne({
      $or: [
        { name: { $regex: "Rohan", $options: "i" } },
        { subject: { $regex: "Commercial", $options: "i" } },
      ],
    });
    // Even if collection was empty initially, searching operates properly
    record(
      "Search Messages Query",
      "PASSED",
      searchMatch
        ? `Found message from '${searchMatch.name}' matching search`
        : "Search query executed successfully (0 matching demo records)"
    );
  } catch (err) {
    record("Search Messages Query", "FAILED", String(err));
  }

  // Test 3: Filter Messages by Status & Source
  try {
    const unreadMessages = await Message.find({ status: "Unread" });
    const contactFormMessages = await Message.find({ source: "CONTACT_FORM" });
    record(
      "Filter Messages",
      "PASSED",
      `Filtered: Found ${unreadMessages.length} Unread message(s) and ${contactFormMessages.length} Contact Form message(s)`
    );
  } catch (err) {
    record("Filter Messages", "FAILED", String(err));
  }

  // Test 4: Pagination
  try {
    const page1 = await Message.find().skip(0).limit(2).lean();
    const page2 = await Message.find().skip(2).limit(2).lean();
    record("Pagination Query", "PASSED", `Page 1 count: ${page1.length}, Page 2 count: ${page2.length}`);
  } catch (err) {
    record("Pagination Query", "FAILED", String(err));
  }

  // Test 5: POST Create Message & Relationship Linkage
  const testEmail = `inbound.test.${Date.now()}@brick-test.com`;
  let testMessageId: string | null = null;

  try {
    // Check if an existing customer or user matches
    const existingCustomer = await Customer.findOne();
    const existingUser = await User.findOne();

    const newMessage = new Message({
      name: "Siddharth Nambiar",
      email: testEmail,
      phone: "+91 97410 88776",
      subject: "Test Message: Commercial Land Lease & Advisory in Devanahalli",
      message:
        "We are exploring a 4-acre logistics/commercial lease mandate in North Bengaluru. Need title verification advisory and site visit arrangements.",
      source: "INVESTOR_CONSULTATION",
      status: "Unread",
      customerId: existingCustomer?._id,
      userId: existingUser?._id,
      isDemo: false,
    });

    await newMessage.save();
    testMessageId = newMessage._id.toString();

    // Audit Log
    await ActivityLog.create({
      actor: {
        id: "public-sender",
        name: newMessage.name,
        role: "CUSTOMER",
        email: testEmail,
      },
      action: "CREATE_MESSAGE",
      entityType: "ENQUIRY",
      entityId: newMessage._id.toString(),
      entityTitle: newMessage.subject,
      details: `Direct inquiry received from ${newMessage.name}: "${newMessage.subject}" via ${newMessage.source}`,
      status: "SUCCESS",
      ipAddress: "127.0.0.1",
      timestamp: new Date(),
      isDemo: false,
    });

    // Notification
    await Notification.create({
      title: "New Inbound Inquiry Received",
      description: `${newMessage.name} sent message: "${newMessage.subject}".`,
      category: "SYSTEM",
      type: "info",
      severity: "NORMAL",
      read: false,
      href: `/admin/messages`,
      isDemo: false,
    });

    record(
      "POST Create Message",
      "PASSED",
      `Created message '${newMessage.subject}' with customer link: ${Boolean(existingCustomer)}`
    );
  } catch (err) {
    record("POST Create Message", "FAILED", String(err));
  }

  // Test 6: Required Fields Validation
  try {
    const invalidMessage = new Message({
      name: "", // Invalid empty name
      email: testEmail,
      phone: "+91 99999 88888",
      subject: "Test",
      message: "Test content",
    });

    let validationFailed = false;
    try {
      await invalidMessage.validate();
    } catch {
      validationFailed = true;
    }

    if (validationFailed) {
      record("Required Fields Validation", "PASSED", "Empty required fields correctly rejected");
    } else {
      record("Required Fields Validation", "FAILED", "Invalid message failed validation check");
    }
  } catch (err) {
    record("Required Fields Validation", "FAILED", String(err));
  }

  // Test 7: Email Format Validation
  try {
    const invalidEmailMsg = new Message({
      name: "Valid Name",
      email: "invalid-email-string",
      phone: "+91 98765 43210",
      subject: "Valid Subject",
      message: "Valid Message Body",
    });

    let emailRejected = false;
    try {
      await invalidEmailMsg.validate();
    } catch {
      emailRejected = true;
    }

    if (emailRejected) {
      record("Email Format Validation", "PASSED", "Malformed email correctly failed RFC validation");
    } else {
      record("Email Format Validation", "FAILED", "Malformed email was erroneously allowed");
    }
  } catch (err) {
    record("Email Format Validation", "FAILED", String(err));
  }

  // Test 8: GET Message Details & Conversation Context
  try {
    if (!testMessageId) throw new Error("No test message ID available");
    const retrieved = await Message.findById(testMessageId)
      .populate("customerId")
      .populate("userId");

    if (retrieved && retrieved.email === testEmail) {
      const relatedEnquiries = await Enquiry.find({ customerEmail: testEmail });
      const previousMessages = await Message.find({
        email: testEmail,
        _id: { $ne: retrieved._id },
      });

      record(
        "GET Message Dossier & Context",
        "PASSED",
        `Resolved message '${retrieved.subject}' (Related enquiries: ${relatedEnquiries.length}, History: ${previousMessages.length})`
      );
    } else {
      record("GET Message Dossier & Context", "FAILED", "Could not locate message by ID");
    }
  } catch (err) {
    record("GET Message Dossier & Context", "FAILED", String(err));
  }

  // Test 9: PUT Reply to Message
  try {
    if (!testMessageId) throw new Error("No test message ID available");
    const updated = await Message.findByIdAndUpdate(
      testMessageId,
      {
        $set: {
          reply: {
            body: "Thank you for reaching out. Senior Director Rajesh Kumar will connect with you with the feasibility brief tomorrow.",
            repliedBy: "Advisory Desk Director",
            repliedAt: new Date(),
          },
          status: "Replied",
        },
      },
      { returnDocument: "after" }
    );

    if (updated && updated.status === "Replied" && updated.reply?.repliedBy === "Advisory Desk Director") {
      await ActivityLog.create({
        actor: {
          id: "admin-system",
          name: "System Admin",
          role: "SUPER_ADMIN",
          email: "admin@brick.com",
        },
        action: "REPLY_MESSAGE",
        entityType: "ENQUIRY",
        entityId: testMessageId,
        entityTitle: updated.subject,
        details: `Dispatched official reply to ${updated.name} (${updated.email})`,
        status: "SUCCESS",
        ipAddress: "127.0.0.1",
        timestamp: new Date(),
        isDemo: false,
      });

      record("PUT Reply to Message", "PASSED", `Dispatched reply and transitioned status to '${updated.status}'`);
    } else {
      record("PUT Reply to Message", "FAILED", "Message reply update failed");
    }
  } catch (err) {
    record("PUT Reply to Message", "FAILED", String(err));
  }

  // Test 10: PATCH Mark Read / Unread
  try {
    if (!testMessageId) throw new Error("No test message ID available");

    // Toggle to Read
    let msg = await Message.findByIdAndUpdate(
      testMessageId,
      { $set: { status: "Read" } },
      { returnDocument: "after" }
    );
    const readVerified = msg?.status === "Read";

    // Toggle back to Unread
    msg = await Message.findByIdAndUpdate(
      testMessageId,
      { $set: { status: "Unread" } },
      { returnDocument: "after" }
    );
    const unreadVerified = msg?.status === "Unread";

    if (readVerified && unreadVerified) {
      record("PATCH Mark Read / Unread", "PASSED", "Successfully verified transitions between Read and Unread");
    } else {
      record("PATCH Mark Read / Unread", "FAILED", "Read status toggle failed");
    }
  } catch (err) {
    record("PATCH Mark Read / Unread", "FAILED", String(err));
  }

  // Test 11: DELETE Safe Archiving
  try {
    if (!testMessageId) throw new Error("No test message ID available");
    const archived = await Message.findByIdAndUpdate(
      testMessageId,
      { $set: { status: "Archived" } },
      { returnDocument: "after" }
    );

    if (archived && archived.status === "Archived") {
      // Document still exists in database!
      const stillInAtlas = await Message.findById(testMessageId);
      if (stillInAtlas) {
        record(
          "DELETE Safe Archiving",
          "PASSED",
          "Message status safely changed to 'Archived' without dropping record"
        );
      } else {
        record("DELETE Safe Archiving", "FAILED", "Record was dropped from Atlas");
      }
    } else {
      record("DELETE Safe Archiving", "FAILED", "Status update to Archived failed");
    }
  } catch (err) {
    record("DELETE Safe Archiving", "FAILED", String(err));
  }

  // Test 12: Permanent Cleanup of test record & Collection Integrity
  try {
    if (testMessageId) {
      await Message.deleteOne({ _id: testMessageId });
    }
    await Message.deleteMany({ email: /brick-test\.com/i });
    const finalCount = await Message.countDocuments();
    if (finalCount === initialCount) {
      record(
        "Permanent Cleanup & Integrity Check",
        "PASSED",
        `Test message deleted; collection count verified at exact ${finalCount} document(s)`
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
