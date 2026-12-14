import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Owner, OwnerStatus } from "@/models/Owner";
import { ActivityLog } from "@/models/ActivityLog";
import { apiSuccess, apiError } from "@/lib/api-response";

interface RouteContext {
  params: Promise<{ id: string }>;
}

async function resolveOwner(id: string) {
  const isObjectId = mongoose.Types.ObjectId.isValid(id) && id.length === 24;

  let owner = null;
  if (isObjectId) {
    owner = await Owner.findById(id);
  }

  if (!owner) {
    owner = await Owner.findOne({
      $or: [
        { email: id.toLowerCase().trim() },
        { phone: id.trim() },
        { name: { $regex: new RegExp(`^${id.trim()}$`, "i") } },
      ],
    });
  }

  return owner;
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    await connectToDatabase();
    const { id } = await context.params;

    if (!id) {
      return apiError("Owner ID or identifier is required", 400);
    }

    const owner = await resolveOwner(id);

    if (!owner) {
      return apiError("Owner profile not found", 404);
    }

    let targetStatus: OwnerStatus;
    let actor = {
      id: "admin-system",
      name: "System Admin",
      role: "SUPER_ADMIN",
      email: "admin@brick.com",
    };

    try {
      const body = await request.json();
      if (body.status) {
        const validStatuses: OwnerStatus[] = ["ACTIVE", "INACTIVE"];
        const uppercaseStatus = body.status.toUpperCase();
        if (!validStatuses.includes(uppercaseStatus)) {
          return apiError(
            `Invalid status '${body.status}'. Must be one of: ${validStatuses.join(", ")}`,
            400
          );
        }
        targetStatus = uppercaseStatus as OwnerStatus;
      } else {
        // Toggle ACTIVE <-> INACTIVE
        targetStatus = owner.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
      }

      if (body.actor) {
        actor = { ...actor, ...body.actor };
      } else if (body.adminName) {
        actor.name = body.adminName;
        if (body.adminRole) actor.role = body.adminRole;
        if (body.adminEmail) actor.email = body.adminEmail;
      }
    } catch {
      targetStatus = owner.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    }

    const previousStatus = owner.status;
    owner.status = targetStatus;
    owner.updatedAt = new Date();
    await owner.save();

    // Audit Log
    await ActivityLog.create({
      actor,
      action: "UPDATE_OWNER_STATUS",
      entityType: "USER",
      entityId: owner._id.toString(),
      entityTitle: owner.name,
      details: `Owner ${owner.name} status transitioned from ${previousStatus} to ${targetStatus}`,
      status: "SUCCESS",
      ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
      timestamp: new Date(),
      isDemo: owner.isDemo,
    }).catch(() => {});

    const responseData = {
      ...owner.toObject(),
      id: owner._id.toString(),
      registeredDate: new Date(owner.createdAt).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
    };

    return apiSuccess(responseData, 200, {
      message: `Owner account status updated to ${targetStatus}`,
    });
  } catch (error) {
    return apiError("Failed to update owner status", 500, error instanceof Error ? error.message : "Unknown error");
  }
}
