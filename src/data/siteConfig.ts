import { type ChapterMetric } from "@/types/alumni";

export const SITE_CONFIG = {
  brandTitle: "NIT Warangal Alumni Association · Hyderabad Chapter",
  shortAcronym: "NITWAAH",
  domain: "www.nitwaah.in",
  parentPortalUrl: "https://alumni.nitw.ac.in/",
  parentPortalLabel: "NITW Central Alumni Portal (alumni.nitw.ac.in)",
  centralAssociationUrl: "https://www.nitwaa.in/",
  foundationYear: 1959,
  foundationDateLabel: "October 10, 1959",
  coordinates: {
    warangal: "17.9835° N, 79.5308° E",
    hyderabad: "17.3850° N, 78.4867° E",
  },
  officeAddress: {
    district: "Erragadda & HITEC Corridor",
    city: "Hyderabad, Telangana",
    note: "Mon – Sat · Member Desk & Registry Verification",
    contactEmail: "chapter@nitwaah.example",
  },
  hyderabadCorridors: [
    {
      id: "gachibowli",
      name: "Gachibowli & Financial District",
      focus: "Founders' Day Galas, Global Tech & Enterprise Leadership",
      x: 0.2,
      y: 0.66,
    },
    {
      id: "hitec",
      name: "HITEC City & Durgam Cheruvu",
      focus: "Startup Conclaves, Product & Engineering Mixers",
      x: 0.34,
      y: 0.44,
    },
    {
      id: "erragadda",
      name: "Erragadda Chapter House",
      focus: "NITWAA Regional Coordination & Alumni Records Desk",
      x: 0.52,
      y: 0.23,
    },
    {
      id: "jubilee",
      name: "Jubilee Hills & Banjara",
      focus: "Executive Council Roundtables & Patron Fellowships",
      x: 0.52,
      y: 0.64,
    },
    {
      id: "secunderabad",
      name: "Begumpet & Secunderabad",
      focus: "Annual Meet, Greet & Treat Family Gatherings",
      x: 0.78,
      y: 0.33,
    },
  ],
  hero: {
    eyebrow: "WARANGAL TO HYDERABAD · EST. OCT 10, 1959",
    headlineLine1: "NIT Warangal Alumni Association",
    headlineLine2: "· Hyderabad Chapter",
    lead: "You walked beneath the curved blue tower in Warangal. Today, connect with fellow RECW & NITW graduates living, leading, and building across Greater Hyderabad.",
    primaryCta: "Join Hyderabad Chapter",
    secondaryCta: "Open Alumni Directory",
  },
  hyderabadPillars: [
    {
      code: "01",
      title: "Founders' Day & Family Socials",
      description:
        "From October Founders' Day dinners in Gachibowli to the New Year Meet, Greet & Treat in Begumpet—reconnecting batches and families across decades.",
      href: "/events",
      cta: "Explore Gatherings",
    },
    {
      code: "02",
      title: "New to Hyderabad? Relocation Desk",
      description:
        "First job in HITEC City or relocating mid-career? Plug straight into neighborhood peers, local chapter mentors, and trusted NITW referral circles.",
      href: "/directory",
      cta: "Find Batchmates",
    },
    {
      code: "03",
      title: "GEC Founder & CXO Network",
      description:
        "Candid operator roundtables, angel conversations, and startup showcases anchored by NITW founders scaling across Hyderabad's innovation hubs.",
      href: "/initiatives",
      cta: "View Syndicate",
    },
    {
      code: "04",
      title: "Warangal Campus Mentorship",
      description:
        "Bridging Hyderabad's engineering veterans back to Warangal undergraduates through structured 1-on-1 mentorship pods and merit scholarships.",
      href: "/initiatives",
      cta: "Give Back",
    },
  ],
  legacyFacts: [
    {
      id: "founded",
      value: "1959",
      numericTarget: 1959,
      label: "First REC of India",
      note: "Foundation stone laid Oct 10, 1959 in Warangal",
    },
    {
      id: "distance",
      value: "148 km",
      numericTarget: 148,
      suffix: " km",
      label: "NH-163 Campus Corridor",
      note: "Direct Deccan link from NITW Main Gate to Hyderabad",
    },
    {
      id: "global-alumni",
      value: "42,000+",
      numericTarget: 42000,
      suffix: "+",
      label: "Global NITW Alumni Network",
      note: "Connected centrally via alumni.nitw.ac.in",
    },
    {
      id: "hyderabad-chapters",
      value: "5",
      numericTarget: 5,
      label: "Hyderabad Chapter Hubs",
      note: "Editable chapter headcount slot in src/data/siteConfig.ts",
      isPlaceholderSlot: true,
    },
  ] satisfies ChapterMetric[],
  decadeCorridor: [
    {
      era: "1959 — 1969",
      title: "The First Regional Engineering College",
      tag: "RECW FOUNDATION",
      detail:
        "Established on October 10, 1959 as India's inaugural REC, forging core civil, electrical, and mechanical pioneers in Warangal.",
    },
    {
      era: "1970 — 1989",
      title: "Industrial Architects & Public Builders",
      tag: "INFRASTRUCTURE ERA",
      detail:
        "Graduates steered national power grids, heavy manufacturing, space research, and state engineering leadership across Telangana.",
    },
    {
      era: "1990 — 2001",
      title: "The HITEC City & Telecom Surge",
      tag: "HYDERABAD CORRIDOR",
      detail:
        "RECW engineers helped anchor Hyderabad's earliest software towers, semiconductor labs, and global technology delivery centers.",
    },
    {
      era: "2002 — 2015",
      title: "Elevated to NIT Warangal",
      tag: "INSTITUTE OF NATIONAL IMPORTANCE",
      detail:
        "Transitioned formally to National Institute of Technology Warangal, multiplying research output and global alumni leadership.",
    },
    {
      era: "2016 — PRESENT",
      title: "Hyderabad Chapter Home (NITWAAH)",
      tag: "LIVING NETWORK",
      detail:
        "Uniting multi-generational batches living in Hyderabad through Founders' Day galas, relocation mentoring, and startup conclaves.",
    },
  ],
};
