import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Developer, DeveloperStatus, DeveloperTier } from "@/models/Developer";
import { Project } from "@/models/Project";
import { Property } from "@/models/Property";
import { ActivityLog } from "@/models/ActivityLog";
import { apiSuccess, apiError } from "@/lib/api-response";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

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

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    await connectToDatabase();
    const { id } = await context.params;

    if (!id) {
      return apiError("Developer ID or RERA number is required", 400);
    }

    const developer = await resolveDeveloper(id);

    if (!developer) {
      return apiError("Developer profile not found in directory", 404);
    }

    // Resolve associated projects and property mandates in parallel
    const [projects, properties] = await Promise.all([
      Project.find({
        $or: [
          { developerId: developer._id },
          { developerName: developer.name },
        ],
      })
        .select("code name slug category status startingPrice location image totalUnits availableUnits published")
        .lean(),
      Property.find({
        $or: [
          { "owner.name": developer.name },
          { "owner.name": { $regex: developer.name, $options: "i" } },
        ],
      })
        .select("code title slug category purpose price formattedPrice location primaryImage approvalStatus lifeStatus")
        .limit(12)
        .lean(),
    ]);

    const responseData = {
      ...developer.toObject(),
      id: developer._id.toString(),
      website: developer.websiteUrl || "",
      projects,
      properties,
    };

    return apiSuccess(responseData, 200);
  } catch (error) {
    return apiError("Failed to fetch developer details", 500, error instanceof Error ? error.message : "Unknown error");
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    await connectToDatabase();
    const { id } = await context.params;

    if (!id) {
      return apiError("Developer ID or RERA number is required", 400);
    }

    const developer = await resolveDeveloper(id);

    if (!developer) {
      return apiError("Developer profile not found", 404);
    }

    const body = await request.json();

    // Name uniqueness check if updating name
    if (body.name && typeof body.name === "string" && body.name.trim()) {
      const normalizedName = body.name.trim();
      if (normalizedName !== developer.name) {
        const nameCollision = await Developer.findOne({
          name: { $regex: new RegExp(`^${normalizedName}$`, "i") },
          _id: { $ne: developer._id },
        });
        if (nameCollision) {
          return apiError("Another developer with this commercial name already exists", 409);
        }
        developer.name = normalizedName;
      }
    }

    // RERA uniqueness check if updating RERA number
    if (body.reraRegistrationNumber && typeof body.reraRegistrationNumber === "string" && body.reraRegistrationNumber.trim()) {
      const normalizedRera = body.reraRegistrationNumber.trim().toUpperCase();
      if (normalizedRera !== developer.reraRegistrationNumber) {
        const reraCollision = await Developer.findOne({
          reraRegistrationNumber: normalizedRera,
          _id: { $ne: developer._id },
        });
        if (reraCollision) {
          return apiError("This corporate RERA registration number is already in use", 409);
        }
        developer.reraRegistrationNumber = normalizedRera;
      }
    }

    if (body.legalEntityName !== undefined) {
      developer.legalEntityName = String(body.legalEntityName).trim();
    }

    if (body.headquarters !== undefined) {
      developer.headquarters = String(body.headquarters).trim();
    }

    if (body.establishedYear !== undefined) {
      const year = parseInt(body.establishedYear, 10);
      if (year >= 1850 && year <= new Date().getFullYear()) {
        developer.establishedYear = year;
      }
    }

    if (body.contactPerson !== undefined) {
      developer.contactPerson = String(body.contactPerson).trim();
    }

    if (body.contactEmail) {
      const normalizedEmail = body.contactEmail.trim().toLowerCase();
      if (!EMAIL_REGEX.test(normalizedEmail)) {
        return apiError("Please provide a valid corporate email address", 400);
      }
      developer.contactEmail = normalizedEmail;
    }

    if (body.contactPhone !== undefined) {
      developer.contactPhone = String(body.contactPhone).trim();
    }

    if (body.websiteUrl !== undefined || body.website !== undefined) {
      developer.websiteUrl = String(body.websiteUrl || body.website || "").trim();
    }

    if (body.status) {
      const validStatuses: DeveloperStatus[] = ["VERIFIED", "PENDING"];
      if (validStatuses.includes(body.status.toUpperCase())) {
        developer.status = body.status.toUpperCase() as DeveloperStatus;
      }
    }

    if (body.tier) {
      const validTiers: DeveloperTier[] = ["ENTERPRISE", "PREMIUM", "STANDARD"];
      if (validTiers.includes(body.tier.toUpperCase())) {
        developer.tier = body.tier.toUpperCase() as DeveloperTier;
      }
    }

    if (body.totalProjects !== undefined) {
      developer.totalProjects = Math.max(0, parseInt(body.totalProjects, 10) || 0);
    }

    if (body.ongoingProjects !== undefined) {
      developer.ongoingProjects = Math.max(0, parseInt(body.ongoingProjects, 10) || 0);
    }

    if (body.completedProjects !== undefined) {
      developer.completedProjects = Math.max(0, parseInt(body.completedProjects, 10) || 0);
    }

    developer.updatedAt = new Date();
    await developer.save();

    // Audit Log
    await ActivityLog.create({
      actor: {
        id: body.actor?.id || "admin-system",
        name: body.actor?.name || "System Admin",
        role: body.actor?.role || "SUPER_ADMIN",
        email: body.actor?.email || "admin@brick.com",
      },
      action: "UPDATE_DEVELOPER",
      entityType: "USER",
      entityId: developer._id.toString(),
      entityTitle: developer.name,
      details: `Updated institutional developer credentials for ${developer.name}`,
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

    return apiSuccess(responseData, 200, { message: "Developer profile updated successfully" });
  } catch (error) {
    return apiError("Failed to update developer profile", 500, error instanceof Error ? error.message : "Unknown error");
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    await connectToDatabase();
    const { id } = await context.params;
    const { searchParams } = new URL(request.url);
    const permanent = searchParams.get("permanent") === "true";

    if (!id) {
      return apiError("Developer ID or RERA number is required", 400);
    }

    const developer = await resolveDeveloper(id);

    if (!developer) {
      return apiError("Developer profile not found", 404);
    }

    if (permanent) {
      // Check if active projects or properties are tied to this developer
      const activeProjectsCount = await Project.countDocuments({
        $or: [
          { developerId: developer._id },
          { developerName: developer.name },
        ],
      });

      if (activeProjectsCount > 0 && developer.isDemo) {
        return apiError(
          `Cannot permanently delete developer with ${activeProjectsCount} active master development(s). Deactivate instead.`,
          400
        );
      }

      await Developer.deleteOne({ _id: developer._id });

      await ActivityLog.create({
        actor: {
          id: "admin-system",
          name: "System Admin",
          role: "SUPER_ADMIN",
          email: "admin@brick.com",
        },
        action: "PERMANENT_DELETE_DEVELOPER",
        entityType: "USER",
        entityId: developer._id.toString(),
        entityTitle: developer.name,
        details: `Permanently removed developer partner ${developer.name} (${developer.reraRegistrationNumber})`,
        status: "WARNING",
        ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
        timestamp: new Date(),
        isDemo: developer.isDemo,
      }).catch(() => {});

      return apiSuccess({ deleted: true, name: developer.name }, 200, {
        message: "Developer partner permanently removed from registry",
      });
    }

    // Default safe action: soft-deactivate/unverify developer
    developer.status = "PENDING";
    developer.updatedAt = new Date();
    await developer.save();

    await ActivityLog.create({
      actor: {
        id: "admin-system",
        name: "System Admin",
        role: "SUPER_ADMIN",
        email: "admin@brick.com",
      },
      action: "DEACTIVATE_DEVELOPER",
      entityType: "USER",
      entityId: developer._id.toString(),
      entityTitle: developer.name,
      details: `Safely transitioned developer status to PENDING for ${developer.name}`,
      status: "SUCCESS",
      ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
      timestamp: new Date(),
      isDemo: developer.isDemo,
    }).catch(() => {});

    return apiSuccess({ deactivated: true, name: developer.name, status: "PENDING" }, 200, {
      message: "Developer status transitioned to PENDING (soft-deactivated)",
    });
  } catch (error) {
    return apiError("Failed to deactivate developer", 500, error instanceof Error ? error.message : "Unknown error");
  }
}
