import mongoose, { Schema, Document, Model } from "mongoose";

export type PropertyCategory =
  | "Apartment"
  | "Villa"
  | "Commercial"
  | "Plots"
  | "Independent House"
  | "Office";

export type PropertyListingPurpose = "Buy" | "Rent";

export type ApprovalStatus =
  | "PENDING"
  | "UNDER_REVIEW"
  | "APPROVED"
  | "REJECTED"
  | "NEEDS_CORRECTION";

export type PropertyLifeStatus =
  | "Active"
  | "Draft"
  | "Archived"
  | "Sold"
  | "Rented";

export interface IPropertyLocation {
  address: string;
  locality: string;
  city: string;
  state: string;
  pincode: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
}

export interface IPropertySpecifications {
  bhk?: number;
  bedrooms?: number;
  bathrooms?: number;
  balconies?: number;
  carpetAreaSqFt: number;
  superBuiltUpAreaSqFt?: number;
  furnishing: "Unfurnished" | "Semi-Furnished" | "Fully Furnished";
  floor?: string;
  totalFloors?: string;
  facing?: "North" | "South" | "East" | "West" | "North-East" | "North-West" | "South-East" | "South-West";
  parking?: string;
  possessionDate?: string;
  ageOfPropertyYears?: number;
}

export interface IPropertyPricingDetails {
  maintenancePerMonth?: number;
  securityDeposit?: number;
  bookingAmount?: number;
  isNegotiable: boolean;
}

export interface IPropertyVerification {
  reraId?: string;
  isReraApproved: boolean;
  documentsSubmitted: string[];
  encumbranceChecked: boolean;
  legalClearanceCertificate: boolean;
  verificationNotes?: string;
}

export interface IPropertyOwnerInfo {
  name: string;
  email: string;
  phone: string;
  type: "Individual Owner" | "Builder" | "Channel Partner" | "NRI Investor" | "Family Office";
}

export interface IProperty extends Document {
  code: string;
  title: string;
  slug: string;
  category: PropertyCategory;
  purpose: PropertyListingPurpose;
  price: number;
  formattedPrice: string;
  pricePerSqFt?: number;
  location: IPropertyLocation;
  specifications: IPropertySpecifications;
  pricingDetails: IPropertyPricingDetails;
  amenities: string[];
  description: string;
  primaryImage: string;
  images: string[];
  verification: IPropertyVerification;
  ownerId?: mongoose.Types.ObjectId;
  owner: IPropertyOwnerInfo;
  assignedAgentId?: mongoose.Types.ObjectId;
  assignedAgent?: {
    id: string;
    name: string;
    phone: string;
    email: string;
  };
  approvalStatus: ApprovalStatus;
  rejectionReason?: string;
  correctionNotes?: string;
  lifeStatus: PropertyLifeStatus;
  viewsCount: number;
  enquiriesCount: number;
  featured: boolean;
  verified: boolean;
  has3DModel?: boolean;
  model3D?: {
    has3DWalkthrough?: boolean;
    modelUrl?: string;
    interiorModelUrl?: string;
    previewImage?: string;
    initialRoomId?: string;
    floors?: Array<{ id: string; name: string; level: number; height: number }>;
    rooms?: Array<{
      id: string;
      name: string;
      floorId: string;
      position: [number, number, number];
      rotationY?: number;
      description?: string;
      dimensions?: string;
      hotspots?: Array<{
        id: string;
        name: string;
        targetRoomId: string;
        position: [number, number, number];
        label?: string;
      }>;
    }>;
  };
  isDemo: boolean;
  submittedAt: Date;
  reviewedBy?: string;
  reviewedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const PropertySchema = new Schema<IProperty>(
  {
    code: {
      type: String,
      required: [true, "Property identifier code is required"],
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, "Property title is required"],
      trim: true,
    },
    slug: {
      type: String,
      required: [true, "SEO URL slug is required"],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    category: {
      type: String,
      required: [true, "Property classification category is required"],
      enum: ["Apartment", "Villa", "Commercial", "Plots", "Independent House", "Office"],
      index: true,
    },
    purpose: {
      type: String,
      required: [true, "Listing purpose (Buy or Rent) is required"],
      enum: ["Buy", "Rent"],
      index: true,
    },
    price: {
      type: Number,
      required: [true, "Listing price or rent is required"],
      min: [0, "Price must be greater than zero"],
      index: true,
    },
    formattedPrice: {
      type: String,
      required: [true, "Formatted price representation is required"],
    },
    pricePerSqFt: {
      type: Number,
      min: 0,
    },
    location: {
      address: { type: String, default: "" },
      locality: { type: String, required: true, trim: true, index: true },
      city: { type: String, required: true, trim: true, index: true },
      state: { type: String, default: "Karnataka", trim: true },
      pincode: { type: String, trim: true },
      coordinates: {
        lat: Number,
        lng: Number,
      },
    },
    specifications: {
      bhk: { type: Number, min: 0, index: true },
      bedrooms: { type: Number, min: 0 },
      bathrooms: { type: Number, min: 0 },
      balconies: { type: Number, default: 0 },
      carpetAreaSqFt: { type: Number, required: true, min: 0 },
      superBuiltUpAreaSqFt: { type: Number, min: 0 },
      furnishing: {
        type: String,
        enum: ["Unfurnished", "Semi-Furnished", "Fully Furnished"],
        default: "Semi-Furnished",
      },
      floor: { type: String },
      totalFloors: { type: String },
      facing: {
        type: String,
        enum: ["North", "South", "East", "West", "North-East", "North-West", "South-East", "South-West"],
      },
      parking: { type: String, default: "1 Covered Bay" },
      possessionDate: { type: String },
      ageOfPropertyYears: { type: Number, default: 0 },
    },
    pricingDetails: {
      maintenancePerMonth: { type: Number, default: 0 },
      securityDeposit: { type: Number, default: 0 },
      bookingAmount: { type: Number, default: 0 },
      isNegotiable: { type: Boolean, default: true },
    },
    amenities: [
      {
        type: String,
        trim: true,
      },
    ],
    description: {
      type: String,
      required: [true, "Property description is required"],
    },
    primaryImage: {
      type: String,
      required: [true, "Primary showcase image is required"],
    },
    images: [
      {
        type: String,
      },
    ],
    verification: {
      reraId: { type: String, trim: true, index: true },
      isReraApproved: { type: Boolean, default: false },
      documentsSubmitted: [{ type: String }],
      encumbranceChecked: { type: Boolean, default: false },
      legalClearanceCertificate: { type: Boolean, default: false },
      verificationNotes: { type: String },
    },
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: "Owner",
      index: true,
    },
    owner: {
      name: { type: String, required: true },
      email: { type: String, required: true },
      phone: { type: String, required: true },
      type: {
        type: String,
        enum: ["Individual Owner", "Builder", "Channel Partner", "NRI Investor", "Family Office"],
        default: "Individual Owner",
      },
    },
    assignedAgentId: {
      type: Schema.Types.ObjectId,
      ref: "Agent",
      index: true,
    },
    assignedAgent: {
      id: String,
      name: String,
      phone: String,
      email: String,
    },
    approvalStatus: {
      type: String,
      enum: ["PENDING", "UNDER_REVIEW", "APPROVED", "REJECTED", "NEEDS_CORRECTION"],
      default: "PENDING",
      index: true,
    },
    rejectionReason: {
      type: String,
    },
    correctionNotes: {
      type: String,
    },
    lifeStatus: {
      type: String,
      enum: ["Active", "Draft", "Archived", "Sold", "Rented"],
      default: "Draft",
      index: true,
    },
    viewsCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    enquiriesCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    featured: {
      type: Boolean,
      default: false,
      index: true,
    },
    verified: {
      type: Boolean,
      default: false,
      index: true,
    },
    has3DModel: {
      type: Boolean,
      default: false,
      index: true,
    },
    model3D: {
      has3DWalkthrough: { type: Boolean, default: false },
      modelUrl: { type: String, default: "" },
      interiorModelUrl: { type: String, default: "" },
      previewImage: { type: String, default: "" },
      initialRoomId: { type: String, default: "" },
      floors: [
        {
          id: String,
          name: String,
          level: Number,
          height: Number,
        },
      ],
      rooms: [
        {
          id: String,
          name: String,
          floorId: String,
          position: [Number],
          rotationY: Number,
          description: String,
          dimensions: String,
          hotspots: [
            {
              id: String,
              name: String,
              targetRoomId: String,
              position: [Number],
              label: String,
            },
          ],
        },
      ],
    },
    isDemo: {
      type: Boolean,
      default: false,
      index: true,
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
    reviewedBy: {
      type: String,
    },
    reviewedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for marketplace queries & sorting
PropertySchema.index({ purpose: 1, category: 1, "location.city": 1, lifeStatus: 1, approvalStatus: 1 });
PropertySchema.index({ price: 1, purpose: 1 });
PropertySchema.index({ "specifications.bhk": 1, purpose: 1 });
PropertySchema.index({ featured: 1, lifeStatus: 1, approvalStatus: 1 });

export const Property: Model<IProperty> =
  mongoose.models.Property || mongoose.model<IProperty>("Property", PropertySchema);

export default Property;
