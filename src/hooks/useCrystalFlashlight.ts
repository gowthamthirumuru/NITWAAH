"use client";

import { useEffect, type RefObject } from "react";

interface CrystalFlashlightOptions {
  /** Container whose `[data-glass-card]` descendants receive specular flashlight coordinates. Defaults to `pointerContainerRef`. */
  cardsContainerRef?: RefObject<HTMLElement | null>;
  /** Optional intersection target to pause updates when the section is scrolled out of view. */
  visibilityRef?: RefObject<HTMLElement | null>;
  /** Re-query `[data-glass-card]` elements on every animation frame (useful for horizontal marquees). */
  dynamicCards?: boolean;
  /** Recalculate pointer alignment on window scroll and clear on blur. */
  watchScroll?: boolean;
  /** Disables listeners when reduced motion is preferred. */
  disabled?: boolean;
  /** Proximity radius in CSS pixels for illuminating adjacent cards across gutters. */
  radius?: number;
}

/**
 * Coordinates a pointer-driven radial specular sheen (`--fx`, `--fy`, `--fl-opacity`)
 * across one or more `[data-glass-card]` elements containing `[data-flashlight-overlay]`.
 */
export function useCrystalFlashlight(
  pointerContainerRef: RefObject<HTMLElement | null>,
  {
    cardsContainerRef,
    visibilityRef,
    dynamicCards = false,
    watchScroll = false,
    disabled = false,
    radius = 260,
  }: CrystalFlashlightOptions = {}
) {
  useEffect(() => {
    const pointerTarget = pointerContainerRef.current;
    const cardsRoot = cardsContainerRef?.current ?? pointerTarget;
    const observeTarget = visibilityRef?.current;
    if (!pointerTarget || !cardsRoot) return;
    if (disabled || window.matchMedia("(hover: none)").matches) return;

    const getCards = (): HTMLElement[] => {
      const queried = Array.from(cardsRoot.querySelectorAll<HTMLElement>("[data-glass-card]"));
      if (queried.length > 0) return queried;
      return cardsRoot.hasAttribute("data-glass-card") ? [cardsRoot] : [];
    };

    let cachedCards = dynamicCards ? [] : getCards();
    if (!dynamicCards && cachedCards.length === 0) return;

    let rafId = 0;
    let pointerActive = false;
    let clientX = -999;
    let clientY = -999;
    let isVisible = !observeTarget;

    const clearOverlays = (cards: HTMLElement[]) => {
      for (const card of cards) {
        card
          .querySelector<HTMLElement>("[data-flashlight-overlay]")
          ?.style.setProperty("--fl-opacity", "0");
      }
    };

    const applyFlashlight = () => {
      rafId = 0;
      const cards = dynamicCards ? getCards() : cachedCards;
      if (!pointerActive || !isVisible) {
        clearOverlays(cards);
        return;
      }

      const viewportW = window.innerWidth;
      const rects = cards.map((card) => card.getBoundingClientRect());

      for (let i = 0; i < cards.length; i += 1) {
        const overlay = cards[i].querySelector<HTMLElement>("[data-flashlight-overlay]");
        if (!overlay) continue;

        const rect = rects[i];
        if (dynamicCards && (rect.right < 0 || rect.left > viewportW)) {
          overlay.style.setProperty("--fl-opacity", "0");
          continue;
        }

        const x = clientX - rect.left;
        const y = clientY - rect.top;
        const dx = Math.max(0, -x, x - rect.width);
        const dy = Math.max(0, -y, y - rect.height);

        if (Math.hypot(dx, dy) < radius) {
          overlay.style.setProperty("--fx", `${x.toFixed(1)}px`);
          overlay.style.setProperty("--fy", `${y.toFixed(1)}px`);
          overlay.style.setProperty("--fl-opacity", "1");
        } else {
          overlay.style.setProperty("--fl-opacity", "0");
        }
      }
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(applyFlashlight);
      }
    };

    const handleMove = (e: PointerEvent) => {
      pointerActive = true;
      clientX = e.clientX;
      clientY = e.clientY;
      if (isVisible) scheduleUpdate();
    };

    const handleClear = () => {
      pointerActive = false;
      scheduleUpdate();
    };

    let io: IntersectionObserver | null = null;
    if (observeTarget) {
      io = new IntersectionObserver(
        (entries) => {
          isVisible = entries[0]?.isIntersecting ?? false;
          if (!isVisible) handleClear();
        },
        { threshold: 0.02 }
      );
      io.observe(observeTarget);
    }

    pointerTarget.addEventListener("pointermove", handleMove, { passive: true });
    pointerTarget.addEventListener("pointerleave", handleClear);
    if (watchScroll) {
      window.addEventListener("scroll", scheduleUpdate, { passive: true });
      window.addEventListener("blur", handleClear);
    }

    return () => {
      io?.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
      pointerTarget.removeEventListener("pointermove", handleMove);
      pointerTarget.removeEventListener("pointerleave", handleClear);
      if (watchScroll) {
        window.removeEventListener("scroll", scheduleUpdate);
        window.removeEventListener("blur", handleClear);
      }
      cachedCards = [];
    };
  }, [
    pointerContainerRef,
    cardsContainerRef,
    visibilityRef,
    dynamicCards,
    watchScroll,
    disabled,
    radius,
  ]);
}
