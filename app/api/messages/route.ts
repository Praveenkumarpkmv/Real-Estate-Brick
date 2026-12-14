import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Message, MessageStatus } from "@/models/Message";
import { Customer } from "@/models/Customer";
import { User } from "@/models/User";
import { ActivityLog } from "@/models/ActivityLog";
import { Notification } from "@/models/Notification";
import { apiSuccess, apiError, parsePaginationParams } from "@/lib/api-response";

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(request.url);

    const { page, limit, skip } = parsePaginationParams(searchParams, 12);
    const status = searchParams.get("status");
    const source = searchParams.get("source");
    const query = searchParams.get("q") || searchParams.get("search");
    const sort = searchParams.get("sort") || "newest";

    const filter: Record<string, unknown> = {};

    if (status && status !== "All") {
      filter.status = status;
    }

    if (source && source !== "All") {
      filter.source = { $regex: new RegExp(`^${source}$`, "i") };
    }

    if (query) {
      filter.$or = [
        { name: { $regex: query, $options: "i" } },
        { email: { $regex: query, $options: "i" } },
        { phone: { $regex: query, $options: "i" } },
        { subject: { $regex: query, $options: "i" } },
        { message: { $regex: query, $options: "i" } },
      ];
    }

    let sortOptions: Record<string, 1 | -1> = { createdAt: -1 };
    switch (sort) {
      case "oldest":
        sortOptions = { createdAt: 1 };
        break;
      case "unread_first":
        sortOptions = { status: -1, createdAt: -1 };
        break;
      case "name_asc":
        sortOptions = { name: 1 };
        break;
      case "newest":
      default:
        sortOptions = { createdAt: -1 };
        break;
    }

    const [messages, total, unreadCount] = await Promise.all([
      Message.find(filter)
        .populate("customerId", "name email phone city kycStatus customerId")
        .populate("userId", "name email role")
        .sort(sortOptions)
        .skip(skip)
        .limit(limit)
        .lean(),
      Message.countDocuments(filter),
      Message.countDocuments({ status: "Unread" }),
    ]);

    const formattedMessages = messages.map((m) => ({
      ...m,
      id: m._id.toString(),
      formattedDate: new Date(m.createdAt).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
    }));

    const totalPages = Math.ceil(total / limit) || 1;

    return apiSuccess(formattedMessages, 200, {
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
      unreadCount,
    });
  } catch (error) {
    return apiError("Failed to fetch messages", 500, error instanceof Error ? error.message : "Unknown error");
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();
    const body = await request.json();

    // Required fields validation
    if (!body.name || typeof body.name !== "string" || !body.name.trim()) {
      return apiError("Sender name is required", 400);
    }

    if (!body.email || typeof body.email !== "string" || !body.email.trim()) {
      return apiError("Sender email is required", 400);
    }

    const normalizedEmail = body.email.trim().toLowerCase();
    if (!EMAIL_REGEX.test(normalizedEmail)) {
      return apiError("Please provide a valid email address", 400);
    }

    if (!body.phone || typeof body.phone !== "string" || !body.phone.trim()) {
      return apiError("Sender phone number is required", 400);
    }

    if (!body.subject || typeof body.subject !== "string" || !body.subject.trim()) {
      return apiError("Message subject line is required", 400);
    }

    if (!body.message || typeof body.message !== "string" || !body.message.trim()) {
      return apiError("Message content is required", 400);
    }

    // Resolve Customer linkage
    let customerObjectId: mongoose.Types.ObjectId | undefined = undefined;
    if (body.customerId && mongoose.Types.ObjectId.isValid(body.customerId)) {
      const customer = await Customer.findById(body.customerId);
      if (customer) {
        customerObjectId = customer._id as mongoose.Types.ObjectId;
      }
    } else {
      const matchedCustomer = await Customer.findOne({ email: normalizedEmail });
      if (matchedCustomer) {
        customerObjectId = matchedCustomer._id as mongoose.Types.ObjectId;
      }
    }

    // Resolve User linkage
    let userObjectId: mongoose.Types.ObjectId | undefined = undefined;
    if (body.userId && mongoose.Types.ObjectId.isValid(body.userId)) {
      const user = await User.findById(body.userId);
      if (user) {
        userObjectId = user._id as mongoose.Types.ObjectId;
      }
    } else {
      const matchedUser = await User.findOne({ email: normalizedEmail });
      if (matchedUser) {
        userObjectId = matchedUser._id as mongoose.Types.ObjectId;
      }
    }

    const validStatuses: MessageStatus[] = ["Unread", "Read", "Replied", "Archived"];
    let status: MessageStatus = "Unread";
    if (body.status && validStatuses.includes(body.status)) {
      status = body.status as MessageStatus;
    }

    const messageData = {
      name: body.name.trim(),
      email: normalizedEmail,
      phone: body.phone.trim(),
      subject: body.subject.trim(),
      message: body.message.trim(),
      source: body.source?.trim() || "CONTACT_FORM",
      status,
      customerId: customerObjectId,
      userId: userObjectId,
      isDemo: false,
    };

    const newMessage = new Message(messageData);
    await newMessage.save();

    // Audit Log
    await ActivityLog.create({
      actor: {
        id: body.actor?.id || userObjectId?.toString() || "public-sender",
        name: body.actor?.name || body.name.trim(),
        role: body.actor?.role || "CUSTOMER",
        email: normalizedEmail,
      },
      action: "CREATE_MESSAGE",
      entityType: "ENQUIRY",
      entityId: newMessage._id.toString(),
      entityTitle: newMessage.subject,
      details: `Direct inquiry received from ${newMessage.name}: "${newMessage.subject}" via ${newMessage.source}`,
      status: "SUCCESS",
      ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
      timestamp: new Date(),
      isDemo: false,
    }).catch(() => {});

    // Notification for system administrators & advisory desk
    await Notification.create({
      title: "New Inbound Inquiry Received",
      description: `${newMessage.name} sent message: "${newMessage.subject}".`,
      category: "SYSTEM",
      type: "info",
      severity: "NORMAL",
      read: false,
      href: `/admin/messages`,
      isDemo: false,
    }).catch(() => {});

    const responseData = {
      ...newMessage.toObject(),
      id: newMessage._id.toString(),
      formattedDate: new Date(newMessage.createdAt).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    return apiSuccess(responseData, 201, { message: "Message sent successfully" });
  } catch (error) {
    return apiError("Failed to send message", 500, error instanceof Error ? error.message : "Unknown error");
  }
}
