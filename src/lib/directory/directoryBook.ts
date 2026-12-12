import {
  BRANCH_FULL_LABELS,
  DIRECTORY_DECADE_FILTERS,
  type DirectoryDecadeFilter,
} from "@/lib/constants/chapter";
import { filterAlumniRecords } from "@/lib/directory/search";
import { type AlumnusDossier } from "@/types/alumni";

export { BRANCH_FULL_LABELS, DIRECTORY_DECADE_FILTERS, type DirectoryDecadeFilter };

export const DIRECTORY_PAGE_SIZE = 6;

export const ALPHABET_INDEX: readonly string[] = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

export interface DirectoryLetterSection {
  letter: string;
  items: AlumnusDossier[];
}

export interface DirectoryFolioPage {
  pageIndex: number;
  pageNumber: number;
  items: AlumnusDossier[];
  sections: DirectoryLetterSection[];
  lettersPresent: string[];
  letterRange: string;
}

export interface DirectorySpread {
  spreadIndex: number;
  left: DirectoryFolioPage | null;
  right: DirectoryFolioPage | null;
  lettersPresent: string[];
  letterRange: string;
}

export interface DirectoryBookModel {
  pages: DirectoryFolioPage[];
  spreads: DirectorySpread[];
  letterToPage: Record<string, number>;
  activeLetters: string[];
}

export function getMemberInitial(fullName: string): string {
  const ch = fullName.trim().charAt(0).toUpperCase();
  return ch >= "A" && ch <= "Z" ? ch : "#";
}

/**
 * Returns a fresh copy of alumni records strictly sorted alphabetically A -> Z
 * by full name, using batch year and ID as deterministic tie-breakers.
 */
export function sortAlumniAlphabetically(records: readonly AlumnusDossier[]): AlumnusDossier[] {
  return [...records].sort((a, b) => {
    const byName = a.fullName.localeCompare(b.fullName, "en", { sensitivity: "base" });
    if (byName !== 0) return byName;
    if (a.batchYear !== b.batchYear) return a.batchYear - b.batchYear;
    return a.id.localeCompare(b.id);
  });
}

export function filterDirectoryAlumni(
  sortedRecords: readonly AlumnusDossier[],
  filters: {
    query: string;
    branch: string;
    decade: DirectoryDecadeFilter;
  }
): AlumnusDossier[] {
  return filterAlumniRecords(sortedRecords, filters);
}

function formatLetterRange(letters: string[]): string {
  if (letters.length === 0) return "—";
  if (letters.length === 1) return letters[0];
  return `${letters[0]} — ${letters[letters.length - 1]}`;
}

export function buildDirectoryBookModel(
  records: readonly AlumnusDossier[],
  pageSize: number = DIRECTORY_PAGE_SIZE
): DirectoryBookModel {
  const safePageSize = Math.max(1, Math.floor(pageSize));
  const pages: DirectoryFolioPage[] = [];
  const letterToPage: Record<string, number> = {};
  const activeLetterSet = new Set<string>();

  for (
    let start = 0, pageIndex = 0;
    start < records.length;
    start += safePageSize, pageIndex += 1
  ) {
    const items = records.slice(start, start + safePageSize);
    const sections: DirectoryLetterSection[] = [];
    const pageLetters: string[] = [];

    for (const member of items) {
      const letter = getMemberInitial(member.fullName);
      activeLetterSet.add(letter);

      if (letterToPage[letter] === undefined) {
        letterToPage[letter] = pageIndex;
      }

      const lastSection = sections[sections.length - 1];
      if (!lastSection || lastSection.letter !== letter) {
        sections.push({
          letter,
          items: [member],
        });
        pageLetters.push(letter);
      } else {
        lastSection.items.push(member);
      }
    }

    pages.push({
      pageIndex,
      pageNumber: pageIndex + 1,
      items,
      sections,
      lettersPresent: pageLetters,
      letterRange: formatLetterRange(pageLetters),
    });
  }

  const spreads: DirectorySpread[] = [];
  for (let i = 0; i < pages.length; i += 2) {
    const left = pages[i] ?? null;
    const right = pages[i + 1] ?? null;
    const lettersPresent = Array.from(
      new Set([...(left?.lettersPresent ?? []), ...(right?.lettersPresent ?? [])])
    );
    spreads.push({
      spreadIndex: i / 2,
      left,
      right,
      lettersPresent,
      letterRange: formatLetterRange(lettersPresent),
    });
  }

  return {
    pages,
    spreads,
    letterToPage,
    activeLetters: Array.from(activeLetterSet),
  };
}
