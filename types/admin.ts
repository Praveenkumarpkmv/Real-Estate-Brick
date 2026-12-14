export type AdminRole = "SUPER_ADMIN" | "PROPERTY_MANAGER" | "SALES_LEAD" | "COMPLIANCE_OFFICER";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  avatar?: string;
  department: string;
  phone: string;
  status: "ACTIVE" | "INACTIVE" | "SUSPENDED";
  lastLogin?: string;
  createdAt: string;
}

export type PropertyListingPurpose = "Buy" | "Rent";
export type PropertyCategory = "Apartment" | "Villa" | "Commercial" | "Plots";
export type ApprovalStatus = "PENDING" | "UNDER_REVIEW" | "APPROVED" | "REJECTED" | "NEEDS_CORRECTION";
export type PropertyLifeStatus = "Active" | "Draft" | "Archived" | "Sold" | "Rented";

export interface AdminProperty {
  id: string;
  code: string;
  title: string;
  category: PropertyCategory;
  purpose: PropertyListingPurpose;
  price: number;
  formattedPrice: string;
  pricePerSqFt?: number;
  location: {
    address: string;
    locality: string;
    city: string;
    state: string;
    pincode: string;
  };
  specifications: {
    bhk?: number;
    bedrooms?: number;
    bathrooms?: number;
    balconies?: number;
    carpetAreaSqFt: number;
    superBuiltUpAreaSqFt?: number;
    furnishing: "Unfurnished" | "Semi-Furnished" | "Fully Furnished";
    floor?: string;
    totalFloors?: string;
    facing?: "North" | "South" | "East" | "West" | "North-East" | "North-West" | "South-East" | "South-West";
    parking?: string;
    possessionDate?: string;
    ageOfPropertyYears?: number;
  };
  pricingDetails: {
    maintenancePerMonth?: number;
    securityDeposit?: number;
    bookingAmount?: number;
    isNegotiable: boolean;
  };
  amenities: string[];
  description: string;
  images: string[];
  primaryImage: string;
  verification: {
    reraId?: string;
    isReraApproved: boolean;
    documentsSubmitted: string[];
    encumbranceChecked: boolean;
    legalClearanceCertificate: boolean;
    verificationNotes?: string;
  };
  owner: {
    name: string;
    email: string;
    phone: string;
    type: "Individual Owner" | "Builder" | "Channel Partner";
  };
  assignedAgent?: {
    id: string;
    name: string;
    phone: string;
    email: string;
  };
  assignedAgentId?: string;
  approvalStatus: ApprovalStatus;
  rejectionReason?: string;
  correctionNotes?: string;
  lifeStatus: PropertyLifeStatus;
  viewsCount: number;
  enquiriesCount: number;
  featured: boolean;
  submittedAt: string;
  updatedAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
}

export type ProjectStatus = "New Launch" | "Under Construction" | "Ready to Move" | "Completed" | "On Hold";

export interface AdminProject {
  id: string;
  code: string;
  name: string;
  developerName: string;
  location: {
    locality: string;
    city: string;
    state: string;
  };
  category: "Residential Luxury" | "Commercial Tech Park" | "Integrated Township" | "Gated Enclave";
  status: ProjectStatus;
  startingPrice: string;
  startingPriceValue: number;
  priceRange: string;
  totalUnits: number;
  availableUnits: number;
  launchDate: string;
  expectedCompletion: string;
  reraId: string;
  description: string;
  amenities: string[];
  image: string;
  gallery: string[];
  brochureUrl?: string;
  enquiriesCount: number;
  published: boolean;
  featured: boolean;
  createdAt: string;
  updatedAt: string;
}

export type LeadStatus = "NEW" | "CONTACTED" | "SITE_VISIT_SCHEDULED" | "NEGOTIATION" | "CLOSED_WON" | "CLOSED_LOST";
export type LeadPriority = "URGENT" | "HIGH" | "MEDIUM" | "LOW";

export interface AdminEnquiry {
  id: string;
  referenceNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  propertyId?: string;
  propertyTitle?: string;
  propertyCode?: string;
  projectId?: string;
  projectName?: string;
  enquiryType: "Property Purchase" | "Rental Lease" | "Project Investment" | "Site Visit Request" | "General Question" | "BUY" | "RENT" | "COMMERCIAL" | "PROJECT";
  status: LeadStatus;
  priority: LeadPriority;
  budgetRange?: string;
  preferredCity?: string;
  message: string;
  source?: "WEB" | "PHONE" | "WALKIN" | "WHATSAPP";
  assignedAgentId?: string;
  assignedAgentName?: string;
  notes: {
    id: string;
    author: string;
    note: string;
    timestamp: string;
  }[];
  createdAt: string;
  updatedAt: string;
}

export interface AdminCustomer {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  customerType: "Buyer" | "Tenant" | "Investor" | "Owner" | "BUYER" | "TENANT" | "INVESTOR";
  status: "ACTIVE" | "INACTIVE" | "VIP";
  totalEnquiries: number;
  enquiriesCount?: number;
  savedPropertiesCount: number;
  registeredDate: string;
  lastActive: string;
}

export interface AdminAgent {
  id: string;
  name: string;
  email: string;
  phone: string;
  agencyName?: string;
  licenseNumber: string;
  operatingCities: string[];
  activeListingsCount: number;
  closedDealsCount: number;
  rating: number;
  status: "VERIFIED" | "PENDING_VERIFICATION" | "SUSPENDED";
  joinedAt: string;
  city?: string;
  specialization?: string[];
}

export interface AdminDeveloper {
  id: string;
  name: string;
  legalEntityName: string;
  headquarters: string;
  establishedYear: number;
  totalProjects: number;
  ongoingProjects: number;
  completedProjects: number;
  reraRegistrationNumber: string;
  contactPerson: string;
  contactEmail: string;
  contactPhone: string;
  website?: string;
  websiteUrl?: string;
  status: "VERIFIED" | "PENDING";
  tier?: "ENTERPRISE" | "PREMIUM" | "STANDARD";
}

export interface AdminActivityLog {
  id: string;
  timestamp: string;
  actor: {
    id: string;
    name: string;
    role: string;
    email: string;
  };
  action: string;
  entityType: "PROPERTY" | "PROJECT" | "ENQUIRY" | "USER" | "SETTING" | "SETTINGS" | "APPROVAL" | "CUSTOMER" | "AUTH";
  entityId: string;
  entityTitle: string;
  details: string;
  status: "SUCCESS" | "WARNING" | "FAILURE";
  ipAddress?: string;
}

export interface AdminDashboardKPIs {
  totalProperties: number;
  activeProperties: number;
  pendingApprovals: number;
  rejectedProperties: number;
  totalProjects: number;
  totalEnquiries: number;
  totalCustomers: number;
  registeredAgents: number;
  growthMetrics: {
    propertiesMoM: number;
    enquiriesMoM: number;
    customersMoM: number;
    approvalsAvgHours: number;
  };
}

export interface AdminOwner {
  id: string;
  name: string;
  email: string;
  phone: string;
  ownerType: "Individual Owner" | "Builder" | "Channel Partner" | "NRI Investor" | "Family Office";
  city: string;
  propertiesCount: number;
  totalPortfolioValue: string;
  kycVerified: boolean;
  status: "ACTIVE" | "INACTIVE";
  registeredDate: string;
}

export interface AdminNotification {
  id: string;
  title: string;
  description: string;
  category: "PROPERTY" | "APPROVAL" | "ENQUIRY" | "PROJECT" | "SYSTEM";
  type: "info" | "success" | "warning" | "error";
  read: boolean;
  timestamp: string;
  href?: string;
  link?: string;
  message?: string;
  severity?: "LOW" | "NORMAL" | "WARNING" | "CRITICAL";
}

export interface AdminSettings {
  companyName: string;
  corporateEmail: string;
  supportPhone: string;
  reraBrokerRegistration: string;
  gstin: string;
  cin: string;
  defaultLocation: string;
  timezone: string;
  dateFormat: string;
  autoAssignAgents: boolean;
  requireReraVerificationBeforePublish: boolean;
  sessionTimeoutMinutes: number;
  maintenanceMode: boolean;
}

