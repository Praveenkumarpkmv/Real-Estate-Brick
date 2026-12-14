import mongoose, { Schema, Document, Model } from "mongoose";

export type AgentStatus = "VERIFIED" | "PENDING_VERIFICATION" | "SUSPENDED";

export interface IAgent extends Document {
  name: string;
  email: string;
  phone: string;
  agencyName: string;
  licenseNumber: string;
  operatingCities: string[];
  city: string;
  specialization: string[];
  rating: number;
  status: AgentStatus;
  activeListingsCount: number;
  closedDealsCount: number;
  userId?: mongoose.Types.ObjectId;
  isDemo: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const AgentSchema = new Schema<IAgent>(
  {
    name: {
      type: String,
      required: [true, "Agent name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Agent corporate email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email address"],
    },
    phone: {
      type: String,
      required: [true, "Agent direct phone number is required"],
      trim: true,
      index: true,
    },
    agencyName: {
      type: String,
      default: "Independent Premium Broker",
      trim: true,
    },
    licenseNumber: {
      type: String,
      required: [true, "RERA broker license registration number is required"],
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    operatingCities: [
      {
        type: String,
        trim: true,
      },
    ],
    city: {
      type: String,
      default: "Bengaluru",
      trim: true,
      index: true,
    },
    specialization: [
      {
        type: String,
        trim: true,
      },
    ],
    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: 4.8,
    },
    status: {
      type: String,
      enum: ["VERIFIED", "PENDING_VERIFICATION", "SUSPENDED"],
      default: "VERIFIED",
      index: true,
    },
    activeListingsCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    closedDealsCount: {
      type: Number,
      default: 0,
      min: 0,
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

AgentSchema.index({ city: 1, status: 1 });

export const Agent: Model<IAgent> =
  mongoose.models.Agent || mongoose.model<IAgent>("Agent", AgentSchema);

export default Agent;
