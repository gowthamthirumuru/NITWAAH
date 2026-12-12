import { type CommitteeSeat } from "@/types/alumni";

/**
 * CLIENT DATA SLOT:
 * Replace `holderName`, `batchYear`, `branch`, `mandate`, and `photoSrc` with
 * the verified NITWAAH Hyderabad Chapter Executive Committee roster.
 * Keep `isClientSlot: false` once real records are inserted.
 */
export const COMMITTEE_SEATS: CommitteeSeat[] = [
  {
    id: "ec-president",
    roleTitle: "Chapter President",
    tenure: "Executive Council · 2026–2028",
    holderName: "Executive Seat · President",
    batchYear: 1986,
    branch: "MECH",
    hyderabadZone: "Jubilee Hills",
    mandate:
      "Presides over Hyderabad Chapter governance, central NITWAA coordination, and strategic institutional endowments with NIT Warangal.",
    isClientSlot: true,
  },
  {
    id: "ec-vp",
    roleTitle: "Vice President",
    tenure: "Executive Council · 2026–2028",
    holderName: "Executive Seat · Vice President",
    batchYear: 1994,
    branch: "CSE",
    hyderabadZone: "Gachibowli",
    mandate:
      "Chairs chapter enterprise alliances, Global Entrepreneurship Conclave (GEC) Hyderabad tracks, and multi-cohort leadership forums.",
    isClientSlot: true,
  },
  {
    id: "ec-secretary",
    roleTitle: "General Secretary",
    tenure: "Executive Council · 2026–2028",
    holderName: "Executive Seat · General Secretary",
    batchYear: 2001,
    branch: "ECE",
    hyderabadZone: "HITEC City",
    mandate:
      "Steers chapter communications, membership verification registries, and annual Founders' Day & Meet, Greet & Treat operations.",
    isClientSlot: true,
  },
  {
    id: "ec-treasurer",
    roleTitle: "Honorary Treasurer",
    tenure: "Executive Council · 2026–2028",
    holderName: "Executive Seat · Treasurer",
    batchYear: 1998,
    branch: "EEE",
    hyderabadZone: "Begumpet",
    mandate:
      "Oversees chapter stewardship, lifetime membership dues, scholarship disbursements, and transparent annual audit filings.",
    isClientSlot: true,
  },
  {
    id: "ec-mentorship",
    roleTitle: "Director · Mentorship & Campus Bridge",
    tenure: "Executive Council · 2026–2028",
    holderName: "Executive Seat · Mentorship Lead",
    batchYear: 2010,
    branch: "CSE",
    hyderabadZone: "Financial District",
    mandate:
      "Connects final-year NIT Warangal students with Hyderabad-based principal engineers, founders, and research fellows.",
    isClientSlot: true,
  },
  {
    id: "ec-community",
    roleTitle: "Joint Secretary · Batch Chapters",
    tenure: "Executive Council · 2026–2028",
    holderName: "Executive Seat · Batch Coordinator",
    batchYear: 2015,
    branch: "CIVIL",
    hyderabadZone: "Erragadda",
    mandate:
      "Coordinates Silver & Golden Jubilee reunions, young-alumni onboarding, and cultural hospitality across Hyderabad zones.",
    isClientSlot: true,
  },
];
