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
import { apiSuccess, apiError, parsePaginationParams } from "@/lib/api-response";

const VALID_CATEGORIES: NotificationCategory[] = [
  "PROPERTY",
  "APPROVAL",
  "ENQUIRY",
  "PROJECT",
  "SYSTEM",
];

const VALID_TYPES: NotificationType[] = ["info", "success", "warning", "error"];
const VALID_SEVERITIES: NotificationSeverity[] = ["LOW", "NORMAL", "WARNING", "CRITICAL"];

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(request.url);

    const { page, limit, skip } = parsePaginationParams(searchParams, 12);
    const status = searchParams.get("status"); // "unread", "read", "all"
    const category = searchParams.get("category");
    const type = searchParams.get("type");
    const severity = searchParams.get("severity");
    const recipientId = searchParams.get("recipientId");
    const query = searchParams.get("q") || searchParams.get("search");
    const sort = searchParams.get("sort") || "newest";

    const filter: Record<string, unknown> = {};

    if (status) {
      if (status.toLowerCase() === "unread") {
        filter.read = false;
      } else if (status.toLowerCase() === "read") {
        filter.read = true;
      }
    }

    if (category && category !== "ALL" && category !== "All") {
      filter.category = category.toUpperCase();
    }

    if (type && type !== "ALL" && type !== "All") {
      filter.type = type.toLowerCase();
    }

    if (severity && severity !== "ALL" && severity !== "All") {
      filter.severity = severity.toUpperCase();
    }

    if (recipientId && mongoose.Types.ObjectId.isValid(recipientId)) {
      filter.$or = [{ recipientId: new mongoose.Types.ObjectId(recipientId) }, { recipientId: null }];
    }

    if (query) {
      filter.$or = [
        { title: { $regex: query, $options: "i" } },
        { description: { $regex: query, $options: "i" } },
      ];
    }

    let sortOptions: Record<string, 1 | -1> = { createdAt: -1 };
    switch (sort) {
      case "oldest":
        sortOptions = { createdAt: 1 };
        break;
      case "unread_first":
        sortOptions = { read: 1, createdAt: -1 };
        break;
      case "newest":
      default:
        sortOptions = { createdAt: -1 };
        break;
    }

    const [notifications, total, unreadCount] = await Promise.all([
      Notification.find(filter)
        .populate("recipientId", "name email role")
        .sort(sortOptions)
        .skip(skip)
        .limit(limit)
        .lean(),
      Notification.countDocuments(filter),
      Notification.countDocuments({ read: false }),
    ]);

    const formattedNotifications = notifications.map((n) => ({
      ...n,
      id: n._id.toString(),
      timestamp: n.createdAt ? new Date(n.createdAt).toISOString() : new Date().toISOString(),
      formattedDate: n.createdAt
        ? new Date(n.createdAt).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })
        : "Just now",
    }));

    const totalPages = Math.ceil(total / limit) || 1;

    return apiSuccess(formattedNotifications, 200, {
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
    return apiError("Failed to fetch notifications", 500, error instanceof Error ? error.message : "Unknown error");
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();
    const body = await request.json();

    // Validation
    if (!body.title || typeof body.title !== "string" || !body.title.trim()) {
      return apiError("Notification title is required", 400);
    }

    if (!body.description || typeof body.description !== "string" || !body.description.trim()) {
      return apiError("Notification description is required", 400);
    }

    let category: NotificationCategory = "SYSTEM";
    if (body.category && VALID_CATEGORIES.includes(body.category.toUpperCase())) {
      category = body.category.toUpperCase() as NotificationCategory;
    } else if (body.category) {
      return apiError(
        `Invalid category. Must be one of: ${VALID_CATEGORIES.join(", ")}`,
        400
      );
    }

    let type: NotificationType = "info";
    if (body.type && VALID_TYPES.includes(body.type.toLowerCase())) {
      type = body.type.toLowerCase() as NotificationType;
    }

    let severity: NotificationSeverity = "NORMAL";
    if (body.severity && VALID_SEVERITIES.includes(body.severity.toUpperCase())) {
      severity = body.severity.toUpperCase() as NotificationSeverity;
    }

    // Optional recipient
    let recipientObjectId: mongoose.Types.ObjectId | undefined = undefined;
    if (body.recipientId && mongoose.Types.ObjectId.isValid(body.recipientId)) {
      const existingUser = await User.findById(body.recipientId);
      if (existingUser) {
        recipientObjectId = existingUser._id as mongoose.Types.ObjectId;
      }
    }

    const notificationData = {
      title: body.title.trim(),
      description: body.description.trim(),
      category,
      type,
      severity,
      read: Boolean(body.read ?? false),
      href: body.href?.trim() || undefined,
      recipientId: recipientObjectId,
      isDemo: false,
    };

    const newNotification = new Notification(notificationData);
    await newNotification.save();

    // Audit Log
    await ActivityLog.create({
      actor: {
        id: body.actor?.id || "admin-system",
        name: body.actor?.name || "System Admin",
        role: body.actor?.role || "SUPER_ADMIN",
        email: body.actor?.email || "admin@brick.com",
      },
      action: "CREATE_NOTIFICATION",
      entityType: "SETTINGS",
      entityId: newNotification._id.toString(),
      entityTitle: newNotification.title,
      details: `Created ${newNotification.category} notification: "${newNotification.title}" (${newNotification.severity})`,
      status: "SUCCESS",
      ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
      timestamp: new Date(),
      isDemo: false,
    }).catch(() => {});

    const responseData = {
      ...newNotification.toObject(),
      id: newNotification._id.toString(),
      timestamp: newNotification.createdAt.toISOString(),
      formattedDate: new Date(newNotification.createdAt).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    return apiSuccess(responseData, 201, { message: "Notification created successfully" });
  } catch (error) {
    return apiError("Failed to create notification", 500, error instanceof Error ? error.message : "Unknown error");
  }
}
