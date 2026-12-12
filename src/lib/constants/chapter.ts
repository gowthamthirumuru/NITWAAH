/**
 * Canonical domain constants for the NITWAAH Hyderabad Chapter.
 * Keeping academic branches, eras, industries, and zones in a single module
 * guarantees consistent validation across UI filters, forms, and API routes.
 */

export const BATCH_YEAR_RANGE = {
  min: 1959,
  max: 2026,
  defaultYear: 2002,
} as const;

export const ENGINEERING_BRANCHES = [
  "CSE",
  "ECE",
  "EEE",
  "MECH",
  "CIVIL",
  "CHEM",
  "MET",
  "BIO",
] as const;

export type EngineeringBranch = (typeof ENGINEERING_BRANCHES)[number];

export const BRANCH_FULL_LABELS: Record<EngineeringBranch, string> = {
  CSE: "Computer Science & Engineering",
  ECE: "Electronics & Communication",
  EEE: "Electrical & Electronics",
  MECH: "Mechanical Engineering",
  CIVIL: "Civil Engineering",
  CHEM: "Chemical Engineering",
  MET: "Metallurgical & Materials Engineering",
  BIO: "Biotechnology",
};

export const BRANCH_SEARCH_SYNONYMS: Record<EngineeringBranch, string> = {
  CSE: "computer science software cse cs",
  ECE: "electronics communication ece vlsi silicon",
  EEE: "electrical electronics eee power",
  MECH: "mechanical robotics manufacturing mech",
  CIVIL: "civil structural infrastructure",
  CHEM: "chemical process pharma chem",
  MET: "metallurgy materials met alloys",
  BIO: "biotechnology bioinformatics bio",
};

export const DEGREE_PROGRAMS = [
  "B.Tech / B.E.",
  "M.Tech / M.E.",
  "MCA / MBA / M.Sc",
  "Ph.D",
] as const;

export type DegreeProgram = (typeof DEGREE_PROGRAMS)[number];

export const ALUMNI_INDUSTRIES = [
  "Tech & AI",
  "DeepTech & Semiconductor",
  "Infrastructure & Energy",
  "Venture & Finance",
  "Public Service",
  "Academia & Research",
] as const;

export type AlumniIndustry = (typeof ALUMNI_INDUSTRIES)[number];

export const MEMBERSHIP_INDUSTRIES = [...ALUMNI_INDUSTRIES, "Other"] as const;

export const HYDERABAD_ZONES = [
  "HITEC City",
  "Gachibowli",
  "Financial District",
  "Jubilee Hills",
  "Banjara Hills",
  "Begumpet",
  "Secunderabad",
  "Erragadda",
  "Madhapur",
  "Kokapet",
  "Other Hyderabad Area",
] as const;

export const DIRECTORY_DECADE_FILTERS = [
  "All",
  "1960s–70s",
  "1980s–90s",
  "2000s",
  "2010s–20s",
] as const;

export type DirectoryDecadeFilter = (typeof DIRECTORY_DECADE_FILTERS)[number];

export const EVENT_CATEGORIES = [
  "All",
  "Founders' Day",
  "Social & Family",
  "Entrepreneurship",
  "Mentorship",
] as const;

export const GALLERY_CATEGORIES = [
  "All",
  "Campus Heritage",
  "Hyderabad Skyline",
] as const;
