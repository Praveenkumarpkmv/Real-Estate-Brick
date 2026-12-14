import mongoose, { Schema, Document, Model } from "mongoose";

export type ProjectStatus =
  | "New Launch"
  | "Under Construction"
  | "Ready to Move"
  | "Completed"
  | "On Hold";

export type ProjectCategory =
  | "Residential Luxury"
  | "Commercial Tech Park"
  | "Integrated Township"
  | "Gated Enclave"
  | "Mixed Use"
  | "Plotted Development";

export interface IProjectLocation {
  locality: string;
  city: string;
  state: string;
  address?: string;
}

export interface IProject extends Document {
  code: string;
  name: string;
  slug: string;
  developerId?: mongoose.Types.ObjectId;
  developerName: string;
  location: IProjectLocation;
  category: ProjectCategory;
  status: ProjectStatus;
  startingPrice: string;
  startingPriceValue: number;
  priceRange: string;
  configurations: string;
  totalUnits: number;
  availableUnits: number;
  launchDate: string;
  expectedCompletion: string;
  reraId: string;
  description: string;
  amenities: string[];
  image: string;
  gallery: string[];
  brochureUrl?: string;
  enquiriesCount: number;
  published: boolean;
  featured: boolean;
  isDemo: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ProjectSchema = new Schema<IProject>(
  {
    code: {
      type: String,
      required: [true, "Project code is required"],
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, "Project title is required"],
      trim: true,
      index: true,
    },
    slug: {
      type: String,
      required: [true, "Project slug is required"],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    developerId: {
      type: Schema.Types.ObjectId,
      ref: "Developer",
      index: true,
    },
    developerName: {
      type: String,
      required: [true, "Developer partner name is required"],
      trim: true,
      index: true,
    },
    location: {
      locality: { type: String, required: true, trim: true },
      city: { type: String, required: true, trim: true, index: true },
      state: { type: String, default: "Karnataka", trim: true },
      address: { type: String, default: "" },
    },
    category: {
      type: String,
      required: [true, "Development category is required"],
      enum: [
        "Residential Luxury",
        "Commercial Tech Park",
        "Integrated Township",
        "Gated Enclave",
        "Mixed Use",
        "Plotted Development",
      ],
      index: true,
    },
    status: {
      type: String,
      required: [true, "Development construction status is required"],
      enum: ["New Launch", "Under Construction", "Ready to Move", "Completed", "On Hold"],
      index: true,
    },
    startingPrice: {
      type: String,
      required: [true, "Formatted starting price is required"],
    },
    startingPriceValue: {
      type: Number,
      required: [true, "Numerical starting price value is required"],
      min: 0,
      index: true,
    },
    priceRange: {
      type: String,
      default: "",
    },
    configurations: {
      type: String,
      default: "2, 3 & 4 BHK",
    },
    totalUnits: {
      type: Number,
      required: [true, "Total planned units count is required"],
      min: 1,
    },
    availableUnits: {
      type: Number,
      required: [true, "Available inventory count is required"],
      min: 0,
    },
    launchDate: {
      type: String,
    },
    expectedCompletion: {
      type: String,
    },
    reraId: {
      type: String,
      required: [true, "Project RERA registration number is required"],
      trim: true,
      index: true,
    },
    description: {
      type: String,
      required: [true, "Project description narrative is required"],
    },
    amenities: [
      {
        type: String,
        trim: true,
      },
    ],
    image: {
      type: String,
      required: [true, "Main showcase render is required"],
    },
    gallery: [
      {
        type: String,
      },
    ],
    brochureUrl: {
      type: String,
      trim: true,
    },
    enquiriesCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    published: {
      type: Boolean,
      default: true,
      index: true,
    },
    featured: {
      type: Boolean,
      default: false,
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

ProjectSchema.index({ "location.city": 1, category: 1, status: 1, published: 1 });
ProjectSchema.index({ startingPriceValue: 1, published: 1 });

export const Project: Model<IProject> =
  mongoose.models.Project || mongoose.model<IProject>("Project", ProjectSchema);

export default Project;
