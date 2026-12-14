import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Agent, AgentStatus } from "@/models/Agent";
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
    const city = searchParams.get("city");
    const specialization = searchParams.get("specialization");
    const minRating = searchParams.get("minRating") || searchParams.get("rating");
    const query = searchParams.get("q") || searchParams.get("search");
    const sort = searchParams.get("sort") || "newest";

    const filter: Record<string, unknown> = {};

    if (status && status !== "All") {
      filter.status = status.toUpperCase();
    }

    if (city && city !== "All") {
      filter.$or = [
        { city: { $regex: new RegExp(`^${city}$`, "i") } },
        { operatingCities: { $regex: city, $options: "i" } },
      ];
    }

    if (specialization && specialization !== "All") {
      filter.specialization = { $regex: specialization, $options: "i" };
    }

    if (minRating) {
      const ratingNum = parseFloat(minRating);
      if (!isNaN(ratingNum)) {
        filter.rating = { $gte: ratingNum };
      }
    }

    if (query) {
      filter.$or = [
        { name: { $regex: query, $options: "i" } },
        { email: { $regex: query, $options: "i" } },
        { phone: { $regex: query, $options: "i" } },
        { licenseNumber: { $regex: query, $options: "i" } },
        { agencyName: { $regex: query, $options: "i" } },
        { city: { $regex: query, $options: "i" } },
        { operatingCities: { $regex: query, $options: "i" } },
        { specialization: { $regex: query, $options: "i" } },
      ];
    }

    let sortOptions: Record<string, 1 | -1> = { createdAt: -1 };
    switch (sort) {
      case "rating_desc":
        sortOptions = { rating: -1, createdAt: -1 };
        break;
      case "name_asc":
        sortOptions = { name: 1 };
        break;
      case "deals_desc":
        sortOptions = { closedDealsCount: -1 };
        break;
      case "listings_desc":
        sortOptions = { activeListingsCount: -1 };
        break;
      case "newest":
      default:
        sortOptions = { createdAt: -1 };
        break;
    }

    const [agents, total] = await Promise.all([
      Agent.find(filter).sort(sortOptions).skip(skip).limit(limit).lean(),
      Agent.countDocuments(filter),
    ]);

    const formattedAgents = agents.map((a) => ({
      ...a,
      id: a._id.toString(),
      joinedAt: new Date(a.createdAt).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
    }));

    const totalPages = Math.ceil(total / limit) || 1;

    return apiSuccess(formattedAgents, 200, {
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
    return apiError("Failed to fetch agents", 500, error instanceof Error ? error.message : "Unknown error");
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();
    const body = await request.json();

    // Required fields validation
    if (!body.name || typeof body.name !== "string" || !body.name.trim()) {
      return apiError("Agent full name is required", 400);
    }

    if (!body.email || typeof body.email !== "string" || !body.email.trim()) {
      return apiError("Agent corporate email is required", 400);
    }

    const normalizedEmail = body.email.trim().toLowerCase();
    if (!EMAIL_REGEX.test(normalizedEmail)) {
      return apiError("Please provide a valid email address", 400);
    }

    if (!body.phone || typeof body.phone !== "string" || !body.phone.trim()) {
      return apiError("Agent direct phone number is required", 400);
    }

    if (!body.licenseNumber || typeof body.licenseNumber !== "string" || !body.licenseNumber.trim()) {
      return apiError("RERA broker license number is mandatory", 400);
    }

    const normalizedLicense = body.licenseNumber.trim().toUpperCase();

    // Duplicate email check
    const existingEmail = await Agent.findOne({ email: normalizedEmail });
    if (existingEmail) {
      return apiError("An agent with this email address already exists in the network", 409);
    }

    // Duplicate license check
    const existingLicense = await Agent.findOne({ licenseNumber: normalizedLicense });
    if (existingLicense) {
      return apiError("An agent with this RERA license number is already registered", 409);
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

    // Parse operating cities
    let operatingCities: string[] = ["Bengaluru"];
    if (Array.isArray(body.operatingCities)) {
      operatingCities = body.operatingCities.map((c: string) => String(c).trim()).filter(Boolean);
    } else if (typeof body.operatingCities === "string" && body.operatingCities.trim()) {
      operatingCities = body.operatingCities.split(",").map((c: string) => c.trim()).filter(Boolean);
    } else if (body.city) {
      operatingCities = [body.city.trim()];
    }

    // Parse specializations
    let specialization: string[] = ["Luxury Residential"];
    if (Array.isArray(body.specialization)) {
      specialization = body.specialization.map((s: string) => String(s).trim()).filter(Boolean);
    } else if (typeof body.specialization === "string" && body.specialization.trim()) {
      specialization = body.specialization.split(",").map((s: string) => s.trim()).filter(Boolean);
    }

    const validStatuses: AgentStatus[] = ["VERIFIED", "PENDING_VERIFICATION", "SUSPENDED"];
    let status: AgentStatus = "VERIFIED";
    if (body.status && validStatuses.includes(body.status.toUpperCase())) {
      status = body.status.toUpperCase() as AgentStatus;
    }

    const rating = body.rating !== undefined ? Math.min(5, Math.max(1, Number(body.rating) || 4.8)) : 4.8;

    const agentData = {
      name: body.name.trim(),
      email: normalizedEmail,
      phone: body.phone.trim(),
      agencyName: body.agencyName?.trim() || "Independent Premium Broker",
      licenseNumber: normalizedLicense,
      operatingCities: operatingCities.length > 0 ? operatingCities : ["Bengaluru"],
      city: body.city?.trim() || operatingCities[0] || "Bengaluru",
      specialization: specialization.length > 0 ? specialization : ["Luxury Residential"],
      rating,
      status,
      activeListingsCount: Number(body.activeListingsCount) || 0,
      closedDealsCount: Number(body.closedDealsCount) || 0,
      userId: userObjectId,
      isDemo: false,
    };

    const newAgent = new Agent(agentData);
    await newAgent.save();

    // Audit Log
    await ActivityLog.create({
      actor: {
        id: body.actor?.id || "admin-system",
        name: body.actor?.name || "System Admin",
        role: body.actor?.role || "SUPER_ADMIN",
        email: body.actor?.email || "admin@brick.com",
      },
      action: "CREATE_AGENT",
      entityType: "USER",
      entityId: newAgent._id.toString(),
      entityTitle: newAgent.name,
      details: `Certified agent onboarded with RERA license ${newAgent.licenseNumber} (${newAgent.agencyName})`,
      status: "SUCCESS",
      ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
      timestamp: new Date(),
      isDemo: false,
    }).catch(() => {});

    // Notification
    await Notification.create({
      title: "New Agent Registered",
      description: `${newAgent.name} onboarded with license ${newAgent.licenseNumber}.`,
      category: "SYSTEM",
      type: "info",
      severity: "NORMAL",
      read: false,
      href: `/admin/business/agents/${newAgent._id.toString()}`,
      isDemo: false,
    }).catch(() => {});

    const responseData = {
      ...newAgent.toObject(),
      id: newAgent._id.toString(),
      joinedAt: new Date(newAgent.createdAt).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
    };

    return apiSuccess(responseData, 201, { message: "Agent onboarded successfully" });
  } catch (error) {
    return apiError("Failed to onboard agent", 500, error instanceof Error ? error.message : "Unknown error");
  }
}
