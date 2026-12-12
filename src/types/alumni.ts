import { type AlumniIndustry, type EngineeringBranch } from "@/lib/constants/chapter";

export interface ChapterMetric {
  id: string;
  value: string;
  numericTarget?: number;
  suffix?: string;
  label: string;
  note: string;
  isPlaceholderSlot?: boolean;
}

export interface CommitteeSeat {
  id: string;
  roleTitle: string;
  tenure: string;
  holderName: string;
  batchYear: number;
  branch: EngineeringBranch;
  hyderabadZone: string;
  mandate: string;
  photoSrc?: string;
  isClientSlot: boolean;
}

export interface ChapterEvent {
  id: string;
  slug: string;
  title: string;
  category: "Founders' Day" | "Social & Family" | "Entrepreneurship" | "Mentorship";
  dateDisplay: string;
  timeWindow: string;
  venueZone: string;
  format: string;
  summary: string;
  highlights: string[];
  imageSrc: string;
  isClientSlot: boolean;
}

export interface AlumnusDossier {
  id: string;
  fullName: string;
  batchYear: number;
  branch: EngineeringBranch;
  industry: AlumniIndustry;
  hyderabadZone: string;
  headlineRole: string;
  bio: string;
  portraitSrc?: string;
  isRepresentativeSlot: boolean;
}

export interface GalleryPlate {
  id: string;
  title: string;
  eraTag: string;
  category: "Campus Heritage" | "Hyderabad Skyline" | "Algorithmic Print" | "Chapter Archive";
  aspect: "16:9" | "4:3";
  imageSrc?: string;
  proceduralSeed?: { batchYear: number; branch: EngineeringBranch };
  isClientSlot: boolean;
}

export interface InitiativePillar {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  description: string;
  actionLabel: string;
  metricsLabel: string;
}

export interface MembershipPayload {
  fullName: string;
  email: string;
  phone: string;
  batchYear: number;
  branch: EngineeringBranch;
  degree: string;
  rollNumber?: string;
  headlineRole: string;
  industry: string;
  hyderabadZone: string;
  linkedInUrl?: string;
}

export type MembershipDeliveryMode = "smtp" | "resend" | "unconfigured";

export interface MembershipSubmissionResult {
  deliveryMode: MembershipDeliveryMode;
  recipientEmail: string;
  mailtoHref?: string;
  summaryText: string;
}
