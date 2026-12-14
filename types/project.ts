export type ProjectStatus = "New Launch" | "Under Construction" | "Ready to Move";

export type ProjectType = "Residential" | "Commercial" | "Mixed Use" | "Plotted Development";

export interface Project {
  id: string;
  name: string;
  slug: string;
  developer: string;
  location: string;
  city: string;
  status: ProjectStatus;
  type: ProjectType;
  priceStarting: string;
  priceNumber: number; // approximate starting price in INR
  configurations: string; // e.g. "2, 3 & 4 BHK", "Office Suites"
  unitsCount: string;
  completionYear: string;
  image: string;
  highlights: string[];
  description: string;
  sampleReraRef: string;
  featured?: boolean;
}
