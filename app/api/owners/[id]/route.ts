import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Owner, OwnerType, OwnerStatus } from "@/models/Owner";
import { Property } from "@/models/Property";
import { ActivityLog } from "@/models/ActivityLog";
import { apiSuccess, apiError } from "@/lib/api-response";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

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

export async function GET(request: NextRequest, context: RouteContext) {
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

    // Resolve associated property mandates
    const properties = await Property.find({
      $or: [
        { ownerId: owner._id },
        { "owner.email": owner.email },
        { "owner.name": owner.name },
      ],
    })
      .select("code title slug category purpose price formattedPrice location primaryImage approvalStatus lifeStatus")
      .lean();

    // Compute live portfolio valuation if properties exist
    let livePortfolioValue = owner.totalPortfolioValue || "₹0";
    if (properties.length > 0) {
      const sum = properties.reduce((acc, p) => acc + (Number(p.price) || 0), 0);
      if (sum >= 10000000) {
        livePortfolioValue = `₹${(sum / 10000000).toFixed(2)} Cr`;
      } else if (sum > 0) {
        livePortfolioValue = `₹${(sum / 100000).toFixed(2)} Lakhs`;
      }
    }

    const responseData = {
      ...owner.toObject(),
      id: owner._id.toString(),
      registeredDate: new Date(owner.createdAt).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      propertiesCount: properties.length || owner.propertiesCount || 0,
      totalPortfolioValue: livePortfolioValue,
      properties,
    };

    return apiSuccess(responseData, 200);
  } catch (error) {
    return apiError("Failed to fetch owner details", 500, error instanceof Error ? error.message : "Unknown error");
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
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

    const body = await request.json();

    // Email validation and uniqueness check
    if (body.email) {
      const normalizedEmail = body.email.trim().toLowerCase();
      if (!EMAIL_REGEX.test(normalizedEmail)) {
        return apiError("Please provide a valid email address", 400);
      }
      if (normalizedEmail !== owner.email) {
        const emailCollision = await Owner.findOne({
          email: normalizedEmail,
          _id: { $ne: owner._id },
        });
        if (emailCollision) {
          return apiError("This email address is already registered to another owner", 409);
        }
        owner.email = normalizedEmail;
      }
    }

    if (body.name && typeof body.name === "string" && body.name.trim()) {
      owner.name = body.name.trim();
    }

    if (body.phone && typeof body.phone === "string" && body.phone.trim()) {
      owner.phone = body.phone.trim();
    }

    if (body.city && typeof body.city === "string" && body.city.trim()) {
      owner.city = body.city.trim();
    }

    if (body.ownerType) {
      const validOwnerTypes: OwnerType[] = [
        "Individual Owner",
        "Builder",
        "Channel Partner",
        "NRI Investor",
        "Family Office",
      ];
      if (validOwnerTypes.includes(body.ownerType)) {
        owner.ownerType = body.ownerType;
      }
    }

    if (body.kycVerified !== undefined) {
      owner.kycVerified = Boolean(body.kycVerified);
    }

    if (body.status) {
      const validStatuses: OwnerStatus[] = ["ACTIVE", "INACTIVE"];
      if (validStatuses.includes(body.status.toUpperCase())) {
        owner.status = body.status.toUpperCase() as OwnerStatus;
      }
    }

    if (body.totalPortfolioValue !== undefined) {
      owner.totalPortfolioValue = String(body.totalPortfolioValue).trim();
    }

    if (body.propertiesCount !== undefined) {
      owner.propertiesCount = Math.max(0, parseInt(body.propertiesCount, 10) || 0);
    }

    owner.updatedAt = new Date();
    await owner.save();

    // Audit Log
    await ActivityLog.create({
      actor: {
        id: body.actor?.id || "admin-system",
        name: body.actor?.name || "System Admin",
        role: body.actor?.role || "SUPER_ADMIN",
        email: body.actor?.email || "admin@brick.com",
      },
      action: "UPDATE_OWNER",
      entityType: "USER",
      entityId: owner._id.toString(),
      entityTitle: owner.name,
      details: `Updated owner profile details for ${owner.name} (${owner.email})`,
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

    return apiSuccess(responseData, 200, { message: "Owner profile updated successfully" });
  } catch (error) {
    return apiError("Failed to update owner profile", 500, error instanceof Error ? error.message : "Unknown error");
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    await connectToDatabase();
    const { id } = await context.params;
    const { searchParams } = new URL(request.url);
    const permanent = searchParams.get("permanent") === "true";

    if (!id) {
      return apiError("Owner ID or identifier is required", 400);
    }

    const owner = await resolveOwner(id);

    if (!owner) {
      return apiError("Owner profile not found", 404);
    }

    if (permanent) {
      // Check if active properties are owned by this owner
      const activePropertiesCount = await Property.countDocuments({
        $or: [
          { ownerId: owner._id },
          { "owner.email": owner.email },
        ],
      });

      if (activePropertiesCount > 0 && owner.isDemo) {
        return apiError(
          `Cannot permanently delete owner with ${activePropertiesCount} active property listing(s). Deactivate instead.`,
          400
        );
      }

      await Owner.deleteOne({ _id: owner._id });

      await ActivityLog.create({
        actor: {
          id: "admin-system",
          name: "System Admin",
          role: "SUPER_ADMIN",
          email: "admin@brick.com",
        },
        action: "PERMANENT_DELETE_OWNER",
        entityType: "USER",
        entityId: owner._id.toString(),
        entityTitle: owner.name,
        details: `Permanently removed property owner ${owner.name} (${owner.email})`,
        status: "WARNING",
        ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
        timestamp: new Date(),
        isDemo: owner.isDemo,
      }).catch(() => {});

      return apiSuccess({ deleted: true, name: owner.name }, 200, {
        message: "Owner permanently removed from records",
      });
    }

    // Default safe action: soft-deactivate owner
    owner.status = "INACTIVE";
    owner.updatedAt = new Date();
    await owner.save();

    await ActivityLog.create({
      actor: {
        id: "admin-system",
        name: "System Admin",
        role: "SUPER_ADMIN",
        email: "admin@brick.com",
      },
      action: "DEACTIVATE_OWNER",
      entityType: "USER",
      entityId: owner._id.toString(),
      entityTitle: owner.name,
      details: `Safely deactivated property owner ${owner.name} (${owner.email})`,
      status: "SUCCESS",
      ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
      timestamp: new Date(),
      isDemo: owner.isDemo,
    }).catch(() => {});

    return apiSuccess({ deactivated: true, name: owner.name, status: "INACTIVE" }, 200, {
      message: "Owner status safely updated to INACTIVE",
    });
  } catch (error) {
    return apiError("Failed to deactivate owner", 500, error instanceof Error ? error.message : "Unknown error");
  }
}
