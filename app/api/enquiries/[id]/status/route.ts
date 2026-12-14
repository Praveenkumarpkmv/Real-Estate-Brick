import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Enquiry, LeadStatus } from "@/models/Enquiry";
import { ActivityLog } from "@/models/ActivityLog";
import { Notification } from "@/models/Notification";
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

export async function PATCH(request: NextRequest, context: RouteContext) {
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
    const { status, note, author, actor } = body;

    const validStatuses: LeadStatus[] = [
      "NEW",
      "CONTACTED",
      "SITE_VISIT_SCHEDULED",
      "NEGOTIATION",
      "CLOSED_WON",
      "CLOSED_LOST",
    ];

    if (!status || !validStatuses.includes(status)) {
      return apiError(
        `Invalid status '${status}'. Must be one of: ${validStatuses.join(", ")}`,
        400
      );
    }

    const previousStatus = enquiry.status;
    enquiry.status = status as LeadStatus;

    if (note && typeof note === "string" && note.trim()) {
      enquiry.notes.unshift({
        author: author || actor?.name || "CRM Specialist",
        note: note.trim(),
        timestamp: new Date(),
      });
    }

    enquiry.updatedAt = new Date();
    await enquiry.save();

    // Audit Log
    await ActivityLog.create({
      actor: {
        id: actor?.id || "admin-system",
        name: actor?.name || "System Admin",
        role: actor?.role || "SALES_LEAD",
        email: actor?.email || "sales@brick.com",
      },
      action: "UPDATE_ENQUIRY_STATUS",
      entityType: "ENQUIRY",
      entityId: enquiry.referenceNumber,
      entityTitle: `${enquiry.customerName} - ${enquiry.referenceNumber}`,
      details: `Lead status changed from ${previousStatus} to ${status}.${note ? ` Note: ${note.trim()}` : ""}`,
      status: "SUCCESS",
      ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
      timestamp: new Date(),
      isDemo: enquiry.isDemo,
    }).catch(() => {});

    // High-priority notifications for milestones
    if (status === "CLOSED_WON" || status === "SITE_VISIT_SCHEDULED") {
      await Notification.create({
        title: status === "CLOSED_WON" ? "Deal Closed Won! 🎉" : "Site Visit Scheduled",
        description: `Lead ${enquiry.customerName} (${enquiry.referenceNumber}) updated to ${status}.`,
        category: "ENQUIRY",
        type: status === "CLOSED_WON" ? "success" : "info",
        severity: status === "CLOSED_WON" ? "NORMAL" : "LOW",
        read: false,
        href: `/admin/enquiries`,
        isDemo: enquiry.isDemo,
      }).catch(() => {});
    }

    const responseData = {
      ...enquiry.toObject(),
      id: enquiry._id.toString(),
    };

    return apiSuccess(responseData, 200, {
      message: `Enquiry status successfully transitioned to ${status}`,
    });
  } catch (error) {
    return apiError("Failed to update enquiry status", 500, error instanceof Error ? error.message : "Unknown error");
  }
}
