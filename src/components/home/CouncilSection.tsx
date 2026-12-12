"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, UserRound } from "lucide-react";
import { SplitRevealText } from "@/components/motion/SplitRevealText";
import { useMotionPreferences } from "@/components/motion/MotionProvider";
import { COMMITTEE_SEATS } from "@/data/committee";
import { useCrystalFlashlight } from "@/hooks/useCrystalFlashlight";

gsap.registerPlugin(ScrollTrigger);

export function CouncilSection() {
  const { prefersReducedMotion } = useMotionPreferences();
  const sectionRef = useRef<HTMLElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const councilSeats = COMMITTEE_SEATS.slice(0, 3);

  useCrystalFlashlight(gridRef, {
    visibilityRef: sectionRef,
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
          stagger: 0.09,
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
      data-council-section
      aria-labelledby="council-heading"
      className="relative overflow-hidden bg-[linear-gradient(180deg,#FFFFFF_0%,#F1F7FE_34%,#E3F0FE_62%,#F3F8FD_100%)] py-20 text-[#08152B] sm:py-24"
    >
      {/* Celestial Sky Light Orbs & Pearl Blooms Behind Frosted Leadership Glass */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-[22%] left-[8%] h-[380px] w-[480px] rounded-full bg-[#4B97E0]/20 blur-[110px]" />
        <div className="absolute top-[34%] left-1/2 h-[340px] w-[540px] -translate-x-1/2 rounded-full bg-white/80 blur-[95px]" />
        <div className="absolute bottom-[10%] right-[8%] h-[400px] w-[500px] rounded-full bg-[#2563A8]/16 blur-[110px]" />
      </div>

      <div className="nit-wrap relative z-10">
        <div className="mb-12 flex flex-col justify-between gap-6 border-b border-[#2563A8]/10 pb-8 lg:flex-row lg:items-end">
          <div>
            <SplitRevealText
              id="council-heading"
              as="h2"
              text="NITWAAH leadership and governance."
              className="font-serif text-4xl leading-tight text-[#08152B] sm:text-5xl"
            />
          </div>

          <Link
            href="/about"
            data-council-cta
            className="inline-flex items-center gap-2 self-start rounded-full border border-white/85 bg-white/60 px-6 py-2.5 text-xs font-semibold text-[#0F274A] shadow-[0_10px_28px_-8px_rgba(37,99,168,0.22),inset_0_1px_0_rgba(255,255,255,0.98)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-white hover:bg-white/85 hover:shadow-[0_14px_32px_-8px_rgba(37,99,168,0.28)] lg:self-auto"
          >
            <span>Committee &amp; Charter</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-[#2563A8]" aria-hidden="true" />
          </Link>
        </div>

        <div
          ref={gridRef}
          data-council-grid
          className="grid grid-cols-1 gap-6 md:grid-cols-3"
        >
          {councilSeats.map((seat) => (
            <article
              key={seat.id}
              data-glass-card
              data-council-card={seat.id}
              className="group relative flex flex-col justify-between overflow-hidden rounded-[26px] border border-white/85 bg-white/54 p-3.5 shadow-[0_18px_44px_-16px_rgba(15,23,42,0.14),0_2px_10px_-2px_rgba(37,99,168,0.08),inset_0_1px_0_rgba(255,255,255,0.96),inset_0_-1px_0_rgba(255,255,255,0.45)] backdrop-blur-xl transition-all duration-500 ease-out hover:-translate-y-1.5 hover:border-white hover:bg-white/76 hover:shadow-[0_26px_56px_-16px_rgba(37,99,168,0.24),inset_0_1px_0_rgba(255,255,255,1)]"
            >
              <span data-flashlight-overlay aria-hidden="true" className="nit-crystal-sheen z-20" />

              <div className="relative z-10 aspect-[4/3] w-full overflow-hidden rounded-[18px] border border-white/85 bg-[linear-gradient(155deg,#FFFFFF_0%,#EBF5FE_52%,#D5EBFD_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.98),inset_0_-10px_24px_-14px_rgba(37,99,168,0.18)]">
                {seat.photoSrc ? (
                  <Image
                    src={seat.photoSrc}
                    alt={seat.holderName}
                    fill
                    sizes="(max-width: 768px) 92vw, 380px"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                ) : (
                  <div className="relative flex h-full w-full items-center justify-center">
                    <div
                      aria-hidden="true"
                      className="absolute h-36 w-36 rounded-full bg-white/85 blur-2xl"
                    />
                    <div className="relative flex h-24 w-24 items-center justify-center rounded-full border border-white/95 bg-[radial-gradient(circle_at_30%_25%,#FFFFFF_0%,#EDF6FE_68%,#D6EBFE_100%)] shadow-[0_14px_30px_-10px_rgba(37,99,168,0.28),inset_0_1px_0_rgba(255,255,255,1)] transition-all duration-500 group-hover:scale-[1.05] group-hover:shadow-[0_0_0_5px_rgba(126,196,250,0.34),0_18px_36px_-10px_rgba(37,99,168,0.34)]">
                      <UserRound
                        className="h-11 w-11 text-[#1A4D8F]"
                        strokeWidth={1.6}
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                )}

                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/24 via-transparent to-transparent"
                />
              </div>

              <div className="relative z-10 px-2.5 pt-4 pb-2">
                <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D96B27]">
                  {seat.isClientSlot ? seat.tenure : seat.roleTitle}
                </div>
                <h3 className="mt-1 font-serif text-[26px] leading-[1.16] tracking-tight text-[#08152B]">
                  {seat.isClientSlot ? seat.roleTitle : seat.holderName}
                </h3>

                <div className="mt-3 border-t border-[#2563A8]/12 pt-2.5 font-mono text-[11px] uppercase tracking-[0.13em] text-[#5B6D87]">
                  {seat.batchYear} {seat.branch} · {seat.hyderabadZone}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
