"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error("NITWAAH route error:", error);
  }, [error]);

  return (
    <section className="bg-[linear-gradient(180deg,#D6EAFC_0%,#EBF5FE_58%,#FFFFFF_100%)] pt-32 pb-24 text-[#08152B]">
      <div className="nit-wrap max-w-2xl text-center">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D96B27]">
          Unexpected Error
        </p>
        <h1 className="mt-3 font-serif text-4xl leading-tight tracking-tight sm:text-5xl">
          Something interrupted this view.
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[#42556E]">
          Please try reloading the page segment. If the issue persists, return to the home page.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => retry()}
            className="inline-flex h-11 items-center rounded-full bg-[#08152B] px-6 text-xs font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#13294B]"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="inline-flex h-11 items-center rounded-full border border-[#2563A8]/20 bg-white px-6 text-xs font-semibold uppercase tracking-[0.12em] text-[#2563A8] transition-colors hover:bg-[#F3F8FD]"
          >
            Return Home
          </Link>
        </div>
      </div>
    </section>
  );
}
