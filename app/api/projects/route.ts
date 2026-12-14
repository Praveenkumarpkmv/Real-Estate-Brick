import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Project, ProjectCategory, ProjectStatus } from "@/models/Project";
import { Developer } from "@/models/Developer";
import { ActivityLog } from "@/models/ActivityLog";
import { Notification } from "@/models/Notification";
import { apiSuccess, apiError, parsePaginationParams } from "@/lib/api-response";
import { SAMPLE_PROJECTS } from "@/data/projects";

function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "")
    .replace(/--+/g, "-")
    .replace(/^-+/, "")
    .replace(/-+$/, "");
}

function formatProjectStartingPrice(price: number): string {
  if (price >= 10000000) {
    const cr = price / 10000000;
    return `₹${cr % 1 === 0 ? cr.toFixed(0) : cr.toFixed(2)} Cr onwards`;
  }
  const lk = price / 100000;
  return `₹${lk % 1 === 0 ? lk.toFixed(0) : lk.toFixed(1)} Lakhs onwards`;
}

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(request.url);

    const { page, limit, skip } = parsePaginationParams(searchParams, 12);
    const category = searchParams.get("category");
    const status = searchParams.get("status");
    const city = searchParams.get("city");
    const locality = searchParams.get("locality");
    const developerId = searchParams.get("developerId");
    const developerName = searchParams.get("developerName");
    const featured = searchParams.get("featured");
    const published = searchParams.get("published");
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");
    const query = searchParams.get("q") || searchParams.get("search");
    const sort = searchParams.get("sort") || "newest";
    const all = searchParams.get("all") === "true";

    const filter: Record<string, unknown> = {};

    // Default to published projects unless all=true or admin explicitly queries published state
    if (!all && !published) {
      filter.published = true;
    } else if (published !== null && published !== undefined && published !== "All") {
      filter.published = published === "true";
    }

    if (category && category !== "All") {
      filter.category = category;
    }

    if (status && status !== "All") {
      filter.status = status;
    }

    if (city && city !== "All") {
      filter["location.city"] = { $regex: new RegExp(`^${city}$`, "i") };
    }

    if (locality) {
      filter["location.locality"] = { $regex: locality, $options: "i" };
    }

    if (developerId && mongoose.Types.ObjectId.isValid(developerId)) {
      filter.developerId = new mongoose.Types.ObjectId(developerId);
    } else if (developerName && developerName !== "All") {
      filter.developerName = { $regex: developerName, $options: "i" };
    }

    if (featured === "true") {
      filter.featured = true;
    }

    if (minPrice || maxPrice) {
      const priceFilter: Record<string, number> = {};
      if (minPrice) priceFilter.$gte = Number(minPrice);
      if (maxPrice) priceFilter.$lte = Number(maxPrice);
      filter.startingPriceValue = priceFilter;
    }

    if (query) {
      filter.$or = [
        { name: { $regex: query, $options: "i" } },
        { code: { $regex: query, $options: "i" } },
        { developerName: { $regex: query, $options: "i" } },
        { "location.locality": { $regex: query, $options: "i" } },
        { "location.city": { $regex: query, $options: "i" } },
        { reraId: { $regex: query, $options: "i" } },
        { configurations: { $regex: query, $options: "i" } },
      ];
    }

    let sortOptions: Record<string, 1 | -1> = { createdAt: -1 };
    switch (sort) {
      case "price_asc":
        sortOptions = { startingPriceValue: 1 };
        break;
      case "price_desc":
        sortOptions = { startingPriceValue: -1 };
        break;
      case "units_desc":
        sortOptions = { totalUnits: -1 };
        break;
      case "name_asc":
        sortOptions = { name: 1 };
        break;
      case "newest":
      default:
        sortOptions = { createdAt: -1 };
        break;
    }

    const [projects, total] = await Promise.all([
      Project.find(filter).sort(sortOptions).skip(skip).limit(limit).lean(),
      Project.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(total / limit) || 1;

    return apiSuccess(projects, 200, {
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
    console.warn("MongoDB projects query failed, serving structured fallback:", error instanceof Error ? error.message : error);
    return apiSuccess(SAMPLE_PROJECTS, 200, {
      pagination: {
        page: 1,
        limit: SAMPLE_PROJECTS.length,
        total: SAMPLE_PROJECTS.length,
        totalPages: 1,
        hasNextPage: false,
        hasPrevPage: false,
      },
    });
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();
    const body = await request.json();

    // Required field validation
    if (!body.name || typeof body.name !== "string" || !body.name.trim()) {
      return apiError("Project name is required", 400);
    }

    if (!body.developerName || typeof body.developerName !== "string" || !body.developerName.trim()) {
      return apiError("Developer partner name is required", 400);
    }

    const validCategories: ProjectCategory[] = [
      "Residential Luxury",
      "Commercial Tech Park",
      "Integrated Township",
      "Gated Enclave",
      "Mixed Use",
      "Plotted Development",
    ];
    if (!body.category || !validCategories.includes(body.category)) {
      return apiError(`Invalid project category. Must be one of: ${validCategories.join(", ")}`, 400);
    }

    const validStatuses: ProjectStatus[] = [
      "New Launch",
      "Under Construction",
      "Ready to Move",
      "Completed",
      "On Hold",
    ];
    if (!body.status || !validStatuses.includes(body.status)) {
      return apiError(`Invalid project status. Must be one of: ${validStatuses.join(", ")}`, 400);
    }

    const startingPriceValue = Number(body.startingPriceValue);
    if (isNaN(startingPriceValue) || startingPriceValue <= 0) {
      return apiError("Valid numerical startingPriceValue is required and must be greater than zero", 400);
    }

    const totalUnits = parseInt(body.totalUnits, 10);
    if (isNaN(totalUnits) || totalUnits < 1) {
      return apiError("Total units count must be at least 1", 400);
    }

    const availableUnits = body.availableUnits !== undefined ? parseInt(body.availableUnits, 10) : totalUnits;
    if (isNaN(availableUnits) || availableUnits < 0) {
      return apiError("Available units count cannot be negative", 400);
    }

    if (availableUnits > totalUnits) {
      return apiError(`Available units (${availableUnits}) cannot exceed total units (${totalUnits})`, 400);
    }

    if (!body.reraId || typeof body.reraId !== "string" || !body.reraId.trim()) {
      return apiError("RERA registration ID is mandatory for compliance", 400);
    }

    const city = body.location?.city?.trim() || "Bengaluru";
    const locality = body.location?.locality?.trim() || "Whitefield";

    // Verify developer reference if developerId provided
    let developerIdObj: mongoose.Types.ObjectId | undefined = undefined;
    if (body.developerId && mongoose.Types.ObjectId.isValid(body.developerId)) {
      const existingDev = await Developer.findById(body.developerId);
      if (existingDev) {
        developerIdObj = existingDev._id as mongoose.Types.ObjectId;
      }
    } else {
      // Lookup developer by name
      const matchedDev = await Developer.findOne({ name: { $regex: new RegExp(`^${body.developerName.trim()}$`, "i") } });
      if (matchedDev) {
        developerIdObj = matchedDev._id as mongoose.Types.ObjectId;
      }
    }

    // Auto-generate unique code
    const cityPrefix = city.substring(0, 3).toUpperCase();
    let code = body.code?.trim().toUpperCase();
    if (!code) {
      const randomSuffix = Math.floor(100 + Math.random() * 900);
      code = `GPP-${cityPrefix}-${randomSuffix}`;
      const existingCode = await Project.findOne({ code });
      if (existingCode) {
        code = `GPP-${cityPrefix}-${Date.now().toString().slice(-4)}`;
      }
    }

    // Auto-generate unique slug
    let baseSlug = slugify(body.name);
    if (!baseSlug) baseSlug = `project-${Date.now()}`;
    let slug = baseSlug;
    const existingSlug = await Project.findOne({ slug });
    if (existingSlug) {
      slug = `${baseSlug}-${Math.floor(100 + Math.random() * 900)}`;
    }

    const startingPrice = body.startingPrice?.trim() || formatProjectStartingPrice(startingPriceValue);

    const projectData = {
      code,
      name: body.name.trim(),
      slug,
      developerId: developerIdObj,
      developerName: body.developerName.trim(),
      location: {
        locality,
        city,
        state: body.location?.state?.trim() || "Karnataka",
        address: body.location?.address?.trim() || `${locality}, ${city}`,
      },
      category: body.category as ProjectCategory,
      status: body.status as ProjectStatus,
      startingPrice,
      startingPriceValue,
      priceRange: body.priceRange?.trim() || `${startingPrice} - Multi-tier`,
      configurations: body.configurations?.trim() || "2, 3 & 4 BHK",
      totalUnits,
      availableUnits,
      launchDate: body.launchDate?.trim() || "Q1 2025",
      expectedCompletion: body.expectedCompletion?.trim() || "Q4 2027",
      reraId: body.reraId.trim(),
      description: body.description?.trim() || "Premier master development with world-class architecture and amenities.",
      amenities: Array.isArray(body.amenities) && body.amenities.length > 0
        ? body.amenities
        : ["Clubhouse", "Swimming Pool", "Gymnasium", "Landscaped Gardens", "24/7 Security"],
      image:
        body.image ||
        "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=85",
      gallery: Array.isArray(body.gallery) && body.gallery.length > 0
        ? body.gallery
        : [
            body.image ||
            "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=85",
          ],
      brochureUrl: body.brochureUrl?.trim() || "",
      enquiriesCount: 0,
      published: body.published !== undefined ? Boolean(body.published) : true,
      featured: Boolean(body.featured),
      isDemo: false,
    };

    const newProject = new Project(projectData);
    await newProject.save();

    // Audit Log
    await ActivityLog.create({
      actor: {
        id: body.actor?.id || "admin-system",
        name: body.actor?.name || "System Admin",
        role: body.actor?.role || "SUPER_ADMIN",
        email: body.actor?.email || "admin@brick.com",
      },
      action: "CREATE_PROJECT",
      entityType: "PROJECT",
      entityId: newProject.code,
      entityTitle: newProject.name,
      details: `Master development project ${newProject.code} created for developer ${newProject.developerName} in ${newProject.location.city}`,
      status: "SUCCESS",
      ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
      timestamp: new Date(),
      isDemo: false,
    }).catch(() => {});

    // Notification
    await Notification.create({
      title: "New Development Project",
      description: `${newProject.name} (${newProject.code}) added to Brick master developments.`,
      category: "PROJECT",
      type: "info",
      severity: "NORMAL",
      read: false,
      href: "/admin/projects",
      isDemo: false,
    }).catch(() => {});

    return apiSuccess(newProject, 201, { message: "Project created successfully" });
  } catch (error) {
    return apiError("Failed to create project", 500, error instanceof Error ? error.message : "Unknown error");
  }
}
