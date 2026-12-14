import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Property, ApprovalStatus } from "@/models/Property";
import { ActivityLog } from "@/models/ActivityLog";
import { Notification } from "@/models/Notification";

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();
    const body = await request.json();
    const { propertyId, action, reason, notes, adminName } = body;

    if (!propertyId || !action) {
      return NextResponse.json(
        { error: "Property ID and action are required." },
        { status: 400 }
      );
    }

    const isObjectId = mongoose.Types.ObjectId.isValid(propertyId) && propertyId.length === 24;
    let prop = null;
    if (isObjectId) {
      prop = await Property.findById(propertyId);
    }
    if (!prop) {
      prop = await Property.findOne({
        $or: [
          { code: propertyId.toUpperCase() },
          { code: propertyId },
          { slug: propertyId.toLowerCase() },
        ],
      });
    }

    if (!prop) {
      return NextResponse.json(
        { error: "Property not found." },
        { status: 404 }
      );
    }

    let newStatus: ApprovalStatus = prop.approvalStatus;
    const reviewer = adminName || "Administrator";

    if (action === "APPROVE") {
      newStatus = "APPROVED";
      prop.lifeStatus = "Active";
      prop.approvalStatus = "APPROVED";
      prop.reviewedBy = reviewer;
      prop.reviewedAt = new Date();
      prop.rejectionReason = undefined;
      prop.correctionNotes = undefined;

      await ActivityLog.create({
        actor: {
          id: "admin-officer",
          name: reviewer,
          role: "COMPLIANCE_OFFICER",
          email: "compliance@brick.com",
        },
        action: "APPROVE_PROPERTY",
        entityType: "PROPERTY",
        entityId: prop.code,
        entityTitle: prop.title,
        details: `Approved property ${prop.code} for live publication.`,
        status: "SUCCESS",
        ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
        timestamp: new Date(),
        isDemo: prop.isDemo,
      }).catch(() => {});
    } else if (action === "REJECT") {
      if (!reason) {
        return NextResponse.json(
          { error: "Rejection reason is mandatory." },
          { status: 400 }
        );
      }
      newStatus = "REJECTED";
      prop.lifeStatus = "Archived";
      prop.approvalStatus = "REJECTED";
      prop.rejectionReason = reason;
      prop.reviewedBy = reviewer;
      prop.reviewedAt = new Date();

      await ActivityLog.create({
        actor: {
          id: "admin-officer",
          name: reviewer,
          role: "COMPLIANCE_OFFICER",
          email: "compliance@brick.com",
        },
        action: "REJECT_PROPERTY",
        entityType: "PROPERTY",
        entityId: prop.code,
        entityTitle: prop.title,
        details: `Rejected property ${prop.code}. Reason: ${reason}`,
        status: "WARNING",
        ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
        timestamp: new Date(),
        isDemo: prop.isDemo,
      }).catch(() => {});
    } else if (action === "REQUEST_CORRECTION" || action === "REQUEST_CORRECTIONS") {
      newStatus = "NEEDS_CORRECTION";
      prop.lifeStatus = "Draft";
      prop.approvalStatus = "NEEDS_CORRECTION";
      prop.correctionNotes = notes || "Corrections requested.";
      prop.reviewedBy = reviewer;
      prop.reviewedAt = new Date();

      await ActivityLog.create({
        actor: {
          id: "admin-officer",
          name: reviewer,
          role: "COMPLIANCE_OFFICER",
          email: "compliance@brick.com",
        },
        action: "REQUEST_CORRECTIONS",
        entityType: "PROPERTY",
        entityId: prop.code,
        entityTitle: prop.title,
        details: `Requested corrections for property ${prop.code}: ${notes || "Corrections requested."}`,
        status: "WARNING",
        ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
        timestamp: new Date(),
        isDemo: prop.isDemo,
      }).catch(() => {});
    }

    prop.updatedAt = new Date();
    await prop.save();

    await Notification.create({
      title: `Property ${newStatus}`,
      description: `Property ${prop.code} (${prop.title}) status updated to ${newStatus}.`,
      category: "APPROVAL",
      type: newStatus === "APPROVED" ? "success" : newStatus === "REJECTED" ? "error" : "warning",
      severity: "NORMAL",
      read: false,
      href: "/admin/properties",
      isDemo: prop.isDemo,
    }).catch(() => {});

    return NextResponse.json({
      success: true,
      propertyId: prop._id,
      code: prop.code,
      newStatus,
      message: `Property status updated to ${newStatus}`,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Internal server error", details: String(error) },
      { status: 500 }
    );
  }
}
