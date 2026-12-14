import { Property, PropertyType, PropertyPurpose, FurnishingStatus, CityName, Model3DConfig } from "../types/property";
import { Project, ProjectStatus, ProjectType } from "../types/project";

export interface ApiPropertyRecord {
  id?: string;
  _id?: string;
  code?: string;
  title?: string;
  slug?: string;
  price?: number;
  formattedPrice?: string;
  pricePerSqFt?: number;
  purpose?: string;
  category?: string;
  location?: {
    address?: string;
    locality?: string;
    city?: string;
    state?: string;
    pincode?: string;
  };
  specifications?: {
    bhk?: number;
    bedrooms?: number;
    bathrooms?: number;
    carpetAreaSqFt?: number;
    superBuiltUpAreaSqFt?: number;
    furnishing?: string;
    facing?: string;
    floorNumber?: string;
  };
  pricingDetails?: {
    securityDeposit?: number;
    maintenanceCharges?: number;
    isNegotiable?: boolean;
  };
  verification?: {
    reraRegistrationNumber?: string;
  };
  sampleReraRef?: string;
  sampleMetricNote?: string;
  possession?: string;
  primaryImage?: string;
  image?: string;
  images?: string[];
  tag?: string;
  featured?: boolean;
  verified?: boolean;
  description?: string;
  amenities?: string[];
  has3DModel?: boolean;
  model3D?: Model3DConfig;
}

export function mapApiPropertyToFrontend(apiProp: ApiPropertyRecord): Property {
  const normPurpose: PropertyPurpose =
    apiProp.purpose === "Rent" || apiProp.purpose === "RENT" ? "Rent" : "Buy";

  const normType: PropertyType =
    (apiProp.category as PropertyType) || "Apartment";

  const normCity: CityName =
    (apiProp.location?.city as CityName) || "Bengaluru";

  return {
    id: String(apiProp.id || apiProp._id || apiProp.code),
    code: apiProp.code || String(apiProp._id || ""),
    title: apiProp.title || "Exclusive Real Estate Property",
    slug: apiProp.slug || apiProp.code || String(apiProp._id || ""),
    price: typeof apiProp.price === "number" ? apiProp.price : 0,
    securityDeposit: apiProp.pricingDetails?.securityDeposit,
    maintenance: apiProp.pricingDetails?.maintenanceCharges,
    purpose: normPurpose,
    type: normType,
    city: normCity,
    location:
      apiProp.location?.address ||
      `${apiProp.location?.locality || ""}, ${apiProp.location?.city || "Bengaluru"}`.replace(/^,\s*/, ""),
    locality: apiProp.location?.locality || apiProp.location?.city || "Bengaluru",
    beds: apiProp.specifications?.bedrooms || apiProp.specifications?.bhk || 2,
    baths: apiProp.specifications?.bathrooms || 2,
    areaSqFt:
      apiProp.specifications?.carpetAreaSqFt ||
      apiProp.specifications?.superBuiltUpAreaSqFt ||
      1200,
    furnishing: (apiProp.specifications?.furnishing as FurnishingStatus) || "Semi-Furnished",
    possession: apiProp.possession || "Ready to Move",
    sampleReraRef:
      apiProp.verification?.reraRegistrationNumber ||
      apiProp.sampleReraRef ||
      "RERA Approved",
    sampleMetricNote: apiProp.sampleMetricNote || "Verified Title",
    image:
      apiProp.primaryImage ||
      apiProp.image ||
      (Array.isArray(apiProp.images) && apiProp.images.length > 0 ? apiProp.images[0] : "") ||
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80",
    gallery: Array.isArray(apiProp.images) && apiProp.images.length > 0
      ? apiProp.images
      : apiProp.image
      ? [apiProp.image]
      : ["https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80"],
    tag: apiProp.tag || (apiProp.featured ? "Featured" : "Verified"),
    featured: Boolean(apiProp.featured),
    verified: Boolean(apiProp.verified !== false),
    description: apiProp.description || "",
    amenities: Array.isArray(apiProp.amenities) ? apiProp.amenities : [],
    has3DModel: Boolean(apiProp.has3DModel),
    model3D: apiProp.model3D,
  };
}

export interface ApiProjectRecord {
  id?: string;
  _id?: string;
  code?: string;
  name?: string;
  slug?: string;
  developerName?: string;
  developer?: string;
  location?: {
    address?: string;
    locality?: string;
    city?: string;
    state?: string;
    pincode?: string;
  };
  status?: string;
  category?: string;
  startingPrice?: string;
  startingPriceValue?: number;
  priceRange?: string;
  configurations?: string;
  totalUnits?: number;
  expectedCompletion?: string;
  image?: string;
  gallery?: string[];
  amenities?: string[];
  description?: string;
  reraId?: string;
  featured?: boolean;
}

export function mapApiProjectToFrontend(apiProj: ApiProjectRecord): Project {
  return {
    id: String(apiProj.id || apiProj._id || apiProj.code),
    name: apiProj.name || "Master-Planned Development",
    slug: apiProj.slug || apiProj.code || String(apiProj._id || ""),
    developer: apiProj.developerName || apiProj.developer || "Premier Developer",
    location:
      apiProj.location?.address ||
      `${apiProj.location?.locality || ""}, ${apiProj.location?.city || "Bengaluru"}`.replace(/^,\s*/, ""),
    city: apiProj.location?.city || "Bengaluru",
    status: (apiProj.status as ProjectStatus) || "Under Construction",
    type: (apiProj.category as ProjectType) || "Residential",
    priceStarting: apiProj.startingPrice || apiProj.priceRange || "Price on Request",
    priceNumber: typeof apiProj.startingPriceValue === "number" ? apiProj.startingPriceValue : 10000000,
    configurations: apiProj.configurations || "2, 3 & 4 BHK",
    unitsCount: `${apiProj.totalUnits || 120}+ Units`,
    completionYear: apiProj.expectedCompletion || "2027",
    image:
      apiProj.image ||
      (Array.isArray(apiProj.gallery) && apiProj.gallery.length > 0 ? apiProj.gallery[0] : "") ||
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80",
    highlights: Array.isArray(apiProj.amenities) && apiProj.amenities.length > 0
      ? apiProj.amenities
      : ["RERA Registered", "Prime Location"],
    description: apiProj.description || "",
    sampleReraRef: apiProj.reraId || "RERA Approved",
    featured: Boolean(apiProj.featured),
  };
}
