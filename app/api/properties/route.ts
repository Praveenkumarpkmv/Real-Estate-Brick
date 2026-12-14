import { NextRequest } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import {
  Property,
  PropertyCategory,
  PropertyListingPurpose,
  ApprovalStatus,
  PropertyLifeStatus,
  IPropertySpecifications,
  IPropertyOwnerInfo,
} from "@/models/Property";
import { ActivityLog } from "@/models/ActivityLog";
import { Notification } from "@/models/Notification";
import { apiSuccess, apiError, parsePaginationParams } from "@/lib/api-response";
import { formatPrice } from "@/lib/utils";
import { SAMPLE_PROPERTIES } from "@/data/properties";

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

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(request.url);

    const { page, limit, skip } = parsePaginationParams(searchParams, 12);
    const purpose = searchParams.get("purpose");
    const category = searchParams.get("category");
    const city = searchParams.get("city");
    const locality = searchParams.get("locality");
    const bhk = searchParams.get("bhk");
    const furnishing = searchParams.get("furnishing");
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");
    const featured = searchParams.get("featured");
    const verified = searchParams.get("verified");
    const approvalStatus = searchParams.get("approvalStatus");
    const lifeStatus = searchParams.get("lifeStatus");
    const query = searchParams.get("q") || searchParams.get("search");
    const sort = searchParams.get("sort") || "newest";
    const all = searchParams.get("all") === "true";

    // Build filter query
    const filter: Record<string, unknown> = {};

    // By default, public API only serves approved and active listings unless requested otherwise
    if (!all && !approvalStatus) {
      filter.approvalStatus = "APPROVED";
    } else if (approvalStatus && approvalStatus !== "All") {
      filter.approvalStatus = approvalStatus;
    }

    if (!all && !lifeStatus) {
      filter.lifeStatus = "Active";
    } else if (lifeStatus && lifeStatus !== "All") {
      filter.lifeStatus = lifeStatus;
    }

    if (purpose && purpose !== "All") {
      filter.purpose = purpose;
    }

    if (category && category !== "All") {
      filter.category = category;
    }

    if (city && city !== "All") {
      filter["location.city"] = { $regex: new RegExp(`^${city}$`, "i") };
    }

    if (locality) {
      filter["location.locality"] = { $regex: locality, $options: "i" };
    }

    if (bhk && bhk !== "All") {
      const bhkNum = parseInt(bhk, 10);
      if (!isNaN(bhkNum)) {
        if (bhkNum >= 4) {
          filter["specifications.bhk"] = { $gte: 4 };
        } else {
          filter["specifications.bhk"] = bhkNum;
        }
      }
    }

    if (furnishing && furnishing !== "All") {
      filter["specifications.furnishing"] = furnishing;
    }

    if (minPrice || maxPrice) {
      const priceFilter: Record<string, number> = {};
      if (minPrice) priceFilter.$gte = Number(minPrice);
      if (maxPrice) priceFilter.$lte = Number(maxPrice);
      filter.price = priceFilter;
    }

    if (featured === "true") {
      filter.featured = true;
    }

    if (verified === "true") {
      filter.verified = true;
    }

    if (query) {
      filter.$or = [
        { title: { $regex: query, $options: "i" } },
        { code: { $regex: query, $options: "i" } },
        { "location.locality": { $regex: query, $options: "i" } },
        { "location.city": { $regex: query, $options: "i" } },
        { "location.address": { $regex: query, $options: "i" } },
      ];
    }

    // Determine sort order
    let sortOptions: Record<string, 1 | -1> = { createdAt: -1 };
    switch (sort) {
      case "price_asc":
        sortOptions = { price: 1 };
        break;
      case "price_desc":
        sortOptions = { price: -1 };
        break;
      case "views":
        sortOptions = { viewsCount: -1 };
        break;
      case "area_desc":
        sortOptions = { "specifications.carpetAreaSqFt": -1 };
        break;
      case "newest":
      default:
        sortOptions = { createdAt: -1 };
        break;
    }

    const [properties, total] = await Promise.all([
      Property.find(filter).sort(sortOptions).skip(skip).limit(limit).lean(),
      Property.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(total / limit) || 1;

    return apiSuccess(properties, 200, {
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
    console.warn("MongoDB properties query failed, serving structured fallback:", error instanceof Error ? error.message : error);
    
    // Resilient fallback so the platform never displays a blank catalog
    const { searchParams } = new URL(request.url);
    const purpose = searchParams.get("purpose");
    const category = searchParams.get("category");
    const city = searchParams.get("city");
    
    let fallback = SAMPLE_PROPERTIES.map((p) => ({
      _id: p.id,
      code: p.code,
      title: p.title,
      slug: p.slug,
      price: p.price,
      purpose: p.purpose,
      category: p.type,
      location: {
        address: p.location,
        locality: p.locality,
        city: p.city,
      },
      specifications: {
        bhk: p.beds,
        bedrooms: p.beds,
        bathrooms: p.baths,
        carpetAreaSqFt: p.areaSqFt,
        furnishing: p.furnishing,
      },
      primaryImage: p.image,
      image: p.image,
      images: p.gallery,
      featured: p.featured,
      verified: p.verified,
      possession: p.possession,
      tag: p.tag,
      description: p.description,
      amenities: p.amenities,
    }));

    if (purpose && purpose !== "All") {
      fallback = fallback.filter((p) => p.purpose.toLowerCase() === purpose.toLowerCase());
    }
    if (category && category !== "All") {
      fallback = fallback.filter((p) => p.category.toLowerCase() === category.toLowerCase());
    }
    if (city && city !== "All") {
      fallback = fallback.filter((p) => p.location.city.toLowerCase() === city.toLowerCase());
    }

    return apiSuccess(fallback, 200, {
      pagination: {
        page: 1,
        limit: fallback.length,
        total: fallback.length,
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

    // Required fields validation
    if (!body.title || typeof body.title !== "string" || !body.title.trim()) {
      return apiError("Property title is required", 400);
    }

    const validCategories: PropertyCategory[] = [
      "Apartment",
      "Villa",
      "Commercial",
      "Plots",
      "Independent House",
      "Office",
    ];
    if (!body.category || !validCategories.includes(body.category)) {
      return apiError(`Invalid category. Must be one of: ${validCategories.join(", ")}`, 400);
    }

    const validPurposes: PropertyListingPurpose[] = ["Buy", "Rent"];
    if (!body.purpose || !validPurposes.includes(body.purpose)) {
      return apiError("Invalid purpose. Must be 'Buy' or 'Rent'", 400);
    }

    const price = Number(body.price);
    if (isNaN(price) || price <= 0) {
      return apiError("Valid property price is required and must be greater than zero", 400);
    }

    const carpetArea = Number(body.specifications?.carpetAreaSqFt);
    if (isNaN(carpetArea) || carpetArea <= 0) {
      return apiError("Valid carpet area (carpetAreaSqFt) is required", 400);
    }

    const city = body.location?.city || "Bengaluru";
    const cityPrefix = city.trim().substring(0, 3).toUpperCase();

    // Auto-generate unique code
    let code = body.code?.trim().toUpperCase();
    if (!code) {
      const randomSuffix = Math.floor(100 + Math.random() * 900);
      code = `GP-${cityPrefix}-${randomSuffix}`;
      const existing = await Property.findOne({ code });
      if (existing) {
        code = `GP-${cityPrefix}-${Date.now().toString().slice(-4)}`;
      }
    }

    // Auto-generate unique slug
    let baseSlug = slugify(body.title);
    if (!baseSlug) baseSlug = `property-${Date.now()}`;
    let slug = baseSlug;
    const existingSlug = await Property.findOne({ slug });
    if (existingSlug) {
      slug = `${baseSlug}-${Math.floor(100 + Math.random() * 900)}`;
    }

    const formattedPrice = formatPrice(price, body.purpose);
    const pricePerSqFt = carpetArea > 0 ? Math.round(price / carpetArea) : undefined;

    // Normalize specifications enums
    const validFacings = ["North", "South", "East", "West", "North-East", "North-West", "South-East", "South-West"];
    const rawFacing = String(body.specifications?.facing || "East");
    let resolvedFacing = validFacings.find((f) => f.toLowerCase() === rawFacing.toLowerCase());
    if (!resolvedFacing) {
      if (rawFacing.includes("North-East")) resolvedFacing = "North-East";
      else if (rawFacing.includes("North-West")) resolvedFacing = "North-West";
      else if (rawFacing.includes("South-East")) resolvedFacing = "South-East";
      else if (rawFacing.includes("South-West")) resolvedFacing = "South-West";
      else if (rawFacing.includes("North")) resolvedFacing = "North";
      else if (rawFacing.includes("South")) resolvedFacing = "South";
      else if (rawFacing.includes("West")) resolvedFacing = "West";
      else resolvedFacing = "East";
    }

    const validFurnishings = ["Unfurnished", "Semi-Furnished", "Fully Furnished"];
    const rawFurnishing = String(body.specifications?.furnishing || "Semi-Furnished");
    let resolvedFurnishing = validFurnishings.find((f) => f.toLowerCase() === rawFurnishing.toLowerCase());
    if (!resolvedFurnishing) {
      if (rawFurnishing.includes("Fully")) resolvedFurnishing = "Fully Furnished";
      else if (rawFurnishing.includes("Unfurnished")) resolvedFurnishing = "Unfurnished";
      else resolvedFurnishing = "Semi-Furnished";
    }

    const propertyData = {
      code,
      title: body.title.trim(),
      slug,
      category: body.category,
      purpose: body.purpose,
      price,
      formattedPrice,
      pricePerSqFt,
      location: {
        address: body.location?.address || "",
        locality: body.location?.locality || "",
        city,
        state: body.location?.state || "Karnataka",
        pincode: body.location?.pincode || "560001",
        ...(body.location?.coordinates ? { coordinates: body.location.coordinates } : {}),
      },
      specifications: {
        bhk: body.specifications?.bhk ? Number(body.specifications.bhk) : undefined,
        bedrooms: body.specifications?.bedrooms ? Number(body.specifications.bedrooms) : undefined,
        bathrooms: body.specifications?.bathrooms ? Number(body.specifications.bathrooms) : undefined,
        balconies: body.specifications?.balconies ? Number(body.specifications.balconies) : 0,
        carpetAreaSqFt: carpetArea,
        superBuiltUpAreaSqFt: body.specifications?.superBuiltUpAreaSqFt
          ? Number(body.specifications.superBuiltUpAreaSqFt)
          : undefined,
        furnishing: resolvedFurnishing as "Unfurnished" | "Semi-Furnished" | "Fully Furnished",
        floor: body.specifications?.floor || "1st Floor",
        totalFloors: body.specifications?.totalFloors || "4",
        facing: resolvedFacing as "North" | "South" | "East" | "West" | "North-East" | "North-West" | "South-East" | "South-West",
        parking: body.specifications?.parking || "1 Covered",
        possessionDate: body.specifications?.possessionDate || "Immediate",
        ageOfPropertyYears: body.specifications?.ageOfPropertyYears
          ? Number(body.specifications.ageOfPropertyYears)
          : 0,
      },
      pricingDetails: {
        maintenancePerMonth: body.pricingDetails?.maintenancePerMonth
          ? Number(body.pricingDetails.maintenancePerMonth)
          : undefined,
        securityDeposit: body.pricingDetails?.securityDeposit
          ? Number(body.pricingDetails.securityDeposit)
          : undefined,
        bookingAmount: body.pricingDetails?.bookingAmount
          ? Number(body.pricingDetails.bookingAmount)
          : undefined,
        isNegotiable: Boolean(body.pricingDetails?.isNegotiable ?? true),
      },
      amenities: Array.isArray(body.amenities) ? body.amenities : [],
      description: body.description?.trim() || "High quality real estate mandate in prime location.",
      primaryImage:
        body.primaryImage ||
        "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=85",
      images: Array.isArray(body.images) && body.images.length > 0
        ? body.images
        : ["https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=85"],
      verification: {
        reraId: body.verification?.reraId || "",
        isReraApproved: Boolean(body.verification?.isReraApproved),
        documentsSubmitted: Array.isArray(body.verification?.documentsSubmitted)
          ? body.verification.documentsSubmitted
          : ["Title Deed"],
        encumbranceChecked: Boolean(body.verification?.encumbranceChecked),
        legalClearanceCertificate: Boolean(body.verification?.legalClearanceCertificate),
        verificationNotes: body.verification?.verificationNotes || "",
      },
      owner: {
        name: body.owner?.name || "Brick Client",
        email: body.owner?.email || "client@brick.com",
        phone: body.owner?.phone || "+91 98450 00000",
        type: (body.owner?.type || "Individual Owner") as IPropertyOwnerInfo["type"],
      },
      approvalStatus: (body.publishDirectly ? "APPROVED" : "PENDING") as ApprovalStatus,
      lifeStatus: (body.publishDirectly ? "Active" : "Draft") as PropertyLifeStatus,
      viewsCount: 0,
      enquiriesCount: 0,
      featured: Boolean(body.featured),
      verified: Boolean(body.verification?.isReraApproved),
      isDemo: false,
      submittedAt: new Date(),
    };

    const newProperty = new Property(propertyData);
    await newProperty.save();

    // Audit log
    await ActivityLog.create({
      actor: {
        id: body.actor?.id || "admin-system",
        name: body.actor?.name || "System Admin",
        role: body.actor?.role || "SUPER_ADMIN",
        email: body.actor?.email || "admin@brick.com",
      },
      action: "CREATE_PROPERTY",
      entityType: "PROPERTY",
      entityId: newProperty.code,
      entityTitle: newProperty.title,
      details: `Created property mandate ${newProperty.code} (${newProperty.category} - ${newProperty.location.city})`,
      status: "SUCCESS",
      ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
      timestamp: new Date(),
      isDemo: false,
    }).catch(() => {
      // Non-blocking log failure
    });

    // Notification for managers
    await Notification.create({
      title: "New Property Mandate",
      description: `${newProperty.title} (${newProperty.code}) created and marked as ${newProperty.approvalStatus}.`,
      category: "PROPERTY",
      type: "info",
      severity: "NORMAL",
      read: false,
      href: `/admin/properties`,
      isDemo: false,
    }).catch(() => {
      // Non-blocking notification failure
    });

    return apiSuccess(newProperty, 201, { message: "Property created successfully" });
  } catch (error) {
    return apiError("Failed to create property", 500, error instanceof Error ? error.message : "Unknown error");
  }
}
