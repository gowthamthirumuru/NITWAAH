import {
  ALUMNI_INDUSTRIES,
  BRANCH_FULL_LABELS,
  ENGINEERING_BRANCHES,
  HYDERABAD_ZONES,
} from "@/lib/constants/chapter";
import { type AlumnusDossier } from "@/types/alumni";

const DIRECTORY_ZONES = HYDERABAD_ZONES.filter(
  (zone) => zone !== "Other Hyderabad Area"
);

const FIRST_NAMES: readonly string[] = [
  "Raghavendra", "Siddharth", "Vikramaditya", "Ananya", "Suryanarayana",
  "Rajeshwar", "Padmavathi", "Prashanth", "Karthikeya", "Meghana",
  "Venkateshwarlu", "Harsha", "Nikhil", "Srinivasulu", "Abhinav",
  "Shruti", "Lakshmi", "Subramanyam", "Maheshwar", "Rohanendra",
  "Aditi", "Chaitanya", "Deepika", "Gautam", "Harini",
  "Ishaan", "Jayanth", "Kavya", "Lokesh", "Madhavi",
  "Nandini", "Omkar", "Pranav", "Ramya", "Sandeep",
  "Tarun", "Uday", "Vaishnavi", "Yashwanth", "Zoya",
  "Arjun", "Bhavana", "Charan", "Divya", "Eshwar",
  "Gaurav", "Hemanth", "Keerthi", "Manoj", "Neeraja",
];

const LAST_NAMES: readonly string[] = [
  "Rao", "Varma", "Nair", "Deshmukh", "Murthy",
  "Kulkarni", "Reddy", "Goud", "Sharma", "Krishnan",
  "Sastri", "Babu", "Choudary", "Agrawal", "Menon",
  "Iyer", "Patel", "Raju", "Prasad", "Verma",
  "Shukla", "Chakravarthy", "Narasimhan", "Joshi", "Kamat",
];

const ROLES_BY_INDUSTRY: Record<AlumnusDossier["industry"], readonly string[]> = {
  "Tech & AI": [
    "Staff Systems Architect · Distributed Cloud",
    "Engineering Director · Applied ML Platforms",
    "Principal Product Manager · Developer Tools",
    "Co-Founder & CTO · Computer Vision AI",
    "Founding Engineer · Real-Time Observability",
  ],
  "DeepTech & Semiconductor": [
    "VP Silicon Engineering · Edge AI SoCs",
    "Staff Physical Design Lead · RTL-to-GDSII",
    "Principal VLSI Verification Architect",
    "Lead Robotics Firmware Engineer",
    "Senior RF & Autonomous Sensor Lead",
  ],
  "Infrastructure & Energy": [
    "Managing Director · Precision Turbomachinery",
    "Chief Structural Consultant · Civic Bridges",
    "Director · Smart Grid & HVDC Transmission",
    "Head of Net-Zero Campus Structural Design",
    "Founder · Industrial Robotics & Cold-Chain",
  ],
  "Venture & Finance": [
    "Partner · DeepTech & Clean Grid Fund",
    "VP · Climate & Industrial Transition Equity",
    "Principal · Early-Stage B2B SaaS Venture",
    "Head of Quant Platform Architecture",
    "Operating Advisor · Hyderabad Startup Guild",
  ],
  "Public Service": [
    "Veteran State Engineering Advisor",
    "Senior Trustee · Campus Merit Scholarships",
    "Urban Waterworks & Transit Policy Fellow",
    "Civic Mobility Systems Coordinator",
    "Smart Municipality Infrastructure Advisor",
  ],
  "Academia & Research": [
    "Senior Principal Scientist · Flow Chemistry",
    "Computational Biologist · Biopharma Automation",
    "Principal Materials Fellow · Aerospace Alloys",
    "Research Director · Battery Chemistry Labs",
    "Adjunct Fellow · Distributed Systems & Photonics",
  ],
};

const SAMPLE_YEARS: readonly number[] = [
  1962, 1965, 1968, 1971, 1974, 1976, 1979, 1981, 1984, 1986,
  1988, 1990, 1991, 1993, 1995, 1996, 1998, 1999, 2001, 2002,
  2003, 2004, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012,
  2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022,
  2023, 2024, 2025,
];

/**
 * CLIENT DATA SLOT:
 * 100 representative NITWAAH Hyderabad alumni records powering the interactive
 * honeycomb directory sphere, A–Z open directory book, and `/directory` ledger.
 * Supply verified member records and optional `portraitSrc` paths when importing chapter data.
 */
export const ALUMNI_DIRECTORY: AlumnusDossier[] = Array.from({ length: 100 }, (_, i) => {
  const first = FIRST_NAMES[(i * 7 + 3) % FIRST_NAMES.length];
  const last = LAST_NAMES[(i * 11 + 5) % LAST_NAMES.length];
  const middleInitial = String.fromCharCode(65 + ((i * 3 + 10) % 26));
  const batchYear = SAMPLE_YEARS[(i * 13 + 2) % SAMPLE_YEARS.length];
  const branch = ENGINEERING_BRANCHES[(i * 5 + 1) % ENGINEERING_BRANCHES.length];
  const industry = ALUMNI_INDUSTRIES[(i * 3 + 2) % ALUMNI_INDUSTRIES.length];
  const hyderabadZone = DIRECTORY_ZONES[(i * 7 + 1) % DIRECTORY_ZONES.length];
  const roles = ROLES_BY_INDUSTRY[industry];
  const headlineRole = roles[i % roles.length];
  const era = batchYear <= 2001 ? "RECW" : "NITW";

  return {
    id: `nitwaah-${String(i + 1).padStart(3, "0")}-${batchYear}-${branch.toLowerCase()}`,
    fullName: `${first} ${last} ${middleInitial}.`,
    batchYear,
    branch,
    industry,
    hyderabadZone,
    headlineRole,
    bio: `${era} '${String(batchYear).slice(-2)} ${BRANCH_FULL_LABELS[branch]} graduate anchored in ${hyderabadZone}, contributing across ${industry.toLowerCase()} initiatives and mentoring visiting students from Warangal.`,
    isRepresentativeSlot: true,
  };
});
