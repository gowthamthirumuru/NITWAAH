"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { LayoutGrid, List, Search, UserRound, X } from "lucide-react";
import { ALUMNI_DIRECTORY } from "@/data/alumni";
import { useEscapeKey } from "@/hooks/useEscapeKey";
import {
  DIRECTORY_DECADE_FILTERS,
  ENGINEERING_BRANCHES,
  type DirectoryDecadeFilter,
} from "@/lib/constants/chapter";
import { filterAlumniRecords } from "@/lib/directory/search";
import { type AlumnusDossier } from "@/types/alumni";
import { cn } from "@/lib/utils";

export function DirectoryExplorer() {
  const [query, setQuery] = useState("");
  const [decade, setDecade] = useState<DirectoryDecadeFilter>("All");
  const [branch, setBranch] = useState<string>("All");
  const [viewMode, setViewMode] = useState<"grid" | "ledger">("grid");
  const [selected, setSelected] = useState<AlumnusDossier | null>(null);

  const filtered = useMemo(
    () => filterAlumniRecords(ALUMNI_DIRECTORY, { query, branch, decade }),
    [query, decade, branch]
  );

  useEscapeKey(Boolean(selected), () => setSelected(null));

  const resetFilters = () => {
    setQuery("");
    setDecade("All");
    setBranch("All");
  };

  return (
    <>
      <section data-directory-list className="py-10 pb-20 sm:py-12 sm:pb-24">
        <div className="nit-wrap space-y-6">
          <div className="grid grid-cols-1 items-center gap-3 rounded-2xl border border-[#2563A8]/12 bg-[#F7FBFF] p-4 shadow-[0_10px_28px_-14px_rgba(37,99,168,0.12)] sm:p-5 lg:grid-cols-12">
            <div className="relative lg:col-span-5">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#5B6D87]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search alumni by name, batch year, branch, or corridor"
                placeholder="Search name, batch, branch, area..."
                className="h-11 w-full rounded-xl border border-[#2563A8]/16 bg-white pr-4 pl-10 text-sm text-[#08152B] placeholder:text-[#64748B] focus:border-[#2563A8] focus:outline-none"
              />
            </div>

            <div className="lg:col-span-3">
              <select
                aria-label="Filter by graduating decade"
                value={decade}
                onChange={(e) => setDecade(e.target.value as DirectoryDecadeFilter)}
                className="h-11 w-full rounded-xl border border-[#2563A8]/16 bg-white px-3.5 font-mono text-xs uppercase leading-[42px] text-[#08152B] focus:border-[#2563A8] focus:outline-none"
              >
                {DIRECTORY_DECADE_FILTERS.map((d) => (
                  <option key={d} value={d}>
                    Decade: {d}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <select
                aria-label="Filter by engineering branch"
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                className="h-11 w-full rounded-xl border border-[#2563A8]/16 bg-white px-3.5 font-mono text-xs uppercase leading-[42px] text-[#08152B] focus:border-[#2563A8] focus:outline-none"
              >
                <option value="All">Branch: All</option>
                {ENGINEERING_BRANCHES.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-end gap-2 lg:col-span-2">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                aria-label="Grid card view"
                aria-pressed={viewMode === "grid"}
                className={cn(
                  "flex h-11 flex-1 items-center justify-center rounded-xl border transition-colors",
                  viewMode === "grid"
                    ? "border-[#08152B] bg-[#08152B] text-white shadow-sm"
                    : "border-[#2563A8]/16 bg-white text-[#42556E] hover:border-[#2563A8]/40"
                )}
              >
                <LayoutGrid className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("ledger")}
                aria-label="Compact list view"
                aria-pressed={viewMode === "ledger"}
                className={cn(
                  "flex h-11 flex-1 items-center justify-center rounded-xl border transition-colors",
                  viewMode === "ledger"
                    ? "border-[#08152B] bg-[#08152B] text-white shadow-sm"
                    : "border-[#2563A8]/16 bg-white text-[#42556E] hover:border-[#2563A8]/40"
                )}
              >
                <List className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.14em] text-[#5B6D87]">
            <span data-directory-count>{filtered.length} Alumni Records</span>
            {(query.trim() || decade !== "All" || branch !== "All") && (
              <button
                type="button"
                onClick={resetFilters}
                className="font-semibold text-[#2563A8] hover:underline"
              >
                Reset Filters
              </button>
            )}
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-[#2563A8]/12 bg-[#F7FBFF] p-12 text-center">
              <p className="font-serif text-2xl text-[#08152B]">
                No alumni records match those filters.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 rounded-full bg-[#08152B] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-white"
              >
                Reset Filters
              </button>
            </div>
          ) : viewMode === "grid" ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {filtered.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  data-directory-card={item.id}
                  onClick={() => setSelected(item)}
                  className="flex flex-col justify-between rounded-2xl border border-[#2563A8]/12 bg-[#F7FBFF] p-5 text-left shadow-[0_10px_28px_-16px_rgba(37,99,168,0.14)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#2563A8]/30 hover:bg-white"
                >
                  <div>
                    <div className="mb-4 flex items-start justify-between gap-2">
                      <div className="relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-full border border-white bg-white text-[#1A4D8F] shadow-sm">
                        {item.portraitSrc ? (
                          <Image
                            src={item.portraitSrc}
                            alt={item.fullName}
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        ) : (
                          <UserRound className="h-6 w-6" strokeWidth={1.7} aria-hidden="true" />
                        )}
                      </div>
                      <span className="rounded-full border border-[#2563A8]/12 bg-white px-2.5 py-0.5 font-mono text-[10px] uppercase text-[#5B6D87]">
                        {item.batchYear} · {item.branch}
                      </span>
                    </div>

                    <h2 className="font-serif text-2xl leading-snug text-[#08152B]">
                      {item.fullName}
                    </h2>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#42556E]">
                      {item.headlineRole}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#2563A8]/10 pt-3 font-mono text-[10px] uppercase text-[#D96B27]">
                    <span>{item.hyderabadZone}</span>
                    <span className="font-semibold text-[#1D4F91]">View Profile →</span>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-[#2563A8]/12 bg-[#F7FBFF]">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#2563A8]/12 bg-white/70 font-mono text-[11px] uppercase text-[#D96B27]">
                  <tr>
                    <th className="px-5 py-3.5">Name</th>
                    <th className="px-5 py-3.5">Batch</th>
                    <th className="px-5 py-3.5">Branch</th>
                    <th className="px-5 py-3.5">Industry</th>
                    <th className="px-5 py-3.5">Hyderabad Area</th>
                    <th className="px-5 py-3.5 text-right">Profile</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2563A8]/10 bg-white">
                  {filtered.map((item) => (
                    <tr key={item.id} className="hover:bg-[#F3F8FD]/75">
                      <td className="px-5 py-4 font-medium text-[#08152B]">{item.fullName}</td>
                      <td className="px-5 py-4 font-mono text-xs text-[#42556E]">{item.batchYear}</td>
                      <td className="px-5 py-4 font-mono text-xs text-[#42556E]">{item.branch}</td>
                      <td className="px-5 py-4 text-[#42556E]">{item.industry}</td>
                      <td className="px-5 py-4 text-[#42556E]">{item.hyderabadZone}</td>
                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelected(item)}
                          className="font-mono text-xs font-semibold uppercase text-[#1D4F91] underline underline-offset-4 hover:text-[#D96B27]"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="dossier-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelected(null);
          }}
          className="nit-drawer-backdrop fixed inset-0 z-50 flex justify-end bg-[#08152B]/35 backdrop-blur-sm"
        >
          <div className="nit-drawer-panel flex h-full w-full max-w-lg flex-col justify-between overflow-y-auto border-l border-white/80 bg-white/94 p-7 text-[#08152B] shadow-2xl backdrop-blur-2xl">
            <div>
              <div className="flex items-center justify-between border-b border-[#2563A8]/12 pb-4">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D96B27]">
                  Alumni Profile · {selected.batchYear} {selected.branch}
                </span>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Close alumni profile"
                  className="rounded-full border border-[#2563A8]/15 p-1.5 text-[#08152B] hover:bg-[#F3F8FD]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-6 flex items-center gap-5">
                <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white bg-[radial-gradient(circle_at_30%_25%,#FFFFFF_0%,#EBF5FE_68%,#D6EBFE_100%)] text-[#1A4D8F] shadow-sm">
                  {selected.portraitSrc ? (
                    <Image
                      src={selected.portraitSrc}
                      alt={selected.fullName}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  ) : (
                    <UserRound className="h-9 w-9" strokeWidth={1.6} aria-hidden="true" />
                  )}
                </div>
                <div>
                  <h3 id="dossier-title" className="font-serif text-3xl text-[#08152B]">
                    {selected.fullName}
                  </h3>
                  <p className="mt-1 text-sm font-medium text-[#1D4F91]">{selected.headlineRole}</p>
                </div>
              </div>

              <p className="mt-6 text-sm leading-relaxed text-[#42556E]">{selected.bio}</p>

              <div className="mt-8 grid grid-cols-2 gap-4 border-y border-[#2563A8]/12 py-5 font-mono text-xs">
                <div>
                  <div className="text-[#5B6D87]">INDUSTRY</div>
                  <div className="mt-1 font-semibold text-[#1D4F91]">{selected.industry}</div>
                </div>
                <div>
                  <div className="text-[#5B6D87]">HYDERABAD AREA</div>
                  <div className="mt-1 font-semibold text-[#D96B27]">{selected.hyderabadZone}</div>
                </div>
              </div>
            </div>

            <div className="mt-8 border-t border-[#2563A8]/10 pt-4 font-mono text-[11px] uppercase tracking-[0.12em] text-[#5B6D87]">
              NITWAAH Verified Chapter Directory
            </div>
          </div>
        </div>
      )}
    </>
  );
}
