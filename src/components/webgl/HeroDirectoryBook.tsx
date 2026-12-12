"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { useMotionPreferences } from "@/components/motion/MotionProvider";

interface HeroDirectoryBookProps {
  onOpenBook: () => void;
}

/**
 * Draws the shared ornamental perimeter & heraldic layout used across both
 * the albedo cover texture and the specular foil mask so embossed gold catches
 * real directional glints during 360-degree rotation.
 */
function paintFrontCoverArtwork(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  isMask: boolean
) {
  if (isMask) {
    // Black cloth base (non-metallic, matte) vs bright metallic gold foil elements
    ctx.fillStyle = "#080808";
    ctx.fillRect(0, 0, w, h);
  } else {
    // Deep Prussian Cobalt linen base with woven texture
    const bgGrad = ctx.createLinearGradient(0, 0, w, h);
    bgGrad.addColorStop(0, "#193F73");
    bgGrad.addColorStop(0.55, "#153664");
    bgGrad.addColorStop(1, "#102A4F");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Subtle linen weave texture lines
    ctx.strokeStyle = "rgba(255, 255, 255, 0.032)";
    ctx.lineWidth = 1;
    for (let y = 0; y < h; y += 6) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(7, 17, 36, 0.09)";
    for (let x = 0; x < w; x += 6) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    // Subtle spine-hinge crease shading on left edge
    const hingeGrad = ctx.createLinearGradient(0, 0, 96, 0);
    hingeGrad.addColorStop(0, "rgba(6, 14, 28, 0.36)");
    hingeGrad.addColorStop(0.45, "rgba(255, 255, 255, 0.06)");
    hingeGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = hingeGrad;
    ctx.fillRect(0, 0, 96, h);
  }

  let foil: string | CanvasGradient = "#FFFFFF";
  if (!isMask) {
    const goldGrad = ctx.createLinearGradient(120, 120, w - 120, h - 120);
    goldGrad.addColorStop(0, "#E7C178");
    goldGrad.addColorStop(0.45, "#F5DDA4");
    goldGrad.addColorStop(0.75, "#D2A04E");
    goldGrad.addColorStop(1, "#BA8838");
    foil = goldGrad;
  }

  ctx.strokeStyle = foil;
  ctx.fillStyle = foil;

  // Double gold perimeter fillets
  ctx.lineWidth = 4;
  ctx.strokeRect(72, 72, w - 144, h - 144);
  ctx.lineWidth = 1.6;
  ctx.strokeRect(90, 90, w - 180, h - 180);

  // Corner filigree brackets
  const inset = 104;
  const arm = 26;
  const corners: Array<[number, number, number, number]> = [
    [inset, inset, 1, 1],
    [w - inset, inset, -1, 1],
    [inset, h - inset, 1, -1],
    [w - inset, h - inset, -1, -1],
  ];
  ctx.lineWidth = 2.2;
  for (const [cx, cy, dx, dy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + dy * arm);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + dx * arm, cy);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx + dx * 10, cy + dy * 10, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Top Header Inscription
  ctx.textAlign = "center";
  ctx.font = "600 23px 'JetBrains Mono', ui-monospace, monospace";
  ctx.fillText("RECW  ·  NIT WARANGAL", w / 2, 185);

  // Architectural Crest Medallion (Centerpiece)
  const medY = 435;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(w / 2, medY, 122, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(w / 2, medY, 108, 0, Math.PI * 2);
  ctx.stroke();

  // Stylized NITW Main Building line-art inside medallion
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  // Colonnade base
  ctx.moveTo(w / 2 - 74, medY + 38);
  ctx.lineTo(w / 2 + 74, medY + 38);
  // Left wing
  ctx.rect(w / 2 - 68, medY + 2, 34, 36);
  // Right wing
  ctx.rect(w / 2 + 34, medY + 2, 34, 36);
  // Slanted central tower
  ctx.moveTo(w / 2 - 30, medY + 38);
  ctx.lineTo(w / 2 - 30, medY - 40);
  ctx.lineTo(w / 2 + 30, medY - 62);
  ctx.lineTo(w / 2 + 30, medY + 38);
  ctx.stroke();

  // Curved balcony band & flagpole
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(w / 2, medY - 22, 26, 0.15, Math.PI - 0.15);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(w / 2, medY - 52);
  ctx.lineTo(w / 2, medY - 82);
  ctx.stroke();

  // Small saffron accent flame in albedo only
  ctx.fillStyle = isMask ? "#F0F0F0" : "#E58038";
  ctx.beginPath();
  ctx.arc(w / 2 + 9, medY - 76, 5.5, 0, Math.PI * 2);
  ctx.fill();

  // Typography Title Block
  ctx.fillStyle = foil;
  ctx.font = "600 22px 'JetBrains Mono', ui-monospace, monospace";
  ctx.fillText("HYDERABAD CHAPTER", w / 2, 680);

  ctx.font = "500 84px Georgia, 'Times New Roman', serif";
  ctx.fillText("Alumni", w / 2, 792);
  ctx.fillText("Directory", w / 2, 878);

  ctx.font = "italic 46px Georgia, 'Times New Roman', serif";
  ctx.fillText("A — Z Edition", w / 2, 948);

  // Ornamental Divider Rule
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(w / 2 - 140, 1018);
  ctx.lineTo(w / 2 - 16, 1018);
  ctx.moveTo(w / 2 + 16, 1018);
  ctx.lineTo(w / 2 + 140, 1018);
  ctx.stroke();

  ctx.fillStyle = isMask ? "#FFFFFF" : "#D96B27";
  ctx.beginPath();
  ctx.moveTo(w / 2, 1009);
  ctx.lineTo(w / 2 + 9, 1018);
  ctx.lineTo(w / 2, 1027);
  ctx.lineTo(w / 2 - 9, 1018);
  ctx.closePath();
  ctx.fill();

  // Lower Archival Ledger Colophon
  ctx.fillStyle = foil;
  ctx.font = "500 22px 'JetBrains Mono', ui-monospace, monospace";
  ctx.fillText("EST. 1959  ·  NH-163 ARCHIVE", w / 2, 1135);
  ctx.font = "500 18px 'JetBrains Mono', ui-monospace, monospace";
  ctx.fillText("VOLUME LXVII  |  WWW.NITWAAH.IN", w / 2, 1185);
}

function createFrontCoverTextures(): {
  albedo: THREE.CanvasTexture;
  foilMask: THREE.CanvasTexture;
} {
  const w = 1024;
  const h = 1400;

  const albedoCanvas = document.createElement("canvas");
  albedoCanvas.width = w;
  albedoCanvas.height = h;
  const aCtx = albedoCanvas.getContext("2d");
  if (aCtx) paintFrontCoverArtwork(aCtx, w, h, false);

  const maskCanvas = document.createElement("canvas");
  maskCanvas.width = w;
  maskCanvas.height = h;
  const mCtx = maskCanvas.getContext("2d");
  if (mCtx) paintFrontCoverArtwork(mCtx, w, h, true);

  const albedo = new THREE.CanvasTexture(albedoCanvas);
  albedo.colorSpace = THREE.SRGBColorSpace;
  albedo.anisotropy = 8;

  const foilMask = new THREE.CanvasTexture(maskCanvas);
  foilMask.anisotropy = 4;

  return { albedo, foilMask };
}

function createBackCoverTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 1400;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const bgGrad = ctx.createLinearGradient(0, 0, w, h);
    bgGrad.addColorStop(0, "#163868");
    bgGrad.addColorStop(1, "#10284B");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "rgba(255, 255, 255, 0.03)";
    ctx.lineWidth = 1;
    for (let y = 0; y < h; y += 6) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const goldGrad = ctx.createLinearGradient(160, 160, w - 160, h - 160);
    goldGrad.addColorStop(0, "#E7C178");
    goldGrad.addColorStop(0.5, "#D2A04E");
    goldGrad.addColorStop(1, "#B88535");
    ctx.strokeStyle = goldGrad;
    ctx.fillStyle = goldGrad;

    ctx.lineWidth = 3;
    ctx.strokeRect(72, 72, w - 144, h - 144);
    ctx.lineWidth = 1.4;
    ctx.strokeRect(90, 90, w - 180, h - 180);

    // Center Kakatiya Harmonic Seal Stamp
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2 - 40, 84, 0, Math.PI * 2);
    ctx.stroke();

    for (let k = 0; k < 8; k += 1) {
      const ang = (k / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(w / 2 + Math.cos(ang) * 32, h / 2 - 40 + Math.sin(ang) * 32);
      ctx.lineTo(w / 2 + Math.cos(ang) * 76, h / 2 - 40 + Math.sin(ang) * 76);
      ctx.stroke();
    }

    ctx.textAlign = "center";
    ctx.font = "600 22px 'JetBrains Mono', ui-monospace, monospace";
    ctx.fillText("NIT WARANGAL ALUMNI ASSOCIATION", w / 2, h / 2 + 120);
    ctx.font = "500 18px 'JetBrains Mono', ui-monospace, monospace";
    ctx.fillText("HYDERABAD CHAPTER  ·  WWW.NITWAAH.IN", w / 2, h / 2 + 162);
    ctx.fillText("ARCHIVAL DIRECTORY EDITION", w / 2, h - 148);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createSpineTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 1400;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, "#0F2748");
    grad.addColorStop(0.5, "#1B447B");
    grad.addColorStop(1, "#0F2748");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Fine gold horizontal fillets flanking raised ribs
    ctx.strokeStyle = "#DFB45E";
    ctx.lineWidth = 3;
    for (const ry of [185, 420, 980, 1215]) {
      ctx.beginPath();
      ctx.moveTo(54, ry);
      ctx.lineTo(w - 54, ry);
      ctx.stroke();
    }

    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = "#ECCB84";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "600 32px Georgia, 'Times New Roman', serif";
    ctx.fillText("NITWAAH  ·  HYDERABAD DIRECTORY", 0, 0);
    ctx.restore();

    ctx.fillStyle = "#ECCB84";
    ctx.textAlign = "center";
    ctx.font = "600 22px 'JetBrains Mono', ui-monospace, monospace";
    ctx.fillText("EST. 1959", w / 2, 128);
    ctx.fillText("NITW", w / 2, h - 122);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Generates crisp stacked cotton-paper signature striations for the fore-edge & head/tail.
 */
function createPageEdgeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.fillStyle = "#F6EFE1";
    ctx.fillRect(0, 0, 256, 1024);

    for (let x = 0; x < 256; x += 4) {
      ctx.fillStyle = x % 8 === 0 ? "rgba(182, 158, 122, 0.24)" : "rgba(255, 253, 248, 0.55)";
      ctx.fillRect(x, 0, 1.5, 1024);
    }

    // Gentle top/bottom cover-shadow gradient inside paper overhang
    const vertGrad = ctx.createLinearGradient(0, 0, 0, 1024);
    vertGrad.addColorStop(0, "rgba(20, 42, 74, 0.14)");
    vertGrad.addColorStop(0.06, "rgba(0, 0, 0, 0)");
    vertGrad.addColorStop(0.94, "rgba(0, 0, 0, 0)");
    vertGrad.addColorStop(1, "rgba(20, 42, 74, 0.16)");
    ctx.fillStyle = vertGrad;
    ctx.fillRect(0, 0, 256, 1024);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Soft radial ground-shadow sprite placed cleanly in air beneath the book
 * with smooth alpha fade to zero well before the geometry border (zero hard box).
 */
function createAirShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const grad = ctx.createRadialGradient(256, 256, 8, 256, 256, 236);
    grad.addColorStop(0, "rgba(15, 23, 42, 0.16)");
    grad.addColorStop(0.38, "rgba(37, 99, 168, 0.08)");
    grad.addColorStop(0.75, "rgba(37, 99, 168, 0.02)");
    grad.addColorStop(1, "rgba(37, 99, 168, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Striped woven cloth headband peeking top & bottom between spine and paper block.
 */
function createHeadbandTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 32;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    for (let x = 0; x < 128; x += 16) {
      ctx.fillStyle = (x / 16) % 2 === 0 ? "#2563A8" : "#D96B27";
      ctx.fillRect(x, 0, 16, 32);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildRoundedBoardGeometry(w: number, h: number, thickness: number): THREE.ExtrudeGeometry {
  const hw = w / 2;
  const hh = h / 2;
  const r = 0.055; // Rounded outer right corners, crisp left spine edge

  const shape = new THREE.Shape();
  shape.moveTo(-hw, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw, hh);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.01,
    bevelSegments: 3,
  });
  geo.translate(0, 0, -thickness / 2);
  return geo;
}

function buildSilkRibbonGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.072, 0);
  shape.lineTo(0.072, 0);
  shape.lineTo(0.072, -0.48);
  shape.lineTo(0, -0.39); // Classic notched swallowtail tip
  shape.lineTo(-0.072, -0.48);
  shape.closePath();

  return new THREE.ExtrudeGeometry(shape, {
    depth: 0.012,
    bevelEnabled: false,
  });
}

function SunlitDustMotes({ reducedMotion }: { reducedMotion: boolean }) {
  const groupA = useRef<THREE.Points | null>(null);
  const groupB = useRef<THREE.Points | null>(null);

  const { posA, posB, dotTex } = useMemo(() => {
    const countA = 28;
    const countB = 22;
    const arrA = new Float32Array(countA * 3);
    const arrB = new Float32Array(countB * 3);

    // Deterministic spherical golden-angle lattice avoiding PRNG lint triggers
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < countA; i += 1) {
      const y = 1 - (i / (countA - 1)) * 2;
      const r = 1.65 + (i % 5) * 0.24;
      const theta = golden * i;
      arrA[i * 3] = Math.cos(theta) * r * Math.sqrt(Math.max(0.15, 1 - y * y * 0.6));
      arrA[i * 3 + 1] = y * 1.9;
      arrA[i * 3 + 2] = Math.sin(theta) * r * 0.65 - 0.35;
    }

    for (let i = 0; i < countB; i += 1) {
      const y = 1 - (i / (countB - 1)) * 2;
      const r = 1.35 + (i % 4) * 0.28;
      const theta = golden * (i + 17) + 1.1;
      arrB[i * 3] = Math.cos(theta) * r * Math.sqrt(Math.max(0.2, 1 - y * y * 0.5));
      arrB[i * 3 + 1] = y * 1.7;
      arrB[i * 3 + 2] = Math.sin(theta) * r * 0.55 - 0.2;
    }

    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 30);
      g.addColorStop(0, "rgba(255, 255, 255, 1)");
      g.addColorStop(0.35, "rgba(255, 255, 255, 0.7)");
      g.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 64, 64);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;

    return { posA: arrA, posB: arrB, dotTex: tex };
  }, []);

  useEffect(() => {
    return () => {
      dotTex.dispose();
    };
  }, [dotTex]);

  useFrame(({ clock }, delta) => {
    if (reducedMotion) return;
    const t = clock.getElapsedTime();
    if (groupA.current) {
      groupA.current.rotation.y += delta * 0.045;
      groupA.current.position.y = Math.sin(t * 0.45) * 0.08;
    }
    if (groupB.current) {
      groupB.current.rotation.y -= delta * 0.032;
      groupB.current.position.y = Math.cos(t * 0.38) * 0.07;
    }
  });

  return (
    <group>
      <points ref={groupA}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[posA, 3]} />
        </bufferGeometry>
        <pointsMaterial
          map={dotTex}
          color="#FFFFFF"
          size={0.075}
          transparent
          opacity={0.78}
          depthWrite={false}
          sizeAttenuation
        />
      </points>
      <points ref={groupB}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[posB, 3]} />
        </bufferGeometry>
        <pointsMaterial
          map={dotTex}
          color="#F0B25A"
          size={0.08}
          transparent
          opacity={0.62}
          depthWrite={false}
          sizeAttenuation
        />
      </points>
    </group>
  );
}

function DirectoryDiaryMesh({
  hovered,
  reducedMotion,
  pointerRef,
  onSelectBook,
}: {
  hovered: boolean;
  reducedMotion: boolean;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  onSelectBook: () => void;
}) {
  const floatGroupRef = useRef<THREE.Group | null>(null);
  const spinGroupRef = useRef<THREE.Group | null>(null);
  const ribbonRef = useRef<THREE.Mesh | null>(null);
  const shadowRef = useRef<THREE.Mesh | null>(null);
  const yawAngleRef = useRef(-0.42);
  const scaleSmoothRef = useRef(1);

  const { albedo: frontAlbedo, foilMask } = useMemo(() => createFrontCoverTextures(), []);
  const backTexture = useMemo(() => createBackCoverTexture(), []);
  const spineTexture = useMemo(() => createSpineTexture(), []);
  const pageEdgeTexture = useMemo(() => createPageEdgeTexture(), []);
  const airShadowTexture = useMemo(() => createAirShadowTexture(), []);
  const headbandTexture = useMemo(() => createHeadbandTexture(), []);

  const boardGeo = useMemo(() => buildRoundedBoardGeometry(1.94, 2.68, 0.044), []);
  const ribbonGeo = useMemo(() => buildSilkRibbonGeometry(), []);

  useEffect(() => {
    return () => {
      frontAlbedo.dispose();
      foilMask.dispose();
      backTexture.dispose();
      spineTexture.dispose();
      pageEdgeTexture.dispose();
      airShadowTexture.dispose();
      headbandTexture.dispose();
      boardGeo.dispose();
      ribbonGeo.dispose();
    };
  }, [
    frontAlbedo,
    foilMask,
    backTexture,
    spineTexture,
    pageEdgeTexture,
    airShadowTexture,
    headbandTexture,
    boardGeo,
    ribbonGeo,
  ]);

  useFrame(({ clock }, delta) => {
    const floatGroup = floatGroupRef.current;
    const spinGroup = spinGroupRef.current;
    if (!floatGroup || !spinGroup) return;

    const t = clock.getElapsedTime();
    const damp = 1 - Math.exp(-6 * delta);

    if (reducedMotion) {
      floatGroup.position.set(0.22, 0.02, 0);
      spinGroup.rotation.set(0.12, -0.42, -0.09);
      return;
    }

    // Gentle weightless hovering levitation aligned cleanly with hero vertical centerline
    const bob = Math.sin(t * 1.32) * 0.08;
    floatGroup.position.x = 0.22;
    floatGroup.position.y = THREE.MathUtils.lerp(floatGroup.position.y, 0.02 + bob, damp);

    // Smooth continuous 360-degree rotation (slower when inspecting closer on hover)
    const speed = hovered ? 0.16 : 0.34;
    yawAngleRef.current += delta * speed;

    const targetTiltX = 0.12 + (hovered ? -pointerRef.current.y * 0.16 : Math.sin(t * 0.7) * 0.03);
    const targetTiltZ = -0.09 + (hovered ? pointerRef.current.x * 0.11 : Math.cos(t * 0.55) * 0.02);

    spinGroup.rotation.y = yawAngleRef.current;
    spinGroup.rotation.x = THREE.MathUtils.lerp(spinGroup.rotation.x, targetTiltX, damp);
    spinGroup.rotation.z = THREE.MathUtils.lerp(spinGroup.rotation.z, targetTiltZ, damp);

    scaleSmoothRef.current = THREE.MathUtils.lerp(
      scaleSmoothRef.current,
      hovered ? 1.038 : 1.0,
      damp
    );
    floatGroup.scale.setScalar(scaleSmoothRef.current);

    // Subtle organic sway on bookmark ribbon
    if (ribbonRef.current) {
      ribbonRef.current.rotation.x = 0.09 + Math.sin(t * 2.1) * 0.045;
      ribbonRef.current.rotation.z = 0.04 + Math.cos(t * 1.6) * 0.035;
    }

    // Synchronize air-shadow breathing dynamically with hover height
    if (shadowRef.current) {
      const heightRatio = (bob + 0.09) / 0.18; // 0 (low) .. 1 (high)
      const s = 1.04 - heightRatio * 0.12;
      shadowRef.current.scale.set(s, s * 0.42, 1);
    }
  });

  // Five stepped directory section tabs along the right fore-edge
  const indexTabs = [
    { y: 0.84, color: "#193F73" },
    { y: 0.42, color: "#2563A8" },
    { y: 0.0, color: "#3B82F6" },
    { y: -0.42, color: "#7CB5E8" },
    { y: -0.84, color: "#D96B27" },
  ];

  // 4 brushed brass corner protectors [x, y, z, rotZ]
  const brassCorners: Array<[number, number, number, number]> = [
    [0.89, 1.26, 0.162, 0],
    [0.89, -1.26, 0.162, -Math.PI / 2],
    [0.89, 1.26, -0.162, 0],
    [0.89, -1.26, -0.162, -Math.PI / 2],
  ];

  return (
    <group>
      {/* Subtle Optical Air Shadow underneath hovering volume (NO box/frame) */}
      <mesh
        ref={shadowRef}
        position={[0.22, -1.8, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[1.0, 0.42, 1]}
      >
        <planeGeometry args={[3.1, 3.1]} />
        <meshBasicMaterial map={airShadowTexture} transparent opacity={0.95} depthWrite={false} />
      </mesh>

      <group
        ref={floatGroupRef}
        position={[0.22, 0.02, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectBook();
        }}
      >
        <group ref={spinGroupRef} rotation={[0.12, -0.42, -0.09]}>
          {/* Front Hardcover Board */}
          <mesh geometry={boardGeo} position={[0.02, 0, 0.155]} castShadow receiveShadow>
            <meshStandardMaterial color="#153766" roughness={0.62} metalness={0.08} />
          </mesh>

          {/* Front Embossed Gold-Foil Typography & Line-Art Crest Plate */}
          <mesh position={[0.02, 0, 0.188]}>
            <planeGeometry args={[1.9, 2.64]} />
            <meshStandardMaterial
              map={frontAlbedo}
              metalnessMap={foilMask}
              metalness={0.82}
              roughness={0.34}
            />
          </mesh>

          {/* Back Hardcover Board */}
          <mesh geometry={boardGeo} position={[0.02, 0, -0.155]} castShadow receiveShadow>
            <meshStandardMaterial color="#13325D" roughness={0.64} metalness={0.08} />
          </mesh>

          {/* Back Cover Colophon & Kakatiya Seal Plate */}
          <mesh position={[0.02, 0, -0.188]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[1.9, 2.64]} />
            <meshStandardMaterial map={backTexture} roughness={0.56} metalness={0.14} />
          </mesh>

          {/* Solid Inner Spine Core Sealing Board & Page Hinges */}
          <mesh position={[-0.945, 0, 0]} castShadow>
            <boxGeometry args={[0.05, 2.69, 0.35]} />
            <meshStandardMaterial color="#12315E" roughness={0.58} metalness={0.12} />
          </mesh>

          {/* Sculpted Rounded Spine Arch facing outward -X (theta Pi -> 2Pi, no rotation) */}
          <mesh position={[-0.95, 0, 0]} castShadow>
            <cylinderGeometry args={[0.178, 0.178, 2.71, 32, 1, true, Math.PI, Math.PI]} />
            <meshStandardMaterial
              map={spineTexture}
              roughness={0.52}
              metalness={0.18}
              side={THREE.DoubleSide}
            />
          </mesh>

          {/* Five Flush Raised Spine Ribs wrapping exact -X spine ridge */}
          {[-1.02, -0.52, 0, 0.52, 1.02].map((ry) => (
            <mesh key={`hub-${ry}`} position={[-0.95, ry, 0]} castShadow>
              <cylinderGeometry args={[0.187, 0.187, 0.036, 32, 1, true, Math.PI, Math.PI]} />
              <meshStandardMaterial
                color="#0F294E"
                roughness={0.38}
                metalness={0.28}
                side={THREE.DoubleSide}
              />
            </mesh>
          ))}

          {/* Top & Bottom Striped Woven Cloth Headbands tucked neatly inside spine arch */}
          {[-1.305, 1.305].map((hy) => (
            <mesh key={`hb-${hy}`} position={[-0.95, hy, 0]}>
              <cylinderGeometry args={[0.152, 0.152, 0.04, 24]} />
              <meshStandardMaterial map={headbandTexture} roughness={0.78} />
            </mesh>
          ))}

          {/* Cream Cotton Paper Block (Recessed neatly inside cover boards) */}
          <mesh position={[-0.035, 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.82, 2.54, 0.255]} />
            <meshStandardMaterial
              map={pageEdgeTexture}
              color="#FAF4E8"
              roughness={0.78}
              metalness={0.02}
            />
          </mesh>

          {/* Gilt Fore-Edge Sheen Strip */}
          <mesh position={[0.878, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[0.245, 2.52]} />
            <meshStandardMaterial
              map={pageEdgeTexture}
              color="#F3E6CE"
              roughness={0.42}
              metalness={0.28}
            />
          </mesh>

          {/* Stepped Executive Directory Section Tabs */}
          {indexTabs.map((tab, idx) => (
            <mesh key={`tab-${idx}`} position={[0.895, tab.y, -0.065 + idx * 0.032]}>
              <boxGeometry args={[0.055, 0.34, 0.022]} />
              <meshStandardMaterial color={tab.color} roughness={0.35} metalness={0.18} />
            </mesh>
          ))}

          {/* Four Brushed Brass Cover Corner Protectors */}
          {brassCorners.map(([cx, cy, cz, rz], idx) => (
            <group key={`corner-${idx}`} position={[cx, cy, cz]} rotation={[0, 0, rz]}>
              <mesh position={[0.04, 0.08, 0]}>
                <boxGeometry args={[0.15, 0.03, 0.072]} />
                <meshStandardMaterial color="#DFB45E" metalness={0.88} roughness={0.22} />
              </mesh>
              <mesh position={[0.095, 0.02, 0]}>
                <boxGeometry args={[0.03, 0.15, 0.072]} />
                <meshStandardMaterial color="#DFB45E" metalness={0.88} roughness={0.22} />
              </mesh>
            </group>
          ))}

          {/* Diary Fore-Edge Closure Strap & Brass Snap Stud */}
          <group position={[0.92, 0, 0]}>
            {/* Back wrap & magnetic fore-edge bridge */}
            <mesh position={[0.045, 0, 0.01]}>
              <boxGeometry args={[0.045, 0.24, 0.37]} />
              <meshStandardMaterial color="#12315E" roughness={0.55} metalness={0.1} />
            </mesh>
            {/* Front snap tongue */}
            <mesh position={[-0.08, 0, 0.185]}>
              <boxGeometry args={[0.24, 0.24, 0.035]} />
              <meshStandardMaterial color="#173D73" roughness={0.52} metalness={0.12} />
            </mesh>
            {/* Engraved Brass Clasp Button */}
            <mesh position={[-0.12, 0, 0.208]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.056, 0.056, 0.022, 24]} />
              <meshStandardMaterial color="#E2B963" metalness={0.9} roughness={0.2} />
            </mesh>
          </group>

          {/* Flowing Saffron Silk Bookmark Ribbon */}
          <mesh
            ref={ribbonRef}
            geometry={ribbonGeo}
            position={[0.22, -1.25, 0.02]}
            rotation={[0.09, 0.12, 0.04]}
            castShadow
          >
            <meshStandardMaterial color="#D96B27" roughness={0.44} metalness={0.08} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

/**
 * Pure transparent WebGL stage with ZERO container box, border, or background wash.
 * The archival Directory & Diary book levitates directly on whitespace.
 */
export function HeroDirectoryBook({ onOpenBook }: HeroDirectoryBookProps) {
  const { prefersReducedMotion } = useMotionPreferences();
  const [hovered, setHovered] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const pointerRef = useRef({ x: 0, y: 0 });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    pointerRef.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointerRef.current.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
  };

  return (
    <div
      data-cursor-label="OPEN DIRECTORY"
      onPointerMove={handlePointerMove}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => {
        setHovered(false);
        pointerRef.current = { x: 0, y: 0 };
      }}
      className="relative flex w-full flex-col items-center justify-center bg-transparent"
    >
      <div className="relative h-[400px] w-full cursor-pointer bg-transparent sm:h-[460px] lg:h-[470px] xl:h-[520px]">
        {!contextLost ? (
          <Canvas
            dpr={[1, 2]}
            shadows
            camera={{ position: [0, 0, 6.45], fov: 35 }}
            gl={{
              antialias: true,
              alpha: true,
              powerPreference: "high-performance",
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.14,
            }}
            style={{
              width: "100%",
              height: "100%",
              display: "block",
              background: "transparent",
            }}
            onCreated={({ gl }) => {
              gl.setClearColor(0x000000, 0);
              const dom = gl.domElement;
              dom.addEventListener("webglcontextlost", (ev) => {
                ev.preventDefault();
                setContextLost(true);
              });
              dom.addEventListener("webglcontextrestored", () => {
                setContextLost(false);
              });
            }}
          >
            <hemisphereLight args={["#FFFFFF", "#E6F1FB", 1.75]} />
            <directionalLight
              position={[4.6, 6.2, 6.2]}
              intensity={2.4}
              color="#FFFDF7"
              castShadow
            />
            <directionalLight position={[-4.5, 2.8, 4.8]} intensity={1.25} color="#EEF6FD" />
            <directionalLight position={[-5.2, 2.4, -3.6]} intensity={1.45} color="#9EC9ED" />
            <pointLight position={[0.4, -1.8, 4.6]} intensity={0.9} color="#FFEAD2" />

            <SunlitDustMotes reducedMotion={prefersReducedMotion} />

            <DirectoryDiaryMesh
              hovered={hovered}
              reducedMotion={prefersReducedMotion}
              pointerRef={pointerRef}
              onSelectBook={onOpenBook}
            />
          </Canvas>
        ) : (
          <button
            type="button"
            onClick={onOpenBook}
            aria-label="Open NITWAAH Alumni Directory Book"
            className="mx-auto flex h-full w-full items-center justify-center bg-transparent"
          >
            <div className="flex h-[340px] w-[240px] flex-col justify-between rounded-r-xl border-2 border-[#D2A04E]/60 bg-[#153664] p-7 text-center text-[#ECCB84] shadow-beautiful-lg">
              <span className="font-mono text-[10px] tracking-[0.2em]">NITW · HYDERABAD</span>
              <div className="font-serif text-3xl leading-tight">
                Alumni Directory
                <br />
                <span className="text-xl italic">A – Z Edition</span>
              </div>
              <span className="font-mono text-[10px] tracking-[0.16em]">CLICK TO OPEN</span>
            </div>
          </button>
        )}
      </div>

      {/* Minimal crystal liquid-glass pill underneath the hovering volume */}
      <button
        type="button"
        onClick={onOpenBook}
        data-liquid-glass="book-pill"
        data-glass-radius="24"
        className="mt-1 inline-flex items-center gap-2.5 rounded-full border border-white/85 bg-white/22 px-5 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#132E56] shadow-[0_8px_20px_-6px_rgba(15,23,42,0.1),inset_0_1.5px_0_0_rgba(255,255,255,0.96),inset_0_-1.5px_0_0_rgba(37,99,168,0.2)] backdrop-blur-[6px] backdrop-saturate-[1.7] transition-all duration-200 hover:-translate-y-0.5 hover:border-white hover:bg-white/38 hover:text-[#08152B]"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[#D96B27]" />
        <span>Click the Directory to turn pages →</span>
      </button>
    </div>
  );
}
