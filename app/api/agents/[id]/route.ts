import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Agent, AgentStatus } from "@/models/Agent";
import { Property } from "@/models/Property";
import { Enquiry } from "@/models/Enquiry";
import { ActivityLog } from "@/models/ActivityLog";
import { apiSuccess, apiError } from "@/lib/api-response";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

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

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    await connectToDatabase();
    const { id } = await context.params;

    if (!id) {
      return apiError("Agent ID or license number is required", 400);
    }

    const agent = await resolveAgent(id);

    if (!agent) {
      return apiError("Agent record not found in network registry", 404);
    }

    // Retrieve associated properties and enquiries in parallel
    const [properties, enquiries] = await Promise.all([
      Property.find({
        $or: [
          { assignedAgentId: agent._id },
          { "assignedAgent.email": agent.email },
        ],
      })
        .select("code title slug category purpose price formattedPrice location primaryImage approvalStatus lifeStatus")
        .lean(),
      Enquiry.find({
        $or: [
          { assignedAgentId: agent._id },
          { customerEmail: agent.email },
        ],
      })
        .sort({ createdAt: -1 })
        .lean(),
    ]);

    const responseData = {
      ...agent.toObject(),
      id: agent._id.toString(),
      joinedAt: new Date(agent.createdAt).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      activeListingsCount: properties.length || agent.activeListingsCount || 0,
      properties,
      enquiries,
    };

    return apiSuccess(responseData, 200);
  } catch (error) {
    return apiError("Failed to fetch agent details", 500, error instanceof Error ? error.message : "Unknown error");
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    await connectToDatabase();
    const { id } = await context.params;

    if (!id) {
      return apiError("Agent ID or license number is required", 400);
    }

    const agent = await resolveAgent(id);

    if (!agent) {
      return apiError("Agent record not found", 404);
    }

    const body = await request.json();

    // Email validation and uniqueness check
    if (body.email) {
      const normalizedEmail = body.email.trim().toLowerCase();
      if (!EMAIL_REGEX.test(normalizedEmail)) {
        return apiError("Please provide a valid email address", 400);
      }
      if (normalizedEmail !== agent.email) {
        const emailCollision = await Agent.findOne({
          email: normalizedEmail,
          _id: { $ne: agent._id },
        });
        if (emailCollision) {
          return apiError("This email address is already registered to another agent", 409);
        }
        agent.email = normalizedEmail;
      }
    }

    // License number uniqueness check
    if (body.licenseNumber) {
      const normalizedLicense = body.licenseNumber.trim().toUpperCase();
      if (normalizedLicense !== agent.licenseNumber) {
        const licenseCollision = await Agent.findOne({
          licenseNumber: normalizedLicense,
          _id: { $ne: agent._id },
        });
        if (licenseCollision) {
          return apiError("This RERA license number is already registered to another agent", 409);
        }
        agent.licenseNumber = normalizedLicense;
      }
    }

    if (body.name && typeof body.name === "string" && body.name.trim()) {
      agent.name = body.name.trim();
    }

    if (body.phone && typeof body.phone === "string" && body.phone.trim()) {
      agent.phone = body.phone.trim();
    }

    if (body.agencyName !== undefined) {
      agent.agencyName = String(body.agencyName).trim();
    }

    if (body.city && typeof body.city === "string" && body.city.trim()) {
      agent.city = body.city.trim();
    }

    if (Array.isArray(body.operatingCities)) {
      agent.operatingCities = body.operatingCities.map((c: string) => String(c).trim()).filter(Boolean);
    }

    if (Array.isArray(body.specialization)) {
      agent.specialization = body.specialization.map((s: string) => String(s).trim()).filter(Boolean);
    }

    if (body.rating !== undefined) {
      agent.rating = Math.min(5, Math.max(1, Number(body.rating) || 4.8));
    }

    if (body.closedDealsCount !== undefined) {
      agent.closedDealsCount = Math.max(0, parseInt(body.closedDealsCount, 10) || 0);
    }

    if (body.activeListingsCount !== undefined) {
      agent.activeListingsCount = Math.max(0, parseInt(body.activeListingsCount, 10) || 0);
    }

    if (body.status) {
      const validStatuses: AgentStatus[] = ["VERIFIED", "PENDING_VERIFICATION", "SUSPENDED"];
      if (validStatuses.includes(body.status.toUpperCase())) {
        agent.status = body.status.toUpperCase() as AgentStatus;
      }
    }

    agent.updatedAt = new Date();
    await agent.save();

    // Audit Log
    await ActivityLog.create({
      actor: {
        id: body.actor?.id || "admin-system",
        name: body.actor?.name || "System Admin",
        role: body.actor?.role || "SUPER_ADMIN",
        email: body.actor?.email || "admin@brick.com",
      },
      action: "UPDATE_AGENT",
      entityType: "USER",
      entityId: agent._id.toString(),
      entityTitle: agent.name,
      details: `Updated broker credentials for ${agent.name} (${agent.licenseNumber})`,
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

    return apiSuccess(responseData, 200, { message: "Agent profile updated successfully" });
  } catch (error) {
    return apiError("Failed to update agent profile", 500, error instanceof Error ? error.message : "Unknown error");
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    await connectToDatabase();
    const { id } = await context.params;
    const { searchParams } = new URL(request.url);
    const permanent = searchParams.get("permanent") === "true";

    if (!id) {
      return apiError("Agent ID or license number is required", 400);
    }

    const agent = await resolveAgent(id);

    if (!agent) {
      return apiError("Agent record not found", 404);
    }

    if (permanent) {
      // Check if active properties are assigned to this agent
      const assignedPropertiesCount = await Property.countDocuments({
        assignedAgentId: agent._id,
      });

      if (assignedPropertiesCount > 0 && agent.isDemo) {
        return apiError(
          `Cannot permanently delete agent with ${assignedPropertiesCount} actively assigned property listings. Deactivate instead.`,
          400
        );
      }

      await Agent.deleteOne({ _id: agent._id });

      await ActivityLog.create({
        actor: {
          id: "admin-system",
          name: "System Admin",
          role: "SUPER_ADMIN",
          email: "admin@brick.com",
        },
        action: "PERMANENT_DELETE_AGENT",
        entityType: "USER",
        entityId: agent._id.toString(),
        entityTitle: agent.name,
        details: `Permanently removed agent ${agent.name} (${agent.licenseNumber})`,
        status: "WARNING",
        ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
        timestamp: new Date(),
        isDemo: agent.isDemo,
      }).catch(() => {});

      return apiSuccess({ deleted: true, licenseNumber: agent.licenseNumber }, 200, {
        message: "Agent permanently removed from network registry",
      });
    }

    // Default safe action: soft-deactivate/suspend agent
    agent.status = "SUSPENDED";
    agent.updatedAt = new Date();
    await agent.save();

    await ActivityLog.create({
      actor: {
        id: "admin-system",
        name: "System Admin",
        role: "SUPER_ADMIN",
        email: "admin@brick.com",
      },
      action: "DEACTIVATE_AGENT",
      entityType: "USER",
      entityId: agent._id.toString(),
      entityTitle: agent.name,
      details: `Safely suspended agent credentials for ${agent.name} (${agent.licenseNumber})`,
      status: "SUCCESS",
      ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
      timestamp: new Date(),
      isDemo: agent.isDemo,
    }).catch(() => {});

    return apiSuccess({ suspended: true, licenseNumber: agent.licenseNumber, status: "SUSPENDED" }, 200, {
      message: "Agent credentials safely suspended and deactivated",
    });
  } catch (error) {
    return apiError("Failed to deactivate agent", 500, error instanceof Error ? error.message : "Unknown error");
  }
}
