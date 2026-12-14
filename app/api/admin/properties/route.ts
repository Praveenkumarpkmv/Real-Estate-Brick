import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Property, PropertyCategory, PropertyListingPurpose } from "@/models/Property";
import { ActivityLog } from "@/models/ActivityLog";
import { formatPrice } from "@/lib/utils";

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

    const purpose = searchParams.get("purpose");
    const category = searchParams.get("category");
    const approvalStatus = searchParams.get("approvalStatus");
    const lifeStatus = searchParams.get("lifeStatus");
    const query = searchParams.get("q")?.toLowerCase();

    const filter: Record<string, unknown> = {};

    if (purpose && purpose !== "All") {
      filter.purpose = purpose;
    }

    if (category && category !== "All") {
      filter.category = category;
    }

    if (approvalStatus && approvalStatus !== "All") {
      filter.approvalStatus = approvalStatus;
    }

    if (lifeStatus && lifeStatus !== "All") {
      filter.lifeStatus = lifeStatus;
    }

    if (query) {
      filter.$or = [
        { title: { $regex: query, $options: "i" } },
        { code: { $regex: query, $options: "i" } },
        { "location.locality": { $regex: query, $options: "i" } },
        { "location.city": { $regex: query, $options: "i" } },
      ];
    }

    const properties = await Property.find(filter).sort({ createdAt: -1 }).lean();

    return NextResponse.json({
      properties,
      total: properties.length,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch admin properties", details: String(error) },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();
    const body = await request.json();

    const city = body.location?.city || "Bengaluru";
    const cityPrefix = city.trim().substring(0, 3).toUpperCase();
    const randomSuffix = Math.floor(100 + Math.random() * 900);
    const code = body.code || `GP-${cityPrefix}-${randomSuffix}`;

    const price = Number(body.price) || 0;
    const purpose: PropertyListingPurpose = body.purpose || "Buy";
    const category: PropertyCategory = body.category || "Apartment";
    const carpetArea = Number(body.specifications?.carpetAreaSqFt) || 1200;

    let baseSlug = slugify(body.title || "property");
    if (!baseSlug) baseSlug = `property-${Date.now()}`;
    const slug = `${baseSlug}-${Math.floor(100 + Math.random() * 900)}`;

    const newProperty = await Property.create({
      code,
      title: body.title || "Untitled Property",
      slug,
      category,
      purpose,
      price,
      formattedPrice: body.formattedPrice || formatPrice(price, purpose),
      pricePerSqFt: carpetArea > 0 ? Math.round(price / carpetArea) : undefined,
      location: {
        address: body.location?.address || "",
        locality: body.location?.locality || "",
        city,
        state: body.location?.state || "Karnataka",
        pincode: body.location?.pincode || "560001",
      },
      specifications: {
        bhk: body.specifications?.bhk || 3,
        bedrooms: body.specifications?.bedrooms || 3,
        bathrooms: body.specifications?.bathrooms || 3,
        balconies: body.specifications?.balconies || 1,
        carpetAreaSqFt: carpetArea,
        superBuiltUpAreaSqFt: Number(body.specifications?.superBuiltUpAreaSqFt) || 1500,
        furnishing: body.specifications?.furnishing || "Semi-Furnished",
        floor: body.specifications?.floor || "1st Floor",
        totalFloors: body.specifications?.totalFloors || "4",
        facing: body.specifications?.facing || "East",
        parking: body.specifications?.parking || "1 Covered",
        possessionDate: body.specifications?.possessionDate || "Immediate",
        ageOfPropertyYears: body.specifications?.ageOfPropertyYears || 0,
      },
      pricingDetails: {
        maintenancePerMonth: body.pricingDetails?.maintenancePerMonth,
        securityDeposit: body.pricingDetails?.securityDeposit,
        bookingAmount: body.pricingDetails?.bookingAmount,
        isNegotiable: Boolean(body.pricingDetails?.isNegotiable),
      },
      amenities: body.amenities || [],
      description: body.description || "",
      images: body.images?.length
        ? body.images
        : ["https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=85"],
      primaryImage: body.primaryImage || "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=85",
      verification: {
        reraId: body.verification?.reraId || "",
        isReraApproved: Boolean(body.verification?.isReraApproved),
        documentsSubmitted: body.verification?.documentsSubmitted || ["Title Deed"],
        encumbranceChecked: Boolean(body.verification?.encumbranceChecked),
        legalClearanceCertificate: Boolean(body.verification?.legalClearanceCertificate),
        verificationNotes: body.verification?.verificationNotes || "",
      },
      owner: {
        name: body.owner?.name || "Brick Client",
        email: body.owner?.email || "client@brick.com",
        phone: body.owner?.phone || "+91 98450 00000",
        type: body.owner?.type || "Individual Owner",
      },
      approvalStatus: body.publishDirectly ? "APPROVED" : "PENDING",
      lifeStatus: body.publishDirectly ? "Active" : "Draft",
      viewsCount: 0,
      enquiriesCount: 0,
      featured: Boolean(body.featured),
      verified: Boolean(body.verification?.isReraApproved),
      isDemo: false,
      submittedAt: new Date(),
    });

    await ActivityLog.create({
      actor: {
        id: "admin-system",
        name: "Administrator",
        role: "SUPER_ADMIN",
        email: "admin@brick.com",
      },
      action: "CREATE_PROPERTY",
      entityType: "PROPERTY",
      entityId: newProperty.code,
      entityTitle: newProperty.title,
      details: `Created property ${newProperty.code} via admin dashboard`,
      status: "SUCCESS",
      ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
      timestamp: new Date(),
      isDemo: false,
    }).catch(() => {});

    return NextResponse.json({
      success: true,
      property: newProperty,
      message: "Property created successfully.",
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create property", details: String(error) },
      { status: 500 }
    );
  }
}
