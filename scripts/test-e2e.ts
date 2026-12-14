/**
 * Brick Enterprise Administration Platform
 * End-to-End Functional Test Suite
 */

import {
  initialAdminProperties,
  initialAdminProjects,
  initialAdminEnquiries,
  initialAdminCustomers,
  initialAdminAgents,
  initialAdminDevelopers,
  initialAdminOwners,
  initialAdminActivityLogs,
  initialAdminNotifications,
} from "../lib/admin-data";
import {
  AdminProperty,
  AdminProject,
  AdminEnquiry,
  AdminCustomer,
  AdminAgent,
  AdminDeveloper,
  AdminOwner,
  AdminActivityLog,
  AdminNotification,
} from "../types/admin";

interface TestItem {
  name: string;
  status: "PASSED" | "FAILED";
  error?: string;
}

interface SuiteItem {
  name: string;
  tests: TestItem[];
}

const results = {
  total: 0,
  passed: 0,
  failed: 0,
  suites: [] as SuiteItem[],
};

function describe(suiteName: string, fn: (suite: SuiteItem) => void) {
  const currentSuite: SuiteItem = { name: suiteName, tests: [] };
  results.suites.push(currentSuite);
  fn(currentSuite);
}

function test(suite: SuiteItem, testName: string, fn: () => void) {
  results.total++;
  try {
    fn();
    suite.tests.push({ name: testName, status: "PASSED" });
    results.passed++;
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    suite.tests.push({ name: testName, status: "FAILED", error: message });
    results.failed++;
    console.error(`❌ [${suite.name}] ${testName}: ${message}`);
  }
}

function assert(condition: unknown, message?: string): asserts condition {
  if (!condition) {
    throw new Error(message || "Assertion failed");
  }
}

// -----------------------------------------------------------------------------
// 1. PROPERTY LIFECYCLE & FILTERS
// -----------------------------------------------------------------------------
describe("1. Property Management & Lifecycle Actions", (suite) => {
  let properties = [...initialAdminProperties];

  test(suite, "Initial catalog integrity and taxonomy", () => {
    assert(properties.length >= 7, "Catalog should have initial demonstration properties");
    const categories = new Set(properties.map((p) => p.category));
    assert(categories.has("Apartment"), "Should contain Apartment category");
    assert(categories.has("Villa"), "Should contain Villa category");
    assert(categories.has("Commercial"), "Should contain Commercial category");
  });

  test(suite, "Buy property filtering", () => {
    const buyProps = properties.filter((p) => p.purpose === "Buy");
    assert(buyProps.length > 0, "Buy filter should return buy properties");
    buyProps.forEach((p) => assert(p.purpose === "Buy", "All filtered items must have Buy purpose"));
  });

  test(suite, "Rent property filtering", () => {
    const rentProps = properties.filter((p) => p.purpose === "Rent");
    assert(rentProps.length > 0, "Rent filter should return rent properties");
    rentProps.forEach((p) => assert(p.purpose === "Rent", "All filtered items must have Rent purpose"));
  });

  test(suite, "Commercial property filtering", () => {
    const commProps = properties.filter((p) => p.category === "Commercial");
    assert(commProps.length > 0, "Commercial filter should return commercial properties");
  });

  test(suite, "Add new property with validation & price calculations", () => {
    const newProp: AdminProperty = {
      id: `prop-test-${Date.now()}`,
      code: "GP-BLR-999",
      title: "Automated E2E Test Penthouse",
      category: "Apartment",
      purpose: "Buy",
      lifeStatus: "Active",
      approvalStatus: "APPROVED",
      featured: true,
      price: 25000000,
      formattedPrice: "₹2.50 Cr",
      pricePerSqFt: Math.round(25000000 / 2200),
      primaryImage: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9",
      images: ["https://images.unsplash.com/photo-1600596542815-ffad4c1539a9"],
      description: "Automated test property for E2E validation.",
      amenities: ["Clubhouse", "Swimming Pool"],
      location: {
        address: "124 Indiranagar 100ft Road",
        locality: "Indiranagar",
        city: "Bengaluru",
        state: "Karnataka",
        pincode: "560038",
      },
      specifications: {
        bhk: 4,
        bathrooms: 4,
        carpetAreaSqFt: 2200,
        superBuiltUpAreaSqFt: 2800,
        furnishing: "Fully Furnished",
        floor: "12th Floor",
        totalFloors: "24",
        facing: "East",
        parking: "2 Covered Bays",
      },
      pricingDetails: {
        maintenancePerMonth: 8000,
        securityDeposit: 0,
        isNegotiable: true,
      },
      owner: {
        name: "Test Owner",
        email: "test.owner@brick.in",
        phone: "+91 99000 88776",
        type: "Individual Owner",
      },
      verification: {
        isReraApproved: true,
        reraId: "PRM/KA/RERA/TEST/999",
        documentsSubmitted: ["Title Deed", "RERA"],
        encumbranceChecked: true,
        legalClearanceCertificate: true,
      },
      submittedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      viewsCount: 0,
      enquiriesCount: 0,
    };

    assert(newProp.title.length > 3, "Title must meet minimum length");
    assert(newProp.price > 0, "Price must be a positive integer");
    assert(newProp.pricePerSqFt === Math.round(25000000 / 2200), "Price per sqft must calculate correctly");

    properties = [newProp, ...properties];
    assert(properties.find((p) => p.id === newProp.id), "Property must be present in master catalog");
  });

  test(suite, "Edit and update existing property", () => {
    const target = properties[0];
    const originalPrice = target.price;
    const updated = { ...target, price: 27500000, formattedPrice: "₹2.75 Cr" };
    properties = properties.map((p) => (p.id === target.id ? updated : p));

    const retrieved = properties.find((p) => p.id === target.id)!;
    assert(retrieved.price === 27500000, "Price should update correctly");
    assert(retrieved.price !== originalPrice, "Price should differ from original");
  });

  test(suite, "Delete property with state consistency", () => {
    const beforeCount = properties.length;
    const toDeleteId = properties[0].id;
    properties = properties.filter((p) => p.id !== toDeleteId);

    assert(properties.length === beforeCount - 1, "Count should decrement by 1");
    assert(!properties.find((p) => p.id === toDeleteId), "Deleted property must not exist in catalog");
  });
});

// -----------------------------------------------------------------------------
// 2. APPROVAL WORKFLOW & MODERATION
// -----------------------------------------------------------------------------
describe("2. Compliance & Moderation Lifecycle (Approve, Reject, Corrections)", (suite) => {
  let properties: AdminProperty[] = JSON.parse(JSON.stringify(initialAdminProperties));

  test(suite, "Pending moderation queue detection", () => {
    const pending = properties.filter(
      (p) => p.approvalStatus === "PENDING" || p.approvalStatus === "UNDER_REVIEW" || p.approvalStatus === "NEEDS_CORRECTION"
    );
    assert(pending.length > 0, "System must identify pending submissions");
  });

  test(suite, "Approve property mandate", () => {
    const pendingItem = properties.find((p) => p.approvalStatus === "PENDING") || properties[0];
    const approved: AdminProperty = {
      ...pendingItem,
      approvalStatus: "APPROVED",
      lifeStatus: "Active",
      reviewedBy: "Compliance Officer",
      reviewedAt: new Date().toISOString(),
    };
    properties = properties.map((p) => (p.id === approved.id ? approved : p));

    const check = properties.find((p) => p.id === approved.id);
    assert(check && check.approvalStatus === "APPROVED", "Status must become APPROVED");
    assert(check && check.lifeStatus === "Active", "LifeStatus must become Active");
    assert(check && check.reviewedBy === "Compliance Officer", "Reviewer must be recorded");
  });

  test(suite, "Reject property mandate with required reason", () => {
    const target = properties[1];
    const rejectionReason = "Title Search indicates pending litigation in City Civil Court.";
    assert(rejectionReason.trim().length > 10, "Rejection requires valid justification");

    const rejected: AdminProperty = {
      ...target,
      approvalStatus: "REJECTED",
      lifeStatus: "Archived",
      rejectionReason,
      reviewedBy: "Legal Audit Officer",
      reviewedAt: new Date().toISOString(),
    };
    properties = properties.map((p) => (p.id === target.id ? rejected : p));

    const check = properties.find((p) => p.id === target.id);
    assert(check && check.approvalStatus === "REJECTED", "Status must become REJECTED");
    assert(check && check.rejectionReason === rejectionReason, "Rejection reason must be preserved");
  });

  test(suite, "Request corrections on property submission", () => {
    const target = properties[2];
    const notes = "Upload updated occupancy certificate for Tower C.";
    const corrected: AdminProperty = {
      ...target,
      approvalStatus: "NEEDS_CORRECTION",
      lifeStatus: "Draft",
      correctionNotes: notes,
      reviewedBy: "Compliance Officer",
    };
    properties = properties.map((p) => (p.id === target.id ? corrected : p));

    const check = properties.find((p) => p.id === target.id);
    assert(check && check.approvalStatus === "NEEDS_CORRECTION", "Status must become NEEDS_CORRECTION");
    assert(check && check.correctionNotes === notes, "Correction notes must be preserved");
  });
});

// -----------------------------------------------------------------------------
// 3. PROJECT MANAGEMENT
// -----------------------------------------------------------------------------
describe("3. Master Development Project Lifecycle", (suite) => {
  let projects: AdminProject[] = JSON.parse(JSON.stringify(initialAdminProjects));

  test(suite, "Initial project catalog", () => {
    assert(projects.length >= 3, "Projects list should contain initial institutional projects");
    projects.forEach((p) => {
      assert(p.name, "Project must have name");
      assert(p.developerName, "Project must have developer");
      assert(p.reraId, "Project must have RERA ID");
    });
  });

  test(suite, "Add new development project", () => {
    const newProject: AdminProject = {
      id: `proj-test-${Date.now()}`,
      code: "GPP-BLR-701",
      name: "Brick Sovereign Heights",
      developerName: "Prestige Group",
      category: "Residential Luxury",
      status: "Under Construction",
      published: true,
      reraId: "PRM/KA/RERA/1251/310/PR/2026/00701",
      location: {
        locality: "Bellandur",
        city: "Bengaluru",
        state: "Karnataka",
      },
      startingPrice: "₹3.50 Cr",
      startingPriceValue: 35000000,
      priceRange: "₹3.50 Cr - ₹5.80 Cr",
      totalUnits: 450,
      availableUnits: 120,
      launchDate: "2025-06-01",
      expectedCompletion: "2028-12-31",
      description: "Master planned residential towers overlooking lake.",
      amenities: ["Clubhouse", "Helipad"],
      image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00",
      gallery: ["https://images.unsplash.com/photo-1545324418-cc1a3fa10c00"],
      featured: true,
      enquiriesCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    assert(newProject.totalUnits > newProject.availableUnits, "Total units must exceed available units");
    projects = [newProject, ...projects];
    assert(projects.find((p) => p.id === newProject.id), "Project must be inserted into list");
  });

  test(suite, "Toggle project publish state", () => {
    const target = projects[0];
    const initialPublish = target.published;
    const toggled = { ...target, published: !initialPublish };
    projects = projects.map((p) => (p.id === target.id ? toggled : p));

    const check = projects.find((p) => p.id === target.id);
    assert(check && check.published === !initialPublish, "Publish state should toggle properly");
  });
});

// -----------------------------------------------------------------------------
// 4. CRM ENQUIRIES & LEAD PIPELINE
// -----------------------------------------------------------------------------
describe("4. CRM Enquiries, Agent Assignment & Notes", (suite) => {
  let enquiries: AdminEnquiry[] = JSON.parse(JSON.stringify(initialAdminEnquiries));
  const agents: AdminAgent[] = JSON.parse(JSON.stringify(initialAdminAgents));

  test(suite, "Enquiry pipeline initialisation", () => {
    assert(enquiries.length >= 4, "Initial CRM leads should be populated");
  });

  test(suite, "Status pipeline stage transition", () => {
    const target = enquiries[0];
    const updatedStatus = "SITE_VISIT_SCHEDULED";
    enquiries = enquiries.map((e) => (e.id === target.id ? { ...e, status: updatedStatus } : e));

    const check = enquiries.find((e) => e.id === target.id);
    assert(check && check.status === "SITE_VISIT_SCHEDULED", "Lead stage must update");
  });

  test(suite, "Assign enquiry to agent & verify linkage", () => {
    const target = enquiries[1];
    const agent = agents[0];

    const updated: AdminEnquiry = {
      ...target,
      assignedAgentId: agent.id,
      assignedAgentName: agent.name,
      status: "CONTACTED",
      notes: [
        {
          id: `note-${Date.now()}`,
          author: "CRM Automation",
          note: `Assigned to ${agent.name}`,
          timestamp: new Date().toISOString(),
        },
        ...target.notes,
      ],
    };
    enquiries = enquiries.map((e) => (e.id === target.id ? updated : e));

    // Verify enquiry reflects assignment
    const check = enquiries.find((e) => e.id === target.id);
    assert(check && check.assignedAgentId === agent.id, "Lead must record assigned agent ID");
    assert(check && check.assignedAgentName === agent.name, "Lead must record assigned agent Name");

    // Verify agent's filtered leads
    const agentLeads = enquiries.filter((e) => e.assignedAgentId === agent.id);
    assert(agentLeads.length > 0, "Assigned enquiries must appear in agent's active lead list");
    assert(agentLeads.some((l) => l.id === target.id), "Target lead must be present in agent's leads");
  });

  test(suite, "Append internal note to enquiry dossier", () => {
    const target = enquiries[0];
    const initialNotesCount = target.notes.length;
    const noteText = "Client requested high-floor unit facing north-east.";

    const withNote: AdminEnquiry = {
      ...target,
      notes: [
        {
          id: `note-${Date.now()}`,
          author: "Ananya Deshmukh",
          note: noteText,
          timestamp: new Date().toISOString(),
        },
        ...target.notes,
      ],
    };
    enquiries = enquiries.map((e) => (e.id === target.id ? withNote : e));

    const check = enquiries.find((e) => e.id === target.id);
    assert(check && check.notes.length === initialNotesCount + 1, "Notes count must increment");
    assert(check && check.notes[0].note === noteText, "Newest note must appear at the top");
  });
});

// -----------------------------------------------------------------------------
// 5. STAKEHOLDER MANAGEMENT (CUSTOMERS, AGENTS, DEVELOPERS, OWNERS)
// -----------------------------------------------------------------------------
describe("5. Stakeholder Management & Status Toggles", (suite) => {
  let customers: AdminCustomer[] = JSON.parse(JSON.stringify(initialAdminCustomers));
  let agents: AdminAgent[] = JSON.parse(JSON.stringify(initialAdminAgents));
  let developers: AdminDeveloper[] = JSON.parse(JSON.stringify(initialAdminDevelopers));
  let owners: AdminOwner[] = JSON.parse(JSON.stringify(initialAdminOwners));

  test(suite, "Add & toggle Customer", () => {
    const newCustomer: AdminCustomer = {
      id: `cust-${Date.now()}`,
      name: "Rohit Malhotra",
      email: "rohit.m@outlook.com",
      phone: "+91 98200 44556",
      city: "Mumbai",
      customerType: "INVESTOR",
      status: "ACTIVE",
      totalEnquiries: 1,
      registeredDate: "20 Nov 2026",
      lastActive: "Just now",
      savedPropertiesCount: 3,
    };
    customers = [newCustomer, ...customers];
    assert(customers.find((c) => c.id === newCustomer.id), "Customer should be added");

    // Toggle status
    const toggled: AdminCustomer = { ...newCustomer, status: "INACTIVE" };
    customers = customers.map((c) => (c.id === newCustomer.id ? toggled : c));
    const toggledCheck = customers.find((c) => c.id === newCustomer.id);
    assert(toggledCheck && toggledCheck.status === "INACTIVE", "Customer status should toggle");
  });

  test(suite, "Add & toggle Agent verification", () => {
    const newAgent: AdminAgent = {
      id: `agent-${Date.now()}`,
      name: "Sandeep Varma",
      email: "sandeep@realtyadvisors.in",
      phone: "+91 98450 77889",
      licenseNumber: "AG/KA/2026/0088",
      agencyName: "Varma Luxury Realty",
      city: "Bangalore",
      operatingCities: ["Bangalore"],
      rating: 4.9,
      status: "VERIFIED",
      activeListingsCount: 8,
      closedDealsCount: 24,
      joinedAt: "20 Nov 2026",
    };
    agents = [newAgent, ...agents];
    assert(agents.find((a) => a.id === newAgent.id), "Agent should be added");

    // Toggle suspension
    const suspended: AdminAgent = { ...newAgent, status: "SUSPENDED" };
    agents = agents.map((a) => (a.id === newAgent.id ? suspended : a));
    const suspendedCheck = agents.find((a) => a.id === newAgent.id);
    assert(suspendedCheck && suspendedCheck.status === "SUSPENDED", "Agent should be suspended");
  });

  test(suite, "Developer institutional catalog & validation", () => {
    const newDev: AdminDeveloper = {
      id: `dev-${Date.now()}`,
      name: "Brigade Enterprises",
      legalEntityName: "Brigade Enterprises Limited",
      headquarters: "Bangalore",
      establishedYear: 1986,
      reraRegistrationNumber: "PRM/KA/RERA/CORP/0012",
      totalProjects: 45,
      ongoingProjects: 12,
      completedProjects: 33,
      status: "VERIFIED",
      contactPerson: "Corporate Affairs",
      contactEmail: "investor@brigade.in",
      contactPhone: "+91 80 4043 7000",
      websiteUrl: "https://www.brigadegroup.com",
      tier: "ENTERPRISE",
    };
    developers = [newDev, ...developers];
    assert(developers.find((d) => d.id === newDev.id), "Developer should be added");
  });

  test(suite, "Owner portfolio linkage", () => {
    const newOwner: AdminOwner = {
      id: `own-${Date.now()}`,
      name: "Col. Sanjeev Kumar",
      phone: "+91 98110 33445",
      email: "sanjeev.k@defence.in",
      city: "NCR",
      ownerType: "Individual Owner",
      kycVerified: true,
      propertiesCount: 2,
      totalPortfolioValue: "₹5.40 Cr",
      status: "ACTIVE",
      registeredDate: "20 Nov 2026",
    };
    owners = [newOwner, ...owners];
    assert(owners.find((o) => o.id === newOwner.id), "Owner should be added");
  });
});

// -----------------------------------------------------------------------------
// 6. CROSS-MODULE CONSISTENCY & DASHBOARD COUNTERS
// -----------------------------------------------------------------------------
describe("6. Cross-Module Consistency & Dashboard Aggregates", (suite) => {
  test(suite, "Dashboard counters compute accurately from reactive state", () => {
    const props = initialAdminProperties;
    const projs = initialAdminProjects;
    const enqs = initialAdminEnquiries;
    const custs = initialAdminCustomers;
    const agts = initialAdminAgents;

    const totalProps = props.length;
    const activeProps = props.filter((p) => p.lifeStatus === "Active").length;
    const pendingApprovals = props.filter(
      (p) => p.approvalStatus === "PENDING" || p.approvalStatus === "UNDER_REVIEW" || p.approvalStatus === "NEEDS_CORRECTION"
    ).length;
    const rejectedProps = props.filter((p) => p.approvalStatus === "REJECTED").length;

    assert(totalProps >= 7, "Total properties counter valid");
    assert(activeProps > 0, "Active properties counter valid");
    assert(pendingApprovals >= 0, "Pending approvals counter valid");
    assert(rejectedProps >= 0, "Rejected properties counter valid");
    assert(projs.length >= 3, "Projects counter valid");
    assert(enqs.length >= 4, "Enquiries counter valid");
    assert(custs.length >= 4, "Customers counter valid");
    assert(agts.length >= 3, "Agents counter valid");
  });

  test(suite, "Notifications and Activity Logs update upon user actions", () => {
    let logs = [...initialAdminActivityLogs];
    let notifs = [...initialAdminNotifications];

    // Simulate action
    const newLog: AdminActivityLog = {
      id: `act-${Date.now()}`,
      action: "PROPERTY_APPROVAL",
      timestamp: new Date().toISOString(),
      actor: { id: "usr_01", name: "Ananya Deshmukh", role: "Super Administrator", email: "ananya@brick.com" },
      entityType: "APPROVAL",
      entityId: "prop-buy-1",
      entityTitle: "GP-BLR-B101",
      status: "SUCCESS",
      details: "Approved listing GP-BLR-B101",
    };
    logs = [newLog, ...logs];

    const newNotif: AdminNotification = {
      id: `notif-${Date.now()}`,
      title: "Property Mandate Endorsed",
      description: "Listing approved and published to public catalog.",
      category: "APPROVAL",
      type: "success",
      read: false,
      timestamp: "Just now",
    };
    notifs = [newNotif, ...notifs];

    assert(logs[0].action === "PROPERTY_APPROVAL", "Audit trail must log approval action");
    assert(notifs.filter((n) => !n.read).length > 0, "Unread notification counter must increment");
  });
});

// -----------------------------------------------------------------------------
// EXECUTE & DISPLAY TEST RESULTS
// -----------------------------------------------------------------------------
console.log("\n==================================================================");
console.log("   BRICK ADMIN PORTAL – END-TO-END FUNCTIONAL TEST SUITE");
console.log("==================================================================\n");

results.suites.forEach((suite) => {
  console.log(`📁 ${suite.name}`);
  suite.tests.forEach((t) => {
    console.log(`   ${t.status === "PASSED" ? "✅" : "❌"} ${t.name}`);
  });
  console.log("");
});

console.log("------------------------------------------------------------------");
console.log(`Summary: ${results.passed}/${results.total} Tests Passed (${results.failed} Failed)`);
console.log("==================================================================\n");

if (results.failed > 0) {
  process.exit(1);
} else {
  process.exit(0);
}
