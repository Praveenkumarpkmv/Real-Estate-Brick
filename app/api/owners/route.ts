import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Owner, OwnerType, OwnerStatus } from "@/models/Owner";
import { User } from "@/models/User";
import { ActivityLog } from "@/models/ActivityLog";
import { Notification } from "@/models/Notification";
import { apiSuccess, apiError, parsePaginationParams } from "@/lib/api-response";

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(request.url);

    const { page, limit, skip } = parsePaginationParams(searchParams, 12);
    const status = searchParams.get("status");
    const ownerType = searchParams.get("ownerType") || searchParams.get("type");
    const city = searchParams.get("city");
    const kycVerified = searchParams.get("kycVerified");
    const query = searchParams.get("q") || searchParams.get("search");
    const sort = searchParams.get("sort") || "newest";

    const filter: Record<string, unknown> = {};

    if (status && status !== "All") {
      filter.status = status.toUpperCase();
    }

    if (ownerType && ownerType !== "All") {
      filter.ownerType = { $regex: new RegExp(`^${ownerType}$`, "i") };
    }

    if (city && city !== "All") {
      filter.city = { $regex: new RegExp(`^${city}$`, "i") };
    }

    if (kycVerified !== null && kycVerified !== undefined && kycVerified !== "All") {
      filter.kycVerified = kycVerified === "true";
    }

    if (query) {
      filter.$or = [
        { name: { $regex: query, $options: "i" } },
        { email: { $regex: query, $options: "i" } },
        { phone: { $regex: query, $options: "i" } },
        { city: { $regex: query, $options: "i" } },
        { ownerType: { $regex: query, $options: "i" } },
      ];
    }

    let sortOptions: Record<string, 1 | -1> = { createdAt: -1 };
    switch (sort) {
      case "name_asc":
        sortOptions = { name: 1 };
        break;
      case "properties_desc":
        sortOptions = { propertiesCount: -1 };
        break;
      case "newest":
      default:
        sortOptions = { createdAt: -1 };
        break;
    }

    const [owners, total] = await Promise.all([
      Owner.find(filter).sort(sortOptions).skip(skip).limit(limit).lean(),
      Owner.countDocuments(filter),
    ]);

    const formattedOwners = owners.map((o) => ({
      ...o,
      id: o._id.toString(),
      registeredDate: new Date(o.createdAt).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
    }));

    const totalPages = Math.ceil(total / limit) || 1;

    return apiSuccess(formattedOwners, 200, {
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    return apiError("Failed to fetch property owners", 500, error instanceof Error ? error.message : "Unknown error");
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();
    const body = await request.json();

    // Required fields validation
    if (!body.name || typeof body.name !== "string" || !body.name.trim()) {
      return apiError("Owner full name is required", 400);
    }

    if (!body.email || typeof body.email !== "string" || !body.email.trim()) {
      return apiError("Owner email address is required", 400);
    }

    const normalizedEmail = body.email.trim().toLowerCase();
    if (!EMAIL_REGEX.test(normalizedEmail)) {
      return apiError("Please provide a valid email address", 400);
    }

    if (!body.phone || typeof body.phone !== "string" || !body.phone.trim()) {
      return apiError("Owner contact phone number is required", 400);
    }

    // Duplicate email check
    const existingEmail = await Owner.findOne({ email: normalizedEmail });
    if (existingEmail) {
      return apiError("An owner profile with this email address already exists", 409);
    }

    // Optional User linkage
    let userObjectId: mongoose.Types.ObjectId | undefined = undefined;
    if (body.userId && mongoose.Types.ObjectId.isValid(body.userId)) {
      const existingUser = await User.findById(body.userId);
      if (existingUser) {
        userObjectId = existingUser._id as mongoose.Types.ObjectId;
      }
    } else {
      const matchedUser = await User.findOne({ email: normalizedEmail });
      if (matchedUser) {
        userObjectId = matchedUser._id as mongoose.Types.ObjectId;
      }
    }

    const validOwnerTypes: OwnerType[] = [
      "Individual Owner",
      "Builder",
      "Channel Partner",
      "NRI Investor",
      "Family Office",
    ];
    let ownerType: OwnerType = "Individual Owner";
    if (body.ownerType && validOwnerTypes.includes(body.ownerType)) {
      ownerType = body.ownerType;
    }

    const validStatuses: OwnerStatus[] = ["ACTIVE", "INACTIVE"];
    let status: OwnerStatus = "ACTIVE";
    if (body.status && validStatuses.includes(body.status.toUpperCase())) {
      status = body.status.toUpperCase() as OwnerStatus;
    }

    const ownerData = {
      name: body.name.trim(),
      email: normalizedEmail,
      phone: body.phone.trim(),
      ownerType,
      city: body.city?.trim() || "Bengaluru",
      propertiesCount: Number(body.propertiesCount) || 0,
      totalPortfolioValue: body.totalPortfolioValue?.trim() || "₹0",
      kycVerified: Boolean(body.kycVerified ?? true),
      status,
      userId: userObjectId,
      isDemo: false,
    };

    const newOwner = new Owner(ownerData);
    await newOwner.save();

    // Audit Log
    await ActivityLog.create({
      actor: {
        id: body.actor?.id || "admin-system",
        name: body.actor?.name || "System Admin",
        role: body.actor?.role || "SUPER_ADMIN",
        email: body.actor?.email || "admin@brick.com",
      },
      action: "CREATE_OWNER",
      entityType: "USER",
      entityId: newOwner._id.toString(),
      entityTitle: newOwner.name,
      details: `Registered property owner ${newOwner.name} (${newOwner.ownerType}) in ${newOwner.city}`,
      status: "SUCCESS",
      ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
      timestamp: new Date(),
      isDemo: false,
    }).catch(() => {});

    // Notification
    await Notification.create({
      title: "New Property Owner Registered",
      description: `${newOwner.name} registered as an ${newOwner.ownerType}.`,
      category: "SYSTEM",
      type: "info",
      severity: "NORMAL",
      read: false,
      href: `/admin/business/owners/${newOwner._id.toString()}`,
      isDemo: false,
    }).catch(() => {});

    const responseData = {
      ...newOwner.toObject(),
      id: newOwner._id.toString(),
      registeredDate: new Date(newOwner.createdAt).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
    };

    return apiSuccess(responseData, 201, { message: "Owner profile created successfully" });
  } catch (error) {
    return apiError("Failed to register property owner", 500, error instanceof Error ? error.message : "Unknown error");
  }
}
