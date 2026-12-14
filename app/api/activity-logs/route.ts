import { NextRequest } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { ActivityLog, ActivityEntityType, ActivityStatus } from "@/models/ActivityLog";
import { apiSuccess, apiError, parsePaginationParams } from "@/lib/api-response";

const VALID_ENTITY_TYPES: ActivityEntityType[] = [
  "PROPERTY",
  "PROJECT",
  "ENQUIRY",
  "USER",
  "SETTING",
  "SETTINGS",
  "APPROVAL",
  "CUSTOMER",
  "AUTH",
];

const VALID_STATUSES: ActivityStatus[] = ["SUCCESS", "WARNING", "FAILURE"];

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(request.url);

    const { page, limit, skip } = parsePaginationParams(searchParams, 20);
    const entityType = searchParams.get("entityType");
    const action = searchParams.get("action");
    const status = searchParams.get("status");
    const actorId = searchParams.get("actorId") || searchParams.get("userId");
    const actorRole = searchParams.get("actorRole") || searchParams.get("role");
    const startDate = searchParams.get("startDate") || searchParams.get("from");
    const endDate = searchParams.get("endDate") || searchParams.get("to");
    const query = searchParams.get("q") || searchParams.get("search");
    const sort = searchParams.get("sort") || "newest";

    const filter: Record<string, unknown> = {};

    if (entityType && entityType !== "ALL" && entityType !== "All") {
      const upperEntity = entityType.toUpperCase() as ActivityEntityType;
      if (VALID_ENTITY_TYPES.includes(upperEntity)) {
        filter.entityType = upperEntity;
      }
    }

    if (action && action !== "ALL" && action !== "All") {
      filter.action = { $regex: new RegExp(`^${action}$`, "i") };
    }

    if (status && status !== "ALL" && status !== "All") {
      const upperStatus = status.toUpperCase() as ActivityStatus;
      if (VALID_STATUSES.includes(upperStatus)) {
        filter.status = upperStatus;
      }
    }

    if (actorId) {
      filter["actor.id"] = actorId;
    }

    if (actorRole && actorRole !== "ALL" && actorRole !== "All") {
      filter["actor.role"] = { $regex: new RegExp(`^${actorRole}$`, "i") };
    }

    // Date range filtering
    if (startDate || endDate) {
      const dateFilter: Record<string, Date> = {};
      if (startDate) {
        const start = new Date(startDate);
        if (!isNaN(start.getTime())) {
          dateFilter.$gte = start;
        }
      }
      if (endDate) {
        const end = new Date(endDate);
        if (!isNaN(end.getTime())) {
          // If only a date string is provided (e.g. YYYY-MM-DD), set to end of that day
          if (endDate.length <= 10) {
            end.setHours(23, 59, 59, 999);
          }
          dateFilter.$lte = end;
        }
      }
      if (Object.keys(dateFilter).length > 0) {
        filter.timestamp = dateFilter;
      }
    }

    // Free text search
    if (query) {
      filter.$or = [
        { action: { $regex: query, $options: "i" } },
        { entityTitle: { $regex: query, $options: "i" } },
        { details: { $regex: query, $options: "i" } },
        { "actor.name": { $regex: query, $options: "i" } },
        { "actor.email": { $regex: query, $options: "i" } },
        { ipAddress: { $regex: query, $options: "i" } },
      ];
    }

    let sortOptions: Record<string, 1 | -1> = { timestamp: -1, createdAt: -1 };
    switch (sort) {
      case "oldest":
        sortOptions = { timestamp: 1, createdAt: 1 };
        break;
      case "action_asc":
        sortOptions = { action: 1 };
        break;
      case "newest":
      default:
        sortOptions = { timestamp: -1, createdAt: -1 };
        break;
    }

    const [logs, total, successCount, warningCount, failureCount] = await Promise.all([
      ActivityLog.find(filter).sort(sortOptions).skip(skip).limit(limit).lean(),
      ActivityLog.countDocuments(filter),
      ActivityLog.countDocuments({ ...filter, status: "SUCCESS" }),
      ActivityLog.countDocuments({ ...filter, status: "WARNING" }),
      ActivityLog.countDocuments({ ...filter, status: "FAILURE" }),
    ]);

    const formattedLogs = logs.map((log) => {
      const logDate = log.timestamp || log.createdAt || new Date();
      return {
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
      };
    });

    const totalPages = Math.ceil(total / limit) || 1;

    return apiSuccess(formattedLogs, 200, {
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
      summary: {
        totalLogs: total,
        successCount,
        warningCount,
        failureCount,
      },
    });
  } catch (error) {
    return apiError("Failed to fetch activity audit logs", 500, error instanceof Error ? error.message : "Unknown error");
  }
}

// Enforce append-only integrity at API boundary: Reject modifications
export async function POST() {
  return apiError(
    "Security Violation: Activity logs are append-only audit trails generated exclusively via server-side system operations.",
    405
  );
}

export async function PUT() {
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
