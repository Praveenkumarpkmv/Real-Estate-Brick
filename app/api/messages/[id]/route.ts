import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Message, MessageStatus } from "@/models/Message";
import { Customer } from "@/models/Customer";
import { Enquiry } from "@/models/Enquiry";
import { ActivityLog } from "@/models/ActivityLog";
import { Notification } from "@/models/Notification";
import { apiSuccess, apiError } from "@/lib/api-response";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    await connectToDatabase();
    const { id } = await context.params;

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return apiError("Valid message ID is required", 400);
    }

    const message = await Message.findById(id)
      .populate("customerId", "name email phone city kycStatus customerId avatar")
      .populate("userId", "name email role")
      .lean();

    if (!message) {
      return apiError("Message not found", 404);
    }

    // Related conversation history & CRM enquiries
    const [conversationHistory, relatedEnquiries, customerRecord] = await Promise.all([
      Message.find({
        email: message.email,
        _id: { $ne: message._id },
      })
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),
      Enquiry.find({
        customerEmail: message.email,
      })
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      Customer.findOne({ email: message.email }).lean(),
    ]);

    const formattedMessage = {
      ...message,
      id: message._id.toString(),
      formattedDate: new Date(message.createdAt).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
      conversationHistory: conversationHistory.map((ch) => ({
        ...ch,
        id: ch._id.toString(),
        formattedDate: new Date(ch.createdAt).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
      })),
      relatedEnquiries: relatedEnquiries.map((re) => ({
        ...re,
        id: re._id.toString(),
        referenceNumber: re.referenceNumber || re._id.toString().slice(-6).toUpperCase(),
      })),
      customerProfile: customerRecord
        ? {
            id: customerRecord._id.toString(),
            name: customerRecord.name,
            email: customerRecord.email,
            phone: customerRecord.phone,
            city: customerRecord.city,
            customerType: customerRecord.customerType,
            status: customerRecord.status,
            totalEnquiries: customerRecord.totalEnquiries,
          }
        : null,
    };

    return apiSuccess(formattedMessage, 200);
  } catch (error) {
    return apiError("Failed to fetch message details", 500, error instanceof Error ? error.message : "Unknown error");
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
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

    const body = await request.json();
    const updateFields: Record<string, unknown> = {};

    // Reply support
    if (body.reply && typeof body.reply === "object") {
      updateFields.reply = {
        body: body.reply.body || body.replyText || "",
        repliedBy: body.reply.repliedBy || body.actor?.name || "Advisory Support Desk",
        repliedAt: body.reply.repliedAt ? new Date(body.reply.repliedAt) : new Date(),
      };
      updateFields.status = "Replied";
    } else if (body.replyText && typeof body.replyText === "string" && body.replyText.trim()) {
      updateFields.reply = {
        body: body.replyText.trim(),
        repliedBy: body.actor?.name || "Brick Advisory Team",
        repliedAt: new Date(),
      };
      updateFields.status = "Replied";
    }

    // Direct status updates
    const validStatuses: MessageStatus[] = ["Unread", "Read", "Replied", "Archived"];
    if (body.status && validStatuses.includes(body.status)) {
      updateFields.status = body.status;
    }

    // Metadata updates
    if (body.subject && typeof body.subject === "string" && body.subject.trim()) {
      updateFields.subject = body.subject.trim();
    }
    if (body.source && typeof body.source === "string" && body.source.trim()) {
      updateFields.source = body.source.trim();
    }

    const updatedMessage = await Message.findByIdAndUpdate(
      id,
      { $set: updateFields },
      { returnDocument: "after", runValidators: true }
    )
      .populate("customerId", "name email phone city kycStatus customerId")
      .populate("userId", "name email role")
      .lean();

    if (!updatedMessage) {
      return apiError("Failed to update message record", 500);
    }

    // Audit Log
    const isReply = Boolean(updateFields.reply);
    await ActivityLog.create({
      actor: {
        id: body.actor?.id || "admin-system",
        name: body.actor?.name || "System Admin",
        role: body.actor?.role || "SUPER_ADMIN",
        email: body.actor?.email || "admin@brick.com",
      },
      action: isReply ? "REPLY_MESSAGE" : "UPDATE_MESSAGE",
      entityType: "ENQUIRY",
      entityId: id,
      entityTitle: updatedMessage.subject,
      details: isReply
        ? `Dispatched official reply to ${updatedMessage.name} (${updatedMessage.email})`
        : `Updated message status to ${updatedMessage.status}`,
      status: "SUCCESS",
      ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
      timestamp: new Date(),
      isDemo: false,
    }).catch(() => {});

    if (isReply) {
      await Notification.create({
        title: "Client Inquiry Response Sent",
        description: `Official advisory reply dispatched to ${updatedMessage.name}.`,
        category: "SYSTEM",
        type: "success",
        severity: "NORMAL",
        read: false,
        href: `/admin/messages`,
        isDemo: false,
      }).catch(() => {});
    }

    const responseData = {
      ...updatedMessage,
      id: updatedMessage._id.toString(),
      formattedDate: new Date(updatedMessage.createdAt).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    return apiSuccess(responseData, 200, {
      message: isReply ? "Reply sent successfully" : "Message updated successfully",
    });
  } catch (error) {
    return apiError("Failed to update message", 500, error instanceof Error ? error.message : "Unknown error");
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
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

    // Safe archive without deleting communications history
    message.status = "Archived";
    await message.save();

    // Audit Log
    await ActivityLog.create({
      actor: {
        id: "admin-system",
        name: "System Admin",
        role: "SUPER_ADMIN",
        email: "admin@brick.com",
      },
      action: "ARCHIVE_MESSAGE",
      entityType: "ENQUIRY",
      entityId: id,
      entityTitle: message.subject,
      details: `Safely archived message from ${message.name} (${message.email})`,
      status: "SUCCESS",
      ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
      timestamp: new Date(),
      isDemo: false,
    }).catch(() => {});

    return apiSuccess(
      {
        id: message._id.toString(),
        status: message.status,
      },
      200,
      { message: "Message archived safely" }
    );
  } catch (error) {
    return apiError("Failed to archive message", 500, error instanceof Error ? error.message : "Unknown error");
  }
}
