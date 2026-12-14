import mongoose, { Schema, Document, Model } from "mongoose";

export type NotificationCategory = "PROPERTY" | "APPROVAL" | "ENQUIRY" | "PROJECT" | "SYSTEM";
export type NotificationType = "info" | "success" | "warning" | "error";
export type NotificationSeverity = "LOW" | "NORMAL" | "WARNING" | "CRITICAL";

export interface INotification extends Document {
  title: string;
  description: string;
  category: NotificationCategory;
  type: NotificationType;
  severity: NotificationSeverity;
  read: boolean;
  href?: string;
  recipientId?: mongoose.Types.ObjectId;
  isDemo: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    title: {
      type: String,
      required: [true, "Notification headline is required"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Notification description is required"],
    },
    category: {
      type: String,
      enum: ["PROPERTY", "APPROVAL", "ENQUIRY", "PROJECT", "SYSTEM"],
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ["info", "success", "warning", "error"],
      default: "info",
    },
    severity: {
      type: String,
      enum: ["LOW", "NORMAL", "WARNING", "CRITICAL"],
      default: "NORMAL",
    },
    read: {
      type: Boolean,
      default: false,
      index: true,
    },
    href: {
      type: String,
      trim: true,
    },
    recipientId: {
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

NotificationSchema.index({ read: 1, createdAt: -1 });

export const Notification: Model<INotification> =
  mongoose.models.Notification || mongoose.model<INotification>("Notification", NotificationSchema);

export default Notification;
