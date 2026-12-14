import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Customer, CustomerType, CustomerStatus } from "@/models/Customer";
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
    const customerType = searchParams.get("customerType") || searchParams.get("persona");
    const city = searchParams.get("city");
    const query = searchParams.get("q") || searchParams.get("search");
    const sort = searchParams.get("sort") || "newest";
    const registeredAfter = searchParams.get("registeredAfter");
    const registeredBefore = searchParams.get("registeredBefore");

    const filter: Record<string, unknown> = {};

    if (status && status !== "All") {
      filter.status = status.toUpperCase();
    }

    if (customerType && customerType !== "All") {
      filter.customerType = { $regex: new RegExp(`^${customerType}$`, "i") };
    }

    if (city && city !== "All") {
      filter.city = { $regex: new RegExp(`^${city}$`, "i") };
    }

    if (registeredAfter || registeredBefore) {
      const dateFilter: Record<string, Date> = {};
      if (registeredAfter) dateFilter.$gte = new Date(registeredAfter);
      if (registeredBefore) dateFilter.$lte = new Date(registeredBefore);
      filter.createdAt = dateFilter;
    }

    if (query) {
      const isObjectId = mongoose.Types.ObjectId.isValid(query) && query.length === 24;
      if (isObjectId) {
        filter.$or = [
          { _id: new mongoose.Types.ObjectId(query) },
          { name: { $regex: query, $options: "i" } },
          { email: { $regex: query, $options: "i" } },
          { phone: { $regex: query, $options: "i" } },
        ];
      } else {
        filter.$or = [
          { name: { $regex: query, $options: "i" } },
          { email: { $regex: query, $options: "i" } },
          { phone: { $regex: query, $options: "i" } },
          { city: { $regex: query, $options: "i" } },
        ];
      }
    }

    let sortOptions: Record<string, 1 | -1> = { createdAt: -1 };
    switch (sort) {
      case "oldest":
        sortOptions = { createdAt: 1 };
        break;
      case "name_asc":
        sortOptions = { name: 1 };
        break;
      case "name_desc":
        sortOptions = { name: -1 };
        break;
      case "enquiries_desc":
        sortOptions = { totalEnquiries: -1 };
        break;
      case "last_active":
        sortOptions = { lastActive: -1 };
        break;
      case "newest":
      default:
        sortOptions = { createdAt: -1 };
        break;
    }

    const [customers, total] = await Promise.all([
      Customer.find(filter).sort(sortOptions).skip(skip).limit(limit).lean(),
      Customer.countDocuments(filter),
    ]);

    // Format for administrative components and standard client consumo
    const formattedCustomers = customers.map((c) => ({
      ...c,
      id: c._id.toString(),
      savedPropertiesCount: Array.isArray(c.savedProperties) ? c.savedProperties.length : 0,
      enquiriesCount: c.totalEnquiries || c.enquiriesCount || 0,
    }));

    const totalPages = Math.ceil(total / limit) || 1;

    return apiSuccess(formattedCustomers, 200, {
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
    return apiError("Failed to fetch customers", 500, error instanceof Error ? error.message : "Unknown error");
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();
    const body = await request.json();

    // Required fields validation
    if (!body.name || typeof body.name !== "string" || !body.name.trim()) {
      return apiError("Customer full name is required", 400);
    }

    if (!body.email || typeof body.email !== "string" || !body.email.trim()) {
      return apiError("Customer email address is required", 400);
    }

    const normalizedEmail = body.email.trim().toLowerCase();
    if (!EMAIL_REGEX.test(normalizedEmail)) {
      return apiError("Please provide a valid email address", 400);
    }

    if (!body.phone || typeof body.phone !== "string" || !body.phone.trim()) {
      return apiError("Customer contact phone number is required", 400);
    }

    // Duplicate check
    const existingCustomer = await Customer.findOne({ email: normalizedEmail });
    if (existingCustomer) {
      return apiError("A customer record with this email address already exists", 409);
    }

    // Optional User association
    let userObjectId: mongoose.Types.ObjectId | undefined = undefined;
    if (body.userId && mongoose.Types.ObjectId.isValid(body.userId)) {
      const existingUser = await User.findById(body.userId);
      if (existingUser) {
        userObjectId = existingUser._id as mongoose.Types.ObjectId;
      }
    } else {
      // Auto-associate if user account exists with matching email
      const matchedUser = await User.findOne({ email: normalizedEmail });
      if (matchedUser) {
        userObjectId = matchedUser._id as mongoose.Types.ObjectId;
      }
    }

    const validCustomerTypes: CustomerType[] = [
      "BUYER",
      "TENANT",
      "INVESTOR",
      "OWNER",
      "Buyer",
      "Tenant",
      "Investor",
      "Owner",
    ];
    let customerType: CustomerType = "BUYER";
    if (body.customerType && validCustomerTypes.includes(body.customerType)) {
      customerType = body.customerType;
    }

    const validStatuses: CustomerStatus[] = ["ACTIVE", "INACTIVE", "VIP"];
    let status: CustomerStatus = "ACTIVE";
    if (body.status && validStatuses.includes(body.status.toUpperCase())) {
      status = body.status.toUpperCase() as CustomerStatus;
    }

    const customerData = {
      name: body.name.trim(),
      email: normalizedEmail,
      phone: body.phone.trim(),
      city: body.city?.trim() || "Bengaluru",
      customerType,
      status,
      userId: userObjectId,
      savedProperties: [],
      totalEnquiries: 0,
      enquiriesCount: 0,
      lastActive: new Date(),
      isDemo: false,
    };

    const newCustomer = new Customer(customerData);
    await newCustomer.save();

    // Audit Log
    await ActivityLog.create({
      actor: {
        id: body.actor?.id || "admin-system",
        name: body.actor?.name || "System Admin",
        role: body.actor?.role || "SUPER_ADMIN",
        email: body.actor?.email || "admin@brick.com",
      },
      action: "CREATE_CUSTOMER",
      entityType: "CUSTOMER",
      entityId: newCustomer._id.toString(),
      entityTitle: newCustomer.name,
      details: `Created customer profile for ${newCustomer.name} (${newCustomer.email}) as ${newCustomer.customerType}`,
      status: "SUCCESS",
      ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
      timestamp: new Date(),
      isDemo: false,
    }).catch(() => {});

    // Notification
    await Notification.create({
      title: "New Customer Registered",
      description: `${newCustomer.name} (${newCustomer.email}) registered as ${newCustomer.customerType}.`,
      category: "SYSTEM",
      type: "info",
      severity: "NORMAL",
      read: false,
      href: `/admin/customers/${newCustomer._id.toString()}`,
      isDemo: false,
    }).catch(() => {});

    const responseData = {
      ...newCustomer.toObject(),
      id: newCustomer._id.toString(),
      savedPropertiesCount: 0,
      enquiriesCount: 0,
    };

    return apiSuccess(responseData, 201, { message: "Customer created successfully" });
  } catch (error) {
    return apiError("Failed to create customer", 500, error instanceof Error ? error.message : "Unknown error");
  }
}
