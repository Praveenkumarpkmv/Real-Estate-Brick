import { connectToDatabase } from "@/lib/mongodb";
import { Property } from "@/models/Property";
import { Project } from "@/models/Project";
import { Customer } from "@/models/Customer";
import { Agent } from "@/models/Agent";
import { Developer } from "@/models/Developer";
import { Owner } from "@/models/Owner";
import { Enquiry } from "@/models/Enquiry";
import { Notification } from "@/models/Notification";
import { ActivityLog } from "@/models/ActivityLog";
import { apiSuccess, apiError } from "@/lib/api-response";

function formatCurrencyINR(amount: number): string {
  if (!amount || isNaN(amount)) return "₹0";
  if (amount >= 10000000) {
    return `₹${(amount / 10000000).toFixed(2)} Cr`;
  }
  if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(2)} L`;
  }
  return `₹${amount.toLocaleString("en-IN")}`;
}

export async function GET() {
  try {
    await connectToDatabase();

    // Parallel retrieval across all core operational collections
    const [
      totalProperties,
      activeProperties,
      pendingApprovals,
      rejectedProperties,
      totalProjects,
      publishedProjects,
      totalCustomers,
      totalAgents,
      totalDevelopers,
      totalOwners,
      totalEnquiries,
      newEnquiries,
      unreadNotifications,
      recentActivities,
      recentEnquiries,
      propertyAggregations,
    ] = await Promise.all([
      Property.countDocuments(),
      Property.countDocuments({ lifeStatus: "Active" }),
      Property.countDocuments({
        approvalStatus: { $in: ["PENDING", "UNDER_REVIEW", "NEEDS_CORRECTION"] },
      }),
      Property.countDocuments({ approvalStatus: "REJECTED" }),
      Project.countDocuments(),
      Project.countDocuments({ published: true }),
      Customer.countDocuments(),
      Agent.countDocuments(),
      Developer.countDocuments(),
      Owner.countDocuments(),
      Enquiry.countDocuments(),
      Enquiry.countDocuments({ status: "NEW" }),
      Notification.countDocuments({ read: false }),
      ActivityLog.find().sort({ timestamp: -1, createdAt: -1 }).limit(10).lean(),
      Enquiry.find()
        .populate("assignedAgentId", "name email phone")
        .sort({ createdAt: -1 })
        .limit(8)
        .lean(),
      Property.aggregate([
        {
          $group: {
            _id: null,
            totalGrossAssetValue: { $sum: "$price" },
            averageAssetValue: { $avg: "$price" },
            commercialCount: {
              $sum: {
                $cond: [{ $eq: ["$category", "Commercial"] }, 1, 0],
              },
            },
            residentialCount: {
              $sum: {
                $cond: [{ $in: ["$purpose", ["Buy", "Rent"]] }, 1, 0],
              },
            },
            plotCount: {
              $sum: {
                $cond: [{ $eq: ["$category", "Plots"] }, 1, 0],
              },
            },
          },
        },
      ]),
    ]);

    const aggData = propertyAggregations[0] || {
      totalGrossAssetValue: 0,
      averageAssetValue: 0,
      commercialCount: 0,
      residentialCount: 0,
      plotCount: 0,
    };

    // Format recent activities for frontend consumption
    const formattedActivities = recentActivities.map((act) => {
      const actDate = act.timestamp || act.createdAt || new Date();
      return {
        ...act,
        id: act._id.toString(),
        timestamp: new Date(actDate).toISOString(),
        formattedDate: new Date(actDate).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          hour: "2-digit",
          minute: "2-digit",
        }),
      };
    });

    // Format recent enquiries for dashboard CRM widget
    const formattedEnquiries = recentEnquiries.map((enq) => ({
      ...enq,
      id: enq._id.toString(),
      referenceNumber: enq.referenceNumber || enq._id.toString().slice(-6).toUpperCase(),
      formattedDate: enq.createdAt
        ? new Date(enq.createdAt).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            hour: "2-digit",
            minute: "2-digit",
          })
        : "Recent",
    }));

    const dashboardSummary = {
      kpis: {
        totalProperties,
        activeProperties,
        pendingApprovals,
        rejectedProperties,
        totalProjects,
        publishedProjects,
        totalCustomers,
        registeredAgents: totalAgents,
        totalDevelopers,
        totalOwners,
        totalEnquiries,
        newEnquiries,
        unreadNotifications,
        grossAssetValueNumeric: aggData.totalGrossAssetValue,
        grossAssetValueFormatted: formatCurrencyINR(aggData.totalGrossAssetValue),
        averageAssetValueNumeric: Math.round(aggData.averageAssetValue),
        averageAssetValueFormatted: formatCurrencyINR(Math.round(aggData.averageAssetValue)),
        breakdownByPurpose: {
          residential: aggData.residentialCount,
          commercial: aggData.commercialCount,
          plots: aggData.plotCount,
        },
      },
      recentActivities: formattedActivities,
      recentEnquiries: formattedEnquiries,
      lastUpdated: new Date().toISOString(),
    };

    return apiSuccess(dashboardSummary, 200);
  } catch (error) {
    return apiError("Failed to fetch dashboard metrics", 500, error instanceof Error ? error.message : "Unknown error");
  }
}
