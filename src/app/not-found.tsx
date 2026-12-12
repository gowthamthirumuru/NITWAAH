import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";

export default function NotFound() {
  return (
    <div className="bg-white text-[#08152B]">
      <PageHero
        innerClassName="mx-auto max-w-3xl text-center"
        eyebrow="404 · Page Not Found"
        title="We could not find that page."
        description="The chapter page you requested may have been moved or does not exist. Return to the Hyderabad Chapter home or browse the alumni directory."
      >
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-[#08152B] px-6 text-xs font-semibold uppercase tracking-[0.12em] text-white shadow-sm transition-colors hover:bg-[#13294B]"
          >
            <span>Return Home</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/directory"
            className="inline-flex h-11 items-center gap-2 rounded-full border border-[#2563A8]/20 bg-white px-6 text-xs font-semibold uppercase tracking-[0.12em] text-[#2563A8] transition-colors hover:bg-[#F3F8FD]"
          >
            <span>Alumni Directory</span>
          </Link>
        </div>
      </PageHero>
    </div>
  );
}
