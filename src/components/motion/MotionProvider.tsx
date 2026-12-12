"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePathname } from "next/navigation";

gsap.registerPlugin(ScrollTrigger);

interface MotionContextValue {
  prefersReducedMotion: boolean;
}

const MotionContext = createContext<MotionContextValue>({
  prefersReducedMotion: false,
});

export function useMotionPreferences() {
  return useContext(MotionContext);
}

export function MotionProvider({ children }: { children: ReactNode }) {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [cursorLabel, setCursorLabel] = useState<string>("");
  const [cursorVisible, setCursorVisible] = useState(false);
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPrefersReducedMotion(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) {
      lenisRef.current?.destroy();
      lenisRef.current = null;
      return;
    }

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.92,
      anchors: true,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
    const timer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 120);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  useEffect(() => {
    if (prefersReducedMotion) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const el = cursorRef.current;
    if (!el) return;

    let targetX = -120;
    let targetY = -120;
    let currentX = -120;
    let currentY = -120;
    let lastLabel = "";
    let lastVisible = false;
    let rafId = 0;

    const handleMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      const target = e.target as HTMLElement | null;
      if (target?.closest("[role='dialog']")) {
        if (lastVisible) {
          lastVisible = false;
          setCursorVisible(false);
        }
        return;
      }
      const tagged = target?.closest("[data-cursor-label]") as HTMLElement | null;
      const label = tagged?.getAttribute("data-cursor-label") ?? "";
      const visible = Boolean(label);
      if (label !== lastLabel) {
        lastLabel = label;
        setCursorLabel(label);
      }
      if (visible !== lastVisible) {
        lastVisible = visible;
        setCursorVisible(visible);
      }
    };

    const handleLeave = () => {
      if (lastVisible) {
        lastVisible = false;
        setCursorVisible(false);
      }
    };

    const loop = () => {
      currentX += (targetX - currentX) * 0.22;
      currentY += (targetY - currentY) * 0.22;
      el.style.transform = `translate3d(${currentX + 14}px, ${currentY + 14}px, 0)`;
      rafId = window.requestAnimationFrame(loop);
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    window.addEventListener("pointerdown", handleLeave, { passive: true });
    window.addEventListener("scroll", handleLeave, { passive: true });
    window.addEventListener("blur", handleLeave);
    document.addEventListener("mouseleave", handleLeave);
    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerdown", handleLeave);
      window.removeEventListener("scroll", handleLeave);
      window.removeEventListener("blur", handleLeave);
      document.removeEventListener("mouseleave", handleLeave);
    };
  }, [prefersReducedMotion]);

  return (
    <MotionContext.Provider value={{ prefersReducedMotion }}>
      {children}
      <div
        ref={cursorRef}
        aria-hidden="true"
        className={`nit-cursor pointer-events-none hidden md:flex items-center gap-2 rounded-full border border-[#2563A8]/20 bg-white/94 px-3.5 py-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#2563A8] shadow-beautiful-sm backdrop-blur-md transition-opacity duration-200 ${
          cursorVisible && !prefersReducedMotion ? "opacity-100" : "opacity-0"
        }`}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[#D96B27]" />
        <span>{cursorLabel}</span>
      </div>
    </MotionContext.Provider>
  );
}
