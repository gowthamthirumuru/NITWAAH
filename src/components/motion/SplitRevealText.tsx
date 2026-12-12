"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMotionPreferences } from "./MotionProvider";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

interface SplitRevealTextProps {
  id?: string;
  text: string;
  as?: "h1" | "h2" | "h3" | "p";
  className?: string;
  immediate?: boolean;
  delay?: number;
}

/**
 * Accessible masked word-reveal component.
 * Preserves full unsplit `aria-label` for screen readers and stays readable
 * immediately if JavaScript is unavailable or reduced-motion is preferred.
 */
export function SplitRevealText({
  id,
  text,
  as: Tag = "h2",
  className,
  immediate = false,
  delay = 0,
}: SplitRevealTextProps) {
  const rootRef = useRef<HTMLHeadingElement | HTMLParagraphElement | null>(null);
  const { prefersReducedMotion } = useMotionPreferences();
  const words = text.trim().split(/\s+/);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const targets = el.querySelectorAll(".motion-word");
      if (!targets.length) return;

      const animConfig: gsap.TweenVars = {
        yPercent: 0,
        opacity: 1,
        duration: 0.58,
        ease: "power3.out",
        stagger: 0.024,
        delay,
      };

      if (!immediate) {
        animConfig.scrollTrigger = {
          trigger: el,
          start: "top 92%",
          once: true,
        };
      }

      gsap.fromTo(
        targets,
        { yPercent: 108, opacity: 0 },
        animConfig
      );
    }, rootRef);

    return () => ctx.revert();
  }, [immediate, delay, prefersReducedMotion, text]);

  return (
    <Tag
      id={id}
      ref={rootRef as React.RefObject<HTMLHeadingElement>}
      aria-label={text}
      className={cn(className)}
    >
      {words.map((word, index) => (
        <span key={`${word}-${index}`} aria-hidden="true" className="motion-word-mask mr-[0.26em] last:mr-0">
          <span className="motion-word">{word}</span>
        </span>
      ))}
    </Tag>
  );
}
