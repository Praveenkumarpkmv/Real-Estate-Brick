import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Developer, DeveloperStatus } from "@/models/Developer";
import { ActivityLog } from "@/models/ActivityLog";
import { apiSuccess, apiError } from "@/lib/api-response";

interface RouteContext {
  params: Promise<{ id: string }>;
}

async function resolveDeveloper(id: string) {
  const isObjectId = mongoose.Types.ObjectId.isValid(id) && id.length === 24;

  let dev = null;
  if (isObjectId) {
    dev = await Developer.findById(id);
  }

  if (!dev) {
    dev = await Developer.findOne({
      $or: [
        { reraRegistrationNumber: id.toUpperCase().trim() },
        { reraRegistrationNumber: id.trim() },
        { name: { $regex: new RegExp(`^${id.trim()}$`, "i") } },
      ],
    });
  }

  return dev;
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    await connectToDatabase();
    const { id } = await context.params;

    if (!id) {
      return apiError("Developer ID or RERA number is required", 400);
    }

    const developer = await resolveDeveloper(id);

    if (!developer) {
      return apiError("Developer not found", 404);
    }

    let targetStatus: DeveloperStatus;
    let actor = {
      id: "admin-system",
      name: "System Admin",
      role: "SUPER_ADMIN",
      email: "admin@brick.com",
    };

    try {
      const body = await request.json();
      if (body.status) {
        const validStatuses: DeveloperStatus[] = ["VERIFIED", "PENDING"];
        const uppercaseStatus = body.status.toUpperCase();
        if (!validStatuses.includes(uppercaseStatus)) {
          return apiError(
            `Invalid status '${body.status}'. Must be one of: ${validStatuses.join(", ")}`,
            400
          );
        }
        targetStatus = uppercaseStatus as DeveloperStatus;
      } else {
        // Toggle VERIFIED <-> PENDING
        targetStatus = developer.status === "VERIFIED" ? "PENDING" : "VERIFIED";
      }

      if (body.actor) {
        actor = { ...actor, ...body.actor };
      } else if (body.adminName) {
        actor.name = body.adminName;
        if (body.adminRole) actor.role = body.adminRole;
        if (body.adminEmail) actor.email = body.adminEmail;
      }
    } catch {
      targetStatus = developer.status === "VERIFIED" ? "PENDING" : "VERIFIED";
    }

    const previousStatus = developer.status;
    developer.status = targetStatus;
    developer.updatedAt = new Date();
    await developer.save();

    // Audit Log
    await ActivityLog.create({
      actor,
      action: "UPDATE_DEVELOPER_STATUS",
      entityType: "USER",
      entityId: developer._id.toString(),
      entityTitle: developer.name,
      details: `Developer partner ${developer.name} status transitioned from ${previousStatus} to ${targetStatus}`,
      status: "SUCCESS",
      ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
      timestamp: new Date(),
      isDemo: developer.isDemo,
    }).catch(() => {});

    const responseData = {
      ...developer.toObject(),
      id: developer._id.toString(),
      website: developer.websiteUrl || "",
    };

    return apiSuccess(responseData, 200, {
      message: `Developer partnership status updated to ${targetStatus}`,
    });
  } catch (error) {
    return apiError("Failed to update developer status", 500, error instanceof Error ? error.message : "Unknown error");
  }
}
