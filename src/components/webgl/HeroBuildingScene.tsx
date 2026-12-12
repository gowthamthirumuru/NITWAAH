"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { useMotionPreferences } from "@/components/motion/MotionProvider";

const DEFAULT_CAMERA_POS: [number, number, number] = [0.22, 0.86, 10.75];
const DEFAULT_LOOK_TARGET: [number, number, number] = [0, 0.48, 0];

/**
 * Generates subtle mineral concrete/plaster grain texture so sunlit walls have photographic warmth.
 */
function createPlasterTexture(baseHex: string, tintHex: string, seedOffset = 0): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle vertical formwork tone modulation
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, "rgba(255,255,255,0.12)");
    grad.addColorStop(0.7, "rgba(255,255,255,0)");
    grad.addColorStop(1, "rgba(30,58,95,0.06)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Deterministic organic concrete speckle grain
    ctx.fillStyle = tintHex;
    for (let i = 0; i < 4200; i += 1) {
      const h1 = Math.sin((i + seedOffset) * 12.9898) * 43758.5453;
      const h2 = Math.sin((i + seedOffset) * 78.233) * 24634.6345;
      const x = (h1 - Math.floor(h1)) * 512;
      const y = (h2 - Math.floor(h2)) * 512;
      const size = (i % 3) + 0.6;
      ctx.globalAlpha = 0.03 + (i % 5) * 0.008;
      ctx.fillRect(x, y, size, size);
    }
    ctx.globalAlpha = 1;
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/**
 * Soft radial ground contact shadow so the floating campus plaza settles naturally in open sky.
 */
function createGroundShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const grad = ctx.createRadialGradient(256, 256, 30, 256, 256, 250);
    grad.addColorStop(0, "rgba(18, 46, 82, 0.24)");
    grad.addColorStop(0.55, "rgba(37, 99, 168, 0.11)");
    grad.addColorStop(1, "rgba(37, 99, 168, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * High-DPI CanvasTexture for the curved vibrant sky-cobalt balcony drum reading "NIT WARANGAL".
 */
function createCobaltDrumTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 768;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    // Rich sunlit cerulean-cobalt gradient matching reference facade photographs
    const grad = ctx.createLinearGradient(0, 0, 2048, 0);
    grad.addColorStop(0, "#2B77C9");
    grad.addColorStop(0.28, "#3B92E6");
    grad.addColorStop(0.52, "#46A0F2");
    grad.addColorStop(0.78, "#358BE0");
    grad.addColorStop(1, "#266DBA");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 2048, 768);

    // Subtle vertical concrete shading & bottom overhang shadow lip
    const vGrad = ctx.createLinearGradient(0, 0, 0, 768);
    vGrad.addColorStop(0, "rgba(255,255,255,0.12)");
    vGrad.addColorStop(0.84, "rgba(15,45,88,0)");
    vGrad.addColorStop(1, "rgba(15,45,88,0.28)");
    ctx.fillStyle = vGrad;
    ctx.fillRect(0, 0, 2048, 768);

    // Crisp panel seams matching cast-in-place curved drum panels
    ctx.strokeStyle = "rgba(15, 45, 88, 0.08)";
    ctx.lineWidth = 3;
    for (let sx = 256; sx < 2048; sx += 256) {
      ctx.beginPath();
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx, 768);
      ctx.stroke();
    }

    // Raised architectural lettering: NIT (large tracked) + WARANGAL (underneath)
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.font = "700 228px system-ui, -apple-system, 'Segoe UI', sans-serif";
    ctx.fillStyle = "rgba(10, 34, 68, 0.42)";
    ctx.fillText("N I T", 1028, 308);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillText("N I T", 1024, 298);

    ctx.font = "700 106px system-ui, -apple-system, 'Segoe UI', sans-serif";
    ctx.fillStyle = "rgba(10, 34, 68, 0.42)";
    ctx.fillText("W A R A N G A L", 1027, 492);
    ctx.fillStyle = "#F8FAFC";
    ctx.fillText("W A R A N G A L", 1024, 484);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * High-DPI fascia strip reading "NATIONAL INSTITUTE OF TECHNOLOGY WARANGAL" in embossed cobalt blue.
 */
function createPorticoSignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 192;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 192);
    grad.addColorStop(0, "#FFFFFF");
    grad.addColorStop(0.55, "#F2F7FC");
    grad.addColorStop(1, "#DCE7F3");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 2048, 192);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "700 58px system-ui, -apple-system, 'Segoe UI', sans-serif";

    // Cast shadow beneath mounted cobalt letters
    ctx.fillStyle = "rgba(15, 45, 88, 0.24)";
    ctx.fillText("NATIONAL INSTITUTE OF TECHNOLOGY WARANGAL", 1026, 101);
    ctx.fillStyle = "#1763BC";
    ctx.fillText("NATIONAL INSTITUTE OF TECHNOLOGY WARANGAL", 1024, 96);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Builds the authentic NITW shield emblem plaque texture from the official crest asset (with red-gold outer rim).
 */
function createOfficialCrestTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  const drawShieldFrame = (loadedImg?: HTMLImageElement) => {
    if (!ctx) return;
    ctx.clearRect(0, 0, 512, 512);

    ctx.beginPath();
    ctx.moveTo(256, 5);
    ctx.quadraticCurveTo(360, 78, 477, 36);
    ctx.quadraticCurveTo(442, 141, 510, 193);
    ctx.quadraticCurveTo(500, 392, 256, 510);
    ctx.quadraticCurveTo(12, 392, 2, 193);
    ctx.quadraticCurveTo(70, 141, 35, 36);
    ctx.quadraticCurveTo(152, 78, 256, 5);
    ctx.closePath();

    ctx.save();
    ctx.clip();
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, 512, 512);

    if (loadedImg) {
      ctx.drawImage(loadedImg, 14, 6, 484, 500);
    } else {
      ctx.strokeStyle = "#1D4F91";
      ctx.lineWidth = 12;
      ctx.strokeRect(172, 224, 168, 134);
      ctx.beginPath();
      ctx.arc(256, 152, 42, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    // Authentic crimson outer shield trim matching photographs 1 & 2
    ctx.strokeStyle = "#B91C1C";
    ctx.lineWidth = 12;
    ctx.stroke();
  };

  drawShieldFrame();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;

  const img = new window.Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    drawShieldFrame(img);
    tex.needsUpdate = true;
  };
  img.src = "/images/nitw-crest.png";

  return tex;
}

/**
 * Indian Tricolor flag with full 24-spoke Navy Blue Ashoka Chakra.
 */
function createTricolorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 340;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.fillStyle = "#FF9933";
    ctx.fillRect(0, 0, 512, 113);
    ctx.fillStyle = "#F4F7FB";
    ctx.fillRect(0, 113, 512, 114);
    ctx.fillStyle = "#138808";
    ctx.fillRect(0, 227, 512, 113);

    const cx = 256;
    const cy = 170;
    const r = 44;
    ctx.strokeStyle = "#000080";
    ctx.fillStyle = "#000080";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.lineWidth = 2.2;
    for (let i = 0; i < 24; i += 1) {
      const angle = (i / 24) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function WavingFlag({ flagTex }: { flagTex: THREE.Texture }) {
  const meshRef = useRef<THREE.Mesh | null>(null);

  useFrame(({ clock }) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const pos = mesh.geometry.attributes.position as THREE.BufferAttribute;
    const t = clock.getElapsedTime() * 3.1;

    for (let i = 0; i < pos.count; i += 1) {
      const x = pos.getX(i);
      const dist = Math.max(0, x + 0.42);
      const wave =
        Math.sin(dist * 5.8 - t) * 0.052 * dist +
        Math.cos(dist * 9.2 - t * 1.35) * 0.015 * dist;
      pos.setZ(i, wave);
    }
    pos.needsUpdate = true;
  });

  return (
    <mesh ref={meshRef} position={[0.42, 3.22, 0.04]} castShadow>
      <planeGeometry args={[0.84, 0.54, 18, 8]} />
      <meshStandardMaterial map={flagTex} side={THREE.DoubleSide} roughness={0.78} />
    </mesh>
  );
}

/**
 * Multi-clustered organic tropical courtyard canopy tree framing campus wings.
 */
function CourtyardTree({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, -0.32, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.065, 0.72, 10]} />
        <meshStandardMaterial color="#594738" roughness={0.92} />
      </mesh>
      <mesh position={[-0.14, 0.02, 0.04]} rotation={[0, 0, 0.45]}>
        <cylinderGeometry args={[0.018, 0.028, 0.34, 8]} />
        <meshStandardMaterial color="#594738" roughness={0.92} />
      </mesh>
      <mesh position={[0.14, 0.04, -0.02]} rotation={[0, 0, -0.45]}>
        <cylinderGeometry args={[0.018, 0.028, 0.34, 8]} />
        <meshStandardMaterial color="#594738" roughness={0.92} />
      </mesh>
      {[
        { pos: [0, 0.14, 0] as const, r: 0.36, color: "#2D5E30" },
        { pos: [-0.25, 0.06, 0.12] as const, r: 0.27, color: "#39733A" },
        { pos: [0.24, 0.08, 0.1] as const, r: 0.28, color: "#3E7B3F" },
        { pos: [-0.14, 0.28, 0.16] as const, r: 0.24, color: "#4B8F48" },
        { pos: [0.16, 0.28, 0.14] as const, r: 0.25, color: "#529B4D" },
        { pos: [0.02, 0.42, 0.02] as const, r: 0.23, color: "#5FA756" },
        { pos: [-0.08, 0.18, -0.18] as const, r: 0.26, color: "#326834" },
        { pos: [0.18, 0.18, -0.16] as const, r: 0.25, color: "#3B773C" },
      ].map((leaf, i) => (
        <mesh key={`leaf-${i}`} position={leaf.pos} castShadow receiveShadow>
          <sphereGeometry args={[leaf.r, 14, 12]} />
          <meshStandardMaterial color={leaf.color} roughness={0.86} />
        </mesh>
      ))}
    </group>
  );
}

function NitwMainBuildingMesh({
  pointerRef,
}: {
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
}) {
  const groupRef = useRef<THREE.Group | null>(null);
  const lookTargetRef = useRef(new THREE.Vector3(...DEFAULT_LOOK_TARGET));
  const smoothPtrRef = useRef({ x: 0, y: 0 });

  const whitePlaster = useMemo(() => createPlasterTexture("#F2F6FA", "#C4D3E3", 7), []);
  const skyBluePlaster = useMemo(() => createPlasterTexture("#9BD3F7", "#67A9DC", 31), []);
  const drumTexture = useMemo(() => createCobaltDrumTexture(), []);
  const porticoTexture = useMemo(() => createPorticoSignTexture(), []);
  const crestTexture = useMemo(() => createOfficialCrestTexture(), []);
  const flagTexture = useMemo(() => createTricolorTexture(), []);
  const shadowTexture = useMemo(() => createGroundShadowTexture(), []);

  // Central tower with iconic concave-upward asymmetric crescent parapet seen in all campus photos
  const towerGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-1.32, 0);
    shape.lineTo(1.32, 0);
    shape.lineTo(1.32, 2.86);
    shape.quadraticCurveTo(0.08, 2.28, -1.32, 2.28);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.92,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.015,
      bevelSegments: 2,
    });
    geo.translate(0, -0.58, -0.46);
    return geo;
  }, []);

  const crestShape = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0.24);
    s.quadraticCurveTo(0.09, 0.17, 0.19, 0.21);
    s.quadraticCurveTo(0.16, 0.11, 0.22, 0.06);
    s.quadraticCurveTo(0.21, -0.13, 0, -0.25);
    s.quadraticCurveTo(-0.21, -0.13, -0.22, 0.06);
    s.quadraticCurveTo(-0.16, 0.11, -0.19, 0.21);
    s.quadraticCurveTo(-0.09, 0.17, 0, 0.24);
    s.closePath();
    return s;
  }, []);

  const crestBackGeo = useMemo(() => {
    const geo = new THREE.ExtrudeGeometry(crestShape, {
      depth: 0.036,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.008,
      bevelSegments: 2,
    });
    geo.translate(0, 0, -0.018);
    return geo;
  }, [crestShape]);

  // Stepped rounded courtyard terrace platform (no harsh sharp corners in open sky)
  const forecourtShapeGeo = useMemo(() => {
    const r = 0.55;
    const w = 4.05;
    const d = 1.95;
    const shape = new THREE.Shape();
    shape.moveTo(-w + r, -d);
    shape.lineTo(w - r, -d);
    shape.quadraticCurveTo(w, -d, w, -d + r);
    shape.lineTo(w, d - r);
    shape.quadraticCurveTo(w, d, w - r, d);
    shape.lineTo(-w + r, d);
    shape.quadraticCurveTo(-w, d, -w, d - r);
    shape.lineTo(-w, -d + r);
    shape.quadraticCurveTo(-w, -d, -w + r, -d);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.02,
      bevelSegments: 3,
    });
    geo.rotateX(Math.PI / 2);
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      whitePlaster.dispose();
      skyBluePlaster.dispose();
      drumTexture.dispose();
      porticoTexture.dispose();
      crestTexture.dispose();
      flagTexture.dispose();
      shadowTexture.dispose();
      towerGeo.dispose();
      crestBackGeo.dispose();
      forecourtShapeGeo.dispose();
    };
  }, [
    whitePlaster,
    skyBluePlaster,
    drumTexture,
    porticoTexture,
    crestTexture,
    flagTexture,
    shadowTexture,
    towerGeo,
    crestBackGeo,
    forecourtShapeGeo,
  ]);

  useFrame((state, delta) => {
    const damp = 1 - Math.exp(-5.8 * delta);
    smoothPtrRef.current.x = THREE.MathUtils.lerp(
      smoothPtrRef.current.x,
      pointerRef.current.x,
      damp
    );
    smoothPtrRef.current.y = THREE.MathUtils.lerp(
      smoothPtrRef.current.y,
      pointerRef.current.y,
      damp
    );

    const yaw = smoothPtrRef.current.x * 0.44;
    const pitch = smoothPtrRef.current.y * 0.22;

    const aspect = Math.max(0.75, state.size.width / Math.max(1, state.size.height));
    const fovRad = (32 * Math.PI) / 180;
    const neededZ = Math.max(11.4, (4.35 / aspect) / Math.tan(fovRad * 0.5));
    const scaleFactor = neededZ / DEFAULT_CAMERA_POS[2];

    const baseX = (DEFAULT_CAMERA_POS[0] - DEFAULT_LOOK_TARGET[0]) * scaleFactor;
    const baseY = (DEFAULT_CAMERA_POS[1] - DEFAULT_LOOK_TARGET[1]) * scaleFactor;
    const baseZ = (DEFAULT_CAMERA_POS[2] - DEFAULT_LOOK_TARGET[2]) * scaleFactor;

    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const rotX = baseX * cosY + baseZ * sinY;
    const rotZ = -baseX * sinY + baseZ * cosY;

    const cam = state.camera;
    cam.position.set(
      DEFAULT_LOOK_TARGET[0] + rotX,
      Math.max(0.28, DEFAULT_LOOK_TARGET[1] + baseY + pitch * 3.1),
      DEFAULT_LOOK_TARGET[2] + rotZ
    );
    cam.lookAt(lookTargetRef.current);

    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        smoothPtrRef.current.x * 0.08,
        damp
      );
    }
  });

  // Wing bay positions matching Image 1 & 4 symmetric wings cleanly inside canvas bounds
  const leftWingBays = [-3.18, -2.56, -1.94];
  const rightWingBays = [1.94, 2.56, 3.18];
  const allWingBays = [...leftWingBays, ...rightWingBays];

  // Manicured foreground triangular lawn hedge islands matching Image 4
  const hedgeIslands = [-2.95, -1.95, -1.04, 1.04, 1.95, 2.95];

  return (
    <group ref={groupRef} position={[0, -0.32, 0]}>
      {/* Ground Ambient Contact Shadow Disc */}
      <mesh position={[0, -0.78, 0.25]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[10.4, 5.8]} />
        <meshBasicMaterial map={shadowTexture} transparent depthWrite={false} />
      </mesh>

      {/* Rounded Campus Courtyard Plinth */}
      <mesh geometry={forecourtShapeGeo} position={[0, -0.58, 0.25]} receiveShadow>
        <meshStandardMaterial color="#DCE6F0" roughness={0.86} />
      </mesh>

      {/* Stone Drive Forecourt & Red Sandstone Walkway Accent Stripes */}
      <mesh position={[0, -0.57, 0.92]} receiveShadow>
        <boxGeometry args={[7.4, 0.02, 1.8]} />
        <meshStandardMaterial color="#D5DCE4" roughness={0.84} />
      </mesh>
      {[-1.18, 1.18].map((rx) => (
        <mesh key={`walk-${rx}`} position={[rx, -0.558, 1.08]} receiveShadow>
          <boxGeometry args={[0.24, 0.015, 1.32]} />
          <meshStandardMaterial color="#C86D51" roughness={0.88} />
        </mesh>
      ))}
      <mesh position={[0, -0.556, 1.5]} receiveShadow>
        <boxGeometry args={[2.6, 0.015, 0.26]} />
        <meshStandardMaterial color="#C86D51" roughness={0.88} />
      </mesh>

      {/* Manicured Lawn Wings & Front Clipped Emerald Topiary Islands */}
      {[-2.48, 2.48].map((lx, idx) => (
        <mesh key={`lawn-back-${idx}`} position={[lx, -0.555, 0.56]} receiveShadow>
          <boxGeometry args={[2.25, 0.03, 0.65]} />
          <meshStandardMaterial color="#4D9E38" roughness={0.9} />
        </mesh>
      ))}
      {hedgeIslands.map((hx) => (
        <group key={`island-${hx}`} position={[hx, -0.53, 1.58]}>
          <mesh receiveShadow castShadow>
            <boxGeometry args={[0.56, 0.06, 0.42]} />
            <meshStandardMaterial color="#56AA3F" roughness={0.88} />
          </mesh>
          <mesh position={[0, 0.085, 0]} castShadow>
            <coneGeometry args={[0.1, 0.17, 10]} />
            <meshStandardMaterial color="#2D6A23" roughness={0.86} />
          </mesh>
        </group>
      ))}

      {/* Front Stainless Steel Guard Railings along Wing Gardens (Image 1 & 4) */}
      {[-2.48, 2.48].map((rx, idx) => (
        <group key={`rail-${idx}`} position={[rx, -0.45, 0.88]}>
          <mesh position={[0, 0.07, 0]}>
            <boxGeometry args={[2.15, 0.014, 0.014]} />
            <meshStandardMaterial color="#94A3B8" metalness={0.8} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0.0, 0]}>
            <boxGeometry args={[2.15, 0.012, 0.012]} />
            <meshStandardMaterial color="#94A3B8" metalness={0.8} roughness={0.28} />
          </mesh>
        </group>
      ))}

      {/* Left & Right Symmetrical White/Ice Concrete Academic Wings (Image 4) */}
      {[-2.48, 2.48].map((xWing, idx) => (
        <group key={`wing-${idx}`} position={[xWing, 0.24, -0.18]}>
          {/* Main Building Mass */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[2.44, 1.68, 0.92]} />
            <meshStandardMaterial map={whitePlaster} roughness={0.78} metalness={0.03} />
          </mesh>
          {/* Roof Coping & Continuous Deep Shadow Cornice Overhang */}
          <mesh position={[0, 0.87, 0.04]} castShadow>
            <boxGeometry args={[2.52, 0.09, 1.0]} />
            <meshStandardMaterial color="#E6EEF6" roughness={0.68} />
          </mesh>
          <mesh position={[0, 0.8, 0.46]}>
            <boxGeometry args={[2.48, 0.045, 0.04]} />
            <meshStandardMaterial color="#94A9C1" roughness={0.75} />
          </mesh>
          {/* First-Floor Horizontal Stringcourse Belt */}
          <mesh position={[0, 0.02, 0.465]}>
            <boxGeometry args={[2.46, 0.08, 0.05]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.7} />
          </mesh>
          {/* Side Wing Return Pilasters */}
          <mesh position={[idx === 0 ? -1.2 : 1.2, 0, 0.46]}>
            <boxGeometry args={[0.08, 1.66, 0.06]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.68} />
          </mesh>
        </group>
      ))}

      {/* Detailed Recessed Multi-Pane Casement & Paired Ground Window Bays (Image 4) */}
      {allWingBays.map((wx) => (
        <group key={`bay-${wx}`} position={[wx, 0.24, 0.28]}>
          {/* Upper Floor Recessed Casement Window + Steel Frame + Sunshade Drip Hood */}
          <mesh position={[0, 0.44, 0.02]}>
            <boxGeometry args={[0.38, 0.36, 0.03]} />
            <meshStandardMaterial color="#182B3E" roughness={0.14} metalness={0.48} />
          </mesh>
          {/* Horizontal & Vertical Window Mullions */}
          <mesh position={[0, 0.44, 0.038]}>
            <boxGeometry args={[0.02, 0.35, 0.01]} />
            <meshStandardMaterial color="#CBD5E1" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.5, 0.038]}>
            <boxGeometry args={[0.37, 0.018, 0.01]} />
            <meshStandardMaterial color="#CBD5E1" roughness={0.5} />
          </mesh>
          {/* Projecting Concrete Lintel Hood */}
          <mesh position={[0, 0.64, 0.055]} castShadow>
            <boxGeometry args={[0.44, 0.04, 0.09]} />
            <meshStandardMaterial color="#E2E8F0" roughness={0.7} />
          </mesh>

          {/* Lower Floor Paired Tall Narrow Windows with Transom Bars */}
          {[-0.09, 0.09].map((px) => (
            <group key={`lw-${wx}-${px}`} position={[px, -0.35, 0.02]}>
              <mesh>
                <boxGeometry args={[0.13, 0.52, 0.03]} />
                <meshStandardMaterial color="#16283B" roughness={0.16} metalness={0.45} />
              </mesh>
              <mesh position={[0, 0.08, 0.018]}>
                <boxGeometry args={[0.125, 0.016, 0.01]} />
                <meshStandardMaterial color="#CBD5E1" roughness={0.5} />
              </mesh>
            </group>
          ))}

          {/* Separating Structural Wall Pilaster */}
          <mesh position={[0.295, 0, 0.03]} castShadow>
            <boxGeometry args={[0.07, 1.62, 0.06]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.7} />
          </mesh>
        </group>
      ))}

      {/* Iconic Central Slanted Crescent Sky-Blue Tower */}
      <mesh geometry={towerGeo} castShadow receiveShadow>
        <meshStandardMaterial map={skyBluePlaster} roughness={0.7} metalness={0.04} />
      </mesh>

      {/* Crisp Pure-White Vertical Framing Wing Walls Flanking the Powder-Blue Tower (Images 1, 2, 4) */}
      <mesh position={[-1.34, 0.55, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.14, 2.3, 0.98]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.62} />
      </mesh>
      <mesh position={[1.34, 0.84, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.16, 2.88, 0.98]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.62} />
      </mesh>

      {/* Deep Recessed Vestibule Under Tower Behind Portico (Glass Doors & Warm Trim) */}
      <mesh position={[0, -0.14, 0.455]}>
        <boxGeometry args={[2.1, 0.88, 0.04]} />
        <meshStandardMaterial color="#1E3F5B" roughness={0.45} />
      </mesh>
      {/* Emerald-Tinted Entrance Sliding Glass Doors */}
      {[-0.22, 0.22].map((dx) => (
        <mesh key={`door-${dx}`} position={[dx, -0.24, 0.48]}>
          <boxGeometry args={[0.36, 0.56, 0.025]} />
          <meshStandardMaterial color="#184C54" roughness={0.12} metalness={0.55} />
        </mesh>
      ))}
      <mesh position={[0, -0.2, 0.472]}>
        <boxGeometry args={[0.92, 0.64, 0.02]} />
        <meshStandardMaterial color="#6D6158" roughness={0.75} />
      </mesh>

      {/* Signature 3-Bay Perforated Sky-Blue Jaali Grille Behind & Above Portico (Images 1, 2, 4) */}
      <group position={[0, 0.72, 0.47]}>
        {/* Deep Interior Shadow Recess */}
        <mesh position={[0, 0, -0.022]}>
          <boxGeometry args={[1.68, 0.46, 0.025]} />
          <meshStandardMaterial color="#07111E" roughness={0.4} />
        </mesh>
        {/* Outer Screen Perimeter Frame & Twin Heavy Intermediate Mullions */}
        {[-0.84, -0.28, 0.28, 0.84].map((mx) => (
          <mesh key={`jm-${mx}`} position={[mx, 0, 0.014]} castShadow>
            <boxGeometry args={[0.042, 0.48, 0.048]} />
            <meshStandardMaterial color="#6BB4E8" roughness={0.62} />
          </mesh>
        ))}
        {/* Fine Sky-Blue Vertical Louver Lattice Bars */}
        {[-0.7, -0.56, -0.42, -0.14, 0, 0.14, 0.42, 0.56, 0.7].map((vx) => (
          <mesh key={`jv-${vx}`} position={[vx, 0, 0.01]}>
            <boxGeometry args={[0.02, 0.46, 0.036]} />
            <meshStandardMaterial color="#7AC0EE" roughness={0.62} />
          </mesh>
        ))}
        {/* Horizontal Jaali Grille Rails */}
        {[-0.22, -0.11, 0, 0.11, 0.22].map((hy) => (
          <mesh key={`jh-${hy}`} position={[0, hy, 0.01]}>
            <boxGeometry args={[1.7, 0.022, 0.036]} />
            <meshStandardMaterial color="#7AC0EE" roughness={0.62} />
          </mesh>
        ))}
      </group>

      {/* Projecting Curved Cobalt Balcony Drum ("NIT WARANGAL") */}
      <group position={[0, 1.24, 0.36]}>
        <mesh scale={[1.14, 1, 0.54]} castShadow receiveShadow>
          <cylinderGeometry
            args={[0.92, 0.92, 0.52, 48, 1, false, -Math.PI * 0.42, Math.PI * 0.84]}
          />
          <meshStandardMaterial map={drumTexture} roughness={0.48} metalness={0.08} />
        </mesh>
        {/* Crisp Top Drum Parapet Rim */}
        <mesh position={[0, 0.27, 0]} scale={[1.15, 1, 0.55]}>
          <cylinderGeometry
            args={[0.935, 0.935, 0.04, 48, 1, false, -Math.PI * 0.42, Math.PI * 0.84]}
          />
          <meshStandardMaterial color="#3890E4" roughness={0.45} />
        </mesh>
        {/* Underside Shadow Soffit Skirt */}
        <mesh position={[0, -0.265, 0]} scale={[1.1, 1, 0.52]}>
          <cylinderGeometry
            args={[0.9, 0.9, 0.03, 48, 1, false, -Math.PI * 0.42, Math.PI * 0.84]}
          />
          <meshStandardMaterial color="#184C88" roughness={0.65} />
        </mesh>
      </group>

      {/* Sculpted 3D Scalloped Shield Institute Crest Crowned Above Curved Drum */}
      <group position={[0, 1.85, 0.48]}>
        <mesh geometry={crestBackGeo} castShadow>
          <meshStandardMaterial color="#F8FAFC" roughness={0.42} />
        </mesh>
        <mesh position={[0, 0, 0.029]}>
          <planeGeometry args={[0.44, 0.49]} />
          <meshStandardMaterial map={crestTexture} transparent alphaTest={0.35} roughness={0.32} />
        </mesh>
      </group>

      {/* Grand Projecting Entrance Portico Canopy, Fascia Strip & Decorative Columns */}
      <group position={[0, 0.32, 0.92]}>
        {/* Main Canopy Beam Deck */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[3.26, 0.2, 1.12]} />
          <meshStandardMaterial color="#F4F8FC" roughness={0.62} />
        </mesh>
        {/* Top Portico Drip Parapet Trim */}
        <mesh position={[0, 0.11, 0]}>
          <boxGeometry args={[3.32, 0.04, 1.18]} />
          <meshStandardMaterial color="#DCE6F0" roughness={0.65} />
        </mesh>
        {/* Warm Coffered Underside Soffit Panel */}
        <mesh position={[0, -0.102, 0]}>
          <boxGeometry args={[3.14, 0.015, 1.02]} />
          <meshStandardMaterial color="#C8BEA8" roughness={0.8} />
        </mesh>
        {/* Front Frieze Sign ("NATIONAL INSTITUTE OF TECHNOLOGY WARANGAL") */}
        <mesh position={[0, 0, 0.564]}>
          <planeGeometry args={[3.2, 0.18]} />
          <meshStandardMaterial map={porticoTexture} roughness={0.46} />
        </mesh>
      </group>

      {/* Outer Square Structural Portico Piers */}
      {[-1.52, 1.52].map((px) => (
        <mesh key={`pier-${px}`} position={[px, -0.16, 1.38]} castShadow receiveShadow>
          <boxGeometry args={[0.14, 0.86, 0.14]} />
          <meshStandardMaterial color="#E6EEF6" roughness={0.66} />
        </mesh>
      ))}

      {/* Inner 4 Slender Round White Columns With Dark Flared Capitals (Image 1) */}
      {[-1.08, -0.58, 0.58, 1.08].map((cx) => (
        <group key={`col-${cx}`} position={[cx, -0.16, 1.38]}>
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.052, 0.058, 0.84, 18]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.55} />
          </mesh>
          {/* Decorative Capital Neck Ring Beneath Soffit */}
          <mesh position={[0, 0.39, 0]}>
            <cylinderGeometry args={[0.088, 0.055, 0.06, 18]} />
            <meshStandardMaterial color="#334155" roughness={0.55} metalness={0.25} />
          </mesh>
          {/* Plinth Base Shoe */}
          <mesh position={[0, -0.4, 0]}>
            <boxGeometry args={[0.14, 0.04, 0.14]} />
            <meshStandardMaterial color="#CBD5E1" roughness={0.75} />
          </mesh>
        </group>
      ))}

      {/* Courtyard Framing Trees at Wing-Tower Corners (Never obscuring signage) */}
      <CourtyardTree position={[-1.78, -0.16, 0.52]} scale={0.92} />
      <CourtyardTree position={[1.82, -0.16, 0.5]} scale={0.88} />

      {/* Center Foreground Ceremonial Courtyard Mast & Stepped Pedestal (Slim chrome clearing portico sign) */}
      <group position={[0, -0.55, 1.56]}>
        <mesh position={[0, 0.035, 0]} castShadow>
          <boxGeometry args={[0.26, 0.07, 0.26]} />
          <meshStandardMaterial color="#94A3B8" roughness={0.75} />
        </mesh>
        <mesh position={[0, 0.085, 0]}>
          <boxGeometry args={[0.16, 0.05, 0.16]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.66, 0]}>
          <cylinderGeometry args={[0.0055, 0.0085, 1.15, 10]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.85} roughness={0.22} />
        </mesh>
      </group>

      {/* Rooftop Flag Mast & 24-Spoke Waving Tricolor Flag */}
      <mesh position={[0, 2.75, 0.04]}>
        <cylinderGeometry args={[0.015, 0.02, 1.65, 10]} />
        <meshStandardMaterial color="#94A3B8" metalness={0.85} roughness={0.25} />
      </mesh>
      <WavingFlag flagTex={flagTexture} />
    </group>
  );
}

export function HeroBuildingScene() {
  const { prefersReducedMotion } = useMotionPreferences();
  const [webglReady, setWebglReady] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const pointerRef = useRef({ x: 0, y: 0 });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    pointerRef.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointerRef.current.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
  };

  const canUseWebGL = !prefersReducedMotion && !contextLost;

  return (
    <div
      data-building-stage
      onPointerMove={handlePointerMove}
      onPointerLeave={() => {
        pointerRef.current = { x: 0, y: 0 };
      }}
      className="relative h-[340px] w-full sm:h-[470px] lg:h-[560px]"
    >
      {/* Reduced-Motion Fallback Architectural Visual (Zero Card Container) */}
      {!canUseWebGL && (
        <div
          aria-label="NIT Warangal Main Administrative Building"
          className="h-full w-full bg-contain bg-center bg-no-repeat"
          style={{
            backgroundImage: "url('/images/editorial/nitw-main-building.jpg')",
            WebkitMaskImage:
              "radial-gradient(ellipse 75% 75% at 50% 50%, #000 58%, transparent 100%)",
            maskImage:
              "radial-gradient(ellipse 75% 75% at 50% 50%, #000 58%, transparent 100%)",
          }}
        />
      )}

      {/* Open-Sky Cursor-Interactive 3D NIT Warangal Main Building (No Card Box) */}
      {canUseWebGL && (
        <div
          className="h-full w-full transition-opacity duration-700"
          style={{ opacity: webglReady ? 1 : 0 }}
        >
          <Canvas
            dpr={[1, 2]}
            shadows
            camera={{ position: DEFAULT_CAMERA_POS, fov: 32 }}
            gl={{
              antialias: true,
              alpha: true,
              powerPreference: "high-performance",
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.05,
            }}
            style={{ width: "100%", height: "100%", display: "block" }}
            onCreated={({ gl }) => {
              setWebglReady(true);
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
            <hemisphereLight args={["#EFF7FF", "#6B8E5E", 0.92]} />
            <ambientLight intensity={0.48} color="#F8FBFF" />
            <directionalLight
              position={[6.5, 9.5, 7.8]}
              intensity={1.75}
              color="#FFFDF7"
              castShadow
              shadow-mapSize={[2048, 2048]}
              shadow-bias={-0.0004}
            />
            <directionalLight position={[-5.5, 4.2, 4.5]} intensity={0.58} color="#CBE5FA" />
            <NitwMainBuildingMesh pointerRef={pointerRef} />
          </Canvas>
        </div>
      )}
    </div>
  );
}
