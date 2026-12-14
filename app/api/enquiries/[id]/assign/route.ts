import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Enquiry } from "@/models/Enquiry";
import { Agent } from "@/models/Agent";
import { ActivityLog } from "@/models/ActivityLog";
import { Notification } from "@/models/Notification";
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

export async function PATCH(request: NextRequest, context: RouteContext) {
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
    const { agentId, notes, assignedBy, actor } = body;

    if (!agentId || !mongoose.Types.ObjectId.isValid(agentId)) {
      return apiError("Valid agent ID (agentId) is required for assignment", 400);
    }

    const agent = await Agent.findById(agentId);
    if (!agent) {
      return apiError("Agent not found in registry", 404);
    }

    if (agent.status === "SUSPENDED") {
      return apiError("Cannot assign leads to a suspended agent", 400);
    }

    const previousAgentName = enquiry.assignedAgentName || "Unassigned";
    enquiry.assignedAgentId = agent._id as mongoose.Types.ObjectId;
    enquiry.assignedAgentName = agent.name;

    const assignmentNote = notes?.trim() || `Lead reassigned from ${previousAgentName} to Senior Advisor ${agent.name}.`;
    enquiry.notes.unshift({
      author: assignedBy || actor?.name || "Sales Lead",
      note: assignmentNote,
      timestamp: new Date(),
    });

    enquiry.updatedAt = new Date();
    await enquiry.save();

    // Audit Log
    await ActivityLog.create({
      actor: {
        id: actor?.id || "admin-system",
        name: actor?.name || "System Admin",
        role: actor?.role || "SALES_LEAD",
        email: actor?.email || "sales@brick.com",
      },
      action: "ASSIGN_ENQUIRY",
      entityType: "ENQUIRY",
      entityId: enquiry.referenceNumber,
      entityTitle: `${enquiry.customerName} - ${enquiry.referenceNumber}`,
      details: `Assigned lead ${enquiry.referenceNumber} to agent ${agent.name} (${agent.email})`,
      status: "SUCCESS",
      ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
      timestamp: new Date(),
      isDemo: enquiry.isDemo,
    }).catch(() => {});

    // Notification
    await Notification.create({
      title: "Lead Assigned",
      description: `${enquiry.customerName} (${enquiry.referenceNumber}) assigned to ${agent.name}.`,
      category: "ENQUIRY",
      type: "info",
      severity: "NORMAL",
      read: false,
      href: `/admin/enquiries`,
      isDemo: enquiry.isDemo,
    }).catch(() => {});

    const responseData = {
      ...enquiry.toObject(),
      id: enquiry._id.toString(),
    };

    return apiSuccess(responseData, 200, {
      message: `Enquiry successfully assigned to ${agent.name}`,
    });
  } catch (error) {
    return apiError("Failed to assign agent to enquiry", 500, error instanceof Error ? error.message : "Unknown error");
  }
}
