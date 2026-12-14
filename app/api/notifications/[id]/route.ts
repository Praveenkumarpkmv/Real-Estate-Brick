import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import {
  Notification,
  NotificationCategory,
  NotificationType,
  NotificationSeverity,
} from "@/models/Notification";
import { User } from "@/models/User";
import { ActivityLog } from "@/models/ActivityLog";
import { apiSuccess, apiError } from "@/lib/api-response";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const VALID_CATEGORIES: NotificationCategory[] = [
  "PROPERTY",
  "APPROVAL",
  "ENQUIRY",
  "PROJECT",
  "SYSTEM",
];

const VALID_TYPES: NotificationType[] = ["info", "success", "warning", "error"];
const VALID_SEVERITIES: NotificationSeverity[] = ["LOW", "NORMAL", "WARNING", "CRITICAL"];

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    await connectToDatabase();
    const { id } = await context.params;

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return apiError("Valid notification ID is required", 400);
    }

    const notification = await Notification.findById(id)
      .populate("recipientId", "name email role")
      .lean();

    if (!notification) {
      return apiError("Notification not found", 404);
    }

    const formattedNotification = {
      ...notification,
      id: notification._id.toString(),
      timestamp: notification.createdAt
        ? new Date(notification.createdAt).toISOString()
        : new Date().toISOString(),
      formattedDate: notification.createdAt
        ? new Date(notification.createdAt).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })
        : "Just now",
    };

    return apiSuccess(formattedNotification, 200);
  } catch (error) {
    return apiError("Failed to fetch notification details", 500, error instanceof Error ? error.message : "Unknown error");
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    await connectToDatabase();
    const { id } = await context.params;

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return apiError("Valid notification ID is required", 400);
    }

    const notification = await Notification.findById(id);
    if (!notification) {
      return apiError("Notification not found", 404);
    }

    const body = await request.json();
    const updateFields: Record<string, unknown> = {};

    if (body.title && typeof body.title === "string" && body.title.trim()) {
      updateFields.title = body.title.trim();
    }

    if (body.description && typeof body.description === "string" && body.description.trim()) {
      updateFields.description = body.description.trim();
    }

    if (body.category && VALID_CATEGORIES.includes(body.category.toUpperCase())) {
      updateFields.category = body.category.toUpperCase();
    }

    if (body.type && VALID_TYPES.includes(body.type.toLowerCase())) {
      updateFields.type = body.type.toLowerCase();
    }

    if (body.severity && VALID_SEVERITIES.includes(body.severity.toUpperCase())) {
      updateFields.severity = body.severity.toUpperCase();
    }

    if (typeof body.read === "boolean") {
      updateFields.read = body.read;
    }

    if (body.href !== undefined) {
      updateFields.href = typeof body.href === "string" ? body.href.trim() : "";
    }

    if (body.recipientId !== undefined) {
      if (body.recipientId && mongoose.Types.ObjectId.isValid(body.recipientId)) {
        const userExists = await User.findById(body.recipientId);
        if (userExists) {
          updateFields.recipientId = userExists._id;
        }
      } else {
        updateFields.recipientId = null;
      }
    }

    const updated = await Notification.findByIdAndUpdate(
      id,
      { $set: updateFields },
      { returnDocument: "after", runValidators: true }
    )
      .populate("recipientId", "name email role")
      .lean();

    if (!updated) {
      return apiError("Failed to update notification", 500);
    }

    // Audit Log
    await ActivityLog.create({
      actor: {
        id: body.actor?.id || "admin-system",
        name: body.actor?.name || "System Admin",
        role: body.actor?.role || "SUPER_ADMIN",
        email: body.actor?.email || "admin@brick.com",
      },
      action: "UPDATE_NOTIFICATION",
      entityType: "SETTINGS",
      entityId: id,
      entityTitle: updated.title,
      details: `Updated notification ${updated.title} (${updated.category})`,
      status: "SUCCESS",
      ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
      timestamp: new Date(),
      isDemo: false,
    }).catch(() => {});

    const responseData = {
      ...updated,
      id: updated._id.toString(),
      timestamp: updated.createdAt ? new Date(updated.createdAt).toISOString() : new Date().toISOString(),
      formattedDate: updated.createdAt
        ? new Date(updated.createdAt).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })
        : "Just now",
    };

    return apiSuccess(responseData, 200, { message: "Notification updated successfully" });
  } catch (error) {
    return apiError("Failed to update notification", 500, error instanceof Error ? error.message : "Unknown error");
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    await connectToDatabase();
    const { id } = await context.params;

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return apiError("Valid notification ID is required", 400);
    }

    const notification = await Notification.findById(id);
    if (!notification) {
      return apiError("Notification not found", 404);
    }

    // Protect demo notifications from permanent removal; mark them read
    if (notification.isDemo) {
      notification.read = true;
      await notification.save();
      return apiSuccess(
        { id: notification._id.toString(), status: "DISMISSED", read: true },
        200,
        { message: "Demo notification dismissed" }
      );
    }

    await Notification.deleteOne({ _id: id });

    // Audit Log
    await ActivityLog.create({
      actor: {
        id: "admin-system",
        name: "System Admin",
        role: "SUPER_ADMIN",
        email: "admin@brick.com",
      },
      action: "DELETE_NOTIFICATION",
      entityType: "SETTINGS",
      entityId: id,
      entityTitle: notification.title,
      details: `Deleted notification: "${notification.title}"`,
      status: "SUCCESS",
      ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
      timestamp: new Date(),
      isDemo: false,
    }).catch(() => {});

    return apiSuccess({ id, deleted: true }, 200, { message: "Notification deleted successfully" });
  } catch (error) {
    return apiError("Failed to delete notification", 500, error instanceof Error ? error.message : "Unknown error");
  }
}
