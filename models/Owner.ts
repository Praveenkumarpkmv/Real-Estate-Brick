import mongoose, { Schema, Document, Model } from "mongoose";

export type OwnerType =
  | "Individual Owner"
  | "Builder"
  | "Channel Partner"
  | "NRI Investor"
  | "Family Office";

export type OwnerStatus = "ACTIVE" | "INACTIVE";

export interface IOwner extends Document {
  name: string;
  email: string;
  phone: string;
  ownerType: OwnerType;
  city: string;
  propertiesCount: number;
  totalPortfolioValue: string;
  kycVerified: boolean;
  status: OwnerStatus;
  userId?: mongoose.Types.ObjectId;
  isDemo: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const OwnerSchema = new Schema<IOwner>(
  {
    name: {
      type: String,
      required: [true, "Owner name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Owner email is required"],
      lowercase: true,
      trim: true,
      index: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email address"],
    },
    phone: {
      type: String,
      required: [true, "Owner phone number is required"],
      trim: true,
      index: true,
    },
    ownerType: {
      type: String,
      enum: ["Individual Owner", "Builder", "Channel Partner", "NRI Investor", "Family Office"],
      default: "Individual Owner",
      index: true,
    },
    city: {
      type: String,
      required: [true, "City is required"],
      default: "Bengaluru",
      trim: true,
      index: true,
    },
    propertiesCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalPortfolioValue: {
      type: String,
      default: "₹0",
    },
    kycVerified: {
      type: Boolean,
      default: true,
      index: true,
    },
    status: {
      type: String,
      enum: ["ACTIVE", "INACTIVE"],
      default: "ACTIVE",
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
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

OwnerSchema.index({ email: 1, phone: 1 });

export const Owner: Model<IOwner> =
  mongoose.models.Owner || mongoose.model<IOwner>("Owner", OwnerSchema);

export default Owner;
