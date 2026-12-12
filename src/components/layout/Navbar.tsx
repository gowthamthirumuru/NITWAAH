"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { NitwaahCrest } from "@/components/brand/NitwaahCrest";
import { SITE_CONFIG } from "@/data/siteConfig";
import { cn } from "@/lib/utils";

const PRIMARY_NAV = [
  { href: "/about", label: "About", tag: "01" },
  { href: "/events", label: "Events", tag: "02" },
  { href: "/directory", label: "Directory", tag: "03" },
  { href: "/gallery", label: "Gallery", tag: "04" },
  { href: "/initiatives", label: "Initiatives", tag: "05" },
];

export function Navbar() {
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const menuOpen = openPath === pathname;

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 18;
      setScrolled((prev) => (prev === next ? prev : next));
    };
    const rafId = window.requestAnimationFrame(onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenPath(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 pt-3 sm:pt-3.5">
        <div className="nit-wrap">
          <div
            data-liquid-glass="navbar"
            data-glass-active={scrolled ? "true" : "false"}
            data-glass-radius="20"
            className={cn(
              "pointer-events-auto relative flex h-[64px] items-center justify-between gap-4 transition-all duration-300 ease-out sm:h-[68px]",
              scrolled
                ? "rounded-[20px] border border-white/85 bg-white/24 px-4 shadow-[0_14px_38px_-10px_rgba(15,23,42,0.14),inset_0_1.5px_0_0_rgba(255,255,255,0.96),inset_0_-1.5px_0_0_rgba(37,99,168,0.2)] backdrop-blur-[8px] backdrop-saturate-[1.7] sm:px-6"
                : "rounded-none border border-transparent bg-transparent px-0 shadow-none backdrop-blur-none"
            )}
          >
            <Link
              href="/"
              className="group flex items-center gap-3 text-[#08152B]"
              data-cursor-label="HOME"
            >
              <NitwaahCrest
                size={34}
                className="transition-transform duration-300 group-hover:scale-105"
              />
              <div className="flex flex-col leading-none">
                <span className="font-mono text-xs font-semibold tracking-[0.2em] text-[#174B8F]">
                  {SITE_CONFIG.shortAcronym}
                </span>
                <span className="mt-1 whitespace-nowrap text-[10px] font-medium text-[#334155] sm:text-[11px]">
                  NITW Hyd Chapter
                </span>
              </div>
            </Link>

            <nav aria-label="Primary Navigation" className="hidden items-center gap-8 lg:flex">
              {PRIMARY_NAV.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "relative py-2 text-sm font-medium transition-colors",
                      active ? "text-[#174B8F]" : "text-[#0F172A]/85 hover:text-[#08152B]"
                    )}
                  >
                    {item.label}
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-[#D96B27]"
                      />
                    )}
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-2.5">
              <Link
                href="/membership"
                data-cursor-label="JOIN"
                className="hidden h-10 items-center gap-2 rounded-full border border-white/30 bg-[#0B2347]/86 px-5 text-xs font-semibold tracking-wide text-white shadow-[0_6px_18px_-4px_rgba(8,21,43,0.28),inset_0_1px_0_0_rgba(255,255,255,0.28)] backdrop-blur-[6px] transition-all duration-200 hover:bg-[#174B8F]/92 active:translate-y-px sm:inline-flex"
              >
                <span>Join Chapter</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#F3B070]" aria-hidden="true" />
              </Link>

              <button
                type="button"
                onClick={() => setOpenPath((prev) => (prev === pathname ? null : pathname))}
                aria-expanded={menuOpen}
                aria-controls="full-chapter-menu"
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                className={cn(
                  "inline-flex h-10 items-center gap-2 rounded-full px-4 text-xs font-semibold text-[#08152B] transition-all duration-200 lg:hidden",
                  scrolled
                    ? "border border-white/85 bg-white/35 shadow-[0_4px_12px_-4px_rgba(15,23,42,0.08),inset_0_1px_0_0_rgba(255,255,255,0.94)] backdrop-blur-[6px]"
                    : "border border-white/65 bg-white/24 shadow-none backdrop-blur-[4px] hover:bg-white/45"
                )}
              >
                {menuOpen ? (
                  <>
                    <X className="h-4 w-4" aria-hidden="true" />
                    <span>Close</span>
                  </>
                ) : (
                  <>
                    <Menu className="h-4 w-4" aria-hidden="true" />
                    <span>Menu</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Sunlit Sky Index Overlay */}
      <div
        id="full-chapter-menu"
        role="dialog"
        aria-modal="true"
        aria-label="NITWAAH Chapter Navigation"
        className={cn(
          "fixed inset-0 z-40 overflow-y-auto bg-[#F3F8FD]/94 pt-[96px] backdrop-blur-2xl transition-all duration-300",
          menuOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        )}
      >
        <div className="nit-wrap grid min-h-[calc(100svh-90px)] grid-cols-1 gap-10 py-10 lg:grid-cols-12">
          <div className="flex flex-col justify-between lg:col-span-8">
            <div className="space-y-3">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#D96B27]">
                CHAPTER INDEX · {SITE_CONFIG.domain}
              </p>
              <ul className="divide-y divide-[#2563A8]/12 border-y border-[#2563A8]/12">
                {[
                  { href: "/", label: "Home", tag: "00" },
                  ...PRIMARY_NAV,
                  { href: "/membership", label: "Membership & Digital Pass", tag: "06" },
                ].map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setOpenPath(null)}
                      className="group flex items-center justify-between py-4 sm:py-5"
                    >
                      <div className="flex items-baseline gap-5">
                        <span className="font-mono text-xs text-[#D96B27]">{item.tag}</span>
                        <span className="font-serif text-3xl text-[#0F172A] transition-transform duration-300 group-hover:translate-x-2 group-hover:text-[#2563A8] sm:text-5xl">
                          {item.label}
                        </span>
                      </div>
                      <ArrowUpRight
                        className="h-5 w-5 text-[#64748B] transition-colors group-hover:text-[#2563A8]"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 pt-4 text-xs text-[#475569]">
              <span>{SITE_CONFIG.brandTitle}</span>
              <a
                href={SITE_CONFIG.parentPortalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-medium text-[#2563A8] hover:text-[#D96B27]"
              >
                <span>Central Portal: alumni.nitw.ac.in</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl bg-white p-8 shadow-beautiful-md lg:col-span-4">
            <div className="space-y-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#D96B27]">
                WARANGAL TO HYDERABAD
              </p>
              <h3 className="font-serif text-3xl text-[#0F172A]">
                For Every NITWian Calling Hyderabad Home.
              </h3>
              <p className="text-sm leading-relaxed text-[#475569]">
                From the curved blue tower on the Warangal campus to Greater Hyderabad&apos;s
                technology, industrial, and research hubs—connect with your chapter batchmates.
              </p>
            </div>

            <div className="mt-8 space-y-4 border-t border-[#2563A8]/10 pt-6 font-mono text-xs">
              <div>
                <div className="text-[#D96B27]">WARANGAL CAMPUS</div>
                <div className="mt-0.5 text-[#0F172A]">{SITE_CONFIG.coordinates.warangal}</div>
              </div>
              <div>
                <div className="text-[#D96B27]">HYDERABAD CHAPTER</div>
                <div className="mt-0.5 text-[#0F172A]">{SITE_CONFIG.coordinates.hyderabad}</div>
              </div>
              <div>
                <div className="text-[#D96B27]">CHAPTER DESK</div>
                <div className="mt-0.5 text-[#0F172A]">
                  {SITE_CONFIG.officeAddress.district}, {SITE_CONFIG.officeAddress.city}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
