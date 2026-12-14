import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Project, ProjectCategory, ProjectStatus } from "@/models/Project";
import { Developer } from "@/models/Developer";
import { ActivityLog } from "@/models/ActivityLog";
import { apiSuccess, apiError } from "@/lib/api-response";

interface RouteContext {
  params: Promise<{ id: string }>;
}

function formatProjectStartingPrice(price: number): string {
  if (price >= 10000000) {
    const cr = price / 10000000;
    return `₹${cr % 1 === 0 ? cr.toFixed(0) : cr.toFixed(2)} Cr onwards`;
  }
  const lk = price / 100000;
  return `₹${lk % 1 === 0 ? lk.toFixed(0) : lk.toFixed(1)} Lakhs onwards`;
}

async function resolveProject(id: string) {
  const isObjectId = mongoose.Types.ObjectId.isValid(id) && id.length === 24;

  let project = null;
  if (isObjectId) {
    project = await Project.findById(id);
  }

  if (!project) {
    project = await Project.findOne({
      $or: [
        { code: id.toUpperCase() },
        { code: id },
        { slug: id.toLowerCase() },
      ],
    });
  }

  return project;
}

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    await connectToDatabase();
    const { id } = await context.params;

    if (!id) {
      return apiError("Project ID or code is required", 400);
    }

    const project = await resolveProject(id);

    if (!project) {
      return apiError("Project not found", 404);
    }

    return apiSuccess(project, 200);
  } catch (error) {
    return apiError("Failed to fetch project", 500, error instanceof Error ? error.message : "Unknown error");
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    await connectToDatabase();
    const { id } = await context.params;

    if (!id) {
      return apiError("Project ID or code is required", 400);
    }

    const project = await resolveProject(id);

    if (!project) {
      return apiError("Project not found", 404);
    }

    const body = await request.json();

    // Validate units if updated
    const newTotalUnits = body.totalUnits !== undefined ? parseInt(body.totalUnits, 10) : project.totalUnits;
    const newAvailableUnits = body.availableUnits !== undefined ? parseInt(body.availableUnits, 10) : project.availableUnits;

    if (isNaN(newTotalUnits) || newTotalUnits < 1) {
      return apiError("Total units count must be at least 1", 400);
    }
    if (isNaN(newAvailableUnits) || newAvailableUnits < 0) {
      return apiError("Available units count cannot be negative", 400);
    }
    if (newAvailableUnits > newTotalUnits) {
      return apiError(`Available units (${newAvailableUnits}) cannot exceed total units (${newTotalUnits})`, 400);
    }

    // Validate category and status if provided
    if (body.category) {
      const validCategories: ProjectCategory[] = [
        "Residential Luxury",
        "Commercial Tech Park",
        "Integrated Township",
        "Gated Enclave",
        "Mixed Use",
        "Plotted Development",
      ];
      if (!validCategories.includes(body.category)) {
        return apiError(`Invalid category: ${body.category}`, 400);
      }
    }

    if (body.status) {
      const validStatuses: ProjectStatus[] = [
        "New Launch",
        "Under Construction",
        "Ready to Move",
        "Completed",
        "On Hold",
      ];
      if (!validStatuses.includes(body.status)) {
        return apiError(`Invalid status: ${body.status}`, 400);
      }
    }

    // Recalculate startingPrice if startingPriceValue updated
    if (body.startingPriceValue !== undefined) {
      const priceNum = Number(body.startingPriceValue);
      if (isNaN(priceNum) || priceNum <= 0) {
        return apiError("startingPriceValue must be a positive number", 400);
      }
      body.startingPriceValue = priceNum;
      if (!body.startingPrice) {
        body.startingPrice = formatProjectStartingPrice(priceNum);
      }
    }

    // Verify developer reference if updated
    if (body.developerId && mongoose.Types.ObjectId.isValid(body.developerId)) {
      const dev = await Developer.findById(body.developerId);
      if (dev) {
        project.developerId = dev._id as mongoose.Types.ObjectId;
        project.developerName = dev.name;
      }
      delete body.developerId;
    }

    // Prevent overriding protected identifiers
    delete body._id;
    delete body.code;
    delete body.createdAt;

    if (body.location) {
      project.location = { ...project.location, ...body.location };
      delete body.location;
    }

    project.totalUnits = newTotalUnits;
    project.availableUnits = newAvailableUnits;

    Object.assign(project, body);
    project.updatedAt = new Date();

    await project.save();

    // Audit Log
    await ActivityLog.create({
      actor: {
        id: body.actor?.id || "admin-system",
        name: body.actor?.name || "System Admin",
        role: body.actor?.role || "SUPER_ADMIN",
        email: body.actor?.email || "admin@brick.com",
      },
      action: "UPDATE_PROJECT",
      entityType: "PROJECT",
      entityId: project.code,
      entityTitle: project.name,
      details: `Updated project attributes for ${project.code} (${project.name})`,
      status: "SUCCESS",
      ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
      timestamp: new Date(),
      isDemo: project.isDemo,
    }).catch(() => {});

    return apiSuccess(project, 200, { message: "Project updated successfully" });
  } catch (error) {
    return apiError("Failed to update project", 500, error instanceof Error ? error.message : "Unknown error");
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    await connectToDatabase();
    const { id } = await context.params;
    const { searchParams } = new URL(request.url);
    const permanent = searchParams.get("permanent") === "true";

    if (!id) {
      return apiError("Project ID or code is required", 400);
    }

    const project = await resolveProject(id);

    if (!project) {
      return apiError("Project not found", 404);
    }

    if (permanent) {
      await Project.deleteOne({ _id: project._id });

      await ActivityLog.create({
        actor: {
          id: "admin-system",
          name: "System Admin",
          role: "SUPER_ADMIN",
          email: "admin@brick.com",
        },
        action: "PERMANENT_DELETE_PROJECT",
        entityType: "PROJECT",
        entityId: project.code,
        entityTitle: project.name,
        details: `Permanently deleted project ${project.code} (${project.name})`,
        status: "WARNING",
        ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
        timestamp: new Date(),
        isDemo: project.isDemo,
      }).catch(() => {});

      return apiSuccess({ deleted: true, code: project.code }, 200, {
        message: "Project permanently removed",
      });
    }

    // Soft delete: unpublish and mark status as On Hold
    project.published = false;
    project.status = "On Hold";
    project.updatedAt = new Date();
    await project.save();

    await ActivityLog.create({
      actor: {
        id: "admin-system",
        name: "System Admin",
        role: "SUPER_ADMIN",
        email: "admin@brick.com",
      },
      action: "ARCHIVE_PROJECT",
      entityType: "PROJECT",
      entityId: project.code,
      entityTitle: project.name,
      details: `Soft-archived development project ${project.code} (unpublished & on-hold)`,
      status: "SUCCESS",
      ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
      timestamp: new Date(),
      isDemo: project.isDemo,
    }).catch(() => {});

    return apiSuccess({ archived: true, code: project.code }, 200, {
      message: "Project unpublished and archived successfully",
    });
  } catch (error) {
    return apiError("Failed to delete project", 500, error instanceof Error ? error.message : "Unknown error");
  }
}
