import { type ChapterEvent } from "@/types/alumni";

/**
 * CLIENT DATA SLOT:
 * Authentic Hyderabad Chapter flagship event formats.
 * Update exact dates, ticket tiers, and venue names in `src/data/events.ts`.
 */
export const CHAPTER_EVENTS: ChapterEvent[] = [
  {
    id: "evt-founders-day",
    slug: "annual-founders-day-gala",
    title: "Annual Founders' Day Gala & Felicitation",
    category: "Founders' Day",
    dateDisplay: "Annual · October",
    timeWindow: "18:30 — 22:30 IST",
    venueZone: "Gachibowli Convention District, Hyderabad",
    format: "Keynote · Jubilee Honors · Chapter Banquet",
    summary:
      "Honoring October 10, 1959—the founding of India's first REC—with senior RECW pioneers, NITW faculty guests, and Silver & Golden Jubilee batch felicitations.",
    highlights: [
      "Golden & Silver Jubilee Batch Medallions",
      "Distinguished Alumnus Address & Fireside",
      "Family Dinner & Batch Photographs",
    ],
    imageSrc: "/images/editorial/nitw-main-building.jpg",
    isClientSlot: true,
  },
  {
    id: "evt-meet-greet-treat",
    slug: "new-year-meet-greet-treat",
    title: "New Year Meet, Greet & Treat",
    category: "Social & Family",
    dateDisplay: "Annual · January",
    timeWindow: "11:00 — 16:00 IST",
    venueZone: "Begumpet & Secunderabad Heritage Lawn",
    format: "All-Batches Family Gathering",
    summary:
      "Hyderabad Chapter's signature multi-generational Sunday gathering uniting alumni families from 1960s RECW cohorts through newly arrived NITW graduates.",
    highlights: [
      "Cross-Decade Batch Icebreakers",
      "New-to-Hyderabad Young Alumni Desk",
      "Cultural Programming & Regional Lunch",
    ],
    imageSrc: "/images/editorial/warangal-campus-1959.jpg",
    isClientSlot: true,
  },
  {
    id: "evt-gec-curtain-raiser",
    slug: "nitw-gec-hyderabad-conclave",
    title: "NITW Global Entrepreneurship Conclave — Hyderabad Edition",
    category: "Entrepreneurship",
    dateDisplay: "Bi-Annual · Q1 & Q3",
    timeWindow: "09:30 — 18:00 IST",
    venueZone: "HITEC City & T-Hub Corridor, Hyderabad",
    format: "Founder Panels · Seed Pitch · Angel Table",
    summary:
      "Convening NITW founders, semiconductor/AI operators, and institutional investors across Hyderabad's innovation corridor for candid company-building playbooks.",
    highlights: [
      "RECW / NITW Founder Lightning Talks",
      "Curated Seed & Series-A Office Hours",
      "AI, Semiconductor & DeepTech Roundtables",
    ],
    imageSrc: "/images/editorial/hyderabad-dusk-corridor.jpg",
    isClientSlot: true,
  },
  {
    id: "evt-mentorship-symposium",
    slug: "hyderabad-student-mentorship-bridge",
    title: "Campus-to-Hyderabad Mentorship & Relocation Mixer",
    category: "Mentorship",
    dateDisplay: "Quarterly",
    timeWindow: "16:00 — 19:30 IST",
    venueZone: "Financial District & Erragadda Hybrid",
    format: "1-on-1 Cohort Pairing · Career Clinics",
    summary:
      "Structured career guidance, internship pathways, and Hyderabad onboarding connecting chapter veterans directly with Warangal campus scholars.",
    highlights: [
      "Branch-Matched Senior Mentor Pairing",
      "Resume & System Architecture Clinics",
      "Scholarship Cohort Announcement",
    ],
    imageSrc: "/images/editorial/warangal-campus-1959.jpg",
    isClientSlot: true,
  },
];
