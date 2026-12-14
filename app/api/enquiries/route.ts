import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Enquiry, LeadStatus, LeadPriority, EnquiryType, IEnquiryNote } from "@/models/Enquiry";
import { Property } from "@/models/Property";
import { Project } from "@/models/Project";
import { Customer } from "@/models/Customer";
import { Agent } from "@/models/Agent";
import { ActivityLog } from "@/models/ActivityLog";
import { Notification } from "@/models/Notification";
import { apiSuccess, apiError, parsePaginationParams } from "@/lib/api-response";

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(request.url);

    const { page, limit, skip } = parsePaginationParams(searchParams, 15);
    const status = searchParams.get("status");
    const priority = searchParams.get("priority");
    const source = searchParams.get("source");
    const enquiryType = searchParams.get("enquiryType") || searchParams.get("type");
    const propertyId = searchParams.get("propertyId");
    const projectId = searchParams.get("projectId");
    const customerId = searchParams.get("customerId");
    const assignedAgentId = searchParams.get("assignedAgentId") || searchParams.get("agentId");
    const query = searchParams.get("q") || searchParams.get("search");
    const sort = searchParams.get("sort") || "newest";

    const filter: Record<string, unknown> = {};

    if (status && status !== "All") {
      filter.status = status.toUpperCase();
    }

    if (priority && priority !== "All") {
      filter.priority = priority.toUpperCase();
    }

    if (source && source !== "All") {
      filter.source = source.toUpperCase();
    }

    if (enquiryType && enquiryType !== "All") {
      filter.enquiryType = { $regex: new RegExp(`^${enquiryType}$`, "i") };
    }

    if (propertyId) {
      if (mongoose.Types.ObjectId.isValid(propertyId) && propertyId.length === 24) {
        filter.propertyId = new mongoose.Types.ObjectId(propertyId);
      } else {
        filter.propertyCode = propertyId.toUpperCase();
      }
    }

    if (projectId) {
      if (mongoose.Types.ObjectId.isValid(projectId) && projectId.length === 24) {
        filter.projectId = new mongoose.Types.ObjectId(projectId);
      } else {
        filter.projectName = { $regex: projectId, $options: "i" };
      }
    }

    if (customerId && mongoose.Types.ObjectId.isValid(customerId)) {
      filter.customerId = new mongoose.Types.ObjectId(customerId);
    }

    if (assignedAgentId && mongoose.Types.ObjectId.isValid(assignedAgentId)) {
      filter.assignedAgentId = new mongoose.Types.ObjectId(assignedAgentId);
    }

    if (query) {
      filter.$or = [
        { customerName: { $regex: query, $options: "i" } },
        { customerEmail: { $regex: query, $options: "i" } },
        { customerPhone: { $regex: query, $options: "i" } },
        { referenceNumber: { $regex: query, $options: "i" } },
        { propertyCode: { $regex: query, $options: "i" } },
        { propertyTitle: { $regex: query, $options: "i" } },
        { projectName: { $regex: query, $options: "i" } },
        { assignedAgentName: { $regex: query, $options: "i" } },
      ];
    }

    let sortOptions: Record<string, 1 | -1> = { createdAt: -1 };
    switch (sort) {
      case "oldest":
        sortOptions = { createdAt: 1 };
        break;
      case "priority_desc":
        sortOptions = { priority: 1, createdAt: -1 };
        break;
      case "status_asc":
        sortOptions = { status: 1, createdAt: -1 };
        break;
      case "newest":
      default:
        sortOptions = { createdAt: -1 };
        break;
    }

    const [enquiries, total] = await Promise.all([
      Enquiry.find(filter).sort(sortOptions).skip(skip).limit(limit).lean(),
      Enquiry.countDocuments(filter),
    ]);

    const formatted = enquiries.map((e) => ({
      ...e,
      id: e._id.toString(),
    }));

    const totalPages = Math.ceil(total / limit) || 1;

    return apiSuccess(formatted, 200, {
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    return apiError("Failed to fetch enquiries", 500, error instanceof Error ? error.message : "Unknown error");
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();
    const body = await request.json();

    // Required fields validation
    if (!body.customerName || typeof body.customerName !== "string" || !body.customerName.trim()) {
      return apiError("Customer name is required", 400);
    }

    if (!body.customerEmail || typeof body.customerEmail !== "string" || !body.customerEmail.trim()) {
      return apiError("Customer email address is required", 400);
    }

    const normalizedEmail = body.customerEmail.trim().toLowerCase();
    if (!EMAIL_REGEX.test(normalizedEmail)) {
      return apiError("Please provide a valid email address", 400);
    }

    if (!body.customerPhone || typeof body.customerPhone !== "string" || !body.customerPhone.trim()) {
      return apiError("Customer contact phone number is required", 400);
    }

    if (!body.message || typeof body.message !== "string" || !body.message.trim()) {
      return apiError("Inquiry message narrative is required", 400);
    }

    // Auto-generate unique referenceNumber
    let referenceNumber = body.referenceNumber?.trim().toUpperCase();
    if (!referenceNumber) {
      const randomRef = Math.floor(10000 + Math.random() * 90000);
      referenceNumber = `ENQ-${randomRef}`;
      const existingRef = await Enquiry.findOne({ referenceNumber });
      if (existingRef) {
        referenceNumber = `ENQ-${Date.now().toString().slice(-5)}`;
      }
    }

    // Resolve Property association
    let propertyObjectId: mongoose.Types.ObjectId | undefined = undefined;
    let propertyCode: string | undefined = body.propertyCode;
    let propertyTitle: string | undefined = body.propertyTitle;

    if (body.propertyId) {
      let propertyDoc = null;
      if (mongoose.Types.ObjectId.isValid(body.propertyId) && body.propertyId.length === 24) {
        propertyDoc = await Property.findById(body.propertyId);
      }
      if (!propertyDoc) {
        propertyDoc = await Property.findOne({
          $or: [{ code: String(body.propertyId).toUpperCase() }, { code: String(body.propertyCode).toUpperCase() }],
        });
      }
      if (propertyDoc) {
        propertyObjectId = propertyDoc._id as mongoose.Types.ObjectId;
        propertyCode = propertyDoc.code;
        propertyTitle = propertyDoc.title;
        await Property.updateOne({ _id: propertyDoc._id }, { $inc: { enquiriesCount: 1 } });
      }
    }

    // Resolve Project association
    let projectObjectId: mongoose.Types.ObjectId | undefined = undefined;
    let projectName: string | undefined = body.projectName;

    if (body.projectId) {
      let projectDoc = null;
      if (mongoose.Types.ObjectId.isValid(body.projectId) && body.projectId.length === 24) {
        projectDoc = await Project.findById(body.projectId);
      }
      if (!projectDoc) {
        projectDoc = await Project.findOne({
          $or: [{ code: String(body.projectId).toUpperCase() }, { name: { $regex: String(body.projectId), $options: "i" } }],
        });
      }
      if (projectDoc) {
        projectObjectId = projectDoc._id as mongoose.Types.ObjectId;
        projectName = projectDoc.name;
        await Project.updateOne({ _id: projectDoc._id }, { $inc: { enquiriesCount: 1 } });
      }
    }

    // Resolve Customer linkage
    let customerObjectId: mongoose.Types.ObjectId | undefined = undefined;
    if (body.customerId && mongoose.Types.ObjectId.isValid(body.customerId)) {
      customerObjectId = new mongoose.Types.ObjectId(body.customerId);
      await Customer.updateOne({ _id: customerObjectId }, { $inc: { totalEnquiries: 1, enquiriesCount: 1 } });
    } else {
      const matchedCustomer = await Customer.findOne({ email: normalizedEmail });
      if (matchedCustomer) {
        customerObjectId = matchedCustomer._id as mongoose.Types.ObjectId;
        await Customer.updateOne({ _id: matchedCustomer._id }, { $inc: { totalEnquiries: 1, enquiriesCount: 1 } });
      }
    }

    // Resolve Assigned Agent
    let agentObjectId: mongoose.Types.ObjectId | undefined = undefined;
    let assignedAgentName: string | undefined = body.assignedAgentName;

    if (body.assignedAgentId && mongoose.Types.ObjectId.isValid(body.assignedAgentId)) {
      const agentDoc = await Agent.findById(body.assignedAgentId);
      if (agentDoc) {
        agentObjectId = agentDoc._id as mongoose.Types.ObjectId;
        assignedAgentName = agentDoc.name;
      }
    }

    // Notes array
    const notes: IEnquiryNote[] = [];
    if (body.initialNote && typeof body.initialNote === "string" && body.initialNote.trim()) {
      notes.push({
        author: body.noteAuthor || "Intake Coordinator",
        note: body.initialNote.trim(),
        timestamp: new Date(),
      });
    }

    const validStatuses: LeadStatus[] = [
      "NEW",
      "CONTACTED",
      "SITE_VISIT_SCHEDULED",
      "NEGOTIATION",
      "CLOSED_WON",
      "CLOSED_LOST",
    ];
    const status: LeadStatus = body.status && validStatuses.includes(body.status) ? body.status : "NEW";

    const validPriorities: LeadPriority[] = ["URGENT", "HIGH", "MEDIUM", "LOW"];
    const priority: LeadPriority = body.priority && validPriorities.includes(body.priority) ? body.priority : "HIGH";

    const validSources = ["WEB", "PHONE", "WALKIN", "WHATSAPP"] as const;
    const source = body.source && validSources.includes(body.source) ? body.source : "WEB";

    const validEnquiryTypes: EnquiryType[] = [
      "Property Purchase",
      "Rental Lease",
      "Project Investment",
      "Site Visit Request",
      "General Question",
      "BUY",
      "RENT",
      "COMMERCIAL",
      "PROJECT",
    ];
    const enquiryType: EnquiryType = body.enquiryType && validEnquiryTypes.includes(body.enquiryType)
      ? body.enquiryType
      : "Property Purchase";

    const enquiryData = {
      referenceNumber,
      customerName: body.customerName.trim(),
      customerEmail: normalizedEmail,
      customerPhone: body.customerPhone.trim(),
      customerId: customerObjectId,
      propertyId: propertyObjectId,
      propertyCode,
      propertyTitle,
      projectId: projectObjectId,
      projectName,
      enquiryType,
      status,
      priority,
      budgetRange: body.budgetRange?.trim() || "",
      preferredCity: body.preferredCity?.trim() || "Bengaluru",
      message: body.message.trim(),
      source,
      assignedAgentId: agentObjectId,
      assignedAgentName,
      notes,
      isDemo: false,
    };

    const newEnquiry = new Enquiry(enquiryData);
    await newEnquiry.save();

    // Audit Log
    await ActivityLog.create({
      actor: {
        id: body.actor?.id || "web-intake",
        name: body.actor?.name || body.customerName.trim(),
        role: body.actor?.role || "CUSTOMER",
        email: body.actor?.email || normalizedEmail,
      },
      action: "CREATE_ENQUIRY",
      entityType: "ENQUIRY",
      entityId: newEnquiry.referenceNumber,
      entityTitle: `${newEnquiry.customerName} - ${newEnquiry.propertyCode || newEnquiry.projectName || "General"}`,
      details: `Client enquiry received from ${newEnquiry.customerEmail} (${newEnquiry.customerPhone}). Source: ${newEnquiry.source}`,
      status: "SUCCESS",
      ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
      timestamp: new Date(),
      isDemo: false,
    }).catch(() => {});

    // Notification
    await Notification.create({
      title: `New Client Lead: ${newEnquiry.customerName}`,
      description: `Inquired about ${newEnquiry.propertyTitle || newEnquiry.projectName || "Property"} [${newEnquiry.enquiryType}].`,
      category: "ENQUIRY",
      type: "warning",
      severity: newEnquiry.priority === "URGENT" ? "CRITICAL" : "NORMAL",
      read: false,
      href: `/admin/enquiries`,
      isDemo: false,
    }).catch(() => {});

    const responseData = {
      ...newEnquiry.toObject(),
      id: newEnquiry._id.toString(),
    };

    return apiSuccess(responseData, 201, { message: "Enquiry submitted successfully" });
  } catch (error) {
    return apiError("Failed to create enquiry", 500, error instanceof Error ? error.message : "Unknown error");
  }
}
