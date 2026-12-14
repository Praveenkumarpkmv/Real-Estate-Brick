import mongoose, { Schema, Document, Model } from "mongoose";

export type DeveloperStatus = "VERIFIED" | "PENDING";
export type DeveloperTier = "ENTERPRISE" | "PREMIUM" | "STANDARD";

export interface IDeveloper extends Document {
  name: string;
  legalEntityName: string;
  headquarters: string;
  establishedYear: number;
  totalProjects: number;
  ongoingProjects: number;
  completedProjects: number;
  reraRegistrationNumber: string;
  contactPerson: string;
  contactEmail: string;
  contactPhone: string;
  websiteUrl?: string;
  status: DeveloperStatus;
  tier: DeveloperTier;
  isDemo: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const DeveloperSchema = new Schema<IDeveloper>(
  {
    name: {
      type: String,
      required: [true, "Developer commercial name is required"],
      unique: true,
      trim: true,
      index: true,
    },
    legalEntityName: {
      type: String,
      required: [true, "Registered corporate legal entity name is required"],
      trim: true,
    },
    headquarters: {
      type: String,
      required: [true, "Headquarters city is required"],
      default: "Bengaluru",
      trim: true,
      index: true,
    },
    establishedYear: {
      type: Number,
      required: [true, "Established year is required"],
      min: 1900,
      max: new Date().getFullYear(),
    },
    totalProjects: {
      type: Number,
      default: 0,
      min: 0,
    },
    ongoingProjects: {
      type: Number,
      default: 0,
      min: 0,
    },
    completedProjects: {
      type: Number,
      default: 0,
      min: 0,
    },
    reraRegistrationNumber: {
      type: String,
      required: [true, "Corporate RERA promoter registration number is required"],
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    contactPerson: {
      type: String,
      required: [true, "Corporate affairs contact person is required"],
      trim: true,
    },
    contactEmail: {
      type: String,
      required: [true, "Contact email is required"],
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email address"],
    },
    contactPhone: {
      type: String,
      required: [true, "Corporate phone number is required"],
      trim: true,
    },
    websiteUrl: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ["VERIFIED", "PENDING"],
      default: "VERIFIED",
      index: true,
    },
    tier: {
      type: String,
      enum: ["ENTERPRISE", "PREMIUM", "STANDARD"],
      default: "ENTERPRISE",
      index: true,
    },
    isDemo: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

DeveloperSchema.index({ headquarters: 1, tier: 1 });

export const Developer: Model<IDeveloper> =
  mongoose.models.Developer || mongoose.model<IDeveloper>("Developer", DeveloperSchema);

export default Developer;
