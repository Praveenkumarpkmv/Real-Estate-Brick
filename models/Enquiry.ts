import mongoose, { Schema, Document, Model } from "mongoose";

export type LeadStatus =
  | "NEW"
  | "CONTACTED"
  | "SITE_VISIT_SCHEDULED"
  | "NEGOTIATION"
  | "CLOSED_WON"
  | "CLOSED_LOST";

export type LeadPriority = "URGENT" | "HIGH" | "MEDIUM" | "LOW";

export type EnquiryType =
  | "Property Purchase"
  | "Rental Lease"
  | "Project Investment"
  | "Site Visit Request"
  | "General Question"
  | "BUY"
  | "RENT"
  | "COMMERCIAL"
  | "PROJECT";

export interface IEnquiryNote {
  author: string;
  note: string;
  timestamp: Date;
}

export interface IEnquiry extends Document {
  referenceNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerId?: mongoose.Types.ObjectId;
  propertyId?: mongoose.Types.ObjectId;
  propertyCode?: string;
  propertyTitle?: string;
  projectId?: mongoose.Types.ObjectId;
  projectName?: string;
  enquiryType: EnquiryType;
  status: LeadStatus;
  priority: LeadPriority;
  budgetRange?: string;
  preferredCity?: string;
  message: string;
  source: "WEB" | "PHONE" | "WALKIN" | "WHATSAPP";
  assignedAgentId?: mongoose.Types.ObjectId;
  assignedAgentName?: string;
  notes: IEnquiryNote[];
  isDemo: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const EnquirySchema = new Schema<IEnquiry>(
  {
    referenceNumber: {
      type: String,
      required: [true, "Enquiry reference number is required"],
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    customerName: {
      type: String,
      required: [true, "Lead client name is required"],
      trim: true,
    },
    customerEmail: {
      type: String,
      required: [true, "Client email address is required"],
      lowercase: true,
      trim: true,
      index: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email address"],
    },
    customerPhone: {
      type: String,
      required: [true, "Client contact phone number is required"],
      trim: true,
      index: true,
    },
    customerId: {
      type: Schema.Types.ObjectId,
      ref: "Customer",
      index: true,
    },
    propertyId: {
      type: Schema.Types.ObjectId,
      ref: "Property",
      index: true,
    },
    propertyCode: {
      type: String,
      trim: true,
    },
    propertyTitle: {
      type: String,
      trim: true,
    },
    projectId: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      index: true,
    },
    projectName: {
      type: String,
      trim: true,
    },
    enquiryType: {
      type: String,
      enum: [
        "Property Purchase",
        "Rental Lease",
        "Project Investment",
        "Site Visit Request",
        "General Question",
        "BUY",
        "RENT",
        "COMMERCIAL",
        "PROJECT",
      ],
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: [
        "NEW",
        "CONTACTED",
        "SITE_VISIT_SCHEDULED",
        "NEGOTIATION",
        "CLOSED_WON",
        "CLOSED_LOST",
      ],
      default: "NEW",
      index: true,
    },
    priority: {
      type: String,
      enum: ["URGENT", "HIGH", "MEDIUM", "LOW"],
      default: "HIGH",
      index: true,
    },
    budgetRange: {
      type: String,
    },
    preferredCity: {
      type: String,
      trim: true,
    },
    message: {
      type: String,
      required: [true, "Enquiry inquiry narrative is required"],
    },
    source: {
      type: String,
      enum: ["WEB", "PHONE", "WALKIN", "WHATSAPP"],
      default: "WEB",
    },
    assignedAgentId: {
      type: Schema.Types.ObjectId,
      ref: "Agent",
      index: true,
    },
    assignedAgentName: {
      type: String,
      trim: true,
    },
    notes: [
      {
        author: { type: String, required: true },
        note: { type: String, required: true },
        timestamp: { type: Date, default: Date.now },
      },
    ],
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

EnquirySchema.index({ status: 1, priority: 1, createdAt: -1 });
EnquirySchema.index({ assignedAgentId: 1, status: 1 });

export const Enquiry: Model<IEnquiry> =
  mongoose.models.Enquiry || mongoose.model<IEnquiry>("Enquiry", EnquirySchema);

export default Enquiry;
