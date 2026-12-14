import { NextRequest } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Property } from "@/models/Property";
import { Project } from "@/models/Project";
import { Customer } from "@/models/Customer";
import { Agent } from "@/models/Agent";
import { Enquiry } from "@/models/Enquiry";
import { apiSuccess, apiError } from "@/lib/api-response";

const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
];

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

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(request.url);

    const startDateParam = searchParams.get("startDate") || searchParams.get("from");
    const endDateParam = searchParams.get("endDate") || searchParams.get("to");
    const timeframe = searchParams.get("timeframe") || searchParams.get("range") || "6M";

    let startRange: Date | null = null;
    let endRange: Date = new Date();

    if (startDateParam) {
      const parsed = new Date(startDateParam);
      if (!isNaN(parsed.getTime())) startRange = parsed;
    } else if (timeframe && timeframe !== "ALL") {
      startRange = new Date();
      const months = timeframe === "1M" ? 1 : timeframe === "3M" ? 3 : timeframe === "1Y" ? 12 : 6;
      startRange.setMonth(startRange.getMonth() - months);
    }

    if (endDateParam) {
      const parsed = new Date(endDateParam);
      if (!isNaN(parsed.getTime())) {
        if (endDateParam.length <= 10) {
          parsed.setHours(23, 59, 59, 999);
        }
        endRange = parsed;
      }
    }

    const dateFilter: Record<string, Date> = {};
    if (startRange) dateFilter.$gte = startRange;
    if (endRange) dateFilter.$lte = endRange;

    const hasDateFilter = Object.keys(dateFilter).length > 0;
    const dateMatchStage = hasDateFilter ? [{ $match: { createdAt: dateFilter } }] : [];

    // Parallel Aggregation Pipelines
    const [
      categoryBreakdown,
      purposeBreakdown,
      cityBreakdown,
      enquiryStatusBreakdown,
      enquirySourceBreakdown,
      monthlyEnquiries,
      monthlyCustomers,
      customerTypeBreakdown,
      topProperties,
      topProjects,
      agentRecords,
      assignedEnquiriesByAgent,
      overallMetrics,
    ] = await Promise.all([
      // 1. Properties by Category
      Property.aggregate([
        {
          $group: {
            _id: "$category",
            count: { $sum: 1 },
            totalValue: { $sum: "$price" },
          },
        },
        { $sort: { count: -1 } },
      ]),

      // 2. Properties by Purpose
      Property.aggregate([
        {
          $group: {
            _id: "$purpose",
            count: { $sum: 1 },
            totalValue: { $sum: "$price" },
          },
        },
        { $sort: { count: -1 } },
      ]),

      // 3. Properties by City
      Property.aggregate([
        {
          $group: {
            _id: "$location.city",
            count: { $sum: 1 },
            totalValue: { $sum: "$price" },
            avgValue: { $avg: "$price" },
          },
        },
        { $sort: { totalValue: -1 } },
      ]),

      // 4. Enquiries by Status (Filtered by date range)
      Enquiry.aggregate([
        ...dateMatchStage,
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1 } },
      ]),

      // 5. Enquiries by Source (Filtered by date range)
      Enquiry.aggregate([
        ...dateMatchStage,
        {
          $group: {
            _id: "$source",
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1 } },
      ]),

      // 6. Monthly Enquiry Trends
      Enquiry.aggregate([
        ...dateMatchStage,
        {
          $group: {
            _id: {
              year: { $year: "$createdAt" },
              month: { $month: "$createdAt" },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { "_id.year": 1, "_id.month": 1 } },
      ]),

      // 7. Monthly Customer Growth Trends
      Customer.aggregate([
        ...dateMatchStage,
        {
          $group: {
            _id: {
              year: { $year: "$createdAt" },
              month: { $month: "$createdAt" },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { "_id.year": 1, "_id.month": 1 } },
      ]),

      // 8. Customers by Type
      Customer.aggregate([
        {
          $group: {
            _id: "$customerType",
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1 } },
      ]),

      // 9. Top Properties by Engagement
      Property.find({ lifeStatus: "Active" })
        .select("title code category price location viewsCount enquiriesCount")
        .sort({ viewsCount: -1, enquiriesCount: -1 })
        .limit(5)
        .lean(),

      // 10. Top Projects by Scale
      Project.find()
        .select("name code category status location totalUnits availableUnits published")
        .sort({ totalUnits: -1 })
        .limit(5)
        .lean(),

      // 11. Agent Performance Base Records
      Agent.find()
        .select("name email phone status activeListingsCount closedDealsCount rating")
        .sort({ closedDealsCount: -1, activeListingsCount: -1 })
        .limit(10)
        .lean(),

      // 12. Active Assigned Enquiries per Agent
      Enquiry.aggregate([
        { $match: { assignedAgentId: { $ne: null } } },
        {
          $group: {
            _id: "$assignedAgentId",
            assignedEnquiriesCount: { $sum: 1 },
          },
        },
      ]),

      // 13. High-level totals
      Promise.all([
        Property.countDocuments(),
        Property.aggregate([
          {
            $group: {
              _id: null,
              totalGrossValue: { $sum: "$price" },
              avgListingValue: { $avg: "$price" },
            },
          },
        ]),
        Enquiry.countDocuments(hasDateFilter ? { createdAt: dateFilter } : {}),
        Customer.countDocuments(hasDateFilter ? { createdAt: dateFilter } : {}),
        Enquiry.countDocuments({
          ...(hasDateFilter ? { createdAt: dateFilter } : {}),
          status: { $in: ["SITE_VISIT_SCHEDULED", "NEGOTIATION", "CLOSED_WON"] },
        }),
        Enquiry.countDocuments({
          ...(hasDateFilter ? { createdAt: dateFilter } : {}),
          status: "CLOSED_WON",
        }),
      ]),
    ]);

    const [
      totalPropertyCount,
      propertyValueAgg,
      totalEnquiryCount,
      totalCustomerCount,
      progressedEnquiryCount,
      closedWonCount,
    ] = overallMetrics;

    const grossAssetValue = propertyValueAgg[0]?.totalGrossValue || 0;
    const avgListingValue = Math.round(propertyValueAgg[0]?.avgListingValue || 0);

    // Format Properties by Category
    const formattedCategories = categoryBreakdown.map((c) => ({
      category: c._id || "Other",
      count: c.count,
      totalValue: c.totalValue,
      totalValueFormatted: formatCurrencyINR(c.totalValue),
      sharePercentage: totalPropertyCount > 0 ? Math.round((c.count / totalPropertyCount) * 100) : 0,
    }));

    // Format Properties by Purpose
    const formattedPurposes = purposeBreakdown.map((p) => ({
      purpose: p._id || "Other",
      count: p.count,
      totalValue: p.totalValue,
      totalValueFormatted: formatCurrencyINR(p.totalValue),
      sharePercentage: totalPropertyCount > 0 ? Math.round((p.count / totalPropertyCount) * 100) : 0,
    }));

    // Format Properties by City
    const formattedCities = cityBreakdown.map((c) => ({
      city: c._id || "Unspecified",
      count: c.count,
      totalValue: c.totalValue,
      totalValueFormatted: formatCurrencyINR(c.totalValue),
      avgValue: Math.round(c.avgValue || 0),
      avgValueFormatted: formatCurrencyINR(Math.round(c.avgValue || 0)),
      sharePercentage: grossAssetValue > 0 ? Math.round((c.totalValue / grossAssetValue) * 100) : 0,
    }));

    // Format Enquiries by Status
    const formattedEnquiryStatuses = enquiryStatusBreakdown.map((s) => ({
      status: s._id || "Unspecified",
      count: s.count,
      percentage: totalEnquiryCount > 0 ? Math.round((s.count / totalEnquiryCount) * 100) : 0,
    }));

    // Format Enquiries by Source
    const formattedEnquirySources = enquirySourceBreakdown.map((s) => ({
      source: s._id || "DIRECT",
      count: s.count,
      percentage: totalEnquiryCount > 0 ? Math.round((s.count / totalEnquiryCount) * 100) : 0,
    }));

    // Format Monthly Trends
    const formattedMonthlyEnquiries = monthlyEnquiries.map((m) => {
      const monthIdx = (m._id.month || 1) - 1;
      const monthLabel = `${MONTH_NAMES[monthIdx] || ""} ${m._id.year}`;
      return {
        label: monthLabel,
        year: m._id.year,
        month: m._id.month,
        count: m.count,
      };
    });

    const formattedMonthlyCustomers = monthlyCustomers.map((m) => {
      const monthIdx = (m._id.month || 1) - 1;
      const monthLabel = `${MONTH_NAMES[monthIdx] || ""} ${m._id.year}`;
      return {
        label: monthLabel,
        year: m._id.year,
        month: m._id.month,
        count: m.count,
      };
    });

    // Map Agent Enquiries Map
    const agentEnquiryMap = new Map<string, number>();
    assignedEnquiriesByAgent.forEach((item) => {
      if (item._id) {
        agentEnquiryMap.set(item._id.toString(), item.assignedEnquiriesCount);
      }
    });

    const formattedAgents = agentRecords.map((agent) => ({
      ...agent,
      id: agent._id.toString(),
      assignedEnquiriesCount: agentEnquiryMap.get(agent._id.toString()) || 0,
    }));

    // Conversion Rates
    const siteVisitRate =
      totalEnquiryCount > 0 ? Number(((progressedEnquiryCount / totalEnquiryCount) * 100).toFixed(1)) : 0;
    const closedWonRate =
      totalEnquiryCount > 0 ? Number(((closedWonCount / totalEnquiryCount) * 100).toFixed(1)) : 0;

    const responseData = {
      overview: {
        grossAssetValue,
        grossAssetValueFormatted: formatCurrencyINR(grossAssetValue),
        averageListingValuation: avgListingValue,
        averageListingValuationFormatted: formatCurrencyINR(avgListingValue),
        totalPropertiesListed: totalPropertyCount,
        totalEnquiries: totalEnquiryCount,
        totalCustomers: totalCustomerCount,
        leadToSiteVisitRate: siteVisitRate,
        closedWonConversionRate: closedWonRate,
        timeframeSelected: timeframe,
        dateRange: {
          start: startRange ? startRange.toISOString() : null,
          end: endRange.toISOString(),
        },
      },
      propertyMetrics: {
        byCategory: formattedCategories,
        byPurpose: formattedPurposes,
        byCity: formattedCities,
        topEngaged: topProperties.map((p) => ({
          ...p,
          id: p._id.toString(),
        })),
      },
      projectMetrics: {
        topDevelopments: topProjects.map((p) => ({
          ...p,
          id: p._id.toString(),
        })),
      },
      enquiryMetrics: {
        byStatus: formattedEnquiryStatuses,
        bySource: formattedEnquirySources,
        monthlyTrends: formattedMonthlyEnquiries,
      },
      customerMetrics: {
        byType: customerTypeBreakdown.map((t) => ({
          customerType: t._id || "BUYER",
          count: t.count,
        })),
        monthlyTrends: formattedMonthlyCustomers,
      },
      agentPerformance: formattedAgents,
      generatedAt: new Date().toISOString(),
    };

    return apiSuccess(responseData, 200);
  } catch (error) {
    return apiError("Failed to generate business analytics", 500, error instanceof Error ? error.message : "Unknown error");
  }
}
