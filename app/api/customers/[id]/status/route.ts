import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Customer, CustomerStatus } from "@/models/Customer";
import { ActivityLog } from "@/models/ActivityLog";
import { apiSuccess, apiError } from "@/lib/api-response";

interface RouteContext {
  params: Promise<{ id: string }>;
}

async function resolveCustomer(id: string) {
  const isObjectId = mongoose.Types.ObjectId.isValid(id) && id.length === 24;

  let customer = null;
  if (isObjectId) {
    customer = await Customer.findById(id);
  }

  if (!customer) {
    customer = await Customer.findOne({
      $or: [
        { email: id.toLowerCase().trim() },
        { phone: id.trim() },
      ],
    });
  }

  return customer;
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    await connectToDatabase();
    const { id } = await context.params;

    if (!id) {
      return apiError("Customer ID or identifier is required", 400);
    }

    const customer = await resolveCustomer(id);

    if (!customer) {
      return apiError("Customer not found", 404);
    }

    let targetStatus: CustomerStatus;
    let actor = {
      id: "admin-system",
      name: "System Admin",
      role: "SUPER_ADMIN",
      email: "admin@brick.com",
    };

    try {
      const body = await request.json();
      if (body.status) {
        const validStatuses: CustomerStatus[] = ["ACTIVE", "INACTIVE", "VIP"];
        const uppercaseStatus = body.status.toUpperCase();
        if (!validStatuses.includes(uppercaseStatus)) {
          return apiError(`Invalid status '${body.status}'. Must be one of: ${validStatuses.join(", ")}`, 400);
        }
        targetStatus = uppercaseStatus as CustomerStatus;
      } else {
        // Toggle ACTIVE <-> INACTIVE
        targetStatus = customer.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
      }

      if (body.actor) {
        actor = { ...actor, ...body.actor };
      } else if (body.adminName) {
        actor.name = body.adminName;
        if (body.adminRole) actor.role = body.adminRole;
        if (body.adminEmail) actor.email = body.adminEmail;
      }
    } catch {
      // Body-less call toggles ACTIVE <-> INACTIVE
      targetStatus = customer.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    }

    const previousStatus = customer.status;
    customer.status = targetStatus;
    customer.lastActive = new Date();
    customer.updatedAt = new Date();
    await customer.save();

    // Audit Log
    await ActivityLog.create({
      actor,
      action: "UPDATE_CUSTOMER_STATUS",
      entityType: "CUSTOMER",
      entityId: customer._id.toString(),
      entityTitle: customer.name,
      details: `Customer ${customer.name} status transitioned from ${previousStatus} to ${targetStatus}`,
      status: "SUCCESS",
      ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
      timestamp: new Date(),
      isDemo: customer.isDemo,
    }).catch(() => {});

    const responseData = {
      ...customer.toObject(),
      id: customer._id.toString(),
      savedPropertiesCount: Array.isArray(customer.savedProperties) ? customer.savedProperties.length : 0,
      enquiriesCount: customer.totalEnquiries || customer.enquiriesCount || 0,
    };

    return apiSuccess(responseData, 200, {
      message: `Customer status updated to ${targetStatus}`,
    });
  } catch (error) {
    return apiError("Failed to update customer status", 500, error instanceof Error ? error.message : "Unknown error");
  }
}
