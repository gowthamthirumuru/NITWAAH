"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { EDITORIAL_GALLERY_PLATES } from "@/data/gallery";
import { GALLERY_CATEGORIES } from "@/lib/constants/chapter";
import { cn } from "@/lib/utils";

export function GalleryVault() {
  const [category, setCategory] = useState<(typeof GALLERY_CATEGORIES)[number]>("All");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const visiblePlates =
    category === "All"
      ? EDITORIAL_GALLERY_PLATES
      : EDITORIAL_GALLERY_PLATES.filter((p) => p.category === category);

  const activePlate =
    lightboxIndex !== null && visiblePlates.length > 0
      ? visiblePlates[lightboxIndex % visiblePlates.length]
      : null;

  const stepLightbox = (delta: number) => {
    setLightboxIndex((prev) => {
      if (prev === null || visiblePlates.length === 0) return 0;
      return (prev + delta + visiblePlates.length) % visiblePlates.length;
    });
  };

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxIndex(null);
      } else if (e.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev === null || visiblePlates.length === 0 ? 0 : (prev + 1) % visiblePlates.length
        );
      } else if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null || visiblePlates.length === 0
            ? 0
            : (prev - 1 + visiblePlates.length) % visiblePlates.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIndex, visiblePlates.length]);

  return (
    <div data-gallery-page className="bg-white text-[#08152B]">
      <PageHero
        sectionAttr={{ "data-gallery-hero": "" }}
        eyebrow="Chapter Gallery"
        title="Chapter Gallery"
        description="Landmarks and photographs from the NIT Warangal campus and Hyderabad chapter."
      >
        <div
          role="tablist"
          aria-label="Filter gallery photographs by category"
          className="mt-8 flex flex-wrap gap-2"
        >
          {GALLERY_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => {
                  setCategory(cat);
                  setLightboxIndex(null);
                }}
                className={cn(
                  "rounded-full border px-4 py-2 text-xs font-semibold transition-all",
                  active
                    ? "border-[#08152B] bg-[#08152B] text-white shadow-sm"
                    : "border-[#2563A8]/15 bg-white/80 text-[#42556E] hover:border-[#2563A8]/35 hover:text-[#08152B]"
                )}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </PageHero>

      <section data-gallery-grid className="py-10 pb-20 sm:py-12 sm:pb-24">
        <div className="nit-wrap">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {visiblePlates.map((plate, index) => (
              <button
                key={plate.id}
                type="button"
                data-gallery-item={plate.id}
                onClick={() => setLightboxIndex(index)}
                className="group flex flex-col justify-between rounded-3xl border border-[#2563A8]/12 bg-[#F7FBFF] p-4 text-left shadow-[0_12px_32px_-16px_rgba(37,99,168,0.12)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#2563A8]/30 hover:bg-white"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-white/80 bg-[#EBF5FE]">
                  {plate.imageSrc && (
                    <Image
                      src={plate.imageSrc}
                      alt={plate.title}
                      fill
                      sizes="(max-width: 640px) 100vw, 48vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  )}
                </div>
                <div className="px-1 pt-4 pb-1">
                  <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#D96B27]">
                    {plate.eraTag}
                  </div>
                  <h2 className="mt-1 font-serif text-2xl text-[#08152B]">{plate.title}</h2>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {activePlate && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="lightbox-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxIndex(null);
          }}
          className="nit-drawer-backdrop fixed inset-0 z-50 flex items-center justify-center bg-[#08152B]/44 p-4 backdrop-blur-md"
        >
          <div className="nit-drawer-panel w-full max-w-4xl rounded-3xl border border-white/80 bg-white/92 p-5 text-[#08152B] shadow-2xl backdrop-blur-2xl sm:p-7">
            <div className="flex items-center justify-between border-b border-[#2563A8]/12 pb-3.5">
              <div>
                <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.15em] text-[#D96B27]">
                  {activePlate.eraTag} ·{" "}
                  {String((lightboxIndex % visiblePlates.length) + 1).padStart(2, "0")} /{" "}
                  {String(visiblePlates.length).padStart(2, "0")}
                </div>
                <h3 id="lightbox-title" className="mt-0.5 font-serif text-2xl text-[#08152B]">
                  {activePlate.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close photo preview"
                className="rounded-full border border-[#2563A8]/15 p-2 text-[#08152B] hover:bg-[#F3F8FD]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="relative mt-5 aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[#2563A8]/10 bg-[#F3F8FD]">
              {activePlate.imageSrc && (
                <Image
                  src={activePlate.imageSrc}
                  alt={activePlate.title}
                  fill
                  sizes="(max-width: 1024px) 95vw, 860px"
                  className="object-cover"
                />
              )}

              {visiblePlates.length > 1 && (
                <>
                  <button
                    type="button"
                    data-gallery-prev
                    onClick={() => stepLightbox(-1)}
                    aria-label="Previous photograph"
                    className="absolute top-1/2 left-3 -translate-y-1/2 rounded-full border border-white/60 bg-[#08152B]/50 p-2.5 text-white backdrop-blur-md transition-transform hover:scale-105 hover:bg-[#08152B]/70"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    data-gallery-next
                    onClick={() => stepLightbox(1)}
                    aria-label="Next photograph"
                    className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full border border-white/60 bg-[#08152B]/50 p-2.5 text-white backdrop-blur-md transition-transform hover:scale-105 hover:bg-[#08152B]/70"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
