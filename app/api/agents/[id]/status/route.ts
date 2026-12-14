import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Agent, AgentStatus } from "@/models/Agent";
import { ActivityLog } from "@/models/ActivityLog";
import { apiSuccess, apiError } from "@/lib/api-response";

interface RouteContext {
  params: Promise<{ id: string }>;
}

async function resolveAgent(id: string) {
  const isObjectId = mongoose.Types.ObjectId.isValid(id) && id.length === 24;

  let agent = null;
  if (isObjectId) {
    agent = await Agent.findById(id);
  }

  if (!agent) {
    agent = await Agent.findOne({
      $or: [
        { licenseNumber: id.toUpperCase().trim() },
        { licenseNumber: id.trim() },
        { email: id.toLowerCase().trim() },
      ],
    });
  }

  return agent;
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    await connectToDatabase();
    const { id } = await context.params;

    if (!id) {
      return apiError("Agent ID or license number is required", 400);
    }

    const agent = await resolveAgent(id);

    if (!agent) {
      return apiError("Agent not found", 404);
    }

    let targetStatus: AgentStatus;
    let actor = {
      id: "admin-system",
      name: "System Admin",
      role: "SUPER_ADMIN",
      email: "admin@brick.com",
    };

    try {
      const body = await request.json();
      if (body.status) {
        const validStatuses: AgentStatus[] = ["VERIFIED", "PENDING_VERIFICATION", "SUSPENDED"];
        const uppercaseStatus = body.status.toUpperCase();
        if (!validStatuses.includes(uppercaseStatus)) {
          return apiError(
            `Invalid status '${body.status}'. Must be one of: ${validStatuses.join(", ")}`,
            400
          );
        }
        targetStatus = uppercaseStatus as AgentStatus;
      } else {
        // Toggle VERIFIED <-> SUSPENDED
        targetStatus = agent.status === "VERIFIED" ? "SUSPENDED" : "VERIFIED";
      }

      if (body.actor) {
        actor = { ...actor, ...body.actor };
      } else if (body.adminName) {
        actor.name = body.adminName;
        if (body.adminRole) actor.role = body.adminRole;
        if (body.adminEmail) actor.email = body.adminEmail;
      }
    } catch {
      targetStatus = agent.status === "VERIFIED" ? "SUSPENDED" : "VERIFIED";
    }

    const previousStatus = agent.status;
    agent.status = targetStatus;
    agent.updatedAt = new Date();
    await agent.save();

    // Audit Log
    await ActivityLog.create({
      actor,
      action: "UPDATE_AGENT_STATUS",
      entityType: "USER",
      entityId: agent._id.toString(),
      entityTitle: agent.name,
      details: `Broker ${agent.name} (${agent.licenseNumber}) status transitioned from ${previousStatus} to ${targetStatus}`,
      status: "SUCCESS",
      ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
      timestamp: new Date(),
      isDemo: agent.isDemo,
    }).catch(() => {});

    const responseData = {
      ...agent.toObject(),
      id: agent._id.toString(),
      joinedAt: new Date(agent.createdAt).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
    };

    return apiSuccess(responseData, 200, {
      message: `Agent verification status updated to ${targetStatus}`,
    });
  } catch (error) {
    return apiError("Failed to update agent status", 500, error instanceof Error ? error.message : "Unknown error");
  }
}
