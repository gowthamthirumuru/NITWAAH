"use client";

import { useRef } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowUpRight, Building2, Mail } from "lucide-react";
import { SplitRevealText } from "@/components/motion/SplitRevealText";
import { useMotionPreferences } from "@/components/motion/MotionProvider";
import { SITE_CONFIG } from "@/data/siteConfig";
import { useCrystalFlashlight } from "@/hooks/useCrystalFlashlight";

const HeroBuildingScene = dynamic(
  () =>
    import("@/components/webgl/HeroBuildingScene").then(
      (m) => m.HeroBuildingScene
    ),
  { ssr: false }
);

export function ChapterConnectSection() {
  const { prefersReducedMotion } = useMotionPreferences();
  const officeCardRef = useRef<HTMLDivElement | null>(null);

  useCrystalFlashlight(officeCardRef, {
    disabled: prefersReducedMotion,
  });

  return (
    <section
      data-connect-section
      aria-labelledby="chapter-connect-heading"
      className="relative overflow-hidden bg-[linear-gradient(180deg,#F3F8FD_0%,#EAF4FE_32%,#DFF0FE_64%,#EFF6FE_86%,#FFFFFF_100%)] py-20 text-[#08152B] sm:py-24"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-[16%] left-[4%] h-[420px] w-[520px] rounded-full bg-[#4B97E0]/22 blur-[110px]" />
        <div className="absolute top-[42%] left-1/2 h-[380px] w-[580px] -translate-x-1/2 rounded-full bg-white/82 blur-[95px]" />
        <div className="absolute bottom-[10%] right-[4%] h-[460px] w-[580px] rounded-full bg-[#2563A8]/18 blur-[115px]" />
      </div>

      <div className="nit-wrap relative z-10">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-6 lg:col-span-5">
            <SplitRevealText
              id="chapter-connect-heading"
              as="h2"
              text="Connected to Warangal. Active in Hyderabad."
              className="font-serif text-4xl leading-[1.08] tracking-tight text-[#08152B] sm:text-5xl"
            />

            <p className="text-sm leading-relaxed text-[#42556E] sm:text-base">
              Register or update your Greater Hyderabad contact details to receive reunion
              invitations, branch mentorship postings, and voting notices—linked cleanly with{" "}
              <a
                href={SITE_CONFIG.parentPortalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#2563A8] underline decoration-[#2563A8]/35 underline-offset-4 hover:decoration-[#D96B27]"
              >
                alumni.nitw.ac.in
              </a>
              .
            </p>

            <div
              ref={officeCardRef}
              data-glass-card
              data-connect-office-card
              className="group relative overflow-hidden rounded-[24px] border border-white/85 bg-white/56 p-5 shadow-[0_18px_42px_-16px_rgba(15,23,42,0.14),0_2px_10px_-2px_rgba(37,99,168,0.08),inset_0_1px_0_rgba(255,255,255,0.96),inset_0_-1px_0_rgba(255,255,255,0.45)] backdrop-blur-xl transition-all duration-300 hover:border-white hover:bg-white/72 sm:p-6"
            >
              <span data-flashlight-overlay aria-hidden="true" className="nit-crystal-sheen z-20" />

              <div className="relative z-10 space-y-4">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/90 bg-white/80 text-[#2563A8] shadow-[inset_0_1px_0_rgba(255,255,255,1)]">
                    <Building2 className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#D96B27]">
                      NITWAAH Office
                    </div>
                    <div className="mt-0.5 text-sm font-medium text-[#08152B]">
                      {SITE_CONFIG.officeAddress.district}, {SITE_CONFIG.officeAddress.city}
                    </div>
                    <div className="mt-0.5 text-xs text-[#5B6D87]">
                      {SITE_CONFIG.officeAddress.note}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 border-t border-[#2563A8]/12 pt-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/90 bg-white/80 text-[#2563A8] shadow-[inset_0_1px_0_rgba(255,255,255,1)]">
                    <Mail className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5B6D87]">
                      NITWAAH Secretariat
                    </div>
                    <a
                      href={`mailto:${SITE_CONFIG.officeAddress.contactEmail}`}
                      className="mt-0.5 inline-block text-sm font-medium text-[#1D4F91] transition-colors hover:text-[#D96B27]"
                    >
                      {SITE_CONFIG.officeAddress.contactEmail}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/membership"
                data-connect-cta-primary
                className="inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#08152B] px-6 text-xs font-semibold uppercase tracking-[0.1em] text-white shadow-[0_12px_28px_-6px_rgba(8,21,43,0.42)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#13294B] hover:shadow-[0_16px_32px_-6px_rgba(8,21,43,0.48)]"
              >
                <span>Join NITWAAH</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <a
                href={SITE_CONFIG.parentPortalUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-connect-cta-secondary
                className="inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-white/85 bg-white/62 px-5 text-xs font-semibold uppercase tracking-[0.1em] text-[#0F274A] shadow-[0_10px_28px_-8px_rgba(37,99,168,0.22),inset_0_1px_0_rgba(255,255,255,0.98)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-white hover:bg-white/88 hover:shadow-[0_14px_32px_-8px_rgba(37,99,168,0.28)]"
              >
                <span>alumni.nitw.ac.in</span>
                <ArrowUpRight className="h-4 w-4 text-[#2563A8]" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-7">
            <HeroBuildingScene />
          </div>
        </div>
      </div>
    </section>
  );
}
