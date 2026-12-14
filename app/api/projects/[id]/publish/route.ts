import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Project } from "@/models/Project";
import { ActivityLog } from "@/models/ActivityLog";
import { Notification } from "@/models/Notification";
import { apiSuccess, apiError } from "@/lib/api-response";

interface RouteContext {
  params: Promise<{ id: string }>;
}

async function resolveProject(id: string) {
  const isObjectId = mongoose.Types.ObjectId.isValid(id) && id.length === 24;

  let project = null;
  if (isObjectId) {
    project = await Project.findById(id);
  }

  if (!project) {
    project = await Project.findOne({
      $or: [
        { code: id.toUpperCase() },
        { code: id },
        { slug: id.toLowerCase() },
      ],
    });
  }

  return project;
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    await connectToDatabase();
    const { id } = await context.params;

    if (!id) {
      return apiError("Project ID or code is required", 400);
    }

    const project = await resolveProject(id);

    if (!project) {
      return apiError("Project not found", 404);
    }

    let publishedState: boolean;
    let actor = {
      id: "admin-system",
      name: "System Admin",
      role: "SUPER_ADMIN",
      email: "admin@brick.com",
    };

    try {
      const body = await request.json();
      if (typeof body.published === "boolean") {
        publishedState = body.published;
      } else {
        publishedState = !project.published;
      }
      if (body.actor) {
        actor = { ...actor, ...body.actor };
      } else if (body.adminName) {
        actor.name = body.adminName;
        if (body.adminRole) actor.role = body.adminRole;
        if (body.adminEmail) actor.email = body.adminEmail;
      }
    } catch {
      // If no body provided, toggle state
      publishedState = !project.published;
    }

    project.published = publishedState;
    project.updatedAt = new Date();
    await project.save();

    const action = publishedState ? "PUBLISH_PROJECT" : "UNPUBLISH_PROJECT";
    const details = publishedState
      ? `Published development project ${project.code} (${project.name}) live to marketplace`
      : `Unpublished development project ${project.code} (${project.name}) from marketplace`;

    // Audit Log
    await ActivityLog.create({
      actor,
      action,
      entityType: "PROJECT",
      entityId: project.code,
      entityTitle: project.name,
      details,
      status: "SUCCESS",
      ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
      timestamp: new Date(),
      isDemo: project.isDemo,
    }).catch(() => {});

    // Notification
    await Notification.create({
      title: publishedState ? "Project Published Live" : "Project Unpublished",
      description: `${project.name} (${project.code}) is now ${
        publishedState ? "visible to all prospective buyers" : "hidden from public view"
      }.`,
      category: "PROJECT",
      type: publishedState ? "success" : "warning",
      severity: "NORMAL",
      read: false,
      href: "/admin/projects",
      isDemo: project.isDemo,
    }).catch(() => {});

    return apiSuccess(project, 200, {
      message: `Project successfully ${publishedState ? "published" : "unpublished"}`,
    });
  } catch (error) {
    return apiError("Failed to update project publishing status", 500, error instanceof Error ? error.message : "Unknown error");
  }
}
