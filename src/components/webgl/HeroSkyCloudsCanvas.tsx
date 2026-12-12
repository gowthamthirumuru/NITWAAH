"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useMotionPreferences } from "@/components/motion/MotionProvider";

interface HeroSkyCloudsCanvasProps {
  pointerPosRef: React.MutableRefObject<{ x: number; y: number; active: boolean }>;
}

const MAX_WISPS = 160;

const QUAD_VERTEX = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const SHARED_CLOUD_GLSL = `
  float hash(vec2 p) {
    p = fract(p * vec2(127.1, 311.7));
    p += dot(p, p + 34.45);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  const mat2 ROT = mat2(0.80, -0.60, 0.60, 0.80);

  float fbm(vec2 p) {
    float v = 0.0;
    float amp = 0.5;
    for (int i = 0; i < 5; i++) {
      v += amp * noise(p);
      p = ROT * p * 2.04 + vec2(1.7, 9.2);
      amp *= 0.5;
    }
    return v;
  }

  vec2 cloudDensityPair(vec2 p, vec2 sunStep, float t, float scale, float speed) {
    vec2 drift = vec2(-t * speed, t * speed * 0.08);
    vec2 sp = p * scale;
    vec2 q = vec2(
      fbm(sp + drift),
      fbm(sp + vec2(5.2, 1.3) + drift * 0.72)
    );
    vec2 baseCoord = sp + 1.15 * q + drift * 1.18;
    float d0 = fbm(baseCoord);
    float dSun = fbm(baseCoord + sunStep * scale);
    return vec2(d0, dSun);
  }
`;

/**
 * High-precision ping-pong wake simulation:
 * Smoothly blends damped cursor stroke segments,
 * advects cleanly downwind, and heals organically without 8-bit banding.
 */
const TRAIL_FRAGMENT = `
  precision highp float;

  varying vec2 vUv;

  uniform sampler2D tPrev;
  uniform vec2 uTexel;
  uniform float uAspect;
  uniform float uDt;
  uniform vec2 uPointer;
  uniform vec2 uPrevPointer;
  uniform float uPointerActive;
  uniform float uSmoothSpeed;

  float distToSegment(vec2 p, vec2 a, vec2 b, out vec2 closest) {
    vec2 ab = b - a;
    float lenSq = dot(ab, ab);
    float t = lenSq > 1e-6 ? clamp(dot(p - a, ab) / lenSq, 0.0, 1.0) : 0.0;
    closest = a + ab * t;
    return length(p - closest);
  }

  void main() {
    vec2 windShift = vec2(-uDt * 0.016, uDt * 0.002);
    vec2 srcUv = clamp(vUv - windShift, vec2(0.002), vec2(0.998));

    vec4 center = texture2D(tPrev, srcUv);
    vec4 left   = texture2D(tPrev, clamp(srcUv - vec2(uTexel.x * 1.15, 0.0), vec2(0.001), vec2(0.999)));
    vec4 right  = texture2D(tPrev, clamp(srcUv + vec2(uTexel.x * 1.15, 0.0), vec2(0.001), vec2(0.999)));
    vec4 down   = texture2D(tPrev, clamp(srcUv - vec2(0.0, uTexel.y * 1.15), vec2(0.001), vec2(0.999)));
    vec4 up     = texture2D(tPrev, clamp(srcUv + vec2(0.0, uTexel.y * 1.15), vec2(0.001), vec2(0.999)));

    vec4 diffused = mix(center, (left + right + down + up) * 0.25, clamp(uDt * 12.0, 0.0, 0.45));

    float clearVal = max(0.0, diffused.r * pow(0.38, uDt));
    vec2 pushVec = mix(vec2(0.5), diffused.gb, 1.0 - min(1.0, uDt * 2.2));

    if (uPointerActive > 0.01) {
      vec2 p = vec2(vUv.x * uAspect, vUv.y);
      vec2 a = vec2(uPrevPointer.x * uAspect, uPrevPointer.y);
      vec2 b = vec2(uPointer.x * uAspect, uPointer.y);

      vec2 closest = b;
      float d = distToSegment(p, a, b, closest);

      float radius = mix(0.088, 0.132, uSmoothSpeed);
      float targetClear = exp(-(d * d) / (radius * radius)) * mix(0.48, 0.96, uSmoothSpeed) * uPointerActive;

      if (targetClear > 0.002) {
        float blendIn = 1.0 - exp(-uDt * 24.0);
        clearVal = clamp(mix(clearVal, max(clearVal, targetClear), blendIn), 0.0, 1.0);

        vec2 outward = d > 1e-4 ? normalize(p - closest) : vec2(0.0, 1.0);
        vec2 sweepDir = length(b - a) > 1e-4 ? normalize(b - a) : vec2(0.0);
        vec2 pushDir = normalize(outward * 0.75 + sweepDir * 0.25 + vec2(1e-5));
        vec2 encodedPush = clamp(0.5 + pushDir * 0.48, vec2(0.02), vec2(0.98));

        pushVec = mix(pushVec, encodedPush, clamp(targetClear * blendIn * 1.3, 0.0, 1.0));
      }
    }

    gl_FragColor = vec4(clearVal, pushVec.x, pushVec.y, 1.0);
  }
`;

const SKY_FRAGMENT = `
  precision highp float;

  varying vec2 vUv;

  uniform vec2 uResolution;
  uniform float uTime;
  uniform sampler2D tWake;

  ${SHARED_CLOUD_GLSL}

  void main() {
    vec2 uv = gl_FragCoord.xy / uResolution.xy;
    float aspect = uResolution.x / max(1.0, uResolution.y);
    vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);
    float t = uTime;

    // Morning Cerulean Sky Dome & Sunlit Horizon (always steady, untouched in clear blue zones)
    vec3 zenithBlue = vec3(0.380, 0.647, 0.898);
    vec3 midAzure = vec3(0.624, 0.812, 0.965);
    vec3 horizonMist = vec3(0.922, 0.961, 0.996);
    vec3 sunCore = vec3(1.0, 0.976, 0.933);
    vec3 sunGoldHalo = vec3(1.0, 0.941, 0.863);

    float skyHeight = clamp(uv.y * 1.12, 0.0, 1.0);
    vec3 sky = mix(horizonMist, midAzure, smoothstep(0.0, 0.58, skyHeight));
    sky = mix(sky, zenithBlue, smoothstep(0.45, 1.0, skyHeight));

    vec2 sunPos = vec2(0.79, 0.84);
    float sunDist = length((uv - sunPos) * vec2(aspect, 1.0));
    float sunGlowWide = exp(-sunDist * 2.1) * 0.42;
    float sunGlowCore = exp(-sunDist * 6.5) * 0.58;
    sky = mix(sky, sunGoldHalo, sunGlowWide);
    sky = mix(sky, sunCore, sunGlowCore);

    // Layer 1: High-altitude cirrus left undisturbed so clear upper blue sky stays calm
    vec2 farDrift = vec2(-t * 0.022, t * 0.022 * 0.08);
    vec2 pFar = p * vec2(0.75, 1.45);
    vec2 qFar = vec2(fbm(pFar * 1.35 + farDrift), fbm(pFar * 1.35 + vec2(5.2, 1.3) + farDrift * 0.72));
    float dFar = fbm(pFar * 1.35 + 1.15 * qFar + farDrift * 1.18);
    float cirrus = smoothstep(0.51, 0.78, dFar) * smoothstep(0.18, 0.88, uv.y);
    sky = mix(sky, vec3(0.97, 0.985, 1.0), cirrus * 0.48);

    // Sample cursor clearing wake strictly for physical mid & lower cloud layers
    vec4 wake = texture2D(tWake, uv);
    float clearVal = wake.r;
    vec2 push = (wake.gb - 0.5) * 2.0;
    float wakeRim = smoothstep(0.06, 0.42, clearVal) * (1.0 - smoothstep(0.42, 0.96, clearVal));
    vec2 sunDir = normalize(vec2(0.55, 0.82));

    // Layer 2: Sculpted Sunlit Cumulus Billows
    vec2 pMid = (p - push * (0.12 * clearVal)) * vec2(1.05, 1.25) + vec2(0.2, 0.05);
    vec2 midPair = cloudDensityPair(pMid, sunDir * 0.032, t, 1.85, 0.042);
    float dMid = midPair.x;
    float dMidSun = midPair.y;

    float cumulusMask = smoothstep(0.46, 0.71, dMid) * smoothstep(0.05, 0.78, uv.y + 0.12);
    cumulusMask *= (1.0 - smoothstep(0.12, 0.88, clearVal) * 0.92);

    float lightEdge = clamp((dMid - dMidSun) * 4.5 + 0.48, 0.0, 1.0);
    vec3 cloudShadow = mix(vec3(0.74, 0.84, 0.94), vec3(0.84, 0.91, 0.97), smoothstep(0.0, 0.75, uv.y));
    vec3 cloudLit = mix(vec3(1.0), sunCore, sunGlowWide * 0.55);
    vec3 cumulusColor = mix(cloudShadow, cloudLit, smoothstep(0.18, 0.88, lightEdge));

    float rimSpark = smoothstep(0.62, 0.96, lightEdge) * cumulusMask;
    cumulusColor += vec3(0.065, 0.06, 0.045) * rimSpark;
    cumulusColor += vec3(0.07, 0.08, 0.1) * wakeRim * cumulusMask;

    sky = mix(sky, cumulusColor, cumulusMask * 0.88);

    // Layer 3: Foreground lower drifting mist
    vec2 pNear = (p - push * (0.18 * clearVal)) * vec2(0.9, 1.35) + vec2(-0.6, -0.24);
    vec2 nearPair = cloudDensityPair(pNear, sunDir * 0.038, t, 1.45, 0.068);
    float dNear = nearPair.x;
    float dNearSun = nearPair.y;

    float nearFade = smoothstep(0.85, 0.15, uv.y) * smoothstep(0.0, 0.32, uv.y);
    float nearMask = smoothstep(0.49, 0.75, dNear) * nearFade;
    nearMask *= (1.0 - smoothstep(0.08, 0.82, clearVal) * 0.96);

    float nearLit = clamp((dNear - dNearSun) * 3.8 + 0.55, 0.0, 1.0);
    vec3 nearColor = mix(vec3(0.86, 0.93, 0.99), vec3(1.0, 0.995, 0.985), nearLit);
    sky = mix(sky, nearColor, nearMask * 0.74);

    // Keep left headline cushion completely steady (never punch blue holes into clear sky!)
    float headlineVeil = (1.0 - smoothstep(0.15, 0.62, uv.x)) * (1.0 - smoothstep(0.78, 1.0, uv.y) * 0.4);
    sky = mix(sky, vec3(0.965, 0.984, 1.0), headlineVeil * 0.42);

    // Seamless blend at bottom horizon into pure #FFFFFF (Section 01 top edge)
    vec3 bottomHorizonWhite = vec3(1.0, 1.0, 1.0);
    float bottomBlend = smoothstep(0.16, 0.0, uv.y);
    vec3 finalColor = mix(sky, bottomHorizonWhite, bottomBlend);

    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

/**
 * Evaluates exact cloud presence at each wisp particle's birth coordinates and time
 * so dispersing wisps ONLY appear over genuine visible clouds—never in empty clear sky!
 */
const WISP_VERTEX = `
  attribute float aSize;
  attribute float aAlpha;
  attribute float aAngle;
  attribute vec2 aBirthUv;
  attribute float aBirthTime;

  varying float vAlpha;
  varying float vAngle;

  uniform float uPixelRatio;
  uniform float uAspect;

  ${SHARED_CLOUD_GLSL}

  void main() {
    vAngle = aAngle;

    vec2 p = vec2((aBirthUv.x - 0.5) * uAspect, aBirthUv.y - 0.5);
    vec2 pMid = p * vec2(1.05, 1.25) + vec2(0.2, 0.05);
    vec2 midPair = cloudDensityPair(pMid, vec2(0.0), aBirthTime, 1.85, 0.042);
    float cumulusMask = smoothstep(0.46, 0.71, midPair.x) * smoothstep(0.05, 0.78, aBirthUv.y + 0.12);

    vec2 pNear = p * vec2(0.9, 1.35) + vec2(-0.6, -0.24);
    vec2 nearPair = cloudDensityPair(pNear, vec2(0.0), aBirthTime, 1.45, 0.068);
    float nearFade = smoothstep(0.85, 0.15, aBirthUv.y) * smoothstep(0.0, 0.32, aBirthUv.y);
    float nearMask = smoothstep(0.49, 0.75, nearPair.x) * nearFade;

    float localCloud = clamp(cumulusMask * 0.95 + nearMask * 0.85, 0.0, 1.0);
    // Gate particle visibility cleanly: 0 in empty clear sky, full inside fluffy clouds
    float cloudGate = smoothstep(0.18, 0.52, localCloud);

    vAlpha = aAlpha * cloudGate;
    gl_Position = vec4(position.xy, 0.0, 1.0);
    gl_PointSize = aSize * uPixelRatio;
  }
`;

const WISP_FRAGMENT = `
  precision mediump float;

  uniform sampler2D tWisp;
  varying float vAlpha;
  varying float vAngle;

  void main() {
    if (vAlpha <= 0.005) discard;

    vec2 c = gl_PointCoord - 0.5;
    float cs = cos(vAngle);
    float sn = sin(vAngle);
    vec2 rotUv = vec2(c.x * cs - c.y * sn, c.x * sn + c.y * cs) + 0.5;

    vec4 tex = texture2D(tWisp, clamp(rotUv, 0.0, 1.0));
    float alpha = tex.a * vAlpha;
    if (alpha <= 0.005) discard;

    vec3 wispColor = mix(vec3(0.89, 0.95, 1.0), vec3(1.0, 0.996, 0.988), tex.r);
    gl_FragColor = vec4(wispColor, alpha);
  }
`;

const GLASS_FRAGMENT = `
  precision mediump float;

  varying vec2 vUv;

  uniform sampler2D tSky;
  uniform vec2 uViewport;
  uniform vec2 uGlassPointer;
  uniform vec4 uLensRect[4];
  uniform float uLensRadius[4];

  float sdRoundBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
  }

  vec2 gradRoundBox(vec2 p, vec2 b, float r) {
    float eps = 0.75;
    float dx = sdRoundBox(p + vec2(eps, 0.0), b, r) - sdRoundBox(p - vec2(eps, 0.0), b, r);
    float dy = sdRoundBox(p + vec2(0.0, eps), b, r) - sdRoundBox(p - vec2(0.0, eps), b, r);
    vec2 g = vec2(dx, dy);
    float len = length(g);
    return len > 0.0001 ? g / len : vec2(0.0);
  }

  vec3 sampleSkyPx(vec2 px) {
    vec2 uv = clamp(vec2(px.x / uViewport.x, 1.0 - px.y / uViewport.y), vec2(0.0015), vec2(0.9985));
    return texture2D(tSky, uv).rgb;
  }

  void main() {
    vec2 fragPx = vec2(vUv.x * uViewport.x, (1.0 - vUv.y) * uViewport.y);
    vec3 color = texture2D(tSky, vUv).rgb;
    vec2 sunDir = normalize(vec2(-0.62, -0.78) + (uGlassPointer - 0.5) * 0.25);

    for (int i = 0; i < 4; i++) {
      vec4 rect = uLensRect[i];
      if (rect.z <= 1.0 || rect.w <= 1.0) continue;

      vec2 p = fragPx - rect.xy;
      vec2 halfSize = rect.zw;
      float rad = min(uLensRadius[i], min(halfSize.x, halfSize.y));
      float d = sdRoundBox(p, halfSize, rad);

      if (d < 2.0) {
        float cov = 1.0 - smoothstep(-0.75, 0.75, d);
        vec2 grad = gradRoundBox(p, halfSize, rad);
        float rimDepth = max(0.0, -d);
        float shoulder = pow(1.0 - smoothstep(0.0, min(halfSize.y, 22.0), rimDepth), 1.5);

        float slope = 0.84 * shoulder;
        float tiltX = (uGlassPointer.x - 0.5) * 0.06;
        float tiltY = (uGlassPointer.y - 0.5) * 0.04;
        vec3 normal = normalize(vec3(
          -grad.x * slope + tiltX,
          -grad.y * slope + tiltY,
          sqrt(max(0.12, 1.0 - slope * slope))
        ));

        vec3 ray = refract(vec3(0.0, 0.0, -1.0), normal, 1.0 / 1.46);
        vec2 offsetPx = 32.0 * ray.xy / max(-ray.z, 0.2);

        vec2 refrPx = fragPx + offsetPx;
        vec2 dispPx = grad * (shoulder * 1.9);

        float r = sampleSkyPx(refrPx + dispPx).r;
        float g = sampleSkyPx(refrPx).g;
        float b = sampleSkyPx(refrPx - dispPx).b;
        vec3 refracted = vec3(r, g, b);

        float fresnel = pow(max(0.0, 1.0 - normal.z), 1.45);
        float sunCatch = 0.48 + 0.52 * max(0.0, dot(grad, sunDir));
        refracted = mix(refracted, vec3(1.0, 0.996, 0.988), clamp(fresnel * sunCatch * 0.52, 0.0, 0.58));

        color = mix(color, refracted, cov);
      }
    }

    gl_FragColor = vec4(color, 1.0);
  }
`;

function createCloudWispTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const lobes: Array<[number, number, number, number]> = [
      [64, 64, 48, 0.55],
      [44, 60, 34, 0.42],
      [82, 58, 36, 0.4],
      [58, 44, 30, 0.36],
      [70, 76, 32, 0.32],
    ];
    for (const [cx, cy, r, peak] of lobes) {
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      grad.addColorStop(0, `rgba(255, 255, 255, ${peak})`);
      grad.addColorStop(0.55, `rgba(240, 248, 255, ${peak * 0.42})`);
      grad.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function HeroSkyCloudsCanvas({ pointerPosRef }: HeroSkyCloudsCanvasProps) {
  const { prefersReducedMotion } = useMotionPreferences();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: false,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const activeRenderer = renderer;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.35);
    activeRenderer.setPixelRatio(dpr);
    activeRenderer.outputColorSpace = THREE.SRGBColorSpace;
    activeRenderer.autoClear = false;

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const gl = activeRenderer.getContext();
    const hasHalfFloatTarget =
      activeRenderer.capabilities.isWebGL2 &&
      Boolean(
        gl.getExtension("EXT_color_buffer_float") ||
          gl.getExtension("EXT_color_buffer_half_float")
      );

    const targetOpts: THREE.RenderTargetOptions = {
      type: hasHalfFloatTarget ? THREE.HalfFloatType : THREE.UnsignedByteType,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: false,
      stencilBuffer: false,
    };
    const simW = 288;
    const simH = 180;
    let rtA = new THREE.WebGLRenderTarget(simW, simH, targetOpts);
    let rtB = new THREE.WebGLRenderTarget(simW, simH, targetOpts);

    const neutralColor = new THREE.Color(0, 0.5, 0.5);
    activeRenderer.setClearColor(neutralColor, 1);
    activeRenderer.setRenderTarget(rtA);
    activeRenderer.clear();
    activeRenderer.setRenderTarget(rtB);
    activeRenderer.clear();
    activeRenderer.setRenderTarget(null);

    const trailScene = new THREE.Scene();
    const trailUniforms = {
      tPrev: { value: rtA.texture },
      uTexel: { value: new THREE.Vector2(1 / simW, 1 / simH) },
      uAspect: { value: 1.6 },
      uDt: { value: 0.016 },
      uPointer: { value: new THREE.Vector2(0.5, 0.5) },
      uPrevPointer: { value: new THREE.Vector2(0.5, 0.5) },
      uPointerActive: { value: 0 },
      uSmoothSpeed: { value: 0 },
    };

    const quadGeo = new THREE.PlaneGeometry(2, 2);
    const trailMat = new THREE.ShaderMaterial({
      vertexShader: QUAD_VERTEX,
      fragmentShader: TRAIL_FRAGMENT,
      uniforms: trailUniforms,
      depthWrite: false,
      depthTest: false,
    });
    trailScene.add(new THREE.Mesh(quadGeo, trailMat));

    const skyUniforms = {
      uResolution: { value: new THREE.Vector2(1, 1) },
      uTime: { value: 12.5 },
      tWake: { value: rtA.texture },
    };
    const skyMat = new THREE.ShaderMaterial({
      vertexShader: QUAD_VERTEX,
      fragmentShader: SKY_FRAGMENT,
      uniforms: skyUniforms,
      depthWrite: false,
      depthTest: false,
    });
    scene.add(new THREE.Mesh(quadGeo, skyMat));

    // Cloud-density-gated dispersing wispy mist particle pool
    const wispTex = createCloudWispTexture();
    const positions = new Float32Array(MAX_WISPS * 3);
    const sizes = new Float32Array(MAX_WISPS);
    const alphas = new Float32Array(MAX_WISPS);
    const angles = new Float32Array(MAX_WISPS);
    const birthUvs = new Float32Array(MAX_WISPS * 2);
    const birthTimes = new Float32Array(MAX_WISPS);

    const wispVelX = new Float32Array(MAX_WISPS);
    const wispVelY = new Float32Array(MAX_WISPS);
    const wispAge = new Float32Array(MAX_WISPS);
    const wispLife = new Float32Array(MAX_WISPS);
    const wispBaseSize = new Float32Array(MAX_WISPS);
    const wispMaxAlpha = new Float32Array(MAX_WISPS);
    let nextWisp = 0;

    const wispGeo = new THREE.BufferGeometry();
    const posAttr = new THREE.BufferAttribute(positions, 3);
    const sizeAttr = new THREE.BufferAttribute(sizes, 1);
    const alphaAttr = new THREE.BufferAttribute(alphas, 1);
    const angleAttr = new THREE.BufferAttribute(angles, 1);
    const birthUvAttr = new THREE.BufferAttribute(birthUvs, 2);
    const birthTimeAttr = new THREE.BufferAttribute(birthTimes, 1);
    posAttr.setUsage(THREE.DynamicDrawUsage);
    sizeAttr.setUsage(THREE.DynamicDrawUsage);
    alphaAttr.setUsage(THREE.DynamicDrawUsage);
    angleAttr.setUsage(THREE.DynamicDrawUsage);
    birthUvAttr.setUsage(THREE.DynamicDrawUsage);
    birthTimeAttr.setUsage(THREE.DynamicDrawUsage);
    wispGeo.setAttribute("position", posAttr);
    wispGeo.setAttribute("aSize", sizeAttr);
    wispGeo.setAttribute("aAlpha", alphaAttr);
    wispGeo.setAttribute("aAngle", angleAttr);
    wispGeo.setAttribute("aBirthUv", birthUvAttr);
    wispGeo.setAttribute("aBirthTime", birthTimeAttr);

    const wispUniforms = {
      tWisp: { value: wispTex },
      uPixelRatio: { value: dpr },
      uAspect: { value: 1.6 },
    };
    const wispMat = new THREE.ShaderMaterial({
      vertexShader: WISP_VERTEX,
      fragmentShader: WISP_FRAGMENT,
      uniforms: wispUniforms,
      transparent: true,
      depthWrite: false,
      depthTest: false,
    });
    const wispPoints = new THREE.Points(wispGeo, wispMat);
    scene.add(wispPoints);

    // Offscreen linear cloud framebuffer + final Liquid Glass optical refraction composite
    const skyRt = new THREE.WebGLRenderTarget(1, 1, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: false,
      stencilBuffer: false,
    });
    const glassScene = new THREE.Scene();
    const lensRects = [
      new THREE.Vector4(0, 0, 0, 0),
      new THREE.Vector4(0, 0, 0, 0),
      new THREE.Vector4(0, 0, 0, 0),
      new THREE.Vector4(0, 0, 0, 0),
    ];
    const lensRadii = [18, 14, 14, 24];
    const glassUniforms = {
      tSky: { value: skyRt.texture },
      uViewport: { value: new THREE.Vector2(1440, 900) },
      uGlassPointer: { value: new THREE.Vector2(0.5, 0.5) },
      uLensRect: { value: lensRects },
      uLensRadius: { value: lensRadii },
    };
    const glassMat = new THREE.ShaderMaterial({
      vertexShader: QUAD_VERTEX,
      fragmentShader: GLASS_FRAGMENT,
      uniforms: glassUniforms,
      depthWrite: false,
      depthTest: false,
    });
    glassScene.add(new THREE.Mesh(quadGeo, glassMat));

    const lensSelectors = [
      '[data-liquid-glass="navbar"]',
      '[data-liquid-glass="cta-primary"]',
      '[data-liquid-glass="cta-secondary"]',
      '[data-liquid-glass="book-pill"]',
    ];
    const lensEls: Array<Element | null> = [null, null, null, null];

    const syncLensRects = () => {
      const cRect = canvas.getBoundingClientRect();
      if (cRect.width < 1 || cRect.height < 1) return;

      for (let i = 0; i < lensSelectors.length; i += 1) {
        let el = lensEls[i];
        if (!el || !el.isConnected) {
          el = document.querySelector(lensSelectors[i]);
          lensEls[i] = el;
        }
        if (!el || el.getAttribute("data-glass-active") === "false") {
          lensRects[i].set(0, 0, 0, 0);
          continue;
        }
        const r = el.getBoundingClientRect();
        if (r.width < 2 || r.height < 2) {
          lensRects[i].set(0, 0, 0, 0);
          continue;
        }
        const hw = r.width * 0.5;
        const hh = r.height * 0.5;
        const cx = r.left - cRect.left + hw;
        const cy = r.top - cRect.top + hh;
        lensRects[i].set(cx, cy, hw, hh);
        const rawRadius = el.getAttribute("data-glass-radius");
        const parsedRadius = rawRadius ? Number(rawRadius) : hh;
        lensRadii[i] = Number.isFinite(parsedRadius) ? parsedRadius : hh;
      }
    };

    let viewW = 1440;
    let viewH = 900;

    const resize = () => {
      const parent = canvas.parentElement;
      viewW = Math.max(1, parent ? parent.clientWidth : window.innerWidth);
      viewH = Math.max(1, parent ? parent.clientHeight : window.innerHeight);
      const currDpr = Math.min(window.devicePixelRatio || 1, 1.35);
      activeRenderer.setPixelRatio(currDpr);
      activeRenderer.setSize(viewW, viewH, false);
      const rtW = Math.max(1, Math.round(viewW * currDpr));
      const rtH = Math.max(1, Math.round(viewH * currDpr));
      skyRt.setSize(rtW, rtH);
      skyUniforms.uResolution.value.set(rtW, rtH);
      glassUniforms.uViewport.value.set(viewW, viewH);
      trailUniforms.uAspect.value = viewW / viewH;
      wispUniforms.uPixelRatio.value = currDpr;
      wispUniforms.uAspect.value = viewW / viewH;
      syncLensRects();
    };

    resize();

    let rafId = 0;
    let isVisible = true;
    let lastTime = performance.now();
    let seedIdx = 0;
    let accumMovePx = 0;

    let brushX = pointerPosRef.current.x;
    let brushY = 1.0 - pointerPosRef.current.y;
    let prevBrushX = brushX;
    let prevBrushY = brushY;
    let brushPresence = 0;
    let smoothSpeed = 0;
    let wasActive = false;

    const spawnSingleWisp = (
      uvX: number,
      uvY: number,
      dirX: number,
      dirY: number,
      currentShaderTime: number
    ) => {
      const perpX = -dirY;
      const perpY = dirX;
      const idx = nextWisp;
      nextWisp = (nextWisp + 1) % MAX_WISPS;
      seedIdx += 1;

      const s1 = Math.sin(seedIdx * 12.9898) * 43758.5453;
      const r1 = s1 - Math.floor(s1);
      const s2 = Math.sin(seedIdx * 78.233 + 1.7) * 43758.5453;
      const r2 = s2 - Math.floor(s2);
      const side = seedIdx % 2 === 0 ? 1 : -1;

      positions[idx * 3] = uvX * 2 - 1 + perpX * side * (0.015 + r1 * 0.042);
      positions[idx * 3 + 1] = uvY * 2 - 1 + perpY * side * (0.015 + r1 * 0.042);
      positions[idx * 3 + 2] = 0;

      birthUvs[idx * 2] = uvX;
      birthUvs[idx * 2 + 1] = uvY;
      birthTimes[idx] = currentShaderTime;

      const pushSpeed = 0.14 + r2 * 0.22;
      wispVelX[idx] = perpX * side * pushSpeed + dirX * 0.05 - 0.025;
      wispVelY[idx] = perpY * side * pushSpeed + dirY * 0.05 + 0.035;
      wispAge[idx] = 0;
      wispLife[idx] = 0.9 + r1 * 0.55;
      wispBaseSize[idx] = 36 + r2 * 40;
      wispMaxAlpha[idx] = 0.28 + r1 * 0.16;
      angles[idx] = r2 * Math.PI * 2;
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    observer.observe(canvas);

    const renderFrameWithGlass = () => {
      syncLensRects();
      activeRenderer.setRenderTarget(skyRt);
      activeRenderer.render(scene, camera);
      activeRenderer.setRenderTarget(null);
      activeRenderer.render(glassScene, camera);
    };

    const handleResize = () => {
      resize();
      if (prefersReducedMotion) {
        renderFrameWithGlass();
      }
    };
    window.addEventListener("resize", handleResize);

    if (prefersReducedMotion) {
      renderFrameWithGlass();
    } else {
      const tick = (now: number) => {
        rafId = requestAnimationFrame(tick);
        if (!isVisible) {
          lastTime = now;
          return;
        }

        const dt = Math.min(0.035, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;
        skyUniforms.uTime.value += dt;

        const target = pointerPosRef.current;
        const targetUvX = target.x;
        const targetUvY = 1.0 - target.y;

        if (target.active && !wasActive) {
          brushX = targetUvX;
          brushY = targetUvY;
          prevBrushX = targetUvX;
          prevBrushY = targetUvY;
          accumMovePx = 0;
        }
        wasActive = target.active;

        const brushLerp = 1 - Math.exp(-26.0 * dt);
        brushX += (targetUvX - brushX) * brushLerp;
        brushY += (targetUvY - brushY) * brushLerp;

        const presenceLerp = 1 - Math.exp(-(target.active ? 14.0 : 8.0) * dt);
        brushPresence += ((target.active ? 1.0 : 0.0) - brushPresence) * presenceLerp;

        const dxUv = brushX - prevBrushX;
        const dyUv = brushY - prevBrushY;
        const aspect = viewW / Math.max(1, viewH);
        const speedWorld = Math.hypot(dxUv * aspect, dyUv) / dt;
        const targetSpeedNorm = Math.min(1, speedWorld * 0.72);
        smoothSpeed += (targetSpeedNorm - smoothSpeed) * (1 - Math.exp(-10.0 * dt));

        if (target.active) {
          const distPx = Math.hypot(dxUv * viewW, dyUv * viewH);
          accumMovePx += distPx;
          if (accumMovePx >= 11 && distPx > 0.5) {
            const count = Math.min(6, Math.floor(accumMovePx / 11));
            const dirX = dxUv / (Math.hypot(dxUv, dyUv) || 1);
            const dirY = dyUv / (Math.hypot(dxUv, dyUv) || 1);
            for (let s = 1; s <= count; s += 1) {
              const frac = s / (count + 1);
              spawnSingleWisp(
                prevBrushX + dxUv * frac,
                prevBrushY + dyUv * frac,
                dirX,
                dirY,
                skyUniforms.uTime.value
              );
            }
            accumMovePx = 0;
          }
        }

        trailUniforms.tPrev.value = rtA.texture;
        trailUniforms.uDt.value = dt;
        trailUniforms.uPrevPointer.value.set(prevBrushX, prevBrushY);
        trailUniforms.uPointer.value.set(brushX, brushY);
        trailUniforms.uPointerActive.value = brushPresence;
        trailUniforms.uSmoothSpeed.value = smoothSpeed;

        activeRenderer.setRenderTarget(rtB);
        activeRenderer.render(trailScene, camera);
        activeRenderer.setRenderTarget(null);

        const swap = rtA;
        rtA = rtB;
        rtB = swap;

        prevBrushX = brushX;
        prevBrushY = brushY;

        let anyAlive = false;
        for (let i = 0; i < MAX_WISPS; i += 1) {
          const life = wispLife[i];
          if (life <= 0 || wispAge[i] >= life) {
            alphas[i] = 0;
            continue;
          }
          anyAlive = true;
          wispAge[i] += dt;
          const prog = Math.min(1, wispAge[i] / life);

          const drag = Math.exp(-1.65 * dt);
          wispVelX[i] *= drag;
          wispVelY[i] *= drag;

          positions[i * 3] += wispVelX[i] * dt;
          positions[i * 3 + 1] += wispVelY[i] * dt;

          const env = Math.sin(prog * Math.PI);
          alphas[i] = wispMaxAlpha[i] * env * (1.0 - prog * 0.45);
          sizes[i] = wispBaseSize[i] * (0.75 + prog * 1.45);
          angles[i] += dt * 0.25;
        }

        if (anyAlive) {
          posAttr.needsUpdate = true;
          sizeAttr.needsUpdate = true;
          alphaAttr.needsUpdate = true;
          angleAttr.needsUpdate = true;
          birthUvAttr.needsUpdate = true;
          birthTimeAttr.needsUpdate = true;
        }

        skyUniforms.tWake.value = rtA.texture;
        glassUniforms.uGlassPointer.value.set(brushX, 1.0 - brushY);
        renderFrameWithGlass();
      };

      rafId = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("resize", handleResize);
      rtA.dispose();
      rtB.dispose();
      skyRt.dispose();
      wispTex.dispose();
      wispGeo.dispose();
      wispMat.dispose();
      quadGeo.dispose();
      trailMat.dispose();
      skyMat.dispose();
      glassMat.dispose();
      activeRenderer.dispose();
    };
  }, [prefersReducedMotion, pointerPosRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 h-full w-full"
    />
  );
}
