"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error("NITWAAH global error:", error);
  }, [error]);

  return (
    <html lang="en">
      <body className="min-h-screen bg-[#f3f8fd] text-[#08152b] antialiased flex items-center justify-center p-6 font-sans">
        <div className="max-w-md w-full rounded-3xl border border-[#2563a8]/15 bg-white p-8 text-center shadow-lg">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#d96b27]">
            NITWAAH · Application Recovery
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight">
            Unable to render page
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#42556e]">
            A critical rendering error occurred. You can retry loading or return to the chapter
            home page.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => retry()}
              className="rounded-full bg-[#08152b] px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#13294b]"
            >
              Try Again
            </button>
            <Link
              href="/"
              className="rounded-full border border-[#2563a8]/20 bg-white px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#2563a8] hover:bg-[#f3f8fd]"
            >
              Return Home
            </Link>
          </div>
        </div>
      </body>
    </html>
  );
}
