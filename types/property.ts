export type PropertyType =
  | "Apartment"
  | "Villa"
  | "Independent House"
  | "Plots"
  | "Commercial"
  | "Office";

export type PropertyPurpose = "Buy" | "Rent";

export type FurnishingStatus = "Unfurnished" | "Semi-Furnished" | "Fully Furnished";

export type TenantPreference = "Family" | "Bachelors" | "Company Lease" | "Anyone";

export type CityName =
  | "Bengaluru"
  | "Hyderabad"
  | "Chennai"
  | "Pune"
  | "Mumbai"
  | "Delhi NCR";

export interface Room3DHotspot {
  id: string;
  name: string;
  targetRoomId: string;
  position: [number, number, number];
  label?: string;
}

export interface Room3DData {
  id: string;
  name: string;
  floorId: string;
  position: [number, number, number];
  rotationY?: number;
  description?: string;
  dimensions?: string;
  hotspots?: Room3DHotspot[];
}

export interface Floor3DData {
  id: string;
  name: string;
  level: number;
  height: number;
}

export interface Model3DConfig {
  has3DWalkthrough: boolean;
  modelUrl?: string;
  interiorModelUrl?: string;
  previewImage?: string;
  initialRoomId?: string;
  floors: Floor3DData[];
  rooms: Room3DData[];
}

export interface Property {
  id: string;
  code: string;
  title: string;
  slug: string;
  price: number; // For Buy: total price in INR. For Rent: monthly rent in INR.
  securityDeposit?: number; // For Rent
  maintenance?: number; // Optional monthly maintenance
  purpose: PropertyPurpose;
  type: PropertyType;
  city: CityName;
  location: string;
  locality: string;
  beds: number;
  baths: number;
  areaSqFt: number;
  furnishing?: FurnishingStatus;
  tenantPreference?: TenantPreference;
  possession: string; // e.g. "Ready to Move", "Dec 2026", "Immediate"
  availableFrom?: string; // For Rent
  sampleReraRef: string;
  sampleMetricNote: string;
  image: string;
  gallery: string[];
  tag: string;
  featured?: boolean;
  verified?: boolean;
  description: string;
  amenities: string[];
  facing?: "North" | "East" | "North-East" | "South-East" | "North-West" | "South-West" | "West" | "South";
  floor?: string;
  has3DModel?: boolean;
  model3D?: Model3DConfig;
}
