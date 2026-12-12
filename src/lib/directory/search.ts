import {
  BRANCH_FULL_LABELS,
  BRANCH_SEARCH_SYNONYMS,
  type DirectoryDecadeFilter,
} from "@/lib/constants/chapter";
import { type AlumnusDossier } from "@/types/alumni";

/**
 * Checks whether a graduating cohort year falls inside a UI decade filter bucket.
 */
export function matchesDecadeFilter(
  batchYear: number,
  decade: DirectoryDecadeFilter
): boolean {
  switch (decade) {
    case "1960s–70s":
      return batchYear < 1980;
    case "1980s–90s":
      return batchYear >= 1980 && batchYear < 2000;
    case "2000s":
      return batchYear >= 2000 && batchYear < 2010;
    case "2010s–20s":
      return batchYear >= 2010;
    case "All":
    default:
      return true;
  }
}

/**
 * Builds a normalized search index string covering era aliases (RECW/NITW),
 * short cohort year (`'02`), branch names/synonyms, sector, and Hyderabad zone.
 */
export function buildAlumniSearchHaystack(member: AlumnusDossier): string {
  const era =
    member.batchYear <= 2001 ? "recw regional engineering college" : "nitw nit warangal";
  const shortYear = `'${String(member.batchYear).slice(-2)} ${String(member.batchYear).slice(-2)}`;
  const branchAliases = BRANCH_SEARCH_SYNONYMS[member.branch] ?? member.branch.toLowerCase();
  const branchFull = BRANCH_FULL_LABELS[member.branch] ?? "";

  return [
    member.fullName,
    String(member.batchYear),
    shortYear,
    era,
    `batch ${member.batchYear}`,
    member.branch,
    branchFull,
    branchAliases,
    member.industry,
    member.hyderabadZone,
    member.headlineRole,
  ]
    .join(" ")
    .toLowerCase();
}

export interface AlumniFilterOptions {
  query?: string;
  branch?: string;
  decade?: DirectoryDecadeFilter;
  predicate?: (member: AlumnusDossier) => boolean;
}

/**
 * Filters alumni records using multi-token search plus optional branch, decade, and custom predicates.
 */
export function filterAlumniRecords(
  records: readonly AlumnusDossier[],
  options: AlumniFilterOptions
): AlumnusDossier[] {
  const tokens = (options.query ?? "").trim().toLowerCase().split(/\s+/).filter(Boolean);
  const branch = options.branch ?? "All";
  const decade = options.decade ?? "All";

  return records.filter((member) => {
    if (options.predicate && !options.predicate(member)) {
      return false;
    }
    if (branch !== "All" && member.branch !== branch) {
      return false;
    }
    if (!matchesDecadeFilter(member.batchYear, decade)) {
      return false;
    }
    if (tokens.length > 0) {
      const haystack = buildAlumniSearchHaystack(member);
      return tokens.every((token) => haystack.includes(token));
    }
    return true;
  });
}
