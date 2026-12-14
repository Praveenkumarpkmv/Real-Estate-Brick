import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Property } from "@/models/Property";
import { ActivityLog } from "@/models/ActivityLog";
import { apiSuccess, apiError } from "@/lib/api-response";
import { formatPrice } from "@/lib/utils";

interface RouteContext {
  params: Promise<{ id: string }>;
}

async function resolveProperty(id: string) {
  const isObjectId = mongoose.Types.ObjectId.isValid(id) && id.length === 24;

  let property = null;
  if (isObjectId) {
    property = await Property.findById(id);
  }

  if (!property) {
    // Lookup by human code or slug
    property = await Property.findOne({
      $or: [
        { code: id.toUpperCase() },
        { code: id },
        { slug: id.toLowerCase() },
      ],
    });
  }

  return property;
}

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    await connectToDatabase();
    const { id } = await context.params;

    if (!id) {
      return apiError("Property ID or code is required", 400);
    }

    const property = await resolveProperty(id);

    if (!property) {
      return apiError("Property not found", 404);
    }

    // Atomically increment views count
    await Property.updateOne({ _id: property._id }, { $inc: { viewsCount: 1 } });
    property.viewsCount += 1;

    return apiSuccess(property, 200);
  } catch (error) {
    return apiError("Failed to fetch property", 500, error instanceof Error ? error.message : "Unknown error");
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    await connectToDatabase();
    const { id } = await context.params;

    if (!id) {
      return apiError("Property ID or code is required", 400);
    }

    const property = await resolveProperty(id);

    if (!property) {
      return apiError("Property not found", 404);
    }

    const body = await request.json();

    // If price or purpose changed, update formatted price
    const newPrice = body.price !== undefined ? Number(body.price) : property.price;
    const newPurpose = body.purpose || property.purpose;
    const newCarpetArea = body.specifications?.carpetAreaSqFt !== undefined
      ? Number(body.specifications.carpetAreaSqFt)
      : property.specifications.carpetAreaSqFt;

    if (body.price !== undefined || body.purpose !== undefined) {
      body.formattedPrice = formatPrice(newPrice, newPurpose);
    }

    if (newCarpetArea > 0 && newPrice > 0) {
      body.pricePerSqFt = Math.round(newPrice / newCarpetArea);
    }

    // Ensure protected identifiers are not overwritten
    delete body._id;
    delete body.code;
    delete body.createdAt;

    // Deep merge / update
    if (body.location) {
      property.location = { ...property.location, ...body.location };
      delete body.location;
    }
    if (body.specifications) {
      property.specifications = { ...property.specifications, ...body.specifications };
      delete body.specifications;
    }
    if (body.pricingDetails) {
      property.pricingDetails = { ...property.pricingDetails, ...body.pricingDetails };
      delete body.pricingDetails;
    }
    if (body.verification) {
      property.verification = { ...property.verification, ...body.verification };
      delete body.verification;
    }
    if (body.owner) {
      property.owner = { ...property.owner, ...body.owner };
      delete body.owner;
    }

    Object.assign(property, body);
    property.updatedAt = new Date();

    await property.save();

    // Log update activity
    await ActivityLog.create({
      actor: {
        id: body.actor?.id || "admin-system",
        name: body.actor?.name || "System Admin",
        role: body.actor?.role || "SUPER_ADMIN",
        email: body.actor?.email || "admin@brick.com",
      },
      action: "UPDATE_PROPERTY",
      entityType: "PROPERTY",
      entityId: property.code,
      entityTitle: property.title,
      details: `Updated property attributes for ${property.code}`,
      status: "SUCCESS",
      ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
      timestamp: new Date(),
      isDemo: property.isDemo,
    }).catch(() => {
      // Non-blocking
    });

    return apiSuccess(property, 200, { message: "Property updated successfully" });
  } catch (error) {
    return apiError("Failed to update property", 500, error instanceof Error ? error.message : "Unknown error");
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    await connectToDatabase();
    const { id } = await context.params;
    const { searchParams } = new URL(request.url);
    const permanent = searchParams.get("permanent") === "true";

    if (!id) {
      return apiError("Property ID or code is required", 400);
    }

    const property = await resolveProperty(id);

    if (!property) {
      return apiError("Property not found", 404);
    }

    if (permanent) {
      // Hard delete only if explicitly requested
      await Property.deleteOne({ _id: property._id });

      await ActivityLog.create({
        actor: {
          id: "admin-system",
          name: "System Admin",
          role: "SUPER_ADMIN",
          email: "admin@brick.com",
        },
        action: "PERMANENT_DELETE_PROPERTY",
        entityType: "PROPERTY",
        entityId: property.code,
        entityTitle: property.title,
        details: `Permanently deleted property ${property.code}`,
        status: "WARNING",
        ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
        timestamp: new Date(),
        isDemo: property.isDemo,
      }).catch(() => {});

      return apiSuccess({ deleted: true, code: property.code }, 200, {
        message: "Property permanently removed",
      });
    }

    // Soft delete / archive
    property.lifeStatus = "Archived";
    property.updatedAt = new Date();
    await property.save();

    await ActivityLog.create({
      actor: {
        id: "admin-system",
        name: "System Admin",
        role: "SUPER_ADMIN",
        email: "admin@brick.com",
      },
      action: "ARCHIVE_PROPERTY",
      entityType: "PROPERTY",
      entityId: property.code,
      entityTitle: property.title,
      details: `Archived property ${property.code}`,
      status: "SUCCESS",
      ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
      timestamp: new Date(),
      isDemo: property.isDemo,
    }).catch(() => {});

    return apiSuccess({ archived: true, code: property.code }, 200, {
      message: "Property successfully archived",
    });
  } catch (error) {
    return apiError("Failed to delete property", 500, error instanceof Error ? error.message : "Unknown error");
  }
}
