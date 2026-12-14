import mongoose, { Schema, Document, Model } from "mongoose";

export type CustomerType = "BUYER" | "TENANT" | "INVESTOR" | "OWNER" | "Buyer" | "Tenant" | "Investor" | "Owner";
export type CustomerStatus = "ACTIVE" | "INACTIVE" | "VIP";

export interface ICustomer extends Document {
  name: string;
  email: string;
  phone: string;
  city: string;
  customerType: CustomerType;
  status: CustomerStatus;
  userId?: mongoose.Types.ObjectId;
  savedProperties: mongoose.Types.ObjectId[];
  totalEnquiries: number;
  enquiriesCount?: number;
  lastActive?: Date;
  isDemo: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const CustomerSchema = new Schema<ICustomer>(
  {
    name: {
      type: String,
      required: [true, "Customer name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Customer email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email address"],
    },
    phone: {
      type: String,
      required: [true, "Customer phone number is required"],
      trim: true,
      index: true,
    },
    city: {
      type: String,
      required: [true, "Primary city is required"],
      trim: true,
      default: "Bengaluru",
      index: true,
    },
    customerType: {
      type: String,
      enum: ["BUYER", "TENANT", "INVESTOR", "OWNER", "Buyer", "Tenant", "Investor", "Owner"],
      default: "BUYER",
      index: true,
    },
    status: {
      type: String,
      enum: ["ACTIVE", "INACTIVE", "VIP"],
      default: "ACTIVE",
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      index: true,
    },
    savedProperties: [
      {
        type: Schema.Types.ObjectId,
        ref: "Property",
      },
    ],
    totalEnquiries: {
      type: Number,
      default: 0,
      min: 0,
    },
    enquiriesCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    lastActive: {
      type: Date,
      default: Date.now,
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

CustomerSchema.index({ city: 1, customerType: 1, status: 1 });

export const Customer: Model<ICustomer> =
  mongoose.models.Customer || mongoose.model<ICustomer>("Customer", CustomerSchema);

export default Customer;
