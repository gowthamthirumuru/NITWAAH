"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Briefcase,
  ChevronRight,
  GraduationCap,
  MapPin,
  RotateCcw,
  Search,
  UserRound,
  X,
} from "lucide-react";
import { ALUMNI_DIRECTORY } from "@/data/alumni";
import { ENGINEERING_BRANCHES } from "@/lib/constants/chapter";
import {
  ALPHABET_INDEX,
  BRANCH_FULL_LABELS,
  buildDirectoryBookModel,
  DIRECTORY_DECADE_FILTERS,
  DIRECTORY_PAGE_SIZE,
  type DirectoryDecadeFilter,
  type DirectoryFolioPage,
  filterDirectoryAlumni,
  sortAlumniAlphabetically,
} from "@/lib/directory/directoryBook";
import { type AlumnusDossier } from "@/types/alumni";
import { cn } from "@/lib/utils";

interface OpenBookModalProps {
  open: boolean;
  onClose: () => void;
}

function AlumniAvatar({
  member,
  size = "sm",
}: {
  member: AlumnusDossier;
  size?: "sm" | "lg";
}) {
  const dim = size === "lg" ? "h-16 w-16" : "h-8 w-8 sm:h-9 sm:w-9";
  const iconDim = size === "lg" ? "h-7 w-7" : "h-4 w-4";

  return (
    <div
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#2563A8]/22 bg-[#EEF5FC] text-[#2563A8]",
        dim
      )}
    >
      {member.portraitSrc ? (
        <Image
          src={member.portraitSrc}
          alt={member.fullName}
          fill
          sizes={size === "lg" ? "64px" : "36px"}
          className="object-cover"
        />
      ) : (
        <UserRound className={iconDim} aria-hidden="true" />
      )}
    </div>
  );
}

function FolioPageContent({
  page,
  totalPages,
  side,
  onSelectMember,
  onNavigate,
  canNavigate,
  selectedId,
  isPartialFinalPage,
  totalMatching,
}: {
  page: DirectoryFolioPage;
  totalPages: number;
  side: "left" | "right" | "single";
  onSelectMember: (member: AlumnusDossier) => void;
  onNavigate?: () => void;
  canNavigate: boolean;
  selectedId?: string | null;
  isPartialFinalPage?: boolean;
  totalMatching?: number;
}) {
  return (
    <div
      className={cn(
        "flex flex-col p-3.5 sm:px-5 sm:py-3.5 lg:px-6 lg:py-3.5",
        side === "single" ? "pl-5 pr-4" : "h-full justify-between"
      )}
    >
      <div className={cn("flex flex-col", side !== "single" && "min-h-0 flex-1")}>
        {/* Running Page Header */}
        <div className="mb-1.5 flex shrink-0 items-center justify-between border-b border-[#2563A8]/14 pb-1.5 font-mono text-[10px] uppercase tracking-[0.15em]">
          <span className="font-semibold text-[#D96B27]">NITWAAH</span>
          <span className="text-[#5B6D87]">
            PAGE {String(page.pageNumber).padStart(2, "0")} / {String(totalPages).padStart(2, "0")}
          </span>
        </div>

        {/* Grouped Alphabetical Member Rows (No "(cont.)", No Excessive Blank Bottom Space) */}
        <div
          className={cn(
            "space-y-1",
            side !== "single" && "min-h-0 flex-1 overflow-y-auto pr-0.5"
          )}
        >
          {page.sections.map((section) => (
            <div key={`${page.pageIndex}-${section.letter}`} className="space-y-0.5">
              <div className="flex items-center gap-2 pt-0.5">
                <span className="font-serif text-[11.5px] font-bold leading-none text-[#D96B27]">
                  {section.letter}
                </span>
                <div className="h-px flex-1 bg-[#2563A8]/12" />
              </div>

              <div className="divide-y divide-[#2563A8]/10">
                {section.items.map((member) => {
                  const era = member.batchYear <= 2001 ? "RECW" : "NITW";
                  const shortYear = String(member.batchYear).slice(-2);
                  const isActive = selectedId === member.id;

                  return (
                    <button
                      key={member.id}
                      type="button"
                      onClick={() => onSelectMember(member)}
                      data-directory-book-row={member.id}
                      className={cn(
                        "group flex w-full items-center gap-2.5 rounded-lg border-l-2 px-1.5 py-1.5 text-left transition-all sm:gap-3 sm:px-2",
                        isActive
                          ? "border-[#D96B27] bg-[#E8F2FC]"
                          : "border-transparent hover:border-[#D96B27] hover:bg-[#EDF5FD]/85"
                      )}
                    >
                      <AlumniAvatar member={member} size="sm" />

                      <div className="min-w-0 flex-1">
                        {/* Desktop keeps name + badge aligned; Mobile lets full name breathe edge-to-edge */}
                        <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between sm:gap-2">
                          <span className="font-serif text-[14.5px] font-semibold leading-snug text-[#08152B] group-hover:text-[#153664] sm:truncate sm:text-[15px]">
                            {member.fullName}
                          </span>
                          <div className="mt-0.5 flex items-center gap-1.5 sm:mt-0 sm:shrink-0">
                            <span className="inline-flex rounded-full border border-[#2563A8]/15 bg-white/85 px-2 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-wider text-[#2563A8]">
                              {era} &apos;{shortYear} · {member.branch}
                            </span>
                            <span className="font-mono text-[9.5px] text-[#5B6D87] sm:hidden">
                              · {member.hyderabadZone}
                            </span>
                          </div>
                        </div>

                        <div className="mt-0.5 flex items-center justify-between gap-2 text-[11px] text-[#42556E] sm:text-[11.5px]">
                          <span className="truncate">{member.headlineRole}</span>
                          <span className="hidden shrink-0 font-mono text-[10px] text-[#5B6D87] sm:inline">
                            {member.hyderabadZone}
                          </span>
                        </div>
                      </div>

                      <ChevronRight
                        className="h-3.5 w-3.5 shrink-0 text-[#94A3B8] transition-transform group-hover:translate-x-0.5 group-hover:text-[#2563A8]"
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Intentional End-of-Roster Footer on Partially Filled Last Page */}
          {isPartialFinalPage && (
            <div className="mt-3 rounded-lg border border-dashed border-[#2563A8]/18 bg-[#F4F9FE]/80 px-3 py-2.5 text-center">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#2563A8]">
                End of Alphabetical Directory · {totalMatching} Records Shown
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Desktop Clean Navigation Footer (No "FOLIO XX") */}
      {side !== "single" && (
        <div className="mt-2 flex shrink-0 items-center border-t border-[#2563A8]/12 pt-2 font-mono text-[10.5px]">
          {side === "left" ? (
            <button
              type="button"
              onClick={onNavigate}
              disabled={!canNavigate}
              className="font-medium text-[#2563A8] transition-colors hover:text-[#D96B27] disabled:cursor-not-allowed disabled:opacity-35"
            >
              ← Turn Back
            </button>
          ) : (
            <button
              type="button"
              onClick={onNavigate}
              disabled={!canNavigate}
              className="ml-auto font-medium text-[#2563A8] transition-colors hover:text-[#D96B27] disabled:cursor-not-allowed disabled:opacity-35"
            >
              Turn Page →
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function EndpaperColophonPage({
  filteredCount,
  hasActiveFilter,
  onResetFilters,
  onClose,
}: {
  filteredCount: number;
  hasActiveFilter: boolean;
  onResetFilters: () => void;
  onClose: () => void;
}) {
  return (
    <div className="flex h-full flex-col justify-between p-6 text-center sm:p-7">
      <div className="flex items-center justify-between border-b border-[#2563A8]/12 pb-2 font-mono text-[10px] uppercase tracking-[0.15em] text-[#5B6D87]">
        <span className="font-semibold text-[#D96B27]">NITWAAH</span>
        <span>END OF LEDGER</span>
      </div>

      <div className="mx-auto max-w-xs space-y-3.5 py-4">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-[#2563A8]/18 bg-[#EEF5FC] text-[#2563A8]">
          <BookOpen className="h-5 w-5" aria-hidden="true" />
        </div>
        <h3 className="font-serif text-xl text-[#08152B]">
          {hasActiveFilter ? "End of Matching Alumni" : "Complete A–Z Chapter Roster"}
        </h3>
        <p className="text-xs leading-relaxed text-[#42556E]">
          Showing {filteredCount} {filteredCount === 1 ? "graduate" : "graduates"} listed
          alphabetically across Greater Hyderabad. Select any entry to inspect their batch and role
          dossier.
        </p>

        <div className="flex flex-col items-center gap-2 pt-1">
          {hasActiveFilter && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#2563A8]/20 bg-white px-4 py-1.5 text-xs font-semibold text-[#2563A8] transition-colors hover:bg-[#EBF4FD]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Show Full A–Z Directory</span>
            </button>
          )}
          <Link
            href="/membership"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#2563A8] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#153664]"
          >
            <span>Add Your Name to Directory</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="border-t border-[#2563A8]/12 pt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#5B6D87]">
        RECW (1959–2002) · NIT WARANGAL
      </div>
    </div>
  );
}

function EmptyDirectoryBook({
  query,
  onResetFilters,
  onQuickSearch,
}: {
  query: string;
  onResetFilters: () => void;
  onQuickSearch: (term: string) => void;
}) {
  return (
    <div
      data-directory-book-empty
      className="paper-grain flex min-h-[320px] w-full flex-col items-center justify-center rounded-lg px-6 py-10 text-center md:h-full"
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#2563A8]/18 bg-[#EEF5FC] text-[#2563A8]">
        <Search className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="mt-4 font-serif text-2xl text-[#08152B]">No Matching Alumni Found</h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-[#42556E]">
        No records matched{query ? ` "${query}"` : " your selected filters"}. Clear filters or jump
        to a common Hyderabad cohort below.
      </p>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={onResetFilters}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#2563A8] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#153664]"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset Search &amp; Filters</span>
        </button>

        {["Gachibowli", "HITEC City", "CSE"].map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => onQuickSearch(chip)}
            className="rounded-full border border-[#2563A8]/20 bg-white px-3.5 py-2 font-mono text-[11px] font-medium text-[#2563A8] transition-colors hover:bg-[#EBF4FD]"
          >
            Try &ldquo;{chip}&rdquo;
          </button>
        ))}
      </div>
    </div>
  );
}

function MemberDossierCard({
  member,
  positionIndex,
  totalFiltered,
  onBack,
  onPrevMember,
  onNextMember,
  hasPrevMember,
  hasNextMember,
  onFilterByTerm,
  onCloseBook,
}: {
  member: AlumnusDossier;
  positionIndex: number;
  totalFiltered: number;
  onBack: () => void;
  onPrevMember: () => void;
  onNextMember: () => void;
  hasPrevMember: boolean;
  hasNextMember: boolean;
  onFilterByTerm: (term: string) => void;
  onCloseBook: () => void;
}) {
  const era = member.batchYear <= 2001 ? "RECW" : "NITW";

  return (
    <div
      data-directory-member-card
      className="paper-grain flex min-h-full w-full flex-col justify-between overflow-y-auto rounded-xl border border-[#2563A8]/20 p-4 shadow-[0_24px_48px_-14px_rgba(8,21,43,0.28)] sm:p-6"
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2563A8]/14 pb-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#2563A8]/20 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#2563A8] transition-colors hover:bg-[#2563A8] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Directory</span>
          </button>

          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#5B6D87]">
            PROFILE {String(positionIndex + 1).padStart(2, "0")} OF{" "}
            {String(totalFiltered).padStart(2, "0")} · A–Z
          </span>
        </div>

        <div className="mt-4 flex flex-col gap-3.5 sm:mt-5 sm:flex-row sm:items-center sm:gap-4">
          <AlumniAvatar member={member} size="lg" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#2563A8] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-white">
                {era} Class of {member.batchYear}
              </span>
              <span className="rounded-full border border-[#D96B27]/30 bg-[#FFF7F1] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#D96B27]">
                {member.branch}
              </span>
            </div>

            <h3 className="mt-2 font-serif text-2xl leading-tight text-[#08152B] sm:text-3xl">
              {member.fullName}
            </h3>
            <p className="mt-1 text-sm font-medium text-[#2563A8]">{member.headlineRole}</p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:mt-5 sm:grid-cols-3">
          <div className="rounded-xl border border-[#2563A8]/12 bg-white/85 px-3.5 py-2.5">
            <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#5B6D87]">
              <GraduationCap className="h-3.5 w-3.5 text-[#D96B27]" aria-hidden="true" />
              <span>Department</span>
            </div>
            <p className="mt-1 text-xs font-semibold text-[#08152B]">
              {BRANCH_FULL_LABELS[member.branch]}
            </p>
          </div>

          <div className="rounded-xl border border-[#2563A8]/12 bg-white/85 px-3.5 py-2.5">
            <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#5B6D87]">
              <MapPin className="h-3.5 w-3.5 text-[#D96B27]" aria-hidden="true" />
              <span>Hyderabad Corridor</span>
            </div>
            <p className="mt-1 text-xs font-semibold text-[#08152B]">{member.hyderabadZone}</p>
          </div>

          <div className="rounded-xl border border-[#2563A8]/12 bg-white/85 px-3.5 py-2.5">
            <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#5B6D87]">
              <Briefcase className="h-3.5 w-3.5 text-[#D96B27]" aria-hidden="true" />
              <span>Practice Sector</span>
            </div>
            <p className="mt-1 text-xs font-semibold text-[#08152B]">{member.industry}</p>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-[#2563A8]/12 bg-[#F4F9FE]/90 p-3.5 sm:p-4">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#D96B27]">
            Chapter Record Note
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-[#334155]">{member.bio}</p>
        </div>

        <div className="mt-3.5 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onFilterByTerm(String(member.batchYear))}
            className="rounded-full border border-[#2563A8]/18 bg-white px-3.5 py-1.5 font-mono text-[10.5px] font-semibold text-[#2563A8] transition-colors hover:bg-[#EBF4FD]"
          >
            Find {member.batchYear} Batchmates →
          </button>
          <button
            type="button"
            onClick={() => onFilterByTerm(member.hyderabadZone)}
            className="rounded-full border border-[#2563A8]/18 bg-white px-3.5 py-1.5 font-mono text-[10.5px] font-semibold text-[#2563A8] transition-colors hover:bg-[#EBF4FD]"
          >
            Alumni in {member.hyderabadZone} →
          </button>
          <Link
            href="/directory"
            onClick={onCloseBook}
            className="ml-auto inline-flex items-center gap-1 font-mono text-[10.5px] font-semibold text-[#5B6D87] hover:text-[#2563A8]"
          >
            <span>Open Full Page Directory</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#2563A8]/12 pt-3">
        <button
          type="button"
          onClick={onPrevMember}
          disabled={!hasPrevMember}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#2563A8]/18 bg-white px-4 text-xs font-semibold text-[#08152B] transition-colors hover:bg-[#2563A8] hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Previous Alumnus</span>
        </button>

        <button
          type="button"
          onClick={onNextMember}
          disabled={!hasNextMember}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#2563A8] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#153664] disabled:cursor-not-allowed disabled:opacity-35"
        >
          <span>Next Alumnus</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

/**
 * Interactive A–Z NITWAAH Alumni Directory Hardcover Book.
 * Displays real-time searchable alumni records sorted initially alphabetically A to Z,
 * featuring dual-page 3D leaf turns on desktop and a realistic folded-book single folio on mobile.
 */
export function OpenBookModal({ open, onClose }: OpenBookModalProps) {
  const [query, setQuery] = useState("");
  const [branch, setBranch] = useState<string>("All");
  const [decade, setDecade] = useState<DirectoryDecadeFilter>("All");
  const [pageIndex, setPageIndex] = useState(0);
  const [turningLeaf, setTurningLeaf] = useState<number | null>(null);
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);

  const flipTimerRef = useRef<number | null>(null);
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);

  const sortedAll = useMemo(() => sortAlumniAlphabetically(ALUMNI_DIRECTORY), []);

  const filtered = useMemo(
    () => filterDirectoryAlumni(sortedAll, { query, branch, decade }),
    [sortedAll, query, branch, decade]
  );

  const bookModel = useMemo(
    () => buildDirectoryBookModel(filtered, DIRECTORY_PAGE_SIZE),
    [filtered]
  );

  const totalPages = bookModel.pages.length;
  const totalSpreads = bookModel.spreads.length;

  const safePageIndex = totalPages > 0 ? Math.min(pageIndex, totalPages - 1) : 0;
  const currentSpreadIndex = totalSpreads > 0 ? Math.floor(safePageIndex / 2) : 0;
  const currentPage = bookModel.pages[safePageIndex] ?? null;
  const currentSpread = bookModel.spreads[currentSpreadIndex] ?? null;

  const selectedPositionIndex = useMemo(() => {
    if (!selectedMemberId) return -1;
    return filtered.findIndex((m) => m.id === selectedMemberId);
  }, [filtered, selectedMemberId]);

  const selectedMember =
    selectedPositionIndex >= 0 ? filtered[selectedPositionIndex] : null;

  const hasActiveFilter = query.trim().length > 0 || branch !== "All" || decade !== "All";

  const clearFlipTimer = useCallback(() => {
    if (flipTimerRef.current !== null) {
      window.clearTimeout(flipTimerRef.current);
      flipTimerRef.current = null;
    }
  }, []);

  const turnToSpread = useCallback(
    (nextSpread: number) => {
      if (totalSpreads === 0) return;
      const clamped = Math.max(0, Math.min(totalSpreads - 1, nextSpread));
      if (clamped === currentSpreadIndex) return;

      clearFlipTimer();
      setTurningLeaf(clamped > currentSpreadIndex ? currentSpreadIndex : clamped);
      setPageIndex(clamped * 2);
      setSelectedMemberId(null);

      flipTimerRef.current = window.setTimeout(() => {
        setTurningLeaf(null);
        flipTimerRef.current = null;
      }, 650);
    },
    [clearFlipTimer, currentSpreadIndex, totalSpreads]
  );

  const turnToMobilePage = useCallback(
    (nextPage: number) => {
      if (totalPages === 0) return;
      const clamped = Math.max(0, Math.min(totalPages - 1, nextPage));
      if (clamped === safePageIndex) return;
      setPageIndex(clamped);
      setSelectedMemberId(null);
    },
    [safePageIndex, totalPages]
  );

  const jumpToLetter = useCallback(
    (letter: string) => {
      const targetPage = bookModel.letterToPage[letter];
      if (targetPage === undefined) return;
      const targetSpread = Math.floor(targetPage / 2);

      clearFlipTimer();
      if (targetSpread !== currentSpreadIndex) {
        setTurningLeaf(targetSpread > currentSpreadIndex ? currentSpreadIndex : targetSpread);
        flipTimerRef.current = window.setTimeout(() => {
          setTurningLeaf(null);
          flipTimerRef.current = null;
        }, 650);
      }

      setPageIndex(targetPage);
      setSelectedMemberId(null);
    },
    [bookModel.letterToPage, clearFlipTimer, currentSpreadIndex]
  );

  const resetAllFilters = useCallback(() => {
    clearFlipTimer();
    setTurningLeaf(null);
    setQuery("");
    setBranch("All");
    setDecade("All");
    setPageIndex(0);
    setSelectedMemberId(null);
  }, [clearFlipTimer]);

  const applyQuickSearch = useCallback(
    (term: string) => {
      clearFlipTimer();
      setTurningLeaf(null);
      setQuery(term);
      setBranch("All");
      setDecade("All");
      setPageIndex(0);
      setSelectedMemberId(null);
    },
    [clearFlipTimer]
  );

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
      clearFlipTimer();
    };
  }, [open, clearFlipTimer]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (selectedMember) {
          setSelectedMemberId(null);
        } else {
          onClose();
        }
        return;
      }

      const target = e.target;
      const isEditingControl =
        target instanceof HTMLInputElement ||
        target instanceof HTMLSelectElement ||
        target instanceof HTMLTextAreaElement;

      if (isEditingControl) return;

      if (e.key === "ArrowRight") {
        if (selectedMember && selectedPositionIndex < filtered.length - 1) {
          setSelectedMemberId(filtered[selectedPositionIndex + 1].id);
        } else if (window.innerWidth < 768) {
          turnToMobilePage(safePageIndex + 1);
        } else {
          turnToSpread(currentSpreadIndex + 1);
        }
      } else if (e.key === "ArrowLeft") {
        if (selectedMember && selectedPositionIndex > 0) {
          setSelectedMemberId(filtered[selectedPositionIndex - 1].id);
        } else if (window.innerWidth < 768) {
          turnToMobilePage(safePageIndex - 1);
        } else {
          turnToSpread(currentSpreadIndex - 1);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    open,
    onClose,
    selectedMember,
    selectedPositionIndex,
    filtered,
    turnToSpread,
    turnToMobilePage,
    currentSpreadIndex,
    safePageIndex,
  ]);

  if (!open) return null;

  const activeSpreadLetters = new Set(currentSpread?.lettersPresent ?? []);
  const activeMobileLetters = new Set(currentPage?.lettersPresent ?? []);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="NITWAAH Alumni Directory Book"
      data-directory-book-modal
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex flex-col items-center overflow-y-auto bg-[#DCEEFB]/78 px-3 pt-3 pb-6 backdrop-blur-2xl sm:px-5 sm:py-4"
    >
      <div className="flex w-full max-w-[1120px] flex-col items-center md:my-auto">
        {/* Top Floating Sky-Glass Control Deck */}
        <div className="mb-2 w-full shrink-0 space-y-2">
          {/* Primary Toolbar Row */}
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-white/85 bg-white/78 px-3 py-2 shadow-[0_10px_28px_-10px_rgba(37,99,168,0.16),inset_0_1.5px_0_rgba(255,255,255,0.95)] backdrop-blur-xl sm:px-4">
            {/* Brand & Live Book Counter */}
            <div className="flex items-center gap-2 pr-1">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#2563A8] text-white shadow-sm">
                <BookOpen className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="font-serif text-sm font-semibold leading-none text-[#08152B] sm:text-base">
                  NITWAAH Directory
                </p>
                <p className="mt-0.5 font-mono text-[9.5px] font-medium uppercase tracking-[0.12em] text-[#2563A8]">
                  <span className="hidden md:inline">
                    {totalSpreads > 0
                      ? `Spread ${currentSpreadIndex + 1}/${totalSpreads}`
                      : "0 Matches"}
                  </span>
                  <span className="md:hidden">
                    {totalPages > 0 ? `Page ${safePageIndex + 1}/${totalPages}` : "0 Matches"}
                  </span>
                  {" · "}
                  {filtered.length} Alumni · A–Z
                </p>
              </div>
            </div>

            {/* Subtly Highlighted Close Button (stays top-right even on narrow phones) */}
            <button
              type="button"
              onClick={onClose}
              data-directory-book-close
              aria-label="Close alumni directory book"
              className="ml-auto inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-[#D96B27]/40 bg-[#FFF5EE] px-3 text-xs font-semibold text-[#B85014] shadow-[0_2px_10px_-2px_rgba(217,107,39,0.22)] transition-all hover:bg-[#D96B27] hover:text-white sm:order-last sm:ml-0"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              <span>Close</span>
            </button>

            {/* Search Input */}
            <div className="relative w-full sm:min-w-[200px] sm:flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#5B6D87]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPageIndex(0);
                  setSelectedMemberId(null);
                }}
                data-directory-book-search
                aria-label="Search alumni directory book by name, batch, branch, or Hyderabad area"
                placeholder="Search name, batch year, branch, area..."
                className="h-9 w-full rounded-xl border border-[#2563A8]/16 bg-white/95 pr-8 pl-8.5 text-xs text-[#08152B] placeholder:text-[#64748B] focus:border-[#2563A8] focus:outline-none sm:text-[13px]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setPageIndex(0);
                    setSelectedMemberId(null);
                  }}
                  aria-label="Clear search query"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-0.5 text-[#64748B] hover:text-[#08152B]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            {/* Branch & Era Filters */}
            <div className="flex w-full items-center gap-1.5 sm:w-auto">
              <select
                value={branch}
                onChange={(e) => {
                  setBranch(e.target.value);
                  setPageIndex(0);
                  setSelectedMemberId(null);
                }}
                data-directory-book-branch
                aria-label="Filter directory by branch"
                className="h-9 flex-1 rounded-xl border border-[#2563A8]/16 bg-white/95 px-2.5 font-mono text-[10.5px] font-medium text-[#08152B] focus:border-[#2563A8] focus:outline-none sm:flex-initial"
              >
                <option value="All">BRANCH: ALL</option>
                {ENGINEERING_BRANCHES.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>

              <select
                value={decade}
                onChange={(e) => {
                  setDecade(e.target.value as DirectoryDecadeFilter);
                  setPageIndex(0);
                  setSelectedMemberId(null);
                }}
                data-directory-book-decade
                aria-label="Filter directory by graduating era"
                className="h-9 flex-1 rounded-xl border border-[#2563A8]/16 bg-white/95 px-2.5 font-mono text-[10.5px] font-medium text-[#08152B] focus:border-[#2563A8] focus:outline-none sm:flex-initial"
              >
                {DIRECTORY_DECADE_FILTERS.map((d) => (
                  <option key={d} value={d}>
                    {d === "All" ? "ERA: ALL" : d}
                  </option>
                ))}
              </select>

              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  title="Reset all filters"
                  aria-label="Reset all directory filters"
                  className="inline-flex h-9 shrink-0 items-center gap-1 rounded-xl border border-[#D96B27]/30 bg-[#FFF7F1] px-2.5 font-mono text-[10px] font-semibold uppercase text-[#D96B27] transition-colors hover:bg-[#D96B27] hover:text-white"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span className="hidden sm:inline">Reset</span>
                </button>
              )}
            </div>
          </div>

          {/* Alphabetical A–Z Quick-Jump Ribbon */}
          <div
            aria-label="Alphabetical quick jump index A to Z"
            className="no-scrollbar flex items-center gap-1 overflow-x-auto rounded-full border border-white/80 bg-white/66 px-2.5 py-1 shadow-sm backdrop-blur-md md:justify-between"
          >
            {ALPHABET_INDEX.map((letter) => {
              const isAvailable = bookModel.letterToPage[letter] !== undefined;
              const isActiveDesktop = activeSpreadLetters.has(letter);
              const isActiveMobile = activeMobileLetters.has(letter);

              return (
                <button
                  key={letter}
                  type="button"
                  disabled={!isAvailable}
                  onClick={() => jumpToLetter(letter)}
                  data-directory-az-letter={letter}
                  aria-label={`Jump to alumni starting with ${letter}`}
                  className={cn(
                    "flex h-7 min-w-[28px] shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-semibold transition-all md:min-w-[26px] lg:min-w-[30px]",
                    !isAvailable
                      ? "cursor-not-allowed text-[#94A3B8]/55"
                      : cn(
                          isActiveMobile
                            ? "bg-[#2563A8] text-white shadow-sm"
                            : "bg-transparent text-[#0F172A] hover:bg-[#EBF4FD] hover:text-[#2563A8]",
                          isActiveDesktop
                            ? "md:bg-[#2563A8] md:text-white md:shadow-sm"
                            : "md:bg-transparent md:text-[#0F172A] md:shadow-none md:hover:bg-[#EBF4FD] md:hover:text-[#2563A8]"
                        )
                  )}
                >
                  {letter}
                </button>
              );
            })}
          </div>
        </div>

        {/* DESKTOP: Dual-Page 3D Hardcover Directory Book */}
        <div className="hidden w-full shrink-0 md:block">
          <div className="relative mx-auto rounded-2xl bg-gradient-to-br from-[#193F73] via-[#153664] to-[#102A4F] p-3 shadow-beautiful-lg ring-1 ring-[#D2A04E]/45">
            {/* Outer Stacked Page Ridges */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-4 left-1.5 w-1.5 rounded-l bg-[#E2ECF7]/90"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-4 right-1.5 w-1.5 rounded-r bg-[#E2ECF7]/90"
            />

            {/* Saffron Bookmark Ribbon */}
            <div
              aria-hidden="true"
              className="absolute -bottom-6 left-1/2 z-0 h-9 w-5 -translate-x-1/2 rounded-b-sm bg-[#D96B27] shadow-md"
            />

            <div className="book-stage relative h-[485px] w-full overflow-visible rounded-lg border border-[#2563A8]/20 bg-[#DCE8F5] lg:h-[505px]">
              {filtered.length === 0 ? (
                <EmptyDirectoryBook
                  query={query}
                  onResetFilters={resetAllFilters}
                  onQuickSearch={applyQuickSearch}
                />
              ) : (
                <div className="relative grid h-full w-full grid-cols-2">
                  {/* Underlying Left Base (Spread 0 Left) */}
                  <div
                    className={cn(
                      "paper-grain relative h-full overflow-hidden rounded-l-md border-r border-[#2563A8]/12",
                      currentSpreadIndex === 0 ? "pointer-events-auto" : "pointer-events-none"
                    )}
                  >
                    {bookModel.spreads[0]?.left && (
                      <FolioPageContent
                        page={bookModel.spreads[0].left}
                        totalPages={totalPages}
                        side="left"
                        onSelectMember={(m) => setSelectedMemberId(m.id)}
                        onNavigate={() => turnToSpread(0)}
                        canNavigate={false}
                        selectedId={selectedMemberId}
                        isPartialFinalPage={
                          totalPages === 1 &&
                          bookModel.spreads[0].left.items.length < DIRECTORY_PAGE_SIZE
                        }
                        totalMatching={filtered.length}
                      />
                    )}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 right-0 w-9 bg-gradient-to-l from-[#0F172A]/[0.08] to-transparent"
                    />
                  </div>

                  {/* Underlying Right Base (Last Spread Right or Colophon) */}
                  <div
                    className={cn(
                      "paper-grain relative h-full overflow-hidden rounded-r-md",
                      currentSpreadIndex === totalSpreads - 1
                        ? "pointer-events-auto"
                        : "pointer-events-none"
                    )}
                  >
                    {bookModel.spreads[totalSpreads - 1]?.right ? (
                      <FolioPageContent
                        page={bookModel.spreads[totalSpreads - 1].right!}
                        totalPages={totalPages}
                        side="right"
                        onSelectMember={(m) => setSelectedMemberId(m.id)}
                        onNavigate={() => turnToSpread(totalSpreads - 1)}
                        canNavigate={false}
                        selectedId={selectedMemberId}
                        isPartialFinalPage={
                          bookModel.spreads[totalSpreads - 1].right!.items.length <
                          DIRECTORY_PAGE_SIZE
                        }
                        totalMatching={filtered.length}
                      />
                    ) : (
                      <EndpaperColophonPage
                        filteredCount={filtered.length}
                        hasActiveFilter={hasActiveFilter}
                        onResetFilters={resetAllFilters}
                        onClose={onClose}
                      />
                    )}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-0 w-9 bg-gradient-to-r from-[#0F172A]/[0.08] to-transparent"
                    />
                  </div>

                  {/* Hinged 3D Turning Leaves */}
                  {Array.from({ length: Math.max(0, totalSpreads - 1) }).map((_, i) => {
                    const isFlipped = i < currentSpreadIndex;
                    const isVisibleFront = !isFlipped && i === currentSpreadIndex;
                    const isVisibleBack = isFlipped && i === currentSpreadIndex - 1;

                    let zIdx = totalSpreads + 20 - i;
                    if (turningLeaf === i) zIdx = totalSpreads + 100;
                    else if (isFlipped) zIdx = 10 + i;

                    const currentRightPage = bookModel.spreads[i]?.right;
                    const nextLeftPage = bookModel.spreads[i + 1]?.left;

                    return (
                      <div
                        key={`leaf-${totalSpreads}-${i}`}
                        className="book-leaf absolute top-0 left-1/2 h-full w-1/2"
                        style={{
                          zIndex: zIdx,
                          transform: isFlipped ? "rotateY(-180deg)" : "rotateY(0deg)",
                        }}
                      >
                        {/* Front Face = Spread[i].right */}
                        <div
                          className={cn(
                            "book-leaf-face paper-grain absolute inset-0 overflow-hidden rounded-r-md border-l border-[#2563A8]/12 shadow-sm",
                            isVisibleFront ? "pointer-events-auto" : "pointer-events-none"
                          )}
                        >
                          {currentRightPage ? (
                            <FolioPageContent
                              page={currentRightPage}
                              totalPages={totalPages}
                              side="right"
                              onSelectMember={(m) => setSelectedMemberId(m.id)}
                              onNavigate={() => turnToSpread(i + 1)}
                              canNavigate={i + 1 < totalSpreads}
                              selectedId={selectedMemberId}
                              totalMatching={filtered.length}
                            />
                          ) : (
                            <EndpaperColophonPage
                              filteredCount={filtered.length}
                              hasActiveFilter={hasActiveFilter}
                              onResetFilters={resetAllFilters}
                              onClose={onClose}
                            />
                          )}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-y-0 left-0 w-9 bg-gradient-to-r from-[#0F172A]/[0.08] to-transparent"
                          />
                        </div>

                        {/* Back Face = Spread[i + 1].left */}
                        <div
                          className={cn(
                            "book-leaf-back paper-grain absolute inset-0 overflow-hidden rounded-l-md border-r border-[#2563A8]/12 shadow-sm",
                            isVisibleBack ? "pointer-events-auto" : "pointer-events-none"
                          )}
                        >
                          {nextLeftPage && (
                            <FolioPageContent
                              page={nextLeftPage}
                              totalPages={totalPages}
                              side="left"
                              onSelectMember={(m) => setSelectedMemberId(m.id)}
                              onNavigate={() => turnToSpread(i)}
                              canNavigate={true}
                              selectedId={selectedMemberId}
                              isPartialFinalPage={
                                i + 1 === totalSpreads - 1 &&
                                nextLeftPage.items.length < DIRECTORY_PAGE_SIZE
                              }
                              totalMatching={filtered.length}
                            />
                          )}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-y-0 right-0 w-9 bg-gradient-to-l from-[#0F172A]/[0.08] to-transparent"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Desktop In-Book Member Detail Overlay Card */}
              {selectedMember && (
                <div className="absolute inset-0 z-[220] flex items-center justify-center rounded-lg bg-[#08152B]/22 p-5 backdrop-blur-[3px]">
                  <div className="max-h-[465px] w-full max-w-[780px] overflow-y-auto rounded-xl">
                    <MemberDossierCard
                      member={selectedMember}
                      positionIndex={selectedPositionIndex}
                      totalFiltered={filtered.length}
                      onBack={() => setSelectedMemberId(null)}
                      onPrevMember={() => {
                        if (selectedPositionIndex > 0) {
                          setSelectedMemberId(filtered[selectedPositionIndex - 1].id);
                        }
                      }}
                      onNextMember={() => {
                        if (selectedPositionIndex < filtered.length - 1) {
                          setSelectedMemberId(filtered[selectedPositionIndex + 1].id);
                        }
                      }}
                      hasPrevMember={selectedPositionIndex > 0}
                      hasNextMember={selectedPositionIndex < filtered.length - 1}
                      onFilterByTerm={applyQuickSearch}
                      onCloseBook={onClose}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* MOBILE: Realistic Folded-Back Hardcover Book View */}
        <div className="w-full max-w-md shrink-0 md:hidden">
          <div
            onTouchStart={(e) => {
              if (selectedMember || e.touches.length !== 1) return;
              touchStartXRef.current = e.touches[0].clientX;
              touchStartYRef.current = e.touches[0].clientY;
            }}
            onTouchEnd={(e) => {
              if (
                selectedMember ||
                touchStartXRef.current === null ||
                touchStartYRef.current === null
              ) {
                return;
              }
              const dx = e.changedTouches[0].clientX - touchStartXRef.current;
              const dy = e.changedTouches[0].clientY - touchStartYRef.current;
              touchStartXRef.current = null;
              touchStartYRef.current = null;

              if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
                if (dx < 0) turnToMobilePage(safePageIndex + 1);
                else turnToMobilePage(safePageIndex - 1);
              }
            }}
            className="relative pl-1.5 pr-1"
          >
            {/* Underneath Folded Left Cover Board Edge */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-2.5 left-0 w-3 rounded-l-xl bg-[#0D2344] shadow-md ring-1 ring-[#D2A04E]/40"
            />

            {/* Stacked Paper Edge Layers on Fore-Edge (Right) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-2 right-0 w-2.5 rounded-r-xl bg-[#102A4F]"
            />

            {/* Tucked Saffron Bookmark Ribbon Emerging Under Folded Spine */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-3.5 left-6 z-0 h-5 w-4 rounded-b-sm bg-[#D96B27] shadow-md"
            />

            {/* Main Cobalt Folded Hardcover Binding Frame */}
            <div className="relative z-10 rounded-r-2xl rounded-l-lg bg-gradient-to-br from-[#193F73] via-[#153664] to-[#102A4F] p-1.5 pl-2.5 pr-2 shadow-beautiful-lg ring-1 ring-[#D2A04E]/45">
              {/* Outer Stacked Paper Fore-Edge Stripes */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-2 right-1 w-1 rounded-r bg-[linear-gradient(90deg,#DCE7F3_0%,#F8FBFF_45%,#C7D6EA_100%)]"
              />

              {/* Parchment Open Right Page */}
              <div className="paper-grain relative overflow-hidden rounded-r-xl rounded-l-sm shadow-[inset_10px_0_18px_-10px_rgba(8,21,43,0.32)]">
                {/* Folded Spine Crease + Stitch Detail */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 z-10 w-3 bg-gradient-to-r from-[#0F284D]/18 via-[#2563A8]/6 to-transparent"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-3 left-1.5 z-10 w-px border-l border-dashed border-[#2563A8]/25"
                />

                {/* Subtle Dog-Ear Page-Turn Hint Corner */}
                {!selectedMember && safePageIndex < totalPages - 1 && (
                  <button
                    type="button"
                    onClick={() => turnToMobilePage(safePageIndex + 1)}
                    aria-label="Turn to next page"
                    className="absolute right-0 bottom-0 z-20 h-6 w-6 bg-gradient-to-tl from-[#DCE7F3] via-[#EEF5FC] to-transparent shadow-[-2px_-2px_5px_rgba(8,21,43,0.1)]"
                    style={{ clipPath: "polygon(100% 0, 0 100%, 100% 100%)" }}
                  />
                )}

                {filtered.length === 0 ? (
                  <EmptyDirectoryBook
                    query={query}
                    onResetFilters={resetAllFilters}
                    onQuickSearch={applyQuickSearch}
                  />
                ) : selectedMember ? (
                  <div className="max-h-[68svh] overflow-y-auto">
                    <MemberDossierCard
                      member={selectedMember}
                      positionIndex={selectedPositionIndex}
                      totalFiltered={filtered.length}
                      onBack={() => setSelectedMemberId(null)}
                      onPrevMember={() => {
                        if (selectedPositionIndex > 0) {
                          setSelectedMemberId(filtered[selectedPositionIndex - 1].id);
                        }
                      }}
                      onNextMember={() => {
                        if (selectedPositionIndex < filtered.length - 1) {
                          setSelectedMemberId(filtered[selectedPositionIndex + 1].id);
                        }
                      }}
                      hasPrevMember={selectedPositionIndex > 0}
                      hasNextMember={selectedPositionIndex < filtered.length - 1}
                      onFilterByTerm={applyQuickSearch}
                      onCloseBook={onClose}
                    />
                  </div>
                ) : (
                  currentPage && (
                    <FolioPageContent
                      page={currentPage}
                      totalPages={totalPages}
                      side="single"
                      onSelectMember={(m) => setSelectedMemberId(m.id)}
                      canNavigate={false}
                      selectedId={selectedMemberId}
                      isPartialFinalPage={
                        safePageIndex === totalPages - 1 &&
                        currentPage.items.length < DIRECTORY_PAGE_SIZE
                      }
                      totalMatching={filtered.length}
                    />
                  )
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Turn Controls (No middle "Pages XX–YY of ZZ" pill) */}
        {filtered.length > 0 && !selectedMember && (
          <div className="mt-4 flex w-full max-w-md shrink-0 items-center justify-center gap-3 md:mt-5 md:max-w-[1120px]">
            {/* Desktop Previous / Next Page */}
            <div className="hidden items-center gap-3 md:flex">
              <button
                type="button"
                onClick={() => turnToSpread(currentSpreadIndex - 1)}
                disabled={currentSpreadIndex === 0}
                data-directory-book-prev
                className="inline-flex h-10 items-center gap-2 rounded-full border border-[#2563A8]/18 bg-white/92 px-5 text-xs font-semibold text-[#08152B] shadow-beautiful-sm transition-colors hover:bg-[#2563A8] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Previous Page</span>
              </button>

              <button
                type="button"
                onClick={() => turnToSpread(currentSpreadIndex + 1)}
                disabled={currentSpreadIndex >= totalSpreads - 1}
                data-directory-book-next
                className="inline-flex h-10 items-center gap-2 rounded-full bg-[#2563A8] px-5 text-xs font-semibold text-white shadow-beautiful-sm transition-colors hover:bg-[#153664] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <span>Next Page</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            {/* Mobile Previous / Next Page */}
            <div className="flex w-full items-center gap-2.5 md:hidden">
              <button
                type="button"
                onClick={() => turnToMobilePage(safePageIndex - 1)}
                disabled={safePageIndex === 0}
                data-directory-book-prev-mobile
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full border border-[#2563A8]/18 bg-white/95 px-4 text-xs font-semibold text-[#08152B] shadow-beautiful-sm transition-colors hover:bg-[#2563A8] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Previous Page</span>
              </button>

              <button
                type="button"
                onClick={() => turnToMobilePage(safePageIndex + 1)}
                disabled={safePageIndex >= totalPages - 1}
                data-directory-book-next-mobile
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[#2563A8] px-4 text-xs font-semibold text-white shadow-beautiful-sm transition-colors hover:bg-[#153664] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <span>Next Page</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
