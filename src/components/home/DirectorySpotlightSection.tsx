"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, MapPin, RotateCcw, Search, UserRound, X } from "lucide-react";
import { SplitRevealText } from "@/components/motion/SplitRevealText";
import { useMotionPreferences } from "@/components/motion/MotionProvider";
import { ALUMNI_DIRECTORY } from "@/data/alumni";
import { ENGINEERING_BRANCHES } from "@/lib/constants/chapter";
import { filterAlumniRecords } from "@/lib/directory/search";
import { useEscapeKey } from "@/hooks/useEscapeKey";
import { type AlumnusDossier } from "@/types/alumni";
import { cn } from "@/lib/utils";

const FILTER_TABS = [
  { id: "all", label: "All Alumni" },
  { id: "recw", label: "RECW (1959–2001)" },
  { id: "nitw", label: "NITW (2002–Present)" },
  { id: "tech", label: "Tech & DeepTech" },
  { id: "infra", label: "Infra & Energy" },
  { id: "leadership", label: "Venture & Research" },
] as const;

type FilterTabId = (typeof FILTER_TABS)[number]["id"];

function matchesSpotlightTab(item: AlumnusDossier, tab: FilterTabId): boolean {
  switch (tab) {
    case "recw":
      return item.batchYear <= 2001;
    case "nitw":
      return item.batchYear >= 2002;
    case "tech":
      return item.industry === "Tech & AI" || item.industry === "DeepTech & Semiconductor";
    case "infra":
      return item.industry === "Infrastructure & Energy";
    case "leadership":
      return (
        item.industry === "Venture & Finance" ||
        item.industry === "Public Service" ||
        item.industry === "Academia & Research"
      );
    case "all":
    default:
      return true;
  }
}

interface HexSlot {
  colX: number;
  rowY: number;
  ellDist: number;
}

/**
 * Generates up to N centered staggered hex-honeycomb positions sorted outward by
 * elliptical WatchOS dome distance so any subset (1..100+) self-centers seamlessly.
 */
function buildEllipticalHexSlots(count: number, aspectRx: number): HexSlot[] {
  const slots: HexSlot[] = [];
  const halfRows = 10;
  const halfCols = 16;
  const sin60 = 0.8660254;

  for (let r = -halfRows; r <= halfRows; r += 1) {
    const rowOffset = Math.abs(r) % 2 === 1 ? 0.5 : 0;
    for (let c = -halfCols; c <= halfCols; c += 1) {
      const colX = c + rowOffset;
      const rowY = r * sin60;
      const ellDist = Math.hypot(colX / aspectRx, rowY);
      slots.push({ colX, rowY, ellDist });
    }
  }
  slots.sort((a, b) => a.ellDist - b.ellDist || Math.abs(a.rowY) - Math.abs(b.rowY) || a.colX - b.colX);
  return slots.slice(0, count);
}

interface AvatarSpriteSet {
  tones: HTMLCanvasElement[];
  hover: HTMLCanvasElement;
  padRatio: number;
}

/**
 * Pre-renders 256px Retina offscreen WatchOS circular human-icon sprites with
 * baked subtle soft ambient shadows so per-frame animation only blits bitmaps
 * (`ctx.drawImage`) at < 0.2ms for locked 120fps responsiveness.
 */
function createAvatarSprites(): AvatarSpriteSet {
  const size = 256;
  const center = size * 0.5;
  const r = 92; // Leaves crisp outer padding for pre-baked ambient glow/shadow

  const drawSingle = (opts: {
    active: boolean;
    fillTop: string;
    fillBottom: string;
    ringColor: string;
    ringSecondary: string;
    iconColor: string;
  }) => {
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");
    if (!ctx) return c;

    // Pre-baked ambient shadow or mild sky-blue hover aura (no slow per-frame shadowBlur!)
    ctx.save();
    ctx.beginPath();
    ctx.arc(center, center + (opts.active ? 0 : 3), r + (opts.active ? 5 : 1), 0, Math.PI * 2);
    ctx.shadowColor = opts.active ? "rgba(56, 163, 245, 0.42)" : "rgba(15, 23, 42, 0.16)";
    ctx.shadowBlur = opts.active ? 22 : 12;
    ctx.shadowOffsetY = opts.active ? 0 : 4;
    ctx.fillStyle = opts.active ? "rgba(125, 200, 255, 0.28)" : "rgba(255, 255, 255, 1)";
    ctx.fill();
    ctx.restore();

    // Soft outer sky-blue glow halo ring for active hovered node
    if (opts.active) {
      ctx.beginPath();
      ctx.arc(center, center, r + 4, 0, Math.PI * 2);
      ctx.lineWidth = 7;
      ctx.strokeStyle = "rgba(110, 189, 252, 0.38)";
      ctx.stroke();
    }

    // Circular crystal body fill
    const bodyGrad = ctx.createLinearGradient(center - r * 0.5, center - r, center + r * 0.5, center + r);
    bodyGrad.addColorStop(0, opts.fillTop);
    bodyGrad.addColorStop(1, opts.fillBottom);
    ctx.beginPath();
    ctx.arc(center, center, r, 0, Math.PI * 2);
    ctx.fillStyle = bodyGrad;
    ctx.fill();

    // Crisp outer glass bezel stroke
    ctx.lineWidth = opts.active ? 5 : 4.5;
    ctx.strokeStyle = opts.ringColor;
    ctx.stroke();

    // Secondary subtle optical rim halo
    ctx.beginPath();
    ctx.arc(center, center, r - (opts.active ? 4 : 3.5), 0, Math.PI * 2);
    ctx.lineWidth = opts.active ? 2.2 : 1.5;
    ctx.strokeStyle = opts.ringSecondary;
    ctx.stroke();

    // Specular upper glass crescent glint
    const glintGrad = ctx.createLinearGradient(center, center - r, center, center);
    glintGrad.addColorStop(0, opts.active ? "rgba(255, 255, 255, 0.28)" : "rgba(255, 255, 255, 0.85)");
    glintGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.beginPath();
    ctx.ellipse(center, center - r * 0.48, r * 0.68, r * 0.32, 0, 0, Math.PI * 2);
    ctx.fillStyle = glintGrad;
    ctx.fill();

    // Clean sculpted human silhouette icon (head + full shoulders) clipped to the circular medallion
    ctx.save();
    ctx.beginPath();
    ctx.arc(center, center, r - 4, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = opts.iconColor;
    // Head
    ctx.beginPath();
    ctx.arc(center, center - r * 0.16, r * 0.245, 0, Math.PI * 2);
    ctx.fill();
    // Shoulders & torso bust
    ctx.beginPath();
    ctx.moveTo(center - r * 0.56, center + r * 0.96);
    ctx.quadraticCurveTo(center - r * 0.54, center + r * 0.2, center, center + r * 0.2);
    ctx.quadraticCurveTo(center + r * 0.54, center + r * 0.2, center + r * 0.56, center + r * 0.96);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    return c;
  };

  const tones = [
    drawSingle({
      active: false,
      fillTop: "#FFFFFF",
      fillBottom: "#E7F2FD",
      ringColor: "#FFFFFF",
      ringSecondary: "rgba(37, 99, 168, 0.20)",
      iconColor: "#174B8F",
    }),
    drawSingle({
      active: false,
      fillTop: "#FFFFFF",
      fillBottom: "#DCEEFD",
      ringColor: "#FFFFFF",
      ringSecondary: "rgba(11, 35, 71, 0.16)",
      iconColor: "#0F2F5E",
    }),
    drawSingle({
      active: false,
      fillTop: "#FFFFFF",
      fillBottom: "#F2F7FD",
      ringColor: "#FFFFFF",
      ringSecondary: "rgba(217, 107, 39, 0.34)",
      iconColor: "#1D4478",
    }),
  ];

  const hover = drawSingle({
    active: true,
    fillTop: "#FFFFFF",
    fillBottom: "#EAF4FF",
    ringColor: "#7EC4FA",
    ringSecondary: "rgba(255, 255, 255, 0.96)",
    iconColor: "#174B8F",
  });

  return {
    tones,
    hover,
    padRatio: (size * 0.5) / r, // scale sprite width/height cleanly from desired circle radius
  };
}

interface SimNode {
  member: AlumnusDossier;
  toneIdx: number;
  baseX: number;
  baseY: number;
  restR: number;
  currX: number;
  currY: number;
  currR: number;
  targetX: number;
  targetY: number;
  targetR: number;
  distSq: number;
}

export function DirectorySpotlightSection() {
  const { prefersReducedMotion } = useMotionPreferences();
  const [query, setQuery] = useState("");
  const [activeTab, setActiveTab] = useState<FilterTabId>("all");
  const [branchFilter, setBranchFilter] = useState<string>("All");
  const [selected, setSelected] = useState<AlumnusDossier | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cursorBadgeRef = useRef<HTMLDivElement | null>(null);
  const cursorNameRef = useRef<HTMLSpanElement | null>(null);

  const spritesRef = useRef<AvatarSpriteSet | null>(null);
  const simNodesRef = useRef<SimNode[]>([]);
  const stageMetricsRef = useRef({
    width: 1180,
    height: 540,
    step: 64,
    isCompact: false,
  });
  const pointerRef = useRef({
    active: false,
    targetX: 0,
    targetY: 0,
    currX: 0,
    currY: 0,
    lensX: 0,
    lensY: 0,
    lensWeight: 0,
    hoveredId: null as string | null,
  });
  const wakeLoopRef = useRef<() => void>(() => {});
  const drawNowRef = useRef<() => void>(() => {});

  const [stageSize, setStageSize] = useState({ width: 1180, height: 540 });

  const filteredMembers = useMemo(
    () =>
      filterAlumniRecords(ALUMNI_DIRECTORY, {
        query,
        branch: branchFilter,
        predicate: (item) => matchesSpotlightTab(item, activeTab),
      }),
    [query, activeTab, branchFilter]
  );

  useEscapeKey(Boolean(selected), () => setSelected(null));

  // Track stage size cleanly with ResizeObserver
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 10 && rect.height > 10) {
        setStageSize((prev) =>
          Math.abs(prev.width - rect.width) < 1 && Math.abs(prev.height - rect.height) < 1
            ? prev
            : { width: rect.width, height: rect.height }
        );
      }
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    window.addEventListener("resize", updateSize);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", updateSize);
    };
  }, []);

  // Recompute WatchOS honeycomb sphere node geometry whenever filter results or stage size change
  useEffect(() => {
    const width = stageSize.width;
    const height = stageSize.height;
    const isCompact = width < 680;
    const count = filteredMembers.length;

    const aspectRx =
      count <= 14
        ? isCompact
          ? 0.92
          : 1.25
        : count <= 45
          ? isCompact
            ? 0.84
            : 1.5
          : isCompact
            ? 0.72
            : 1.75;

    const slots = buildEllipticalHexSlots(count, aspectRx);

    let minX = 0;
    let maxX = 0;
    let minY = 0;
    let maxY = 0;
    for (const s of slots) {
      if (s.colX < minX) minX = s.colX;
      if (s.colX > maxX) maxX = s.colX;
      if (s.rowY < minY) minY = s.rowY;
      if (s.rowY > maxY) maxY = s.rowY;
    }

    const spanX = Math.max(1.8, maxX - minX);
    const spanY = Math.max(1.8, maxY - minY);

    let step: number;
    if (count > 50) {
      step = isCompact
        ? Math.min((width - 48) / (spanX + 1.4), (height - 56) / (spanY + 1.4))
        : Math.min((width - 180) / (spanX + 1.8), (height - 110) / (spanY + 1.8));
    } else if (count > 16) {
      step = isCompact
        ? Math.min(54, (width - 60) / (spanX + 1.3))
        : Math.min(82, (width - 160) / (spanX + 1.4), (height - 110) / (spanY + 1.4));
    } else {
      step = isCompact
        ? Math.min(64, (width - 64) / Math.max(2.6, spanX + 1.2))
        : Math.min(96, (width - 200) / Math.max(3.2, spanX + 1.4), (height - 120) / Math.max(2.6, spanY + 1.4));
    }
    step = Math.max(isCompact ? 26 : 46, step);

    const baseMaxR =
      count === 1
        ? isCompact
          ? 44
          : 60
        : Math.min(isCompact ? 24 : 36, step * (count > 50 ? 0.37 : 0.4));
    const baseMinR = count === 1 ? baseMaxR : baseMaxR * 0.54;

    const midSlotX = (minX + maxX) * 0.5;
    const midSlotY = (minY + maxY) * 0.5;
    const cx = width * 0.5;
    const cy = height * 0.5;

    let maxEllR = 0.001;
    for (const s of slots) {
      const d = Math.hypot((s.colX - midSlotX) / aspectRx, s.rowY - midSlotY);
      if (d > maxEllR) maxEllR = d;
    }

    const sizeChanged =
      Math.abs(stageMetricsRef.current.width - width) > 2 ||
      Math.abs(stageMetricsRef.current.height - height) > 2;

    const prevMap = new Map<string, SimNode>();
    if (!sizeChanged) {
      for (const old of simNodesRef.current) {
        prevMap.set(old.member.id, old);
      }
    }

    const nextNodes: SimNode[] = filteredMembers.map((member, i) => {
      const slot = slots[i] ?? { colX: 0, rowY: 0, ellDist: 0 };
      const baseX = cx + (slot.colX - midSlotX) * step;
      const baseY = cy + (slot.rowY - midSlotY) * step;
      const rFrac =
        count === 1
          ? 0
          : Math.min(1, Math.hypot((slot.colX - midSlotX) / aspectRx, slot.rowY - midSlotY) / maxEllR);
      const restR = baseMaxR - (baseMaxR - baseMinR) * Math.pow(rFrac, 1.2);
      const existing = prevMap.get(member.id);

      return {
        member,
        toneIdx: member.batchYear <= 2001 ? 2 : i % 2,
        baseX,
        baseY,
        restR,
        currX: existing ? existing.currX : baseX,
        currY: existing ? existing.currY : baseY,
        currR: existing ? existing.currR : restR,
        targetX: baseX,
        targetY: baseY,
        targetR: restR,
        distSq: 0,
      };
    });

    stageMetricsRef.current = { width, height, step, isCompact };
    simNodesRef.current = nextNodes;

    const canvas = canvasRef.current;
    if (canvas) {
      canvas.setAttribute("data-node-count", String(count));
    }
    if (nextNodes.length === 0 || !nextNodes.some((n) => n.member.id === pointerRef.current.hoveredId)) {
      pointerRef.current.hoveredId = null;
      if (cursorBadgeRef.current) cursorBadgeRef.current.style.opacity = "0";
    }
    drawNowRef.current();
    wakeLoopRef.current();
  }, [filteredMembers, stageSize]);

  // Retina Canvas Draw & Auto-Sleep 120fps WatchOS Lens Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    if (!spritesRef.current) {
      spritesRef.current = createAvatarSprites();
    }

    let rafId = 0;
    let isVisible = true;
    let lastTime = performance.now();
    const sortBuf: SimNode[] = [];

    const syncCanvasResolution = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = Math.max(1, canvas.clientWidth || stageMetricsRef.current.width);
      const cssH = Math.max(1, canvas.clientHeight || stageMetricsRef.current.height);
      const targetW = Math.max(1, Math.round(cssW * dpr));
      const targetH = Math.max(1, Math.round(cssH * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = true;
    };

    const drawLoop = (now: number) => {
      rafId = 0;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      syncCanvasResolution();

      const { width, height, step, isCompact } = stageMetricsRef.current;
      const nodes = simNodesRef.current;
      const sprites = spritesRef.current;
      const ptr = pointerRef.current;

      ctx.clearRect(0, 0, width, height);

      if (!sprites || nodes.length === 0) return;

      const ptrRate = prefersReducedMotion ? 1 : 1 - Math.exp(-26 * dt);
      const lensRate = prefersReducedMotion ? 1 : 1 - Math.exp(-15 * dt);
      const nodeRate = prefersReducedMotion ? 1 : 1 - Math.exp(-18 * dt);
      ptr.currX += (ptr.targetX - ptr.currX) * ptrRate;
      ptr.currY += (ptr.targetY - ptr.currY) * ptrRate;

      // 1. Visual hit-testing against drawn circles with sticky hysteresis lock
      let hitNode: SimNode | null = null;
      if (ptr.active && nodes.length > 0) {
        if (ptr.hoveredId) {
          for (let i = 0; i < nodes.length; i += 1) {
            if (nodes[i].member.id === ptr.hoveredId) {
              const prev = nodes[i];
              const dPrev = Math.hypot(prev.currX - ptr.targetX, prev.currY - ptr.targetY);
              const dRest = Math.hypot(prev.baseX - ptr.targetX, prev.baseY - ptr.targetY);
              if (dPrev <= prev.currR + 5 || dRest <= Math.max(prev.restR + 16, 30)) {
                hitNode = prev;
              }
              break;
            }
          }
        }

        if (!hitNode) {
          let bestOverlap: SimNode | null = null;
          let bestOverlapScore = Infinity;
          let nearestNode: SimNode | null = null;
          let nearestDist = Infinity;

          for (let i = 0; i < nodes.length; i += 1) {
            const n = nodes[i];
            const d = Math.hypot(n.currX - ptr.targetX, n.currY - ptr.targetY);
            if (d <= n.currR + 6) {
              // Favor circles whose visual center is closest, breaking near-ties toward larger front nodes
              const score = d - n.currR * 0.25;
              if (score < bestOverlapScore) {
                bestOverlapScore = score;
                bestOverlap = n;
              }
            }
            if (d < nearestDist) {
              nearestDist = d;
              nearestNode = n;
            }
          }

          if (bestOverlap) {
            hitNode = bestOverlap;
          } else if (nearestNode && nearestDist <= Math.max(26, step * 0.56)) {
            hitNode = nearestNode;
          }
        }
      }

      // 2. Anchor magnification lens onto the locked member's fixed slot so icons never flee under the cursor
      const targetWeight = hitNode ? 1 : 0;
      if (hitNode && ptr.lensWeight < 0.04) {
        ptr.lensX = hitNode.baseX;
        ptr.lensY = hitNode.baseY;
      } else if (hitNode) {
        ptr.lensX += (hitNode.baseX - ptr.lensX) * lensRate;
        ptr.lensY += (hitNode.baseY - ptr.lensY) * lensRate;
      }
      ptr.lensWeight += (targetWeight - ptr.lensWeight) * lensRate;

      const influenceSteps = 8.2;
      const influenceR = Math.max(isCompact ? 200 : 340, step * influenceSteps);
      const peakR = isCompact ? 64 : Math.min(104, Math.max(96, step * 1.68));
      const pushAmplitude = isCompact ? 62 : Math.max(100, step * 1.72);

      let maxMotion = 0;

      for (let i = 0; i < nodes.length; i += 1) {
        const node = nodes[i];
        let tx = node.baseX;
        let ty = node.baseY;
        let tr = node.restR;
        let dist = 99999;

        if (ptr.lensWeight > 0.004) {
          const dx = node.baseX - ptr.lensX;
          const dy = node.baseY - ptr.lensY;
          dist = Math.hypot(dx, dy);

          if (dist < influenceR) {
            const s = dist / step;
            const edgeFade = 0.5 + 0.5 * Math.cos(Math.PI * Math.min(1, dist / influenceR));
            // Smooth exponential lens magnification descending sharply without equatorial bunching
            const expBoost = Math.exp(-1.44 * Math.pow(s, 1.24)) * edgeFade * ptr.lensWeight;
            tr = node.restR + Math.max(0, peakR - node.restR) * expBoost;

            // Gentle monotonic radial expansion keeping positive clearances across all concentric rings
            if (dist > 1.5) {
              const push =
                pushAmplitude *
                ptr.lensWeight *
                (1 - Math.exp(-2.15 * s)) *
                Math.exp(-0.03 * s) *
                edgeFade;
              tx += (dx / dist) * push;
              ty += (dy / dist) * push;
            }
          }
        }

        // Keep every icon strictly inside the glassmorphic card bounds
        tx = Math.min(width - tr - 14, Math.max(tr + 14, tx));
        ty = Math.min(height - tr - 14, Math.max(tr + 14, ty));

        node.targetX = tx;
        node.targetY = ty;
        node.targetR = tr;
        node.distSq = dist;

        node.currX += (node.targetX - node.currX) * nodeRate;
        node.currY += (node.targetY - node.currY) * nodeRate;
        node.currR += (node.targetR - node.currR) * nodeRate;

        const delta =
          Math.abs(node.targetX - node.currX) +
          Math.abs(node.targetY - node.currY) +
          Math.abs(node.targetR - node.currR);
        if (delta > maxMotion) maxMotion = delta;
      }

      // Position cursor-adjacent name pill cleanly outside the sky-blue glow halo
      const nextHoveredId = hitNode ? hitNode.member.id : null;

      if (nextHoveredId !== ptr.hoveredId) {
        ptr.hoveredId = nextHoveredId;
        canvas.style.cursor = hitNode ? "pointer" : "default";
        canvas.setAttribute("data-hovered-id", nextHoveredId ?? "");

        if (cursorBadgeRef.current && cursorNameRef.current) {
          if (hitNode) {
            cursorNameRef.current.textContent = hitNode.member.fullName;
            cursorBadgeRef.current.style.opacity = "1";
          } else {
            cursorBadgeRef.current.style.opacity = "0";
          }
        }
      }

      if (hitNode && cursorBadgeRef.current) {
        const badgeW = cursorBadgeRef.current.offsetWidth || 168;
        const badgeH = cursorBadgeRef.current.offsetHeight || 36;
        const rightClear = hitNode.currX + hitNode.currR + 14;
        const leftClear = hitNode.currX - hitNode.currR - 14 - badgeW;
        const badgeX =
          rightClear + badgeW <= width - 14
            ? rightClear
            : leftClear >= 14
              ? leftClear
              : Math.min(width - badgeW - 14, Math.max(14, hitNode.currX + 18));
        const badgeY = Math.min(height - badgeH - 14, Math.max(14, hitNode.currY - badgeH * 0.5));
        cursorBadgeRef.current.style.transform = `translate3d(${badgeX.toFixed(1)}px, ${badgeY.toFixed(1)}px, 0)`;
      }

      // Draw back-to-front by radius using a zero-GC reusable buffer
      sortBuf.length = nodes.length;
      for (let i = 0; i < nodes.length; i += 1) sortBuf[i] = nodes[i];
      sortBuf.sort((a, b) => a.currR - b.currR);
      let ring1R = 0;
      let farR = 999;

      for (let i = 0; i < sortBuf.length; i += 1) {
        const n = sortBuf[i];
        const isHit = n.member.id === nextHoveredId;
        const img = isHit ? sprites.hover : sprites.tones[n.toneIdx];
        const drawR = n.currR;
        const fullDia = drawR * 2 * sprites.padRatio;
        ctx.drawImage(img, n.currX - fullDia * 0.5, n.currY - fullDia * 0.5, fullDia, fullDia);

        if (ptr.active && !isHit) {
          if (n.distSq < step * 1.45 && drawR > ring1R) ring1R = drawR;
          if (n.distSq > step * 2.8 && drawR < farR) farR = drawR;
        }
      }

      if (hitNode) {
        canvas.setAttribute("data-hovered-size", (hitNode.currR * 2).toFixed(1));
        canvas.setAttribute("data-ring1-size", (ring1R * 2).toFixed(1));
        canvas.setAttribute("data-far-size", farR < 999 ? (farR * 2).toFixed(1) : "0");
      }

      const lensMoving =
        Math.abs(targetWeight - ptr.lensWeight) > 0.005 ||
        (hitNode ? Math.abs(hitNode.baseX - ptr.lensX) + Math.abs(hitNode.baseY - ptr.lensY) > 0.25 : false);
      const ptrMoving =
        Math.abs(ptr.targetX - ptr.currX) + Math.abs(ptr.targetY - ptr.currY) > 0.25 || lensMoving;
      if (!prefersReducedMotion && isVisible && (maxMotion > 0.08 || ptrMoving)) {
        rafId = window.requestAnimationFrame(drawLoop);
      }
    };

    const wakeLoop = () => {
      if (!isVisible) return;
      if (!rafId) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(drawLoop);
      }
    };
    wakeLoopRef.current = wakeLoop;
    drawNowRef.current = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastTime = performance.now();
      drawLoop(lastTime);
    };

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) wakeLoop();
        else if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.02 }
    );
    io.observe(stage);

    wakeLoop();

    return () => {
      io.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
      wakeLoopRef.current = () => {};
      drawNowRef.current = () => {};
    };
  }, [prefersReducedMotion]);

  const hasFilters = Boolean(query.trim()) || activeTab !== "all" || branchFilter !== "All";

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    if (!pointerRef.current.active) {
      pointerRef.current.currX = px;
      pointerRef.current.currY = py;
    }
    pointerRef.current.targetX = px;
    pointerRef.current.targetY = py;
    pointerRef.current.active = true;
    wakeLoopRef.current();
  };

  const handleCanvasPointerLeave = () => {
    pointerRef.current.active = false;
    pointerRef.current.hoveredId = null;
    if (canvasRef.current) {
      canvasRef.current.style.cursor = "default";
      canvasRef.current.setAttribute("data-hovered-id", "");
    }
    if (cursorBadgeRef.current) {
      cursorBadgeRef.current.style.opacity = "0";
    }
    wakeLoopRef.current();
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const cx = e.clientX - rect.left;
    const cy = e.clientY - rect.top;

    const nodes = simNodesRef.current;
    let best: SimNode | null = null;

    // Honor the sticky hovered circle first if click lands inside its drawn halo
    const hoveredId = pointerRef.current.hoveredId;
    if (hoveredId) {
      for (let i = 0; i < nodes.length; i += 1) {
        const n = nodes[i];
        if (n.member.id === hoveredId) {
          if (Math.hypot(n.currX - cx, n.currY - cy) <= n.currR + 12) {
            best = n;
          }
          break;
        }
      }
    }

    if (!best) {
      let bestScore = Infinity;
      let nearest: SimNode | null = null;
      let nearestDist = Infinity;

      for (let i = 0; i < nodes.length; i += 1) {
        const n = nodes[i];
        const d = Math.hypot(n.currX - cx, n.currY - cy);
        if (d <= n.currR + 10) {
          const score = d - n.currR * 0.25;
          if (score < bestScore) {
            bestScore = score;
            best = n;
          }
        }
        if (d < nearestDist) {
          nearestDist = d;
          nearest = n;
        }
      }

      if (!best && nearest && nearestDist <= 34) {
        best = nearest;
      }
    }

    if (best) {
      setSelected(best.member);
    }
  };

  const resetAllFilters = () => {
    setQuery("");
    setActiveTab("all");
    setBranchFilter("All");
  };

  return (
    <section
      aria-labelledby="directory-spotlight-heading"
      className="relative overflow-hidden border-b border-[#2563A8]/10 bg-[linear-gradient(180deg,#F2F8FE_0%,#FFFFFF_14%,#EBF5FE_54%,#DDF0FE_86%,#F3F8FD_100%)] py-20 text-[#08152B] sm:py-24"
    >
      {/* Subtle Celestial Sky Wash Behind Sphere Stage */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-[22%] left-[8%] h-[420px] w-[520px] rounded-full bg-[#3B82C4]/18 blur-[100px]" />
        <div className="absolute bottom-[10%] right-[10%] h-[420px] w-[540px] rounded-full bg-[#2563A8]/20 blur-[105px]" />
      </div>

      <div className="nit-wrap relative z-10">
        {/* Heading Row */}
        <div className="mb-8 flex flex-col justify-between gap-6 border-b border-[#2563A8]/12 pb-8 lg:flex-row lg:items-end">
          <div>
            <SplitRevealText
              id="directory-spotlight-heading"
              as="h2"
              text="Find batchmates living across the city."
              className="font-serif text-4xl leading-tight text-[#08152B] sm:text-5xl"
            />
          </div>

          <Link
            href="/directory"
            className="inline-flex h-11 items-center gap-2 self-start rounded-full border border-white/30 bg-[#0B2347]/88 px-6 text-xs font-semibold tracking-wide text-white shadow-[0_6px_18px_-4px_rgba(8,21,43,0.28),inset_0_1px_0_0_rgba(255,255,255,0.28)] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#174B8F] lg:self-auto"
          >
            <Search className="h-3.5 w-3.5 text-[#F3B070]" aria-hidden="true" />
            <span>Search Full Directory</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* Liquid-Glass Search Bar + Branch Filter + Member Count */}
        <div className="mb-5 grid grid-cols-1 gap-3 rounded-[22px] border border-white/85 bg-white/46 p-3 shadow-[0_14px_34px_-10px_rgba(15,23,42,0.1),inset_0_1.5px_0_0_rgba(255,255,255,0.96)] backdrop-blur-xl backdrop-saturate-[1.6] lg:grid-cols-12 lg:items-center">
          <div className="relative lg:col-span-7">
            <Search
              className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#2563A8]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search alumni by name, batch, year, branch, or Hyderabad zone"
              placeholder="Search name, batch (RECW / NITW), year, branch, or zone..."
              className="h-11 w-full rounded-xl border border-white/80 bg-white/72 pr-10 pl-11 text-sm text-[#08152B] placeholder:text-[#64748B] focus:border-[#2563A8] focus:bg-white focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search query"
                className="absolute top-1/2 right-3 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full bg-[#E2E8F0]/75 text-[#334155] transition-colors hover:bg-[#2563A8] hover:text-white"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 lg:col-span-5 lg:justify-end">
            <select
              aria-label="Filter members by engineering branch"
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value)}
              className="h-11 rounded-xl border border-white/85 bg-white/72 px-3.5 font-mono text-xs uppercase tracking-[0.06em] text-[#08152B] focus:border-[#2563A8] focus:bg-white focus:outline-none"
            >
              <option value="All">All Branches</option>
              {ENGINEERING_BRANCHES.map((branch) => (
                <option key={branch} value={branch}>
                  {branch}
                </option>
              ))}
            </select>

            <span className="inline-flex h-11 items-center rounded-xl border border-white/80 bg-white/62 px-4 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#174B8F]">
              {filteredMembers.length} {filteredMembers.length === 1 ? "Member" : "Members"}
            </span>

            {hasFilters && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-[#D96B27]/35 bg-white/75 px-3.5 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#C85A17] transition-colors hover:bg-[#D96B27] hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Era & Industry Filter Pills */}
        <div
          role="tablist"
          aria-label="Filter alumni sphere by batch era or sector"
          className="mb-7 flex flex-wrap gap-2"
        >
          {FILTER_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "rounded-full border px-4 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.1em] transition-all duration-200 backdrop-blur-md",
                  active
                    ? "border-[#0B2347] bg-[#0B2347] text-white shadow-[0_6px_16px_-4px_rgba(8,21,43,0.28)]"
                    : "border-white/85 bg-white/46 text-[#1E293B] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.92)] hover:border-white hover:bg-white/78 hover:text-[#08152B]"
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Retina HiDPI Apple WatchOS 100-Node Sphere Observatory Dome (Zero Stage Backdrop-Blur Thrashing) */}
        <div
          ref={stageRef}
          data-watch-sphere-stage
          className="relative h-[460px] w-full overflow-hidden rounded-[32px] border border-white/95 bg-[radial-gradient(ellipse_78%_76%_at_50%_48%,rgba(255,255,255,0.88)_0%,rgba(220,238,255,0.72)_58%,rgba(193,223,252,0.68)_100%)] shadow-[0_24px_56px_-14px_rgba(23,75,143,0.14),inset_0_2px_0_0_rgba(255,255,255,0.98),inset_0_-1.5px_0_0_rgba(37,99,168,0.16)] sm:h-[540px] lg:h-[600px]"
        >
          {/* Sweeping Azure Glass Optics & Concentric WatchOS Lens Guide Rings */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(128deg,rgba(255,255,255,0.46)_0%,rgba(255,255,255,0.08)_36%,transparent_54%)]"
          />
          <svg
            aria-hidden="true"
            viewBox="0 0 1200 600"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-65"
          >
            <defs>
              <linearGradient id="nit-dome-wave" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#60A5FA" stopOpacity="0" />
                <stop offset="30%" stopColor="#3B82C4" stopOpacity="0.14" />
                <stop offset="70%" stopColor="#1E5CA8" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#60A5FA" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M-40 330 C 260 210, 580 425, 920 310 C 1100 250, 1210 270, 1260 245 L 1260 450 C 990 480, 680 355, 390 430 C 180 485, 40 440, -40 420 Z"
              fill="url(#nit-dome-wave)"
            />
            <circle
              cx="600"
              cy="300"
              r="150"
              fill="none"
              stroke="#2563A8"
              strokeOpacity="0.11"
              strokeWidth="1"
            />
            <circle
              cx="600"
              cy="300"
              r="260"
              fill="none"
              stroke="#2563A8"
              strokeOpacity="0.09"
              strokeDasharray="4 6"
              strokeWidth="1"
            />
            <circle
              cx="600"
              cy="300"
              r="375"
              fill="none"
              stroke="#2563A8"
              strokeOpacity="0.07"
              strokeWidth="1"
            />
          </svg>

          <canvas
            ref={canvasRef}
            data-watch-sphere-canvas
            data-node-count={filteredMembers.length}
            onPointerMove={handleCanvasPointerMove}
            onPointerLeave={handleCanvasPointerLeave}
            onClick={handleCanvasClick}
            className={cn(
              "relative z-10 block h-full w-full touch-pan-y",
              filteredMembers.length === 0 ? "pointer-events-none opacity-0" : "opacity-100"
            )}
          />

          {/* Keyboard & Screen-Reader Mirror Controls */}
          <div role="list" aria-label="Matching alumni members" className="sr-only">
            {filteredMembers.map((member) => (
              <button
                key={member.id}
                type="button"
                data-sphere-a11y={member.id}
                onFocus={() => {
                  const node = simNodesRef.current.find((n) => n.member.id === member.id);
                  if (node) {
                    pointerRef.current.active = true;
                    pointerRef.current.targetX = node.baseX;
                    pointerRef.current.targetY = node.baseY;
                    wakeLoopRef.current();
                  }
                }}
                onClick={() => setSelected(member)}
              >
                {member.fullName}, Batch {member.batchYear} {member.branch}, {member.hyderabadZone}
              </button>
            ))}
          </div>

          {filteredMembers.length === 0 && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center px-6 text-center">
              <div className="max-w-md rounded-2xl border border-white/85 bg-white/75 p-7 shadow-beautiful-md backdrop-blur-xl">
                <p className="font-serif text-2xl text-[#08152B]">
                  No alumni match your current filter.
                </p>
                <p className="mt-2 text-sm text-[#475569]">
                  Try another batch year (1962–2025), branch (CSE, ECE, MECH), name, or Hyderabad
                  zone.
                </p>
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#0B2347] px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#174B8F]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Show All 100 Members</span>
                </button>
              </div>
            </div>
          )}

          {/* Cursor-Adjacent Name Pill (Visible Strictly While Hovering a Person) */}
          <div
            ref={cursorBadgeRef}
            data-watch-cursor-name
            aria-hidden="true"
            style={{ opacity: 0 }}
            className="pointer-events-none absolute top-0 left-0 z-30 inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-[#7EC4FA]/85 bg-white/94 px-3.5 py-1.5 shadow-[0_10px_24px_-6px_rgba(37,99,168,0.22),inset_0_1px_0_0_rgba(255,255,255,1)] transition-opacity duration-150"
          >
            <span className="h-2 w-2 shrink-0 rounded-full bg-[#3B97E8]" />
            <span ref={cursorNameRef} className="font-serif text-sm font-medium text-[#08152B] sm:text-[15px]" />
          </div>
        </div>
      </div>

      {/* Accessible Slide-Over Alumnus Profile Drawer */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="home-dossier-name"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelected(null);
          }}
          className="nit-drawer-backdrop fixed inset-0 z-50 flex justify-end bg-[#0F172A]/28 backdrop-blur-sm"
        >
          <div className="nit-drawer-panel flex h-full w-full max-w-lg flex-col justify-between overflow-y-auto border-l border-white/80 bg-[#F8FBFF]/94 p-7 text-[#08152B] shadow-beautiful-lg backdrop-blur-2xl">
            <div>
              <div className="flex items-center justify-between border-b border-[#2563A8]/12 pb-4">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D96B27]">
                  ALUMNUS RECORD · {selected.batchYear} {selected.branch}
                </span>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Close member profile"
                  className="rounded-full border border-[#2563A8]/15 bg-white p-1.5 text-[#08152B] transition-colors hover:bg-[#F3F8FD]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-6 flex items-center gap-4">
                <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-[#EFF6FF] text-[#174B8F] shadow-beautiful-md">
                  <UserRound className="h-9 w-9" aria-hidden="true" />
                </div>
                <div>
                  <h3 id="home-dossier-name" className="font-serif text-3xl text-[#08152B]">
                    {selected.fullName}
                  </h3>
                  <p className="mt-1 font-mono text-xs text-[#174B8F]">{selected.headlineRole}</p>
                </div>
              </div>

              <p className="mt-5 text-sm leading-relaxed text-[#334155]">{selected.bio}</p>

              <dl className="mt-6 grid grid-cols-2 gap-4 rounded-2xl border border-white/85 bg-white/72 p-4 font-mono text-xs shadow-beautiful-sm">
                <div>
                  <dt className="text-[10px] text-[#64748B]">INDUSTRY</dt>
                  <dd className="mt-1 font-medium text-[#08152B]">{selected.industry}</dd>
                </div>
                <div>
                  <dt className="text-[10px] text-[#64748B]">HYDERABAD BASE</dt>
                  <dd className="mt-1 inline-flex items-center gap-1 font-medium text-[#08152B]">
                    <MapPin className="h-3 w-3 text-[#2563A8]" aria-hidden="true" />
                    <span>{selected.hyderabadZone}</span>
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-8 border-t border-[#2563A8]/12 pt-5">
              <Link
                href="/directory"
                onClick={() => setSelected(null)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0B2347] py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#174B8F]"
              >
                <span>Open Full NITWAAH Directory</span>
                <ArrowUpRight className="h-4 w-4 text-[#F3B070]" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
