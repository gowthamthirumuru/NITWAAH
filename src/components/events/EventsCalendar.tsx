"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Calendar, MapPin, X } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { CHAPTER_EVENTS } from "@/data/events";
import { useEscapeKey } from "@/hooks/useEscapeKey";
import { BATCH_YEAR_RANGE, EVENT_CATEGORIES } from "@/lib/constants/chapter";
import { type ChapterEvent } from "@/types/alumni";
import { cn } from "@/lib/utils";

export function EventsCalendar() {
  const [filter, setFilter] = useState<(typeof EVENT_CATEGORIES)[number]>("All");
  const [activeEvent, setActiveEvent] = useState<ChapterEvent | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const visibleEvents =
    filter === "All"
      ? CHAPTER_EVENTS
      : CHAPTER_EVENTS.filter((evt) => evt.category === filter);

  useEscapeKey(Boolean(activeEvent), () => setActiveEvent(null));

  return (
    <div data-events-page className="bg-white text-[#08152B]">
      <PageHero
        sectionAttr={{ "data-events-hero": "" }}
        eyebrow="Chapter Calendar"
        title="Chapter Events"
        description="Annual reunions, family gatherings, founder forums, and student mentorship mixers hosted across Hyderabad."
      >
        <div
          role="tablist"
          aria-label="Filter Hyderabad Chapter events by category"
          className="mt-8 flex flex-wrap gap-2"
        >
          {EVENT_CATEGORIES.map((cat) => {
            const active = filter === cat;
            return (
              <button
                key={cat}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setFilter(cat)}
                className={cn(
                  "rounded-full border px-4 py-2 text-xs font-semibold transition-all",
                  active
                    ? "border-[#08152B] bg-[#08152B] text-white shadow-sm"
                    : "border-[#2563A8]/15 bg-white/80 text-[#42556E] backdrop-blur-sm hover:border-[#2563A8]/35 hover:text-[#08152B]"
                )}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </PageHero>

      <section data-events-list className="py-10 pb-20 sm:py-12 sm:pb-24">
        <div className="nit-wrap space-y-6">
          {visibleEvents.map((evt) => (
            <article
              key={evt.id}
              data-event-card={evt.id}
              className="grid grid-cols-1 items-center gap-7 rounded-3xl border border-[#2563A8]/12 bg-[#F7FBFF] p-5 shadow-[0_12px_32px_-16px_rgba(37,99,168,0.12)] sm:p-7 lg:grid-cols-12"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-white/80 shadow-sm lg:col-span-5">
                <Image
                  src={evt.imageSrc}
                  alt={evt.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover transition-transform duration-500 hover:scale-[1.03]"
                />
              </div>

              <div className="flex flex-col justify-between lg:col-span-7">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.14em]">
                    <span className="font-semibold text-[#D96B27]">{evt.category}</span>
                    <span className="rounded-full border border-[#2563A8]/12 bg-white px-3 py-1 text-[#5B6D87]">
                      {evt.format}
                    </span>
                  </div>

                  <h2 className="mt-3 font-serif text-2xl text-[#08152B] sm:text-3xl">
                    {evt.title}
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#42556E] sm:text-base">
                    {evt.summary}
                  </p>

                  <ul className="mt-4 grid grid-cols-1 gap-2 border-y border-[#2563A8]/10 py-3.5 text-xs text-[#42556E] sm:grid-cols-3">
                    {evt.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D96B27]" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1 font-mono text-xs text-[#42556E]">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-3.5 w-3.5 text-[#D96B27]" aria-hidden="true" />
                      <span>
                        {evt.dateDisplay} · {evt.timeWindow}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-[#2563A8]" aria-hidden="true" />
                      <span>{evt.venueZone}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    data-event-rsvp={evt.id}
                    onClick={() => {
                      setSubmitted(false);
                      setActiveEvent(evt);
                    }}
                    className="inline-flex h-11 items-center gap-2 rounded-full bg-[#08152B] px-6 text-xs font-semibold uppercase tracking-[0.1em] text-white shadow-sm transition-colors hover:bg-[#13294B]"
                  >
                    <span>RSVP / Request Invite</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {activeEvent && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="events-rsvp-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveEvent(null);
          }}
          className="nit-drawer-backdrop fixed inset-0 z-50 flex items-center justify-center bg-[#08152B]/40 p-4 backdrop-blur-md"
        >
          <div className="nit-drawer-panel w-full max-w-lg rounded-3xl border border-white/80 bg-white/92 p-7 text-[#08152B] shadow-2xl backdrop-blur-2xl">
            <div className="flex items-center justify-between border-b border-[#2563A8]/12 pb-4">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.15em] text-[#D96B27]">
                Chapter Event RSVP
              </span>
              <button
                type="button"
                onClick={() => setActiveEvent(null)}
                aria-label="Close RSVP dialog"
                className="rounded-full border border-[#2563A8]/15 p-1.5 text-[#08152B] hover:bg-[#F3F8FD]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <h3 id="events-rsvp-title" className="mt-5 font-serif text-2xl text-[#08152B] sm:text-3xl">
              {activeEvent.title}
            </h3>
            <p className="mt-2 font-mono text-xs text-[#5B6D87]">
              {activeEvent.dateDisplay} · {activeEvent.venueZone}
            </p>

            {submitted ? (
              <div
                data-rsvp-confirmed
                className="mt-6 rounded-2xl border border-[#2563A8]/15 bg-[#F3F8FD] p-5"
              >
                <div className="font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[#2563A8]">
                  RSVP Request Noted
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[#42556E]">
                  Thank you—your interest for this Hyderabad Chapter gathering has been recorded for
                  confirmation by the secretariat.
                </p>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setSubmitted(true);
                }}
                className="mt-6 space-y-4"
              >
                <div>
                  <label htmlFor="ev-name" className="block font-mono text-[11px] uppercase text-[#5B6D87]">
                    Alumnus Full Name
                  </label>
                  <input
                    id="ev-name"
                    required
                    type="text"
                    placeholder="Full Name"
                    className="mt-1.5 w-full rounded-xl border border-[#2563A8]/18 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#08152B] outline-none focus:border-[#2563A8]"
                  />
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="ev-email" className="block font-mono text-[11px] uppercase text-[#5B6D87]">
                      Email Address
                    </label>
                    <input
                      id="ev-email"
                      required
                      type="email"
                      placeholder="alumnus@domain.example"
                      className="mt-1.5 w-full rounded-xl border border-[#2563A8]/18 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#08152B] outline-none focus:border-[#2563A8]"
                    />
                  </div>
                  <div>
                    <label htmlFor="ev-batch" className="block font-mono text-[11px] uppercase text-[#5B6D87]">
                      Batch Year
                    </label>
                    <input
                      id="ev-batch"
                      required
                      type="number"
                      min={BATCH_YEAR_RANGE.min}
                      max={BATCH_YEAR_RANGE.max}
                      defaultValue={2001}
                      className="mt-1.5 w-full rounded-xl border border-[#2563A8]/18 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#08152B] outline-none focus:border-[#2563A8]"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full rounded-full bg-[#08152B] py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#13294B]"
                >
                  Confirm RSVP Seat
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
