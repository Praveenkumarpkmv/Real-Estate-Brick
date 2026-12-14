import mongoose, { Schema, Document, Model } from "mongoose";

export type MessageStatus = "Unread" | "Read" | "Replied" | "Archived";

export interface IMessage extends Document {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: MessageStatus;
  reply?: {
    body: string;
    repliedBy: string;
    repliedAt: Date;
  };
  source: string;
  customerId?: mongoose.Types.ObjectId;
  userId?: mongoose.Types.ObjectId;
  isDemo: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const MessageSchema = new Schema<IMessage>(
  {
    name: {
      type: String,
      required: [true, "Sender name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Sender email is required"],
      lowercase: true,
      trim: true,
      index: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email address"],
    },
    phone: {
      type: String,
      required: [true, "Sender phone number is required"],
      trim: true,
    },
    subject: {
      type: String,
      required: [true, "Inquiry subject line is required"],
      trim: true,
    },
    message: {
      type: String,
      required: [true, "Inquiry message body is required"],
    },
    status: {
      type: String,
      enum: ["Unread", "Read", "Replied", "Archived"],
      default: "Unread",
      index: true,
    },
    reply: {
      body: String,
      repliedBy: String,
      repliedAt: Date,
    },
    source: {
      type: String,
      default: "CONTACT_FORM",
      trim: true,
    },
    customerId: {
      type: Schema.Types.ObjectId,
      ref: "Customer",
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

MessageSchema.index({ status: 1, createdAt: -1 });

export const Message: Model<IMessage> =
  mongoose.models.Message || mongoose.model<IMessage>("Message", MessageSchema);

export default Message;
