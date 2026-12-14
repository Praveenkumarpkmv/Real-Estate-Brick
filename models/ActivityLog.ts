import mongoose, { Schema, Document, Model } from "mongoose";

export type ActivityEntityType =
  | "PROPERTY"
  | "PROJECT"
  | "ENQUIRY"
  | "USER"
  | "SETTING"
  | "SETTINGS"
  | "APPROVAL"
  | "CUSTOMER"
  | "AUTH";

export type ActivityStatus = "SUCCESS" | "WARNING" | "FAILURE";

export interface IActivityActor {
  id: string;
  name: string;
  role: string;
  email: string;
}

export interface IActivityLog extends Document {
  actor: IActivityActor;
  action: string;
  entityType: ActivityEntityType;
  entityId: string;
  entityTitle: string;
  details: string;
  status: ActivityStatus;
  ipAddress: string;
  timestamp: Date;
  isDemo: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ActivityLogSchema = new Schema<IActivityLog>(
  {
    actor: {
      id: { type: String, required: true },
      name: { type: String, required: true },
      role: { type: String, required: true },
      email: { type: String, required: true },
    },
    action: {
      type: String,
      required: [true, "Action identifier is required"],
      uppercase: true,
      trim: true,
      index: true,
    },
    entityType: {
      type: String,
      enum: [
        "PROPERTY",
        "PROJECT",
        "ENQUIRY",
        "USER",
        "SETTING",
        "SETTINGS",
        "APPROVAL",
        "CUSTOMER",
        "AUTH",
      ],
      required: true,
      index: true,
    },
    entityId: {
      type: String,
      required: [true, "Target entity ID is required"],
      index: true,
    },
    entityTitle: {
      type: String,
      required: [true, "Target entity title is required"],
    },
    details: {
      type: String,
      required: [true, "Activity description details are required"],
    },
    status: {
      type: String,
      enum: ["SUCCESS", "WARNING", "FAILURE"],
      default: "SUCCESS",
    },
    ipAddress: {
      type: String,
      default: "127.0.0.1",
    },
    timestamp: {
      type: Date,
      default: Date.now,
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

// Append-only enforcement: Prevent mutating or deleting audit logs
ActivityLogSchema.pre(["updateOne", "updateMany", "findOneAndUpdate"], function () {
  throw new Error("Security Violation: ActivityLogs are append-only audit records and cannot be modified.");
});

ActivityLogSchema.pre(["deleteOne", "deleteMany", "findOneAndDelete"], function () {
  throw new Error("Security Violation: ActivityLogs are immutable regulatory audit trails and cannot be deleted.");
});

ActivityLogSchema.index({ entityType: 1, entityId: 1, timestamp: -1 });
ActivityLogSchema.index({ "actor.id": 1, timestamp: -1 });

export const ActivityLog: Model<IActivityLog> =
  mongoose.models.ActivityLog || mongoose.model<IActivityLog>("ActivityLog", ActivityLogSchema);

export default ActivityLog;
