import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Enquiry, LeadPriority, EnquiryType } from "@/models/Enquiry";
import { Customer } from "@/models/Customer";
import { Property } from "@/models/Property";
import { Project } from "@/models/Project";
import { Agent } from "@/models/Agent";
import { ActivityLog } from "@/models/ActivityLog";
import { apiSuccess, apiError } from "@/lib/api-response";

interface RouteContext {
  params: Promise<{ id: string }>;
}

async function resolveEnquiry(id: string) {
  const isObjectId = mongoose.Types.ObjectId.isValid(id) && id.length === 24;

  let enquiry = null;
  if (isObjectId) {
    enquiry = await Enquiry.findById(id);
  }

  if (!enquiry) {
    enquiry = await Enquiry.findOne({
      $or: [
        { referenceNumber: id.toUpperCase().trim() },
        { referenceNumber: id.trim() },
      ],
    });
  }

  return enquiry;
}

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    await connectToDatabase();
    const { id } = await context.params;

    if (!id) {
      return apiError("Enquiry ID or reference number is required", 400);
    }

    const enquiry = await resolveEnquiry(id);

    if (!enquiry) {
      return apiError("Enquiry not found", 404);
    }

    // Populate relational details in parallel
    const [customer, property, project, agent] = await Promise.all([
      enquiry.customerId
        ? Customer.findById(enquiry.customerId).select("name email phone city customerType status").lean()
        : Customer.findOne({ email: enquiry.customerEmail }).select("name email phone city customerType status").lean(),
      enquiry.propertyId
        ? Property.findById(enquiry.propertyId).select("code title slug category purpose price formattedPrice location primaryImage").lean()
        : null,
      enquiry.projectId
        ? Project.findById(enquiry.projectId).select("code name slug category status startingPrice location image").lean()
        : null,
      enquiry.assignedAgentId
        ? Agent.findById(enquiry.assignedAgentId).select("name email phone agencyName licenseNumber rating status").lean()
        : null,
    ]);

    const responseData = {
      ...enquiry.toObject(),
      id: enquiry._id.toString(),
      customerDetails: customer,
      propertyDetails: property,
      projectDetails: project,
      agentDetails: agent,
    };

    return apiSuccess(responseData, 200);
  } catch (error) {
    return apiError("Failed to fetch enquiry details", 500, error instanceof Error ? error.message : "Unknown error");
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    await connectToDatabase();
    const { id } = await context.params;

    if (!id) {
      return apiError("Enquiry ID or reference number is required", 400);
    }

    const enquiry = await resolveEnquiry(id);

    if (!enquiry) {
      return apiError("Enquiry not found", 404);
    }

    const body = await request.json();

    if (body.customerName && typeof body.customerName === "string" && body.customerName.trim()) {
      enquiry.customerName = body.customerName.trim();
    }

    if (body.customerPhone && typeof body.customerPhone === "string" && body.customerPhone.trim()) {
      enquiry.customerPhone = body.customerPhone.trim();
    }

    if (body.budgetRange !== undefined) {
      enquiry.budgetRange = String(body.budgetRange).trim();
    }

    if (body.preferredCity !== undefined) {
      enquiry.preferredCity = String(body.preferredCity).trim();
    }

    if (body.message && typeof body.message === "string" && body.message.trim()) {
      enquiry.message = body.message.trim();
    }

    if (body.priority) {
      const validPriorities: LeadPriority[] = ["URGENT", "HIGH", "MEDIUM", "LOW"];
      if (validPriorities.includes(body.priority.toUpperCase())) {
        enquiry.priority = body.priority.toUpperCase() as LeadPriority;
      }
    }

    if (body.enquiryType) {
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
      if (validEnquiryTypes.includes(body.enquiryType)) {
        enquiry.enquiryType = body.enquiryType;
      }
    }

    if (body.source) {
      const validSources = ["WEB", "PHONE", "WALKIN", "WHATSAPP"] as const;
      if (validSources.includes(body.source.toUpperCase())) {
        enquiry.source = body.source.toUpperCase() as typeof validSources[number];
      }
    }

    enquiry.updatedAt = new Date();
    await enquiry.save();

    // Audit Log
    await ActivityLog.create({
      actor: {
        id: body.actor?.id || "admin-system",
        name: body.actor?.name || "System Admin",
        role: body.actor?.role || "SUPER_ADMIN",
        email: body.actor?.email || "admin@brick.com",
      },
      action: "UPDATE_ENQUIRY",
      entityType: "ENQUIRY",
      entityId: enquiry.referenceNumber,
      entityTitle: `${enquiry.customerName} - ${enquiry.referenceNumber}`,
      details: `Updated enquiry parameters for ${enquiry.referenceNumber}`,
      status: "SUCCESS",
      ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
      timestamp: new Date(),
      isDemo: enquiry.isDemo,
    }).catch(() => {});

    const responseData = {
      ...enquiry.toObject(),
      id: enquiry._id.toString(),
    };

    return apiSuccess(responseData, 200, { message: "Enquiry updated successfully" });
  } catch (error) {
    return apiError("Failed to update enquiry", 500, error instanceof Error ? error.message : "Unknown error");
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    await connectToDatabase();
    const { id } = await context.params;
    const { searchParams } = new URL(request.url);
    const permanent = searchParams.get("permanent") === "true";

    if (!id) {
      return apiError("Enquiry ID or reference number is required", 400);
    }

    const enquiry = await resolveEnquiry(id);

    if (!enquiry) {
      return apiError("Enquiry not found", 404);
    }

    if (permanent) {
      await Enquiry.deleteOne({ _id: enquiry._id });

      await ActivityLog.create({
        actor: {
          id: "admin-system",
          name: "System Admin",
          role: "SUPER_ADMIN",
          email: "admin@brick.com",
        },
        action: "PERMANENT_DELETE_ENQUIRY",
        entityType: "ENQUIRY",
        entityId: enquiry.referenceNumber,
        entityTitle: `${enquiry.customerName} - ${enquiry.referenceNumber}`,
        details: `Permanently removed enquiry ${enquiry.referenceNumber}`,
        status: "WARNING",
        ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
        timestamp: new Date(),
        isDemo: enquiry.isDemo,
      }).catch(() => {});

      return apiSuccess({ deleted: true, referenceNumber: enquiry.referenceNumber }, 200, {
        message: "Enquiry permanently deleted",
      });
    }

    // Soft-archive by closing the enquiry
    enquiry.status = "CLOSED_LOST";
    enquiry.notes.unshift({
      author: "System Admin",
      note: "Enquiry soft-closed and archived from active pipeline.",
      timestamp: new Date(),
    });
    enquiry.updatedAt = new Date();
    await enquiry.save();

    await ActivityLog.create({
      actor: {
        id: "admin-system",
        name: "System Admin",
        role: "SUPER_ADMIN",
        email: "admin@brick.com",
      },
      action: "CLOSE_ENQUIRY",
      entityType: "ENQUIRY",
      entityId: enquiry.referenceNumber,
      entityTitle: `${enquiry.customerName} - ${enquiry.referenceNumber}`,
      details: `Soft-closed enquiry ${enquiry.referenceNumber} (CLOSED_LOST)`,
      status: "SUCCESS",
      ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
      timestamp: new Date(),
      isDemo: enquiry.isDemo,
    }).catch(() => {});

    return apiSuccess({ closed: true, referenceNumber: enquiry.referenceNumber, status: "CLOSED_LOST" }, 200, {
      message: "Enquiry successfully archived and closed",
    });
  } catch (error) {
    return apiError("Failed to close enquiry", 500, error instanceof Error ? error.message : "Unknown error");
  }
}
