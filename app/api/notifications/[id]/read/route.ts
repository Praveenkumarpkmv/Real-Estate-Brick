import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Notification } from "@/models/Notification";
import { ActivityLog } from "@/models/ActivityLog";
import { apiSuccess, apiError } from "@/lib/api-response";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, context: RouteContext) {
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

    const body = await request.json().catch(() => ({}));

    let newReadStatus = true;
    if (typeof body.read === "boolean") {
      newReadStatus = body.read;
    } else if (body.status === "unread" || body.status === "Unread") {
      newReadStatus = false;
    }

    notification.read = newReadStatus;
    await notification.save();

    // Audit Log
    await ActivityLog.create({
      actor: {
        id: body.actor?.id || "admin-system",
        name: body.actor?.name || "System Admin",
        role: body.actor?.role || "SUPER_ADMIN",
        email: body.actor?.email || "admin@brick.com",
      },
      action: "UPDATE_NOTIFICATION_READ_STATUS",
      entityType: "SETTINGS",
      entityId: id,
      entityTitle: notification.title,
      details: `Marked notification "${notification.title}" as ${newReadStatus ? "read" : "unread"}`,
      status: "SUCCESS",
      ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
      timestamp: new Date(),
      isDemo: false,
    }).catch(() => {});

    return apiSuccess(
      {
        id: notification._id.toString(),
        read: notification.read,
        updatedAt: notification.updatedAt,
      },
      200,
      { message: `Notification marked as ${newReadStatus ? "read" : "unread"}` }
    );
  } catch (error) {
    return apiError("Failed to update notification read status", 500, error instanceof Error ? error.message : "Unknown error");
  }
}
