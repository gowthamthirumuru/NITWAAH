"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { gsap } from "gsap";
import { ArrowUpRight, BookOpen } from "lucide-react";
import { useMotionPreferences } from "@/components/motion/MotionProvider";
import { OpenBookModal } from "@/components/book/OpenBookModal";
import { SITE_CONFIG } from "@/data/siteConfig";

const HeroSkyCloudsCanvas = dynamic(
  () =>
    import("@/components/webgl/HeroSkyCloudsCanvas").then(
      (m) => m.HeroSkyCloudsCanvas
    ),
  { ssr: false }
);

const HeroDirectoryBook = dynamic(
  () =>
    import("@/components/webgl/HeroDirectoryBook").then(
      (m) => m.HeroDirectoryBook
    ),
  { ssr: false }
);

export function HeroSection() {
  const { prefersReducedMotion } = useMotionPreferences();
  const [bookOpen, setBookOpen] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);
  const headlineRef = useRef<HTMLHeadingElement | null>(null);
  const pointerPosRef = useRef({ x: 0.5, y: 0.5, active: false });

  useEffect(() => {
    const el = headlineRef.current;
    if (!el || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const items = el.querySelectorAll(".hero-stagger");
      if (!items.length) return;
      gsap.fromTo(
        items,
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          stagger: 0.08,
          ease: "power3.out",
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    pointerPosRef.current = {
      x: (e.clientX - rect.left) / Math.max(1, rect.width),
      y: (e.clientY - rect.top) / Math.max(1, rect.height),
      active: true,
    };
  };

  return (
    <>
      <section
        ref={sectionRef}
        aria-label="Hero Showcase"
        onPointerMove={handlePointerMove}
        onPointerLeave={() => {
          pointerPosRef.current.active = false;
        }}
        className="relative flex min-h-[100svh] w-full flex-col justify-center overflow-hidden bg-gradient-to-b from-[#9EC9ED] via-[#DCEEFB] to-[#FFFFFF] pt-[82px] pb-6 sm:pb-8"
      >
        {/* Procedural Volumetric Daylight Sky, Wind Parting Wake & Cloud Mist Dispersion */}
        <HeroSkyCloudsCanvas pointerPosRef={pointerPosRef} />

        {/* Asymmetric Editorial Frontispiece + Hovering 3D Directory Volume */}
        <div className="nit-wrap relative z-10 flex flex-1 items-center pt-12 pb-6 sm:pt-14 sm:pb-8 lg:py-10">
          <div className="grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-10">
            {/* Left Column (7 cols): Sculptural Scale-Contrast Display & Minimal Symmetric Hierarchy */}
            <div className="flex flex-col justify-between lg:col-span-7 lg:min-h-[460px] lg:py-4 xl:min-h-[505px] xl:py-5">
              <h1
                ref={headlineRef}
                aria-label={`${SITE_CONFIG.hero.headlineLine1} ${SITE_CONFIG.hero.headlineLine2}`}
                className="flex flex-col"
              >
                <span className="hero-stagger font-serif text-[clamp(3.15rem,6.8vw,6.65rem)] font-semibold leading-[0.89] tracking-[-0.03em] text-[#08152B]">
                  NIT Warangal
                </span>
                <span className="hero-stagger mt-2 font-serif text-[clamp(2.65rem,5.55vw,5.45rem)] italic font-medium leading-[0.94] tracking-[-0.025em] text-[#174B8F]">
                  Alumni Association
                </span>
                <span className="hero-stagger mt-6 inline-flex items-center gap-4 font-sans text-[clamp(1.2rem,1.8vw,1.6rem)] font-medium tracking-[0.04em] text-[#0F172A] sm:mt-7">
                  <span
                    aria-hidden="true"
                    className="h-[1.5px] w-12 bg-gradient-to-r from-[#D96B27] to-[#D96B27]/40"
                  />
                  <span>Hyderabad Chapter</span>
                </span>
              </h1>

              <p className="mt-6 max-w-[34rem] text-[16.5px] leading-[1.7] text-[#1E293B]/90 sm:mt-7 sm:text-[18.5px] lg:text-[19px]">
                {SITE_CONFIG.hero.lead}
              </p>

              <div className="flex flex-col gap-3.5 pt-7 sm:flex-row sm:items-center sm:gap-4 sm:pt-8">
                <Link
                  href="/membership"
                  data-cursor-label="JOIN"
                  data-liquid-glass="cta-primary"
                  data-glass-radius="24"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/32 bg-[#0B2347]/86 px-7 text-xs font-semibold tracking-wide text-white shadow-[0_6px_18px_-4px_rgba(8,21,43,0.28),inset_0_1px_0_0_rgba(255,255,255,0.28)] backdrop-blur-[6px] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#174B8F]/92 active:translate-y-px"
                >
                  <span>{SITE_CONFIG.hero.primaryCta}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#F3B070]" aria-hidden="true" />
                </Link>

                <button
                  type="button"
                  onClick={() => setBookOpen(true)}
                  data-cursor-label="READ BOOK"
                  data-liquid-glass="cta-secondary"
                  data-glass-radius="24"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/85 bg-white/22 px-7 text-xs font-semibold tracking-wide text-[#08152B] shadow-[0_8px_24px_-6px_rgba(15,23,42,0.1),inset_0_1.5px_0_0_rgba(255,255,255,0.96),inset_0_-1.5px_0_0_rgba(37,99,168,0.2)] backdrop-blur-[6px] backdrop-saturate-[1.7] transition-all duration-200 hover:-translate-y-0.5 hover:border-white hover:bg-white/36 active:translate-y-px"
                >
                  <BookOpen className="h-3.5 w-3.5 text-[#D96B27]" aria-hidden="true" />
                  <span>{SITE_CONFIG.hero.secondaryCta}</span>
                </button>
              </div>
            </div>

            {/* Right Column (5 cols): Hovering & Rotating 3D Directory Volume */}
            <div className="flex flex-col items-center justify-center lg:col-span-5">
              <HeroDirectoryBook onOpenBook={() => setBookOpen(true)} />
            </div>
          </div>
        </div>
      </section>

      <OpenBookModal open={bookOpen} onClose={() => setBookOpen(false)} />
    </>
  );
}
