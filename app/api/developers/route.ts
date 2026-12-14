import { NextRequest } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Developer, DeveloperStatus, DeveloperTier } from "@/models/Developer";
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
    const tier = searchParams.get("tier");
    const headquarters = searchParams.get("headquarters") || searchParams.get("city");
    const minProjects = searchParams.get("minProjects");
    const query = searchParams.get("q") || searchParams.get("search");
    const sort = searchParams.get("sort") || "newest";

    const filter: Record<string, unknown> = {};

    if (status && status !== "All") {
      filter.status = status.toUpperCase();
    }

    if (tier && tier !== "All") {
      filter.tier = tier.toUpperCase();
    }

    if (headquarters && headquarters !== "All") {
      filter.headquarters = { $regex: new RegExp(headquarters, "i") };
    }

    if (minProjects) {
      const projectsNum = parseInt(minProjects, 10);
      if (!isNaN(projectsNum)) {
        filter.totalProjects = { $gte: projectsNum };
      }
    }

    if (query) {
      filter.$or = [
        { name: { $regex: query, $options: "i" } },
        { legalEntityName: { $regex: query, $options: "i" } },
        { reraRegistrationNumber: { $regex: query, $options: "i" } },
        { headquarters: { $regex: query, $options: "i" } },
        { contactPerson: { $regex: query, $options: "i" } },
        { contactEmail: { $regex: query, $options: "i" } },
        { contactPhone: { $regex: query, $options: "i" } },
      ];
    }

    let sortOptions: Record<string, 1 | -1> = { createdAt: -1 };
    switch (sort) {
      case "name_asc":
        sortOptions = { name: 1 };
        break;
      case "projects_desc":
        sortOptions = { totalProjects: -1 };
        break;
      case "established_asc":
        sortOptions = { establishedYear: 1 };
        break;
      case "established_desc":
        sortOptions = { establishedYear: -1 };
        break;
      case "newest":
      default:
        sortOptions = { createdAt: -1 };
        break;
    }

    const [developers, total] = await Promise.all([
      Developer.find(filter).sort(sortOptions).skip(skip).limit(limit).lean(),
      Developer.countDocuments(filter),
    ]);

    const formattedDevelopers = developers.map((d) => ({
      ...d,
      id: d._id.toString(),
      website: d.websiteUrl || "",
    }));

    const totalPages = Math.ceil(total / limit) || 1;

    return apiSuccess(formattedDevelopers, 200, {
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
    return apiError("Failed to fetch developers", 500, error instanceof Error ? error.message : "Unknown error");
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();
    const body = await request.json();

    // Required fields validation
    if (!body.name || typeof body.name !== "string" || !body.name.trim()) {
      return apiError("Developer commercial name is required", 400);
    }

    if (!body.reraRegistrationNumber || typeof body.reraRegistrationNumber !== "string" || !body.reraRegistrationNumber.trim()) {
      return apiError("Corporate RERA promoter registration number is required", 400);
    }

    if (!body.contactPerson || typeof body.contactPerson !== "string" || !body.contactPerson.trim()) {
      return apiError("Corporate affairs contact person is required", 400);
    }

    if (!body.contactEmail || typeof body.contactEmail !== "string" || !body.contactEmail.trim()) {
      return apiError("Corporate contact email is required", 400);
    }

    const normalizedEmail = body.contactEmail.trim().toLowerCase();
    if (!EMAIL_REGEX.test(normalizedEmail)) {
      return apiError("Please provide a valid corporate email address", 400);
    }

    if (!body.contactPhone || typeof body.contactPhone !== "string" || !body.contactPhone.trim()) {
      return apiError("Corporate direct phone number is required", 400);
    }

    const normalizedName = body.name.trim();
    const normalizedRera = body.reraRegistrationNumber.trim().toUpperCase();

    // Duplicate name check
    const existingName = await Developer.findOne({
      name: { $regex: new RegExp(`^${normalizedName}$`, "i") },
    });
    if (existingName) {
      return apiError("A developer with this commercial name is already registered", 409);
    }

    // Duplicate RERA check
    const existingRera = await Developer.findOne({ reraRegistrationNumber: normalizedRera });
    if (existingRera) {
      return apiError("A developer with this corporate RERA registration number already exists", 409);
    }

    const validStatuses: DeveloperStatus[] = ["VERIFIED", "PENDING"];
    let status: DeveloperStatus = "VERIFIED";
    if (body.status && validStatuses.includes(body.status.toUpperCase())) {
      status = body.status.toUpperCase() as DeveloperStatus;
    }

    const validTiers: DeveloperTier[] = ["ENTERPRISE", "PREMIUM", "STANDARD"];
    let tier: DeveloperTier = "ENTERPRISE";
    if (body.tier && validTiers.includes(body.tier.toUpperCase())) {
      tier = body.tier.toUpperCase() as DeveloperTier;
    }

    const currentYear = new Date().getFullYear();
    const establishedYear = Number(body.establishedYear) || 2000;
    if (establishedYear < 1850 || establishedYear > currentYear) {
      return apiError(`Established year must be between 1850 and ${currentYear}`, 400);
    }

    const developerData = {
      name: normalizedName,
      legalEntityName: body.legalEntityName?.trim() || normalizedName,
      headquarters: body.headquarters?.trim() || "Bengaluru",
      establishedYear,
      totalProjects: Number(body.totalProjects) || 0,
      ongoingProjects: Number(body.ongoingProjects) || 0,
      completedProjects: Number(body.completedProjects) || 0,
      reraRegistrationNumber: normalizedRera,
      contactPerson: body.contactPerson.trim(),
      contactEmail: normalizedEmail,
      contactPhone: body.contactPhone.trim(),
      websiteUrl: body.websiteUrl?.trim() || body.website?.trim() || "",
      status,
      tier,
      isDemo: false,
    };

    const newDeveloper = new Developer(developerData);
    await newDeveloper.save();

    // Audit Log
    await ActivityLog.create({
      actor: {
        id: body.actor?.id || "admin-system",
        name: body.actor?.name || "System Admin",
        role: body.actor?.role || "SUPER_ADMIN",
        email: body.actor?.email || "admin@brick.com",
      },
      action: "CREATE_DEVELOPER",
      entityType: "USER",
      entityId: newDeveloper._id.toString(),
      entityTitle: newDeveloper.name,
      details: `Institutional developer partner onboarded: ${newDeveloper.name} (${newDeveloper.reraRegistrationNumber})`,
      status: "SUCCESS",
      ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
      timestamp: new Date(),
      isDemo: false,
    }).catch(() => {});

    // Notification
    await Notification.create({
      title: "New Developer Partner Onboarded",
      description: `${newDeveloper.name} registered under corporate RERA ${newDeveloper.reraRegistrationNumber}.`,
      category: "SYSTEM",
      type: "info",
      severity: "NORMAL",
      read: false,
      href: `/admin/business/developers/${newDeveloper._id.toString()}`,
      isDemo: false,
    }).catch(() => {});

    const responseData = {
      ...newDeveloper.toObject(),
      id: newDeveloper._id.toString(),
      website: newDeveloper.websiteUrl || "",
    };

    return apiSuccess(responseData, 201, { message: "Developer partner onboarded successfully" });
  } catch (error) {
    return apiError("Failed to onboard developer", 500, error instanceof Error ? error.message : "Unknown error");
  }
}
