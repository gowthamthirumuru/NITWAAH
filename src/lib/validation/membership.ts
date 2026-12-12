import {
  BATCH_YEAR_RANGE,
  DEGREE_PROGRAMS,
  ENGINEERING_BRANCHES,
  MEMBERSHIP_INDUSTRIES,
  type EngineeringBranch,
} from "@/lib/constants/chapter";
import { type MembershipPayload } from "@/types/alumni";

const VALID_BRANCHES = new Set<string>(ENGINEERING_BRANCHES);
const VALID_DEGREES = new Set<string>(DEGREE_PROGRAMS);
const VALID_INDUSTRIES = new Set<string>(MEMBERSHIP_INDUSTRIES);

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_ALLOWED_PATTERN = /^[+\d()\s.-]+$/;

/**
 * Strips CR/LF header-injection characters and trims whitespace.
 */
export function sanitizeSingleLine(input: unknown, maxLength: number): string {
  if (typeof input !== "string") return "";
  return input.replace(/[\r\n]+/g, " ").trim().slice(0, maxLength);
}

function normalizeOptionalHttpUrl(raw: unknown): { url?: string; valid: boolean } {
  const cleaned = sanitizeSingleLine(raw, 300);
  if (!cleaned) return { url: "", valid: true };

  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return { valid: false };
    }
    return { url: parsed.toString(), valid: true };
  } catch {
    return { valid: false };
  }
}

export function parseMembershipPayload(
  raw: unknown
): { data?: MembershipPayload; error?: string } {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { error: "Invalid request payload." };
  }

  const obj = raw as Record<string, unknown>;

  const fullName = sanitizeSingleLine(obj.fullName, 120);
  const email = sanitizeSingleLine(obj.email, 254);
  const phone = sanitizeSingleLine(obj.phone, 32);
  const batchYear = Number(obj.batchYear);
  const branch = sanitizeSingleLine(obj.branch, 16);
  const degree = sanitizeSingleLine(obj.degree, 48);
  const rollNumber = sanitizeSingleLine(obj.rollNumber, 32);
  const headlineRole = sanitizeSingleLine(obj.headlineRole, 160);
  const industry = sanitizeSingleLine(obj.industry, 64);
  const hyderabadZone = sanitizeSingleLine(obj.hyderabadZone, 64);
  const linkedIn = normalizeOptionalHttpUrl(obj.linkedInUrl);

  if (fullName.length < 2) {
    return { error: "Please enter your full name." };
  }
  if (!EMAIL_PATTERN.test(email)) {
    return { error: "Please provide a valid email address." };
  }
  if (phone.length < 7 || !PHONE_ALLOWED_PATTERN.test(phone)) {
    return { error: "Please enter a valid contact / WhatsApp number." };
  }
  if (
    !Number.isInteger(batchYear) ||
    batchYear < BATCH_YEAR_RANGE.min ||
    batchYear > BATCH_YEAR_RANGE.max
  ) {
    return {
      error: `Batch year must be between ${BATCH_YEAR_RANGE.min} and ${BATCH_YEAR_RANGE.max}.`,
    };
  }
  if (!VALID_BRANCHES.has(branch)) {
    return { error: "Please select a valid engineering branch." };
  }
  if (!degree || !VALID_DEGREES.has(degree)) {
    return { error: "Please select your degree program." };
  }
  if (headlineRole.length < 2) {
    return { error: "Please enter your current role and organization." };
  }
  if (!industry || !VALID_INDUSTRIES.has(industry)) {
    return { error: "Please select an industry track." };
  }
  if (!hyderabadZone) {
    return { error: "Please select your Hyderabad neighborhood or zone." };
  }
  if (!linkedIn.valid) {
    return { error: "LinkedIn URL must be a valid http(s) link." };
  }

  return {
    data: {
      fullName,
      email,
      phone,
      batchYear,
      branch: branch as EngineeringBranch,
      degree,
      rollNumber,
      headlineRole,
      industry,
      hyderabadZone,
      linkedInUrl: linkedIn.url,
    },
  };
}
