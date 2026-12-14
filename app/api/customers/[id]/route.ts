import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Customer, CustomerType, CustomerStatus } from "@/models/Customer";
import { Enquiry } from "@/models/Enquiry";
import { Property } from "@/models/Property";
import { ActivityLog } from "@/models/ActivityLog";
import { apiSuccess, apiError } from "@/lib/api-response";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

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

export async function GET(request: NextRequest, context: RouteContext) {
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

    // Retrieve associated enquiries
    const enquiries = await Enquiry.find({
      $or: [
        { customerId: customer._id },
        { customerEmail: customer.email },
        { customerPhone: customer.phone },
      ],
    })
      .sort({ createdAt: -1 })
      .lean();

    // Retrieve saved properties if any
    let savedProperties: unknown[] = [];
    if (Array.isArray(customer.savedProperties) && customer.savedProperties.length > 0) {
      savedProperties = await Property.find({ _id: { $in: customer.savedProperties } })
        .select("code title slug category purpose price formattedPrice location primaryImage")
        .lean();
    }

    // Refresh last active timestamp
    await Customer.updateOne({ _id: customer._id }, { $set: { lastActive: new Date() } });

    const customerObj = customer.toObject();
    const responseData = {
      ...customerObj,
      id: customer._id.toString(),
      savedPropertiesCount: Array.isArray(customer.savedProperties) ? customer.savedProperties.length : 0,
      enquiriesCount: enquiries.length || customer.totalEnquiries || 0,
      enquiries,
      savedPropertiesList: savedProperties,
    };

    return apiSuccess(responseData, 200);
  } catch (error) {
    return apiError("Failed to fetch customer profile", 500, error instanceof Error ? error.message : "Unknown error");
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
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

    const body = await request.json();

    // Email validation and uniqueness check
    if (body.email) {
      const normalizedEmail = body.email.trim().toLowerCase();
      if (!EMAIL_REGEX.test(normalizedEmail)) {
        return apiError("Please provide a valid email address", 400);
      }
      if (normalizedEmail !== customer.email) {
        const emailCollision = await Customer.findOne({
          email: normalizedEmail,
          _id: { $ne: customer._id },
        });
        if (emailCollision) {
          return apiError("This email address is already in use by another customer", 409);
        }
        customer.email = normalizedEmail;
      }
    }

    if (body.name && typeof body.name === "string" && body.name.trim()) {
      customer.name = body.name.trim();
    }

    if (body.phone && typeof body.phone === "string" && body.phone.trim()) {
      customer.phone = body.phone.trim();
    }

    if (body.city && typeof body.city === "string" && body.city.trim()) {
      customer.city = body.city.trim();
    }

    if (body.customerType) {
      const validTypes: CustomerType[] = [
        "BUYER",
        "TENANT",
        "INVESTOR",
        "OWNER",
        "Buyer",
        "Tenant",
        "Investor",
        "Owner",
      ];
      if (validTypes.includes(body.customerType)) {
        customer.customerType = body.customerType;
      }
    }

    if (body.status) {
      const validStatuses: CustomerStatus[] = ["ACTIVE", "INACTIVE", "VIP"];
      if (validStatuses.includes(body.status.toUpperCase())) {
        customer.status = body.status.toUpperCase() as CustomerStatus;
      }
    }

    if (Array.isArray(body.savedProperties)) {
      customer.savedProperties = body.savedProperties
        .filter((propId: string) => mongoose.Types.ObjectId.isValid(propId))
        .map((propId: string) => new mongoose.Types.ObjectId(propId));
    }

    customer.lastActive = new Date();
    customer.updatedAt = new Date();

    await customer.save();

    // Audit Log
    await ActivityLog.create({
      actor: {
        id: body.actor?.id || "admin-system",
        name: body.actor?.name || "System Admin",
        role: body.actor?.role || "SUPER_ADMIN",
        email: body.actor?.email || "admin@brick.com",
      },
      action: "UPDATE_CUSTOMER",
      entityType: "CUSTOMER",
      entityId: customer._id.toString(),
      entityTitle: customer.name,
      details: `Updated customer profile details for ${customer.name} (${customer.email})`,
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

    return apiSuccess(responseData, 200, { message: "Customer profile updated successfully" });
  } catch (error) {
    return apiError("Failed to update customer profile", 500, error instanceof Error ? error.message : "Unknown error");
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    await connectToDatabase();
    const { id } = await context.params;
    const { searchParams } = new URL(request.url);
    const permanent = searchParams.get("permanent") === "true";

    if (!id) {
      return apiError("Customer ID or identifier is required", 400);
    }

    const customer = await resolveCustomer(id);

    if (!customer) {
      return apiError("Customer not found", 404);
    }

    if (permanent) {
      // Check if active enquiries exist
      const enquiryCount = await Enquiry.countDocuments({
        $or: [
          { customerId: customer._id },
          { customerEmail: customer.email },
        ],
      });

      if (enquiryCount > 0 && customer.isDemo) {
        return apiError(
          `Cannot permanently delete customer with ${enquiryCount} associated enquiry record(s). Deactivate instead.`,
          400
        );
      }

      await Customer.deleteOne({ _id: customer._id });

      await ActivityLog.create({
        actor: {
          id: "admin-system",
          name: "System Admin",
          role: "SUPER_ADMIN",
          email: "admin@brick.com",
        },
        action: "PERMANENT_DELETE_CUSTOMER",
        entityType: "CUSTOMER",
        entityId: customer._id.toString(),
        entityTitle: customer.name,
        details: `Permanently deleted customer ${customer.name} (${customer.email})`,
        status: "WARNING",
        ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
        timestamp: new Date(),
        isDemo: customer.isDemo,
      }).catch(() => {});

      return apiSuccess({ deleted: true, id: customer._id.toString() }, 200, {
        message: "Customer permanently removed",
      });
    }

    // Default safe action: soft-deactivate customer
    customer.status = "INACTIVE";
    customer.lastActive = new Date();
    customer.updatedAt = new Date();
    await customer.save();

    await ActivityLog.create({
      actor: {
        id: "admin-system",
        name: "System Admin",
        role: "SUPER_ADMIN",
        email: "admin@brick.com",
      },
      action: "DEACTIVATE_CUSTOMER",
      entityType: "CUSTOMER",
      entityId: customer._id.toString(),
      entityTitle: customer.name,
      details: `Safely deactivated customer profile ${customer.name} (${customer.email})`,
      status: "SUCCESS",
      ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
      timestamp: new Date(),
      isDemo: customer.isDemo,
    }).catch(() => {});

    return apiSuccess({ deactivated: true, id: customer._id.toString(), status: "INACTIVE" }, 200, {
      message: "Customer successfully deactivated and archived",
    });
  } catch (error) {
    return apiError("Failed to deactivate customer", 500, error instanceof Error ? error.message : "Unknown error");
  }
}
