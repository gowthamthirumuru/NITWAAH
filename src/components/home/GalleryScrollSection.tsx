"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import { SplitRevealText } from "@/components/motion/SplitRevealText";
import { useMotionPreferences } from "@/components/motion/MotionProvider";
import { EDITORIAL_GALLERY_PLATES } from "@/data/gallery";
import { useCrystalFlashlight } from "@/hooks/useCrystalFlashlight";
import { type GalleryPlate } from "@/types/alumni";

gsap.registerPlugin(ScrollTrigger);

interface GalleryVisualCard {
  id: string;
  itemIndex: number;
  plate: GalleryPlate;
  shortTitle: string;
  eraShort: string;
  src: string;
  alt: string;
  widthClass: string;
  aspectClass: string;
}

const CARD_PRESENTATION: Record<
  string,
  Pick<GalleryVisualCard, "id" | "shortTitle" | "eraShort" | "alt" | "widthClass" | "aspectClass">
> = {
  "gal-nitw-main": {
    id: "gal-item-1",
    shortTitle: "NITW Main Building",
    eraShort: "Warangal",
    alt: "NIT Warangal Main Administrative Building sunlit facade",
    widthClass: "w-[290px] sm:w-[390px] lg:w-[440px]",
    aspectClass: "aspect-[16/10]",
  },
  "gal-campus-colonnade": {
    id: "gal-item-2",
    shortTitle: "Academic Colonnade",
    eraShort: "Est. 1959",
    alt: "Warm sandstone academic colonnade courtyard from Warangal campus",
    widthClass: "w-[250px] sm:w-[310px] lg:w-[350px]",
    aspectClass: "aspect-[4/3]",
  },
  "gal-durgam-twilight": {
    id: "gal-item-3",
    shortTitle: "Durgam Cheruvu Twilight",
    eraShort: "Hyderabad",
    alt: "Durgam Cheruvu bridge and Greater Hyderabad skyline at twilight",
    widthClass: "w-[300px] sm:w-[400px] lg:w-[460px]",
    aspectClass: "aspect-[16/10]",
  },
  "gal-arch-study": {
    id: "gal-item-4",
    shortTitle: "Kakatiya Archway",
    eraShort: "Heritage",
    alt: "Sunlit stone colonnade archway detail",
    widthClass: "w-[260px] sm:w-[320px] lg:w-[360px]",
    aspectClass: "aspect-[4/3]",
  },
};

const EDITORIAL_GALLERY_ITEMS: GalleryVisualCard[] = EDITORIAL_GALLERY_PLATES.map((plate, index) => {
  const meta = CARD_PRESENTATION[plate.id];
  return {
    id: meta?.id ?? `gal-item-${index + 1}`,
    itemIndex: index,
    plate,
    shortTitle: meta?.shortTitle ?? plate.title,
    eraShort: meta?.eraShort ?? plate.eraTag,
    src: plate.imageSrc ?? "/images/editorial/nitw-main-building.jpg",
    alt: meta?.alt ?? plate.title,
    widthClass: meta?.widthClass ?? "w-[260px] sm:w-[340px] lg:w-[380px]",
    aspectClass: meta?.aspectClass ?? (plate.aspect === "16:9" ? "aspect-[16/10]" : "aspect-[4/3]"),
  };
});

function GalleryStripTrack({
  cards,
  direction,
  onSelect,
}: {
  cards: GalleryVisualCard[];
  direction: "left" | "right";
  onSelect: (itemIndex: number) => void;
}) {
  const repeated = [...cards, ...cards];
  const trackClass =
    direction === "left"
      ? "nit-marquee-left flex w-max items-center"
      : "nit-marquee-right flex w-max items-center";

  return (
    <div
      data-gallery-row={direction}
      className="group/row [&:hover_.nit-marquee-left]:[animation-play-state:paused] [&:hover_.nit-marquee-right]:[animation-play-state:paused]"
    >
      <div className={trackClass}>
        {repeated.map((card, idx) => (
          <div key={`${card.id}-${idx}`} className={`${card.widthClass} shrink-0 pr-5`}>
            <button
              type="button"
              data-glass-card
              data-gallery-card={card.id}
              onClick={() => onSelect(card.itemIndex)}
              aria-label={`Inspect gallery image: ${card.plate.title}`}
              className="group relative block w-full cursor-pointer overflow-hidden rounded-[22px] border border-white/85 bg-white/44 p-2.5 text-left shadow-[0_14px_34px_-14px_rgba(15,23,42,0.18),0_2px_10px_-2px_rgba(37,99,168,0.12),inset_0_1px_0_rgba(255,255,255,0.96),inset_0_-1px_0_rgba(255,255,255,0.45)] backdrop-blur-xl transition-all duration-500 ease-out hover:-translate-y-1.5 hover:scale-[1.018] hover:border-white hover:bg-white/64 hover:shadow-[0_24px_48px_-14px_rgba(37,99,168,0.26),0_0_0_1px_rgba(255,255,255,0.95),inset_0_1px_0_rgba(255,255,255,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563A8]"
            >
              <span data-flashlight-overlay aria-hidden="true" className="nit-crystal-sheen z-20" />

              <div
                className={`relative ${card.aspectClass} w-full overflow-hidden rounded-[15px] ring-1 ring-inset ring-white/55`}
              >
                <Image
                  src={card.src}
                  alt={card.alt}
                  fill
                  sizes="(max-width: 640px) 300px, 460px"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045]"
                />

                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/16 via-transparent to-transparent"
                />

                <div className="pointer-events-none absolute inset-x-3 bottom-3 z-10 flex items-center justify-between gap-2 translate-y-2 opacity-0 transition-all duration-300 ease-out group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                  <span className="inline-flex max-w-full items-center gap-2 rounded-full border border-white/35 bg-[#08152B]/62 px-3.5 py-1.5 text-white shadow-[0_10px_24px_rgba(8,21,43,0.32),inset_0_1px_0_rgba(255,255,255,0.28)] backdrop-blur-md">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#60B4FF] shadow-[0_0_8px_rgba(96,180,255,0.9)]"
                    />
                    <span className="truncate text-[11px] font-medium tracking-tight">
                      {card.shortTitle}
                    </span>
                    <span className="shrink-0 font-mono text-[9px] uppercase tracking-[0.12em] text-[#BAE0FF]">
                      · {card.eraShort}
                    </span>
                  </span>
                </div>
              </div>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function GalleryScrollSection() {
  const { prefersReducedMotion } = useMotionPreferences();
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackStageRef = useRef<HTMLDivElement | null>(null);
  const topParallaxRef = useRef<HTMLDivElement | null>(null);
  const bottomParallaxRef = useRef<HTMLDivElement | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useCrystalFlashlight(trackStageRef, {
    dynamicCards: true,
    disabled: prefersReducedMotion,
  });

  const activeItem =
    lightboxIndex !== null
      ? EDITORIAL_GALLERY_ITEMS[lightboxIndex % EDITORIAL_GALLERY_ITEMS.length]
      : null;

  const stepLightbox = (delta: number) => {
    setLightboxIndex((prev) => {
      if (prev === null) return 0;
      const total = EDITORIAL_GALLERY_ITEMS.length;
      return (prev + delta + total) % total;
    });
  };

  useEffect(() => {
    const section = sectionRef.current;
    const topEl = topParallaxRef.current;
    const botEl = bottomParallaxRef.current;
    if (!section || !topEl || !botEl || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        topEl,
        { x: -36 },
        {
          x: 36,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.85,
          },
        }
      );
      gsap.fromTo(
        botEl,
        { x: 36 },
        {
          x: -36,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.85,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxIndex(null);
      } else if (e.key === "ArrowRight") {
        stepLightbox(1);
      } else if (e.key === "ArrowLeft") {
        stepLightbox(-1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIndex]);

  const rowTwoCards = [
    EDITORIAL_GALLERY_ITEMS[2],
    EDITORIAL_GALLERY_ITEMS[3],
    EDITORIAL_GALLERY_ITEMS[0],
    EDITORIAL_GALLERY_ITEMS[1],
  ].filter(Boolean);

  return (
    <section
      ref={sectionRef}
      data-gallery-section
      aria-labelledby="gallery-scroll-heading"
      className="relative overflow-hidden bg-[linear-gradient(180deg,#F3F8FD_0%,#EAF4FE_28%,#E0EEFD_56%,#EEF6FE_82%,#FFFFFF_100%)] py-20 text-[#08152B] sm:py-24"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-[18%] left-[6%] h-[420px] w-[540px] rounded-full bg-[#4A96DF]/24 blur-[110px]" />
        <div className="absolute top-[36%] left-1/2 h-[380px] w-[620px] -translate-x-1/2 rounded-full bg-white/85 blur-[95px]" />
        <div className="absolute bottom-[14%] right-[5%] h-[440px] w-[560px] rounded-full bg-[#2563A8]/18 blur-[115px]" />
      </div>

      <div className="nit-wrap relative z-10">
        <div className="mb-12 flex flex-col justify-between gap-6 border-b border-[#2563A8]/10 pb-8 lg:flex-row lg:items-end">
          <div>
            <SplitRevealText
              id="gallery-scroll-heading"
              as="h2"
              text="Moments and memories of NITWAAH."
              className="font-serif text-4xl leading-tight text-[#08152B] sm:text-5xl"
            />
          </div>

          <Link
            href="/gallery"
            data-gallery-cta
            className="inline-flex items-center gap-2 self-start rounded-full border border-white/85 bg-white/60 px-6 py-2.5 text-xs font-semibold text-[#0F274A] shadow-[0_10px_28px_-8px_rgba(37,99,168,0.22),inset_0_1px_0_rgba(255,255,255,0.98)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-white hover:bg-white/85 hover:shadow-[0_14px_32px_-8px_rgba(37,99,168,0.28)] lg:self-auto"
          >
            <span>Open Full Gallery</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-[#2563A8]" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div
        ref={trackStageRef}
        className="relative z-10 space-y-6 py-2"
        style={{
          WebkitMaskImage:
            "linear-gradient(to right, transparent 0%, #000000 5.5%, #000000 94.5%, transparent 100%)",
          maskImage:
            "linear-gradient(to right, transparent 0%, #000000 5.5%, #000000 94.5%, transparent 100%)",
        }}
      >
        <div ref={topParallaxRef} className="overflow-visible">
          <GalleryStripTrack
            cards={EDITORIAL_GALLERY_ITEMS}
            direction="left"
            onSelect={(idx) => setLightboxIndex(idx)}
          />
        </div>

        <div ref={bottomParallaxRef} className="overflow-visible">
          <GalleryStripTrack
            cards={rowTwoCards}
            direction="right"
            onSelect={(idx) => setLightboxIndex(idx)}
          />
        </div>
      </div>

      {activeItem && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.plate.title}
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxIndex(null);
          }}
          className="nit-drawer-backdrop fixed inset-0 z-50 flex items-center justify-center bg-[#08152B]/44 p-4 backdrop-blur-lg"
        >
          <div className="nit-drawer-panel w-full max-w-3xl overflow-hidden rounded-[28px] border border-white/80 bg-white/86 p-5 shadow-[0_32px_84px_-16px_rgba(8,21,43,0.36),inset_0_1px_0_rgba(255,255,255,0.96)] backdrop-blur-2xl sm:p-7">
            <div className="mb-4 flex items-center justify-between gap-4 border-b border-[#2563A8]/12 pb-3.5">
              <div>
                <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#D96B27]">
                  <span>{activeItem.plate.eraTag}</span>
                  <span className="text-[#64748B]">
                    · {String(lightboxIndex + 1).padStart(2, "0")} /{" "}
                    {String(EDITORIAL_GALLERY_ITEMS.length).padStart(2, "0")}
                  </span>
                </div>
                <h3 className="mt-0.5 font-serif text-2xl text-[#08152B]">
                  {activeItem.plate.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close gallery lightbox"
                className="rounded-full border border-white/80 bg-white/75 p-2 text-[#08152B] shadow-[0_6px_16px_-4px_rgba(15,23,42,0.12),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-md transition-colors hover:bg-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[18px] border border-white/75 shadow-[inset_0_0_0_1px_rgba(37,99,168,0.1)]">
              <Image
                src={activeItem.src}
                alt={activeItem.alt}
                fill
                sizes="(max-width: 1024px) 95vw, 760px"
                className="object-cover"
              />

              <button
                type="button"
                data-lightbox-prev
                onClick={() => stepLightbox(-1)}
                aria-label="Previous gallery photograph"
                className="absolute top-1/2 left-3 -translate-y-1/2 rounded-full border border-white/60 bg-[#08152B]/45 p-2.5 text-white shadow-[0_8px_20px_rgba(8,21,43,0.3),inset_0_1px_0_rgba(255,255,255,0.3)] backdrop-blur-md transition-all hover:scale-105 hover:bg-[#08152B]/65"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                data-lightbox-next
                onClick={() => stepLightbox(1)}
                aria-label="Next gallery photograph"
                className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full border border-white/60 bg-[#08152B]/45 p-2.5 text-white shadow-[0_8px_20px_rgba(8,21,43,0.3),inset_0_1px_0_rgba(255,255,255,0.3)] backdrop-blur-md transition-all hover:scale-105 hover:bg-[#08152B]/65"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#5B6D87]">
                  NITWAAH ARCHIVE · HYDERABAD
                </span>
                <div className="flex items-center gap-1.5" aria-label="Gallery slide indicator">
                  {EDITORIAL_GALLERY_ITEMS.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setLightboxIndex(idx)}
                      aria-label={`View ${item.shortTitle}`}
                      className={
                        idx === lightboxIndex
                          ? "h-1.5 w-5 rounded-full bg-[#2563A8] transition-all"
                          : "h-1.5 w-1.5 rounded-full bg-[#2563A8]/25 transition-all hover:bg-[#2563A8]/55"
                      }
                    />
                  ))}
                </div>
              </div>

              <Link
                href="/gallery"
                onClick={() => setLightboxIndex(null)}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-[#2563A8] px-5 py-2 text-xs font-semibold text-white shadow-[0_8px_20px_-6px_rgba(37,99,168,0.45)] transition-colors hover:bg-[#1A477D]"
              >
                <span>Open Full Gallery</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
