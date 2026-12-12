"use client";

import { useState } from "react";
import { ArrowUpRight, X } from "lucide-react";
import { CHAPTER_INITIATIVES } from "@/data/initiatives";
import { useEscapeKey } from "@/hooks/useEscapeKey";
import { type InitiativePillar } from "@/types/alumni";

export function InitiativesBoard() {
  const [selected, setSelected] = useState<InitiativePillar | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEscapeKey(Boolean(selected), () => setSelected(null));

  return (
    <>
      <section data-initiatives-grid className="py-10 pb-20 sm:py-12 sm:pb-24">
        <div className="nit-wrap grid grid-cols-1 gap-6 lg:grid-cols-2">
          {CHAPTER_INITIATIVES.map((item) => (
            <article
              key={item.id}
              data-initiative-card={item.id}
              className="flex flex-col justify-between rounded-3xl border border-[#2563A8]/12 bg-[#F7FBFF] p-6 shadow-[0_12px_32px_-16px_rgba(37,99,168,0.12)] sm:p-8"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#D96B27]">
                  <span>{item.code}</span>
                  <span className="rounded-full border border-[#2563A8]/12 bg-white px-3 py-1 font-medium text-[#5B6D87]">
                    {item.metricsLabel}
                  </span>
                </div>
                <h2 className="mt-4 font-serif text-2xl text-[#08152B] sm:text-3xl">
                  {item.title}
                </h2>
                <p className="mt-1 font-mono text-xs text-[#5B6D87]">{item.subtitle}</p>
                <p className="mt-4 text-sm leading-relaxed text-[#42556E] sm:text-base">
                  {item.description}
                </p>
              </div>

              <div className="mt-7 border-t border-[#2563A8]/10 pt-5">
                <button
                  type="button"
                  data-initiative-cta={item.id}
                  onClick={() => {
                    setSubmitted(false);
                    setSelected(item);
                  }}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#08152B] px-6 py-2.5 text-center text-xs font-semibold uppercase tracking-[0.1em] text-white shadow-sm transition-colors hover:bg-[#13294B]"
                >
                  <span>{item.actionLabel}</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="initiative-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelected(null);
          }}
          className="nit-drawer-backdrop fixed inset-0 z-50 flex items-center justify-center bg-[#08152B]/40 p-4 backdrop-blur-md"
        >
          <div className="nit-drawer-panel w-full max-w-lg rounded-3xl border border-white/80 bg-white/92 p-7 text-[#08152B] shadow-2xl backdrop-blur-2xl">
            <div className="flex items-center justify-between border-b border-[#2563A8]/12 pb-4">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.15em] text-[#D96B27]">
                {selected.code}
              </span>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close initiative dialog"
                className="rounded-full border border-[#2563A8]/15 p-1.5 text-[#08152B] hover:bg-[#F3F8FD]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <h3 id="initiative-modal-title" className="mt-5 font-serif text-2xl text-[#08152B] sm:text-3xl">
              {selected.title}
            </h3>

            {submitted ? (
              <div
                data-initiative-confirmed
                className="mt-6 rounded-2xl border border-[#2563A8]/15 bg-[#F3F8FD] p-5"
              >
                <div className="font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[#2563A8]">
                  Request Recorded
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[#42556E]">
                  Thank you—your Hyderabad Chapter inquiry has been noted for follow-up by our
                  program coordinators.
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
                  <label htmlFor="init-name" className="block font-mono text-[11px] uppercase text-[#5B6D87]">
                    Alumnus Full Name
                  </label>
                  <input
                    id="init-name"
                    required
                    type="text"
                    placeholder="Full Name"
                    className="mt-1.5 w-full rounded-xl border border-[#2563A8]/18 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#08152B] outline-none focus:border-[#2563A8]"
                  />
                </div>
                <div>
                  <label htmlFor="init-note" className="block font-mono text-[11px] uppercase text-[#5B6D87]">
                    Note / Mentorship Focus
                  </label>
                  <textarea
                    id="init-note"
                    rows={3}
                    placeholder="Share your domain, batch, or intended contribution..."
                    className="mt-1.5 w-full rounded-xl border border-[#2563A8]/18 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#08152B] outline-none focus:border-[#2563A8]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-full bg-[#08152B] py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#13294B]"
                >
                  {selected.actionLabel}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
