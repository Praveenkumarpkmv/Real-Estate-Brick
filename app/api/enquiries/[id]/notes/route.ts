import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Enquiry } from "@/models/Enquiry";
import { ActivityLog } from "@/models/ActivityLog";
import { apiSuccess, apiError } from "@/lib/api-response";

interface RouteContext {
  params: Promise<{ id: string }>;
}

async function resolveEnquiry(id: string) {
  const isObjectId = mongoose.Types.ObjectId.isValid(id) && id.length === 24;

  let enquiry = null;
  if (isObjectId) {
    enquiry = await Enquiry.findById(id);
  }

  if (!enquiry) {
    enquiry = await Enquiry.findOne({
      $or: [
        { referenceNumber: id.toUpperCase().trim() },
        { referenceNumber: id.trim() },
      ],
    });
  }

  return enquiry;
}

export async function POST(request: NextRequest, context: RouteContext) {
  try {
    await connectToDatabase();
    const { id } = await context.params;

    if (!id) {
      return apiError("Enquiry ID or reference number is required", 400);
    }

    const enquiry = await resolveEnquiry(id);

    if (!enquiry) {
      return apiError("Enquiry not found", 404);
    }

    const body = await request.json();
    const { note, author, actor } = body;

    if (!note || typeof note !== "string" || !note.trim()) {
      return apiError("Note content text is required", 400);
    }

    const noteAuthor = author?.trim() || actor?.name || "Client Advisor";
    const newNote = {
      author: noteAuthor,
      note: note.trim(),
      timestamp: new Date(),
    };

    enquiry.notes.unshift(newNote);
    enquiry.updatedAt = new Date();
    await enquiry.save();

    // Audit Log
    await ActivityLog.create({
      actor: {
        id: actor?.id || "admin-system",
        name: actor?.name || noteAuthor,
        role: actor?.role || "SALES_LEAD",
        email: actor?.email || "sales@brick.com",
      },
      action: "ADD_ENQUIRY_NOTE",
      entityType: "ENQUIRY",
      entityId: enquiry.referenceNumber,
      entityTitle: `${enquiry.customerName} - ${enquiry.referenceNumber}`,
      details: `Added advisory note: "${note.trim().substring(0, 100)}${note.trim().length > 100 ? "..." : ""}"`,
      status: "SUCCESS",
      ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
      timestamp: new Date(),
      isDemo: enquiry.isDemo,
    }).catch(() => {});

    return apiSuccess(
      {
        notes: enquiry.notes,
        enquiryId: enquiry._id.toString(),
        referenceNumber: enquiry.referenceNumber,
      },
      201,
      { message: "Advisory note added successfully" }
    );
  } catch (error) {
    return apiError("Failed to add enquiry note", 500, error instanceof Error ? error.message : "Unknown error");
  }
}

export const PATCH = POST;
