import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Notification } from "@/models/Notification";
import { ActivityLog } from "@/models/ActivityLog";
import { apiSuccess, apiError } from "@/lib/api-response";

export async function PATCH(request: NextRequest) {
  try {
    await connectToDatabase();
    const body = await request.json().catch(() => ({}));

    const filter: Record<string, unknown> = { read: false };

    if (body.category && typeof body.category === "string" && body.category !== "ALL") {
      filter.category = body.category.toUpperCase();
    }

    if (body.recipientId && mongoose.Types.ObjectId.isValid(body.recipientId)) {
      filter.$or = [
        { recipientId: new mongoose.Types.ObjectId(body.recipientId) },
        { recipientId: null },
      ];
    }

    const result = await Notification.updateMany(filter, {
      $set: { read: true },
    });

    const remainingUnread = await Notification.countDocuments({ read: false });

    // Audit Log
    await ActivityLog.create({
      actor: {
        id: body.actor?.id || "admin-system",
        name: body.actor?.name || "System Admin",
        role: body.actor?.role || "SUPER_ADMIN",
        email: body.actor?.email || "admin@brick.com",
      },
      action: "MARK_ALL_NOTIFICATIONS_READ",
      entityType: "SETTINGS",
      entityId: "all",
      entityTitle: "Bulk Notification Acknowledgment",
      details: `Marked ${result.modifiedCount} notifications as read. Remaining unread: ${remainingUnread}`,
      status: "SUCCESS",
      ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
      timestamp: new Date(),
      isDemo: false,
    }).catch(() => {});

    return apiSuccess(
      {
        modifiedCount: result.modifiedCount,
        unreadCount: remainingUnread,
      },
      200,
      { message: `Marked ${result.modifiedCount} notifications as read` }
    );
  } catch (error) {
    return apiError("Failed to mark notifications as read", 500, error instanceof Error ? error.message : "Unknown error");
  }
}
