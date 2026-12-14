import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Property, ApprovalStatus, PropertyLifeStatus } from "@/models/Property";
import { ActivityLog } from "@/models/ActivityLog";
import { Notification } from "@/models/Notification";
import { apiSuccess, apiError } from "@/lib/api-response";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    await connectToDatabase();
    const { id } = await context.params;

    if (!id) {
      return apiError("Property ID or code is required", 400);
    }

    const isObjectId = mongoose.Types.ObjectId.isValid(id) && id.length === 24;
    let property = null;

    if (isObjectId) {
      property = await Property.findById(id);
    }
    if (!property) {
      property = await Property.findOne({
        $or: [{ code: id.toUpperCase() }, { code: id }, { slug: id.toLowerCase() }],
      });
    }

    if (!property) {
      return apiError("Property not found", 404);
    }

    const body = await request.json();
    const { action, reason, notes, adminName, adminEmail, adminRole, adminId } = body;

    if (!action) {
      return apiError("Moderation action is required (APPROVE, REJECT, REQUEST_CORRECTIONS)", 400);
    }

    const actor = {
      id: adminId || "admin-officer",
      name: adminName || "Senior Compliance Officer",
      role: adminRole || "COMPLIANCE_OFFICER",
      email: adminEmail || "compliance@brick.com",
    };

    let newApprovalStatus: ApprovalStatus = property.approvalStatus;
    let newLifeStatus: PropertyLifeStatus = property.lifeStatus;
    let logAction = "";
    let logDetails = "";
    let notifTitle = "";
    let notifDesc = "";
    let notifType: "success" | "warning" | "error" = "success";

    if (action === "APPROVE") {
      newApprovalStatus = "APPROVED";
      newLifeStatus = "Active";
      property.approvalStatus = newApprovalStatus;
      property.lifeStatus = newLifeStatus;
      property.reviewedBy = actor.name;
      property.reviewedAt = new Date();
      property.rejectionReason = undefined;
      property.correctionNotes = undefined;

      logAction = "APPROVE_PROPERTY";
      logDetails = `Approved property ${property.code} for live publication.`;
      notifTitle = "Property Approved";
      notifDesc = `${property.title} (${property.code}) has been approved and published live.`;
      notifType = "success";
    } else if (action === "REJECT") {
      if (!reason || typeof reason !== "string" || !reason.trim()) {
        return apiError("Mandatory rejection reason must be provided", 400);
      }

      newApprovalStatus = "REJECTED";
      newLifeStatus = "Archived";
      property.approvalStatus = newApprovalStatus;
      property.lifeStatus = newLifeStatus;
      property.rejectionReason = reason.trim();
      property.reviewedBy = actor.name;
      property.reviewedAt = new Date();

      logAction = "REJECT_PROPERTY";
      logDetails = `Rejected property ${property.code}. Reason: ${reason.trim()}`;
      notifTitle = "Property Rejected";
      notifDesc = `${property.title} (${property.code}) was rejected: "${reason.trim()}"`;
      notifType = "error";
    } else if (action === "REQUEST_CORRECTIONS" || action === "REQUEST_CORRECTION") {
      if (!notes || typeof notes !== "string" || !notes.trim()) {
        return apiError("Correction guidance notes must be provided", 400);
      }

      newApprovalStatus = "NEEDS_CORRECTION";
      newLifeStatus = "Draft";
      property.approvalStatus = newApprovalStatus;
      property.lifeStatus = newLifeStatus;
      property.correctionNotes = notes.trim();
      property.reviewedBy = actor.name;
      property.reviewedAt = new Date();

      logAction = "REQUEST_CORRECTIONS";
      logDetails = `Requested corrections for property ${property.code}: ${notes.trim()}`;
      notifTitle = "Corrections Requested";
      notifDesc = `Compliance notes added for ${property.code}: "${notes.trim()}"`;
      notifType = "warning";
    } else {
      return apiError("Invalid moderation action. Must be APPROVE, REJECT, or REQUEST_CORRECTIONS", 400);
    }

    property.updatedAt = new Date();
    await property.save();

    // Insert append-only Activity Log
    await ActivityLog.create({
      actor,
      action: logAction,
      entityType: "PROPERTY",
      entityId: property.code,
      entityTitle: property.title,
      details: logDetails,
      status: notifType === "error" ? "WARNING" : "SUCCESS",
      ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
      timestamp: new Date(),
      isDemo: property.isDemo,
    }).catch(() => {});

    // Create Notification
    await Notification.create({
      title: notifTitle,
      description: notifDesc,
      category: "APPROVAL",
      type: notifType,
      severity: notifType === "error" ? "WARNING" : "NORMAL",
      read: false,
      href: `/admin/properties`,
      isDemo: property.isDemo,
    }).catch(() => {});

    return apiSuccess(property, 200, {
      message: `Property status successfully updated to ${newApprovalStatus}`,
    });
  } catch (error) {
    return apiError("Failed to process approval workflow", 500, error instanceof Error ? error.message : "Unknown error");
  }
}
