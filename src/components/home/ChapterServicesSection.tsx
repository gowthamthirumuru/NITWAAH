"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, CalendarDays, Compass, GraduationCap, Users } from "lucide-react";
import { SplitRevealText } from "@/components/motion/SplitRevealText";
import { useMotionPreferences } from "@/components/motion/MotionProvider";
import { SITE_CONFIG } from "@/data/siteConfig";
import { useCrystalFlashlight } from "@/hooks/useCrystalFlashlight";

gsap.registerPlugin(ScrollTrigger);

const PILLAR_ICONS = [CalendarDays, Users, Compass, GraduationCap] as const;

export function ChapterServicesSection() {
  const { prefersReducedMotion } = useMotionPreferences();
  const sectionRef = useRef<HTMLElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);

  useCrystalFlashlight(sectionRef, {
    cardsContainerRef: gridRef,
    visibilityRef: sectionRef,
    watchScroll: true,
    disabled: prefersReducedMotion,
  });

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid || prefersReducedMotion) return;

    const cards = Array.from(grid.querySelectorAll<HTMLElement>("[data-glass-card]"));
    if (!cards.length) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        cards,
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: grid,
            start: "top 86%",
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="services-heading"
      className="relative overflow-hidden border-b border-[#2563A8]/10 bg-[linear-gradient(180deg,#FFFFFF_0%,#FFFFFF_16%,#EBF5FE_44%,#CEE7FD_78%,#F2F8FE_100%)] py-20 text-[#08152B] sm:py-24"
    >
      {/* Subtle Architectural Sky Curves & Azure Light Bands Refracted Through Glass Cards */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <svg
          viewBox="0 0 1440 560"
          fill="none"
          preserveAspectRatio="none"
          className="absolute inset-x-0 bottom-0 h-[82%] w-full"
        >
          <defs>
            <linearGradient id="nit-ribbon-a" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#62A8EB" stopOpacity="0" />
              <stop offset="28%" stopColor="#3B82C4" stopOpacity="0.22" />
              <stop offset="72%" stopColor="#1D569D" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#62A8EB" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="nit-ribbon-b" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#93C5FD" stopOpacity="0" />
              <stop offset="35%" stopColor="#2563A8" stopOpacity="0.16" />
              <stop offset="68%" stopColor="#4F97E2" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#93C5FD" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="nit-arc-line" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#2563A8" stopOpacity="0" />
              <stop offset="30%" stopColor="#2563A8" stopOpacity="0.22" />
              <stop offset="70%" stopColor="#2563A8" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#2563A8" stopOpacity="0" />
            </linearGradient>
          </defs>

          <path
            d="M-60 250 C 310 150, 560 365, 920 265 C 1170 195, 1320 230, 1500 185 L 1500 375 C 1270 430, 1080 355, 840 405 C 510 475, 240 315, -60 390 Z"
            fill="url(#nit-ribbon-a)"
          />
          <path
            d="M-60 330 C 280 415, 620 205, 980 325 C 1210 400, 1360 315, 1500 285 L 1500 470 C 1260 515, 1010 435, 760 475 C 460 520, 210 450, -60 490 Z"
            fill="url(#nit-ribbon-b)"
          />

          <path
            d="M-40 285 C 320 175, 620 390, 960 280 C 1190 205, 1340 245, 1480 198"
            stroke="url(#nit-arc-line)"
            strokeWidth="1.2"
          />
          <path
            d="M-40 355 C 300 430, 640 225, 995 340 C 1215 410, 1360 330, 1480 298"
            stroke="url(#nit-arc-line)"
            strokeWidth="1"
          />
          <path
            d="M120 455 C 460 355, 810 485, 1360 370"
            stroke="url(#nit-arc-line)"
            strokeWidth="0.9"
          />
        </svg>
      </div>

      <div className="nit-wrap relative z-10">
        <div className="mb-12 grid grid-cols-1 items-end gap-6 border-b border-[#2563A8]/12 pb-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SplitRevealText
              id="services-heading"
              as="h2"
              text="Your Warangal network, active across Hyderabad."
              className="font-serif text-4xl leading-[1.08] tracking-tight text-[#08152B] sm:text-5xl"
            />
          </div>
          <p className="text-sm leading-relaxed text-[#1E293B]/90 sm:text-base lg:col-span-5">
            Whether you walked campus decades ago or moved to Hyderabad last month, NITWAAH
            connects fellow RECW &amp; NITW graduates to local gatherings, mentors, and peers.
          </p>
        </div>

        <div ref={gridRef} className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SITE_CONFIG.hyderabadPillars.map((pillar, idx) => {
            const Icon = PILLAR_ICONS[idx % PILLAR_ICONS.length];
            return (
              <article
                key={pillar.code}
                data-glass-card
                className="group relative flex flex-col justify-between rounded-2xl border border-white/85 bg-white/26 p-6 shadow-[0_14px_34px_-10px_rgba(15,23,42,0.1),inset_0_1.5px_0_0_rgba(255,255,255,0.98),inset_0_-1px_0_0_rgba(37,99,168,0.14)] backdrop-blur-[10px] backdrop-saturate-[1.75] transition-all duration-300 hover:-translate-y-1.5 hover:border-white hover:bg-white/36 hover:shadow-[0_24px_48px_-14px_rgba(23,75,143,0.18),inset_0_1.5px_0_0_rgba(255,255,255,1)]"
              >
                <div aria-hidden="true" data-flashlight-overlay className="nit-crystal-sheen" />

                <div className="relative z-10">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/85 bg-white/42 text-[#174B8F] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.96),0_6px_16px_-4px_rgba(23,75,143,0.18)] backdrop-blur-md transition-all duration-300 group-hover:scale-105 group-hover:border-white/35 group-hover:bg-[#0B2347] group-hover:text-[#F3B070]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-[11px] font-semibold tracking-[0.14em] text-[#C85A17]">
                      {pillar.code}
                    </span>
                  </div>

                  <h3 className="mt-5 font-serif text-2xl leading-snug text-[#08152B]">
                    {pillar.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#1E293B]/88">
                    {pillar.description}
                  </p>
                </div>

                <div className="relative z-10 mt-6 pt-4">
                  <div
                    aria-hidden="true"
                    className="mb-4 h-px w-full bg-gradient-to-r from-[#2563A8]/30 via-[#D96B27]/35 to-transparent"
                  />
                  <Link
                    href={pillar.href}
                    className="group/link inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#0E3A78] transition-colors hover:text-[#C85A17]"
                  >
                    <span>{pillar.cta}</span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 transition-transform duration-200 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
