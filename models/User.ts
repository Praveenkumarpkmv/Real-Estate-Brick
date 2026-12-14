import mongoose, { Schema, Document, Model } from "mongoose";

export type UserRole =
  | "SUPER_ADMIN"
  | "PROPERTY_MANAGER"
  | "SALES_LEAD"
  | "COMPLIANCE_OFFICER"
  | "AGENT"
  | "OWNER"
  | "CUSTOMER";

export type UserStatus = "ACTIVE" | "INACTIVE" | "SUSPENDED";

export interface IUser extends Document {
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  department?: string;
  avatar?: string;
  status: UserStatus;
  lastLogin?: Date;
  passwordHash?: string;
  isDemo: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, "User full name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email address is required"],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email address"],
    },
    phone: {
      type: String,
      required: [true, "Contact phone number is required"],
      trim: true,
    },
    role: {
      type: String,
      enum: [
        "SUPER_ADMIN",
        "PROPERTY_MANAGER",
        "SALES_LEAD",
        "COMPLIANCE_OFFICER",
        "AGENT",
        "OWNER",
        "CUSTOMER",
      ],
      default: "CUSTOMER",
      index: true,
    },
    department: {
      type: String,
      default: "Executive Management",
      trim: true,
    },
    avatar: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      enum: ["ACTIVE", "INACTIVE", "SUSPENDED"],
      default: "ACTIVE",
      index: true,
    },
    lastLogin: {
      type: Date,
    },
    passwordHash: {
      type: String,
      select: false,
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

UserSchema.index({ role: 1, status: 1 });

export const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", UserSchema);

export default User;
