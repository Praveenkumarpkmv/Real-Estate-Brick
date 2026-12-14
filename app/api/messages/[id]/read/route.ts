import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Message, MessageStatus } from "@/models/Message";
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
      return apiError("Valid message ID is required", 400);
    }

    const message = await Message.findById(id);
    if (!message) {
      return apiError("Message not found", 404);
    }

    const body = await request.json().catch(() => ({}));

    let newStatus: MessageStatus = "Read";
    if (typeof body.read === "boolean") {
      newStatus = body.read ? "Read" : "Unread";
    } else if (body.status === "Unread" || body.status === "Read") {
      newStatus = body.status;
    }

    message.status = newStatus;
    await message.save();

    // Audit Log for status change
    await ActivityLog.create({
      actor: {
        id: body.actor?.id || "admin-system",
        name: body.actor?.name || "System Admin",
        role: body.actor?.role || "SUPER_ADMIN",
        email: body.actor?.email || "admin@brick.com",
      },
      action: "UPDATE_MESSAGE_READ_STATUS",
      entityType: "ENQUIRY",
      entityId: id,
      entityTitle: message.subject,
      details: `Marked message from ${message.name} as ${newStatus}`,
      status: "SUCCESS",
      ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
      timestamp: new Date(),
      isDemo: false,
    }).catch(() => {});

    return apiSuccess(
      {
        id: message._id.toString(),
        status: message.status,
        updatedAt: message.updatedAt,
      },
      200,
      { message: `Message marked as ${newStatus.toLowerCase()}` }
    );
  } catch (error) {
    return apiError("Failed to update message read status", 500, error instanceof Error ? error.message : "Unknown error");
  }
}
