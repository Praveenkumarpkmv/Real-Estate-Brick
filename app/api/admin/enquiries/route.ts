import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Enquiry } from "@/models/Enquiry";
import { ActivityLog } from "@/models/ActivityLog";

export async function GET() {
  try {
    await connectToDatabase();
    const enquiries = await Enquiry.find().sort({ createdAt: -1 }).lean();

    const formatted = enquiries.map((e) => ({
      ...e,
      id: e._id.toString(),
    }));

    return NextResponse.json({
      enquiries: formatted,
      total: formatted.length,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch admin enquiries", details: String(error) },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await connectToDatabase();
    const body = await request.json();
    const { enquiryId, status, priority, newNote, author } = body;

    if (!enquiryId) {
      return NextResponse.json({ error: "enquiryId is required" }, { status: 400 });
    }

    const isObjectId = mongoose.Types.ObjectId.isValid(enquiryId) && enquiryId.length === 24;
    let enq = null;

    if (isObjectId) {
      enq = await Enquiry.findById(enquiryId);
    }
    if (!enq) {
      enq = await Enquiry.findOne({ referenceNumber: enquiryId.toUpperCase().trim() });
    }

    if (!enq) {
      return NextResponse.json({ error: "Enquiry not found" }, { status: 404 });
    }

    if (status) {
      enq.status = status;
    }
    if (priority) {
      enq.priority = priority;
    }
    if (newNote && typeof newNote === "string" && newNote.trim()) {
      enq.notes.unshift({
        author: author || "Agent",
        note: newNote.trim(),
        timestamp: new Date(),
      });
    }
    enq.updatedAt = new Date();
    await enq.save();

    await ActivityLog.create({
      actor: {
        id: "admin-system",
        name: author || "System Admin",
        role: "SALES_LEAD",
        email: "admin@brick.com",
      },
      action: "UPDATE_ENQUIRY",
      entityType: "ENQUIRY",
      entityId: enq.referenceNumber,
      entityTitle: `${enq.customerName} - ${enq.referenceNumber}`,
      details: `Updated enquiry status/priority from admin panel`,
      status: "SUCCESS",
      ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
      timestamp: new Date(),
      isDemo: enq.isDemo,
    }).catch(() => {});

    return NextResponse.json({
      success: true,
      enquiry: {
        ...enq.toObject(),
        id: enq._id.toString(),
      },
      message: "Enquiry updated successfully",
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to update enquiry", details: String(error) },
      { status: 500 }
    );
  }
}
