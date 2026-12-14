import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { ActivityLog } from "@/models/ActivityLog";
import { Property } from "@/models/Property";
import { Project } from "@/models/Project";
import { User } from "@/models/User";
import { Customer } from "@/models/Customer";
import { Enquiry } from "@/models/Enquiry";
import { apiSuccess, apiError } from "@/lib/api-response";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    await connectToDatabase();
    const { id } = await context.params;

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return apiError("Valid activity log ID is required", 400);
    }

    const log = await ActivityLog.findById(id).lean();
    if (!log) {
      return apiError("Activity log entry not found", 404);
    }

    // Attempt to enrich with live entity context if available
    let relatedEntity: Record<string, unknown> | null = null;
    try {
      if (log.entityId && mongoose.Types.ObjectId.isValid(log.entityId)) {
        switch (log.entityType) {
          case "PROPERTY": {
            const prop = await Property.findById(log.entityId)
              .select("title code category purpose price location approvalStatus")
              .lean();
            if (prop) relatedEntity = { ...prop, id: prop._id.toString() };
            break;
          }
          case "PROJECT": {
            const proj = await Project.findById(log.entityId)
              .select("name code category status location developer")
              .lean();
            if (proj) relatedEntity = { ...proj, id: proj._id.toString() };
            break;
          }
          case "USER": {
            const usr = await User.findById(log.entityId)
              .select("name email role status")
              .lean();
            if (usr) relatedEntity = { ...usr, id: usr._id.toString() };
            break;
          }
          case "CUSTOMER": {
            const cust = await Customer.findById(log.entityId)
              .select("name email phone city customerType status")
              .lean();
            if (cust) relatedEntity = { ...cust, id: cust._id.toString() };
            break;
          }
          case "ENQUIRY": {
            const enq = await Enquiry.findById(log.entityId)
              .select("referenceNumber customerName customerEmail leadStatus priority")
              .lean();
            if (enq) relatedEntity = { ...enq, id: enq._id.toString() };
            break;
          }
          default:
            break;
        }
      }
    } catch {
      // Enrichment is best-effort and does not block log retrieval
    }

    const logDate = log.timestamp || log.createdAt || new Date();
    const formattedLog = {
      ...log,
      id: log._id.toString(),
      timestamp: new Date(logDate).toISOString(),
      formattedDate: new Date(logDate).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }),
      relatedEntity,
    };

    return apiSuccess(formattedLog, 200);
  } catch (error) {
    return apiError("Failed to fetch activity log details", 500, error instanceof Error ? error.message : "Unknown error");
  }
}

// Enforce append-only integrity at API boundary: Reject modifications
export async function PUT() {
  return apiError(
    "Security Violation: Activity logs are append-only audit records and cannot be modified.",
    405
  );
}

export async function PATCH() {
  return apiError(
    "Security Violation: Activity logs are append-only audit records and cannot be modified.",
    405
  );
}

export async function DELETE() {
  return apiError(
    "Security Violation: Activity logs are immutable regulatory audit trails and cannot be deleted.",
    405
  );
}
