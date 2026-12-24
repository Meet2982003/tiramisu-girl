"use client";

import { useEffect, useRef } from "react";

const TOTAL_DURATION = 15.6;

interface Particle {
  xOffset: number;
  delay: number;
  speed: number;
  r: number;
  color: string;
  el?: SVGCircleElement;
}

const STEPS = [
  { end: 1.8, caption: "Setting down the ceramic plate & roasted coffee beans" },
  { end: 4.1, caption: "Placing the bottom ladyfinger layer & pouring espresso" },
  { end: 6.2, caption: "Spreading the first velvety mascarpone cream layer" },
  { end: 8.3, caption: "Adding the middle sponge layer & soaking with espresso" },
  { end: 10.6, caption: "Smoothing the lush top mascarpone layer" },
  { end: 13.2, caption: "Dusting fine dark cocoa powder & plate crumbs" },
  { end: 15.6, caption: "Finishing with fresh mint leaves & hazelnut" },
];

export interface TiramisuSceneProps {
  active?: boolean;
  paused?: boolean;
  loop?: boolean;
  replayKey?: number;
  onStepChange?: (caption: string, finished: boolean, stepIdx: number) => void;
}

export default function TiramisuScene({
  active = true,
  paused = false,
  loop = false,
  replayKey = 0,
  onStepChange,
}: TiramisuSceneProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const pausedRef = useRef(paused);
  const onStepChangeRef = useRef(onStepChange);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    onStepChangeRef.current = onStepChange;
  }, [onStepChange]);

  useEffect(() => {
    if (!active || !svgRef.current) return;
    const svg = svgRef.current;

    const q = (id: string) => svg.querySelector<SVGElement>(`#${id}`);

    const layerHalo = q("layer-halo");
    const layerPlate = q("layer-plate");
    const layerBeans = q("layer-beans");
    const layerCrumbs = q("layer-plate-crumbs");

    const clipBaseSponge = q("clip-rect-base-sponge");
    const soak1Pools = [0, 1, 2, 3, 4].map((i) => q(`soak-1-pool-${i}`));
    const clipCream1 = q("clip-rect-cream-1");
    const clipSponge2 = q("clip-rect-sponge-2");
    const soak2Pools = [0, 1, 2, 3, 4].map((i) => q(`soak-2-pool-${i}`));
    const clipCream2 = q("clip-rect-cream-2");
    const clipCocoa = q("clip-ellipse-cocoa");
    const espressoDrops = [0, 1, 2, 3, 4, 5].map((i) => q(`espresso-drop-${i}`));

    const garnishBerry = q("garnish-berry");
    const garnishLeaves = q("garnish-leaves");
    const garnishNut = q("garnish-nut");

    const toolBrush = q("tool-brush");
    const toolPiping = q("tool-piping");
    const toolSifter = q("tool-sifter");
    const sifterBody = q("sifter-body");
    const cocoaParticlesGroup = q("cocoa-particles");

    if (!cocoaParticlesGroup) return;

    cocoaParticlesGroup.innerHTML = "";
    const particles: Particle[] = [];
    for (let i = 0; i < 42; i++) {
      const p: Particle = {
        xOffset: ((i * 37) % 160) - 80,
        delay: (i % 10) * 0.08,
        speed: 0.7 + ((i * 13) % 10) * 0.06,
        r: 1.4 + (i % 3) * 0.7,
        color: i % 3 === 0 ? "#63250e" : "#8c3b1a",
      };
      const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      c.setAttribute("r", p.r.toFixed(1));
      c.setAttribute("fill", p.color);
      c.setAttribute("opacity", "0");
      p.el = c;
      cocoaParticlesGroup.appendChild(c);
      particles.push(p);
    }

    const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
    const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
    const easeInOutCubic = (t: number) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const easeOutBack = (t: number) => {
      const c1 = 1.70158;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    };
    const seg = (time: number, start: number, end: number) =>
      clamp01((time - start) / (end - start));

    const renderAt = (t: number) => {
      const pHalo = easeOutCubic(seg(t, 0.0, 1.0));
      layerHalo?.setAttribute("opacity", pHalo.toFixed(3));

      const pPlate = easeOutCubic(seg(t, 0.15, 1.15));
      layerPlate?.setAttribute("opacity", pPlate.toFixed(3));
      const plateY = (1 - pPlate) * 28;
      layerPlate?.setAttribute("transform", `translate(0, ${plateY.toFixed(2)})`);

      const pBeans = easeOutBack(seg(t, 1.05, 1.65));
      layerBeans?.setAttribute("opacity", clamp01(seg(t, 1.05, 1.3)).toFixed(3));
      const beanY = (1 - pBeans) * -22;
      layerBeans?.setAttribute("transform", `translate(0, ${beanY.toFixed(2)})`);

      const pSponge1 = easeInOutCubic(seg(t, 1.85, 2.75));
      clipBaseSponge?.setAttribute("width", (pSponge1 * 400).toFixed(1));

      const pSoak1 = seg(t, 2.85, 4.0);
      soak1Pools.forEach((pool, idx) => {
        const local = easeOutCubic(clamp01((pSoak1 - idx * 0.16) / 0.38));
        pool?.setAttribute("rx", (local * 95).toFixed(1));
        pool?.setAttribute("ry", (local * 52).toFixed(1));
      });

      const pCream1 = easeInOutCubic(seg(t, 4.2, 6.0));
      clipCream1?.setAttribute("width", (pCream1 * 400).toFixed(1));

      const pSponge2 = easeInOutCubic(seg(t, 6.25, 7.2));
      clipSponge2?.setAttribute("width", (pSponge2 * 400).toFixed(1));

      const pSoak2 = seg(t, 7.25, 8.2);
      soak2Pools.forEach((pool, idx) => {
        const local = easeOutCubic(clamp01((pSoak2 - idx * 0.16) / 0.38));
        pool?.setAttribute("rx", (local * 95).toFixed(1));
        pool?.setAttribute("ry", (local * 48).toFixed(1));
      });

      const pCream2 = easeInOutCubic(seg(t, 8.4, 10.4));
      clipCream2?.setAttribute("width", (pCream2 * 400).toFixed(1));

      const pCocoa = easeOutCubic(seg(t, 10.85, 13.0));
      clipCocoa?.setAttribute("rx", (pCocoa * 210).toFixed(1));
      clipCocoa?.setAttribute("ry", (pCocoa * 95).toFixed(1));

      const pCrumbs = easeOutCubic(seg(t, 11.4, 13.1));
      layerCrumbs?.setAttribute("opacity", pCrumbs.toFixed(3));

      const pLeaves = easeOutBack(seg(t, 13.25, 14.2));
      const opLeaves = clamp01(seg(t, 13.25, 13.55));
      const scaleLeaves = 0.5 + 0.5 * pLeaves;
      garnishLeaves?.setAttribute("opacity", opLeaves.toFixed(3));
      garnishLeaves?.setAttribute(
        "transform",
        `translate(292, ${(188 - (1 - pLeaves) * 26).toFixed(1)}) scale(${scaleLeaves.toFixed(3)})`
      );

      const pBerry = easeOutBack(seg(t, 13.9, 14.6));
      const opBerry = clamp01(seg(t, 13.9, 14.15));
      const scaleBerry = 0.4 + 0.6 * pBerry;
      garnishBerry?.setAttribute("opacity", opBerry.toFixed(3));
      garnishBerry?.setAttribute(
        "transform",
        `translate(346, ${(178 - (1 - pBerry) * 20).toFixed(1)}) scale(${scaleBerry.toFixed(3)})`
      );

      const pNut = easeOutBack(seg(t, 14.35, 15.2));
      const opNut = clamp01(seg(t, 14.35, 14.6));
      const scaleNut = 0.3 + 0.7 * pNut;
      garnishNut?.setAttribute("opacity", opNut.toFixed(3));
      garnishNut?.setAttribute(
        "transform",
        `translate(278, ${(212 - (1 - pNut) * 26).toFixed(1)}) scale(${scaleNut.toFixed(3)})`
      );

      // Gooseneck Espresso Kettle: eased sweep + natural pouring tilt + falling espresso drops
      if (t >= 2.8 && t <= 4.05) {
        const p = seg(t, 2.8, 4.05);
        const ep = easeInOutCubic(p);
        const fade = Math.min(seg(t, 2.8, 3.05), 1 - seg(t, 3.8, 4.05));
        const bx = 160 + ep * 270 + Math.sin(p * Math.PI * 3) * 14;
        const by = 290 + Math.sin(p * Math.PI) * 34 + Math.cos(p * Math.PI * 3) * 5;
        const tilt = -10 - Math.sin(p * Math.PI) * 18;
        toolBrush?.setAttribute("opacity", clamp01(fade).toFixed(3));
        toolBrush?.setAttribute(
          "transform",
          `translate(${bx.toFixed(1)}, ${by.toFixed(1)}) rotate(${tilt.toFixed(1)})`
        );
        espressoDrops.forEach((drop, idx) => {
          const dt = (p * 4.5 + idx * 0.17) % 1;
          const dx = -58 + dt * 10 + (idx % 2 === 0 ? -1.5 : 1.5);
          const dy = -28 + dt * 56;
          const dOp = dt < 0.85 ? fade * 0.95 : 0;
          drop?.setAttribute("cx", dx.toFixed(1));
          drop?.setAttribute("cy", dy.toFixed(1));
          drop?.setAttribute("opacity", dOp.toFixed(2));
        });
      } else if (t >= 7.2 && t <= 8.2) {
        const p = seg(t, 7.2, 8.2);
        const ep = easeInOutCubic(p);
        const fade = Math.min(seg(t, 7.2, 7.42), 1 - seg(t, 7.98, 8.2));
        const bx = 165 + ep * 265 + Math.sin(p * Math.PI * 3) * 12;
        const by = 232 + Math.sin(p * Math.PI) * 30 + Math.cos(p * Math.PI * 3) * 5;
        const tilt = -10 - Math.sin(p * Math.PI) * 18;
        toolBrush?.setAttribute("opacity", clamp01(fade).toFixed(3));
        toolBrush?.setAttribute(
          "transform",
          `translate(${bx.toFixed(1)}, ${by.toFixed(1)}) rotate(${tilt.toFixed(1)})`
        );
        espressoDrops.forEach((drop, idx) => {
          const dt = (p * 4.0 + idx * 0.17) % 1;
          const dx = -58 + dt * 10 + (idx % 2 === 0 ? -1.5 : 1.5);
          const dy = -28 + dt * 54;
          const dOp = dt < 0.85 ? fade * 0.95 : 0;
          drop?.setAttribute("cx", dx.toFixed(1));
          drop?.setAttribute("cy", dy.toFixed(1));
          drop?.setAttribute("opacity", dOp.toFixed(2));
        });
      } else {
        toolBrush?.setAttribute("opacity", "0");
      }

      // Offset Cream Spatula: eased S-curve spreading + natural wrist rock
      if (t >= 4.2 && t <= 6.05) {
        const p = seg(t, 4.2, 6.05);
        const ep = easeInOutCubic(p);
        const fade = Math.min(seg(t, 4.2, 4.45), 1 - seg(t, 5.8, 6.05));
        const px = 142 + ep * 315;
        const py = 278 + Math.sin(p * Math.PI) * 42 + Math.sin(p * Math.PI * 4) * 11;
        const rock = Math.sin(p * Math.PI * 4) * 7 - 4;
        toolPiping?.setAttribute("opacity", clamp01(fade).toFixed(3));
        toolPiping?.setAttribute(
          "transform",
          `translate(${px.toFixed(1)}, ${py.toFixed(1)}) rotate(${rock.toFixed(1)})`
        );
      } else if (t >= 8.4 && t <= 10.45) {
        const p = seg(t, 8.4, 10.45);
        const ep = easeInOutCubic(p);
        const fade = Math.min(seg(t, 8.4, 8.65), 1 - seg(t, 10.2, 10.45));
        const px = 142 + ep * 315;
        const py = 214 + Math.sin(p * Math.PI) * 38 + Math.sin(p * Math.PI * 4) * 11;
        const rock = Math.sin(p * Math.PI * 4) * 7 - 4;
        toolPiping?.setAttribute("opacity", clamp01(fade).toFixed(3));
        toolPiping?.setAttribute(
          "transform",
          `translate(${px.toFixed(1)}, ${py.toFixed(1)}) rotate(${rock.toFixed(1)})`
        );
      } else {
        toolPiping?.setAttribute("opacity", "0");
      }

      if (t >= 10.6 && t <= 13.15) {
        const p = seg(t, 10.6, 13.15);
        const fade = Math.min(seg(t, 10.6, 10.85), 1 - seg(t, 12.85, 13.15));
        const sx = 296 + Math.sin(p * Math.PI * 4) * 54;
        const sy = 104 + Math.sin(p * Math.PI * 14) * 3;
        toolSifter?.setAttribute("opacity", clamp01(fade).toFixed(3));
        sifterBody?.setAttribute("transform", `translate(${sx.toFixed(1)}, ${sy.toFixed(1)})`);

        particles.forEach((pt) => {
          const localT = (p * 2.4 + pt.delay) % 1;
          const px = sx + pt.xOffset * 0.45;
          const py = sy + 10 + localT * 115 * pt.speed;
          const pOp = localT < 0.85 ? fade * 0.88 : 0;
          pt.el?.setAttribute("cx", px.toFixed(1));
          pt.el?.setAttribute("cy", py.toFixed(1));
          pt.el?.setAttribute("opacity", pOp.toFixed(2));
        });
      } else {
        toolSifter?.setAttribute("opacity", "0");
      }
    };

    let currentTime = 0;
    let holdElapsed = 0;
    let lastTs: number | null = null;
    let rafId = 0;
    let lastCaption = "";
    let lastFinished = false;
    let lastStepIdx = -1;

    const notifyStep = (t: number) => {
      const finished = t >= TOTAL_DURATION;
      let caption = "Ready to serve";
      let stepIdx = STEPS.length - 1;
      if (!finished) {
        for (let i = 0; i < STEPS.length; i++) {
          if (t < STEPS[i].end || i === STEPS.length - 1) {
            caption = STEPS[i].caption;
            stepIdx = i;
            break;
          }
        }
      }
      if (caption !== lastCaption || finished !== lastFinished || stepIdx !== lastStepIdx) {
        lastCaption = caption;
        lastFinished = finished;
        lastStepIdx = stepIdx;
        onStepChangeRef.current?.(caption, finished, stepIdx);
      }
    };

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      renderAt(TOTAL_DURATION);
      notifyStep(TOTAL_DURATION);
      return;
    }

    renderAt(0);
    notifyStep(0);

    const tick = (ts: number) => {
      if (lastTs === null) lastTs = ts;
      const dt = Math.min(0.1, (ts - lastTs) / 1000);
      lastTs = ts;

      if (!pausedRef.current) {
        if (currentTime < TOTAL_DURATION) {
          currentTime = Math.min(TOTAL_DURATION, currentTime + dt * 0.65);
          renderAt(currentTime);
          notifyStep(currentTime);
        } else if (loop) {
          holdElapsed += dt;
          if (holdElapsed >= 3.0) {
            holdElapsed = 0;
            currentTime = 0;
            renderAt(0);
            notifyStep(0);
          }
        }
      }

      if (currentTime < TOTAL_DURATION || loop) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [active, loop, replayKey]);

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 600 600"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full block select-none"
      style={{ transform: "translateZ(0)" }}
    >
      <defs>
        <radialGradient id="haloGrad" cx="50%" cy="48%" r="52%">
          <stop offset="0%" stopColor="#e5b884" stopOpacity="0.88" />
          <stop offset="65%" stopColor="#e8c396" stopOpacity="0.62" />
          <stop offset="100%" stopColor="#f3dec2" stopOpacity="0" />
        </radialGradient>

        <linearGradient id="plateRimGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="55%" stopColor="#f5efe8" />
          <stop offset="100%" stopColor="#dfd5ca" />
        </linearGradient>

        <linearGradient id="plateInnerGrad" x1="15%" y1="10%" x2="85%" y2="90%">
          <stop offset="0%" stopColor="#ebe4dc" />
          <stop offset="45%" stopColor="#f8f4ee" />
          <stop offset="100%" stopColor="#e1d6ca" />
        </linearGradient>

        <linearGradient id="spongeLeftGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#e2a866" />
          <stop offset="55%" stopColor="#cc8643" />
          <stop offset="100%" stopColor="#8b4b23" />
        </linearGradient>

        <linearGradient id="spongeRightGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#d5914e" />
          <stop offset="60%" stopColor="#b56c33" />
          <stop offset="100%" stopColor="#763b1a" />
        </linearGradient>

        <linearGradient id="creamLeftGrad" x1="0%" y1="0%" x2="100%" y2="80%">
          <stop offset="0%" stopColor="#fffcf5" />
          <stop offset="65%" stopColor="#fdf4e3" />
          <stop offset="100%" stopColor="#f3e1c3" />
        </linearGradient>

        <linearGradient id="creamRightGrad" x1="0%" y1="0%" x2="100%" y2="60%">
          <stop offset="0%" stopColor="#f7ead2" />
          <stop offset="55%" stopColor="#eed8b7" />
          <stop offset="100%" stopColor="#e2c59f" />
        </linearGradient>

        <linearGradient id="cocoaTopGrad" x1="20%" y1="10%" x2="85%" y2="90%">
          <stop offset="0%" stopColor="#a24822" />
          <stop offset="45%" stopColor="#823415" />
          <stop offset="100%" stopColor="#5d220c" />
        </linearGradient>

        <radialGradient id="nutGrad" cx="38%" cy="32%" r="65%">
          <stop offset="0%" stopColor="#e5bfa2" />
          <stop offset="55%" stopColor="#c4916c" />
          <stop offset="100%" stopColor="#966444" />
        </radialGradient>

        <linearGradient id="leafLightGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#a8c15e" />
          <stop offset="100%" stopColor="#738f36" />
        </linearGradient>
        <linearGradient id="leafDarkGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#839c43" />
          <stop offset="100%" stopColor="#576d26" />
        </linearGradient>

        <linearGradient id="woodHandleGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#a86834" />
          <stop offset="35%" stopColor="#d89b60" />
          <stop offset="70%" stopColor="#b8763e" />
          <stop offset="100%" stopColor="#7d4820" />
        </linearGradient>
        <linearGradient id="rosewoodGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#5a2b18" />
          <stop offset="35%" stopColor="#8d492c" />
          <stop offset="75%" stopColor="#69331d" />
          <stop offset="100%" stopColor="#421d0e" />
        </linearGradient>
        <linearGradient id="steelGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f2f4f6" />
          <stop offset="35%" stopColor="#cfd5db" />
          <stop offset="65%" stopColor="#eef1f4" />
          <stop offset="100%" stopColor="#9aa2aa" />
        </linearGradient>
        <linearGradient id="bristleGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#d9b98b" />
          <stop offset="52%" stopColor="#a47449" />
          <stop offset="82%" stopColor="#5e3119" />
          <stop offset="100%" stopColor="#3c1b0c" />
        </linearGradient>
        <pattern id="meshPattern" width="5" height="5" patternUnits="userSpaceOnUse">
          <path d="M0,2.5 L5,2.5 M2.5,0 L2.5,5" stroke="#6f6a65" strokeWidth="0.8" opacity="0.7" />
        </pattern>

        <clipPath id="clip-base-sponge">
          <rect id="clip-rect-base-sponge" x="100" y="240" width="0" height="210" />
        </clipPath>
        <clipPath id="clip-espresso-soak-1">
          <ellipse id="soak-1-pool-0" cx="168" cy="316" rx="0" ry="0" />
          <ellipse id="soak-1-pool-1" cx="228" cy="348" rx="0" ry="0" />
          <ellipse id="soak-1-pool-2" cx="292" cy="356" rx="0" ry="0" />
          <ellipse id="soak-1-pool-3" cx="358" cy="342" rx="0" ry="0" />
          <ellipse id="soak-1-pool-4" cx="426" cy="318" rx="0" ry="0" />
        </clipPath>
        <clipPath id="clip-cream-1">
          <rect id="clip-rect-cream-1" x="100" y="215" width="0" height="195" />
        </clipPath>
        <clipPath id="clip-sponge-2">
          <rect id="clip-rect-sponge-2" x="100" y="190" width="0" height="180" />
        </clipPath>
        <clipPath id="clip-espresso-soak-2">
          <ellipse id="soak-2-pool-0" cx="168" cy="256" rx="0" ry="0" />
          <ellipse id="soak-2-pool-1" cx="228" cy="284" rx="0" ry="0" />
          <ellipse id="soak-2-pool-2" cx="292" cy="292" rx="0" ry="0" />
          <ellipse id="soak-2-pool-3" cx="358" cy="278" rx="0" ry="0" />
          <ellipse id="soak-2-pool-4" cx="426" cy="256" rx="0" ry="0" />
        </clipPath>
        <clipPath id="clip-cream-2">
          <rect id="clip-rect-cream-2" x="100" y="150" width="0" height="190" />
        </clipPath>
        <clipPath id="clip-cocoa-top">
          <ellipse id="clip-ellipse-cocoa" cx="298" cy="216" rx="0" ry="0" />
        </clipPath>

        <filter id="splatterFilter" x="-15%" y="-15%" width="130%" height="130%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="18" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id="powderFilter" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.18" numOctaves="2" seed="11" result="pNoise" />
          <feDisplacementMap in="SourceGraphic" in2="pNoise" scale="4.5" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>

      {/* 1. Watercolor Splash Halo behind Tiramisu */}
      <g id="layer-halo" opacity="0">
        <g filter="url(#splatterFilter)">
          <path
            d="M84,274 C52,256 48,216 74,196 C58,166 84,134 120,140 C130,100 172,82 208,104 C228,62 282,52 318,78 C354,54 408,68 430,106 C468,94 504,122 502,162 C534,174 550,212 524,244 C542,262 526,286 492,288 L118,288 C98,288 90,280 84,274 Z"
            fill="#e6be8a"
            opacity="0.72"
          />
          <path
            d="M128,266 C106,240 112,188 148,164 C168,124 226,96 286,104 C338,90 402,114 434,158 C472,174 494,218 474,258 Z"
            fill="#dfaf74"
            opacity="0.48"
          />
        </g>
        <g fill="#e3b67e" opacity="0.78">
          <ellipse cx="48" cy="224" rx="5.5" ry="3.8" transform="rotate(-18 48 224)" />
          <circle cx="62" cy="244" r="3.1" />
          <circle cx="38" cy="248" r="2.2" />
          <ellipse cx="70" cy="178" rx="4.2" ry="3.0" transform="rotate(24 70 178)" />
          <circle cx="88" cy="152" r="2.9" />
          <circle cx="108" cy="118" r="4.5" />
          <circle cx="144" cy="92" r="3.4" />
          <ellipse cx="174" cy="74" rx="4.6" ry="3.2" transform="rotate(-12 174 74)" />
          <circle cx="212" cy="68" r="2.8" />
          <circle cx="244" cy="60" r="4.2" />
          <circle cx="282" cy="54" r="2.6" />
          <circle cx="328" cy="58" r="3.7" />
          <circle cx="362" cy="48" r="3.1" />
          <ellipse cx="396" cy="70" rx="5.0" ry="3.5" transform="rotate(15 396 70)" />
          <circle cx="438" cy="82" r="3.4" />
          <circle cx="472" cy="104" r="4.8" />
          <circle cx="502" cy="124" r="3.4" />
          <ellipse cx="526" cy="162" rx="4.8" ry="3.4" transform="rotate(-22 526 162)" />
          <circle cx="546" cy="208" r="5.2" />
          <circle cx="556" cy="244" r="3.4" />
          <circle cx="564" cy="222" r="2.2" />
        </g>
      </g>

      {/* 2. Plate & Shadows */}
      <g id="layer-plate" opacity="0">
        <ellipse cx="316" cy="434" rx="228" ry="72" fill="#c77839" opacity="0.92" />
        <ellipse cx="296" cy="412" rx="242" ry="72" fill="#3a2319" />
        <path
          d="M29,336 C29,264 150,214 300,214 C450,214 571,264 571,336 C571,412 450,466 300,466 C150,466 29,412 29,336 Z"
          fill="url(#plateRimGrad)"
          stroke="#2e1b12"
          strokeWidth="2.6"
        />
        <path
          d="M52,334 C52,272 163,228 300,228 C437,228 548,272 548,334 C548,398 437,446 300,446 C163,446 52,398 52,334 Z"
          fill="url(#plateInnerGrad)"
          stroke="#cfc3b6"
          strokeWidth="1.4"
        />
        <ellipse cx="300" cy="342" rx="212" ry="78" fill="#e5dcd2" opacity="0.55" />
        <path
          d="M62,364 C96,416 196,448 308,448"
          fill="none"
          stroke="#ffffff"
          strokeWidth="3.5"
          strokeLinecap="round"
          opacity="0.7"
        />
        <path
          d="M532,304 C554,328 552,356 524,382"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity="0.65"
        />
      </g>

      {/* Coffee beans on left of plate */}
      <g id="layer-beans" opacity="0">
        <g transform="translate(96, 348) rotate(-22)">
          <ellipse cx="0" cy="0" rx="10" ry="14" fill="#593524" stroke="#2e1b12" strokeWidth="2.2" />
          <path d="M-2,-12 C2,-4 -2,4 1,12" fill="none" stroke="#2a160e" strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="-3.5" cy="-4" rx="2.5" ry="5" fill="#8b5d44" opacity="0.55" />
        </g>
        <g transform="translate(135, 375) rotate(72)">
          <ellipse cx="0" cy="0" rx="11.5" ry="16" fill="#633b28" stroke="#2e1b12" strokeWidth="2.2" />
          <path d="M-1,-14 C3,-5 -2,5 1,14" fill="none" stroke="#2a160e" strokeWidth="2.1" strokeLinecap="round" />
          <ellipse cx="-4" cy="-5" rx="3" ry="5.5" fill="#9a6a4e" opacity="0.55" />
        </g>
      </g>

      {/* Cocoa crumbs on plate */}
      <g id="layer-plate-crumbs" opacity="0">
        <path
          d="M124,334 C168,364 222,394 274,418 C286,423 298,421 312,415 C364,394 420,372 470,348 C482,343 494,347 492,356 C482,366 442,384 398,402 C356,419 316,435 292,442 C276,446 260,441 242,430 C196,403 152,374 118,348 C113,343 116,336 124,334 Z"
          fill="#7a3216"
          opacity="0.62"
          filter="url(#powderFilter)"
        />
        <g fill="#5e240e" opacity="0.88" filter="url(#powderFilter)">
          <circle cx="122" cy="345" r="2.6" /><circle cx="126" cy="349" r="1.5" /><circle cx="131" cy="347" r="2.1" />
          <circle cx="135" cy="353" r="2.8" /><circle cx="141" cy="355" r="1.4" /><circle cx="145" cy="359" r="2.3" />
          <circle cx="151" cy="362" r="1.8" /><circle cx="156" cy="366" r="2.6" /><circle cx="163" cy="369" r="1.5" />
          <circle cx="169" cy="374" r="2.4" /><circle cx="176" cy="378" r="1.9" /><circle cx="183" cy="383" r="2.7" />
          <circle cx="190" cy="386" r="1.5" /><circle cx="197" cy="392" r="2.3" /><circle cx="204" cy="396" r="1.8" />
          <circle cx="212" cy="401" r="2.6" /><circle cx="219" cy="406" r="1.6" /><circle cx="227" cy="411" r="2.5" />
          <circle cx="235" cy="417" r="1.9" /><circle cx="243" cy="422" r="2.8" /><circle cx="251" cy="427" r="1.7" />
          <circle cx="259" cy="432" r="2.5" /><circle cx="267" cy="436" r="2.1" /><circle cx="275" cy="439" r="2.7" />
          <circle cx="283" cy="441" r="2.2" /><circle cx="292" cy="440" r="2.6" /><circle cx="301" cy="437" r="1.9" />
          <circle cx="310" cy="434" r="2.5" /><circle cx="319" cy="430" r="1.8" /><circle cx="328" cy="426" r="2.7" />
          <circle cx="337" cy="422" r="1.6" /><circle cx="347" cy="418" r="2.4" /><circle cx="356" cy="414" r="1.9" />
          <circle cx="366" cy="410" r="2.6" /><circle cx="375" cy="406" r="1.5" /><circle cx="385" cy="402" r="2.5" />
          <circle cx="395" cy="398" r="1.8" /><circle cx="405" cy="394" r="2.7" /><circle cx="415" cy="390" r="1.6" />
          <circle cx="425" cy="386" r="2.4" /><circle cx="435" cy="382" r="1.9" /><circle cx="445" cy="378" r="2.6" />
          <circle cx="455" cy="374" r="1.7" /><circle cx="465" cy="369" r="2.8" /><circle cx="474" cy="365" r="1.9" />
          <circle cx="482" cy="360" r="2.5" /><circle cx="490" cy="355" r="2.1" /><circle cx="497" cy="349" r="2.4" />
        </g>
        <g fill="#7d3618" opacity="0.72">
          <circle cx="118" cy="351" r="1.4" /><circle cx="128" cy="357" r="1.8" /><circle cx="139" cy="362" r="1.3" />
          <circle cx="152" cy="371" r="1.7" /><circle cx="166" cy="379" r="1.4" /><circle cx="180" cy="389" r="1.9" />
          <circle cx="195" cy="398" r="1.3" /><circle cx="210" cy="409" r="1.8" /><circle cx="225" cy="419" r="1.5" />
          <circle cx="240" cy="430" r="1.9" /><circle cx="255" cy="439" r="1.4" /><circle cx="270" cy="444" r="1.8" />
          <circle cx="286" cy="446" r="1.6" /><circle cx="303" cy="443" r="1.8" /><circle cx="320" cy="436" r="1.4" />
          <circle cx="338" cy="429" r="1.9" /><circle cx="356" cy="421" r="1.5" /><circle cx="374" cy="413" r="1.8" />
          <circle cx="392" cy="406" r="1.4" /><circle cx="412" cy="398" r="1.9" /><circle cx="430" cy="390" r="1.5" />
          <circle cx="450" cy="382" r="1.8" /><circle cx="468" cy="375" r="1.6" /><circle cx="486" cy="366" r="1.9" />
          <circle cx="502" cy="357" r="1.5" /><circle cx="508" cy="351" r="1.3" /><circle cx="262" cy="446" r="1.2" />
          <circle cx="278" cy="448" r="1.3" /><circle cx="294" cy="447" r="1.2" /><circle cx="477" cy="372" r="1.3" />
        </g>
      </g>

      {/* Layer 1: Bottom Sponge */}
      <g id="layer-sponge-1" clipPath="url(#clip-base-sponge)">
        {/* Full 3D top surface of bottom sponge */}
        <path
          d="M126,300 C180,280 238,264 296,252 C356,264 416,282 472,306 C412,330 346,354 284,374 C232,350 176,322 126,300 Z"
          fill="#e7b272"
          stroke="#2e1b12"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        {/* Subtle ladyfinger biscuit grooves on top surface */}
        <path d="M182,282 L338,354 M234,268 L392,336 M280,256 L436,320" fill="none" stroke="#c88542" strokeWidth="1.5" strokeLinecap="round" opacity="0.45" />
        <path
          d="M126,300 C176,322 232,350 284,374 C346,354 412,330 472,306 C478,322 476,348 460,357 C418,376 362,398 314,416 C298,422 288,424 272,420 C226,400 176,372 134,344 C121,334 120,314 126,300 Z"
          fill="url(#spongeLeftGrad)"
        />
        <path
          d="M284,374 C346,354 412,330 472,306 C478,322 476,348 460,357 C418,376 362,398 314,416 C298,422 290,423 284,421 Z"
          fill="url(#spongeRightGrad)"
          opacity="0.65"
        />
        <path
          d="M126,300 C176,322 232,350 284,374 C346,354 412,330 472,306 C478,322 476,348 460,357 C418,376 362,398 314,416 C298,422 288,424 272,420 C226,400 176,372 134,344 C121,334 120,314 126,300 Z"
          fill="none"
          stroke="#2e1b12"
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
        <path d="M138,318 C178,339 224,364 270,388" fill="none" stroke="#a66430" strokeWidth="1.6" strokeLinecap="round" opacity="0.6" />
        <path d="M294,390 C348,370 408,348 462,326" fill="none" stroke="#8a4b21" strokeWidth="1.6" strokeLinecap="round" opacity="0.6" />
      </g>

      {/* Layer 1b: Espresso Soak */}
      <g id="layer-espresso-1" clipPath="url(#clip-espresso-soak-1)">
        {/* Espresso soak glaze across top surface */}
        <path
          d="M132,300 C184,282 238,266 296,254 C354,266 412,284 466,306 C408,329 344,352 284,371 C234,348 180,321 132,300 Z"
          fill="#5c2b16"
          opacity="0.48"
        />
        <path
          d="M124,321 C136,331 150,336 164,347 C178,358 194,362 210,374 C224,385 240,389 254,400 C266,409 275,410 284,409 C296,408 310,400 326,396 C344,391 360,380 378,375 C396,370 412,358 430,353 C448,348 462,339 475,332 C478,342 472,351 460,357 C418,376 362,398 314,416 C298,422 288,424 272,420 C226,400 176,372 134,344 C123,337 121,329 124,321 Z"
          fill="#4a2415"
          stroke="#2e1b12"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <path
          d="M132,336 C178,364 228,392 274,413 C284,417 294,416 306,411 C358,391 414,369 464,348"
          fill="none"
          stroke="#6c3822"
          strokeWidth="1.8"
          strokeLinecap="round"
          opacity="0.7"
        />
      </g>

      {/* Layer 2: Bottom Cream */}
      <g id="layer-cream-1" clipPath="url(#clip-cream-1)">
        {/* Full 3D top surface of bottom mascarpone cream */}
        <path
          d="M126,270 C180,250 238,235 296,224 C356,236 416,256 472,282 C414,302 348,322 284,344 C230,320 176,294 126,270 Z"
          fill="#fff9ee"
          stroke="#2e1b12"
          strokeWidth="2.0"
          strokeLinejoin="round"
        />
        <path d="M174,268 C222,288 260,308 286,318 C326,304 374,288 422,272" fill="none" stroke="#f0dfc4" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
        <path
          d="M126,306 C154,322 184,335 214,352 C240,366 264,380 284,390 C304,382 334,364 366,352 C404,338 442,326 473,314"
          fill="none"
          stroke="#7c421d"
          strokeWidth="3.2"
          strokeLinecap="round"
          opacity="0.26"
        />
        <path
          d="M126,270 C176,294 230,320 284,344 C348,322 414,302 472,282 C478,292 478,306 473,313 C460,320 444,320 428,328 C412,336 394,336 376,345 C358,354 338,358 320,368 C304,376 292,390 284,389 C275,390 267,380 258,372 C244,360 230,360 216,350 C200,339 184,337 168,327 C152,317 138,315 128,304 C120,295 120,280 126,270 Z"
          fill="url(#creamLeftGrad)"
        />
        <path
          d="M284,344 C348,322 414,302 472,282 C478,292 478,306 473,313 C460,320 444,320 428,328 C412,336 394,336 376,345 C358,354 338,358 320,368 C304,376 292,390 284,389 Z"
          fill="url(#creamRightGrad)"
          opacity="0.72"
        />
        <path
          d="M126,270 C176,294 230,320 284,344 C348,322 414,302 472,282 C478,292 478,306 473,313 C460,320 444,320 428,328 C412,336 394,336 376,345 C358,354 338,358 320,368 C304,376 292,390 284,389 C275,390 267,380 258,372 C244,360 230,360 216,350 C200,339 184,337 168,327 C152,317 138,315 128,304 C120,295 120,280 126,270 Z"
          fill="none"
          stroke="#2e1b12"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path d="M134,286 C178,306 226,330 274,352" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" opacity="0.75" />
      </g>

      {/* Layer 3: Middle Sponge */}
      <g id="layer-sponge-2" clipPath="url(#clip-sponge-2)">
        {/* Full 3D top surface of middle sponge */}
        <path
          d="M126,246 C180,226 238,211 296,200 C356,212 416,231 473,256 C412,276 348,297 284,318 C228,295 176,270 126,246 Z"
          fill="#e7b272"
          stroke="#2e1b12"
          strokeWidth="2.0"
          strokeLinejoin="round"
        />
        <path d="M182,228 L338,298 M234,214 L392,281 M280,204 L436,266" fill="none" stroke="#c88542" strokeWidth="1.5" strokeLinecap="round" opacity="0.45" />
        <path
          d="M126,246 C176,270 228,295 284,318 C348,297 412,276 473,256 C478,265 478,276 473,284 C459,291 436,300 412,308 C384,317 354,326 328,335 C308,341 295,351 284,350 C272,351 258,341 242,334 C222,326 198,313 176,302 C156,292 136,283 127,274 C122,267 122,254 126,246 Z"
          fill="url(#spongeLeftGrad)"
        />
        <path
          d="M284,318 C348,297 412,276 473,256 C478,265 478,276 473,284 C459,291 436,300 412,308 C384,317 354,326 328,335 C308,341 295,351 284,350 Z"
          fill="url(#spongeRightGrad)"
          opacity="0.68"
        />
        <path
          d="M126,246 C176,270 228,295 284,318 C348,297 412,276 473,256 C478,265 478,276 473,284 C459,291 436,300 412,308 C384,317 354,326 328,335 C308,341 295,351 284,350 C272,351 258,341 242,334 C222,326 198,313 176,302 C156,292 136,283 127,274 C122,267 122,254 126,246 Z"
          fill="none"
          stroke="#2e1b12"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      </g>

      {/* Layer 3b: Espresso streaks */}
      <g id="layer-espresso-2" clipPath="url(#clip-espresso-soak-2)">
        <path
          d="M132,246 C184,228 238,213 296,202 C354,214 412,232 467,256 C408,275 346,295 284,315 C232,293 180,268 132,246 Z"
          fill="#5c2b16"
          opacity="0.42"
        />
        <path
          d="M134,264 C162,278 192,292 224,307 C248,318 266,329 284,336 C324,324 370,308 412,294 C438,285 458,278 471,271"
          fill="none"
          stroke="#683116"
          strokeWidth="3.0"
          strokeLinecap="round"
          opacity="0.82"
        />
        <path d="M150,279 C180,294 218,311 258,330" fill="none" stroke="#4d220e" strokeWidth="2.1" strokeLinecap="round" opacity="0.65" />
      </g>

      {/* Layer 4: Top Cream */}
      <g id="layer-cream-2" clipPath="url(#clip-cream-2)">
        <path
          d="M126,244 C158,260 194,278 228,298 C252,312 268,326 284,330 C304,322 334,304 368,292 C406,278 442,266 474,252"
          fill="none"
          stroke="#7c421d"
          strokeWidth="3.4"
          strokeLinecap="round"
          opacity="0.26"
        />
        <path
          d="M290,165 C302,162 314,163 326,166 C376,176 424,188 462,200 C470,203 473,210 474,224 C475,238 476,246 473,252 C460,258 444,260 428,268 C410,276 392,276 374,286 C354,296 336,298 318,308 C302,316 292,328 284,328 C275,328 265,317 254,308 C240,296 224,294 208,284 C190,274 174,270 156,260 C142,252 131,250 126,242 C120,233 120,218 126,208 C124,204 126,201 132,200 C180,185 236,173 290,165 Z"
          fill="url(#creamLeftGrad)"
        />
        <path
          d="M290,165 C302,162 314,163 326,166 C376,176 424,188 462,200 C470,203 472,209 466,214 C412,235 352,254 294,269 C284,271 274,270 264,266 C216,247 170,228 130,212 C123,209 124,203 132,200 C180,185 236,173 290,165 Z"
          fill="#fffaf0"
        />
        <path
          d="M284,269 C346,251 410,230 468,207 C475,218 477,238 473,252 C460,258 444,260 428,268 C410,276 392,276 374,286 C354,296 336,298 318,308 C302,316 292,328 284,328 Z"
          fill="url(#creamRightGrad)"
          opacity="0.72"
        />
        <path
          d="M290,165 C302,162 314,163 326,166 C376,176 424,188 462,200 C470,203 473,210 474,224 C475,238 476,246 473,252 C460,258 444,260 428,268 C410,276 392,276 374,286 C354,296 336,298 318,308 C302,316 292,328 284,328 C275,328 265,317 254,308 C240,296 224,294 208,284 C190,274 174,270 156,260 C142,252 131,250 126,242 C120,233 120,218 126,208 C124,204 126,201 132,200 C180,185 236,173 290,165 Z"
          fill="none"
          stroke="#2e1b12"
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
        <path d="M135,232 C178,252 228,274 274,294" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.82" />
      </g>

      {/* Layer 5: Top Cocoa */}
      <g id="layer-cocoa-top" clipPath="url(#clip-cocoa-top)">
        <path
          d="M132,199 C182,184 238,172 290,164 C302,161 314,162 326,165 C376,175 426,188 462,199 C468,201 471,205 470,210"
          fill="none"
          stroke="#2e1b12"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        <path
          d="M290,165 C302,162 314,163 326,166 C376,176 426,189 462,200 C468,202 470,206 468,210 C458,212 448,213 438,219 C428,225 416,222 402,226 C388,230 374,238 358,243 C342,248 326,254 312,265 C300,274 292,284 283,286 C273,284 265,272 254,264 C240,254 224,250 208,242 C192,234 176,229 162,221 C152,216 144,218 136,216 C129,214 127,207 132,200 C182,185 238,173 290,165 Z"
          fill="url(#cocoaTopGrad)"
        />
        <path d="M168,202 C192,193 218,191 236,198 C248,203 238,214 218,216 C194,218 162,214 168,202 Z" fill="#b85a2c" opacity="0.22" />
        <path d="M332,192 C362,184 402,188 424,199 C436,205 422,216 396,216 C366,216 322,204 332,192 Z" fill="#b55628" opacity="0.22" />
        <path d="M214,228 C236,222 256,228 268,240 C276,248 258,256 240,250 C222,244 202,234 214,228 Z" fill="#5a200a" opacity="0.22" />

        <g fill="#7c3113" opacity="0.92" filter="url(#powderFilter)">
          <ellipse cx="135" cy="217" rx="3.4" ry="2.2" /><circle cx="141" cy="219" r="1.8" />
          <circle cx="163" cy="224" r="2.2" /><circle cx="169" cy="227" r="1.5" /><ellipse cx="176" cy="229" rx="2.6" ry="1.8" />
          <circle cx="194" cy="237" r="2.0" /><circle cx="201" cy="240" r="1.4" /><ellipse cx="209" cy="244" rx="2.8" ry="1.9" />
          <circle cx="228" cy="253" r="2.2" /><circle cx="236" cy="256" r="1.6" /><ellipse cx="246" cy="262" rx="3.0" ry="2.0" />
          <circle cx="264" cy="274" r="2.1" /><ellipse cx="272" cy="280" rx="3.2" ry="2.3" />
          <ellipse cx="283" cy="287" rx="3.6" ry="2.4" /><circle cx="291" cy="284" r="2.2" />
          <ellipse cx="299" cy="276" rx="2.9" ry="2.0" /><circle cx="315" cy="265" r="2.1" />
          <ellipse cx="334" cy="254" rx="3.1" ry="1.9" /><circle cx="342" cy="250" r="1.6" />
          <circle cx="358" cy="245" r="2.2" /><ellipse cx="376" cy="239" rx="2.8" ry="1.8" />
          <circle cx="399" cy="228" r="2.0" /><ellipse cx="422" cy="225" rx="3.1" ry="2.0" />
          <circle cx="436" cy="220" r="1.8" /><circle cx="452" cy="215" r="2.0" />
        </g>

        <g fill="#5b210b" opacity="0.72">
          <circle cx="148" cy="224" r="1.1" /><circle cx="182" cy="236" r="1.2" /><circle cx="218" cy="252" r="1.1" />
          <circle cx="256" cy="271" r="1.3" /><circle cx="278" cy="291" r="1.3" /><circle cx="288" cy="291" r="1.2" />
          <circle cx="306" cy="278" r="1.2" /><circle cx="348" cy="254" r="1.1" /><circle cx="388" cy="237" r="1.2" />
        </g>
        <g fill="#fff8ec" opacity="0.85">
          <circle cx="152" cy="215" r="1.5" /><circle cx="186" cy="228" r="1.3" /><circle cx="220" cy="242" r="1.5" />
          <circle cx="260" cy="262" r="1.3" /><circle cx="316" cy="256" r="1.4" /><circle cx="352" cy="240" r="1.3" />
          <circle cx="394" cy="223" r="1.5" /><circle cx="444" cy="212" r="1.4" />
        </g>
        <g fill="#541d09" opacity="0.55">
          <circle cx="195" cy="210" r="1.8" /><circle cx="225" cy="222" r="2.1" /><circle cx="255" cy="238" r="1.7" />
          <circle cx="285" cy="252" r="2.2" /><circle cx="315" cy="246" r="1.9" /><circle cx="348" cy="234" r="2.0" />
          <circle cx="385" cy="222" r="1.8" /><circle cx="418" cy="210" r="2.1" /><circle cx="275" cy="204" r="1.6" />
          <circle cx="322" cy="198" r="1.9" /><circle cx="242" cy="196" r="1.7" /><circle cx="356" cy="208" r="1.8" />
        </g>
      </g>

      {/* Layer 6: Garnish */}
      <g id="layer-garnish">
        <g id="garnish-berry" opacity="0" transform="translate(346, 178) scale(0.4)">
          <circle cx="0" cy="0" r="16" fill="#7c4228" stroke="#2e1b12" strokeWidth="2.1" />
          <circle cx="-4" cy="-5" r="4.5" fill="#a86342" opacity="0.65" />
        </g>

        <g id="garnish-leaves" opacity="0" transform="translate(292, 186) scale(0.5)">
          <path d="M-6,-10 C-30,-38 -46,-62 -56,-74 C-68,-46 -56,-14 -20,0 Z" fill="url(#leafDarkGrad)" stroke="#2e1b12" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M-18,-18 L-48,-60" fill="none" stroke="#485b1f" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M-10,-8 C-16,-44 0,-64 16,-70 C36,-52 34,-20 12,-4 Z" fill="url(#leafDarkGrad)" stroke="#2e1b12" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M2,-14 L15,-58" fill="none" stroke="#485b1f" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M10,-8 C30,-42 54,-58 76,-58 C78,-28 54,-2 18,8 Z" fill="url(#leafDarkGrad)" stroke="#2e1b12" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M18,-6 L64,-46" fill="none" stroke="#485b1f" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M-4,-2 C-8,-26 10,-42 26,-42 C32,-20 20,-2 2,6 Z" fill="url(#leafLightGrad)" stroke="#2e1b12" strokeWidth="2.0" strokeLinejoin="round" />
          <path d="M-4,-2 C-40,-22 -78,-10 -98,18 C-62,34 -24,26 -2,8 Z" fill="url(#leafLightGrad)" stroke="#2e1b12" strokeWidth="2.3" strokeLinejoin="round" />
          <path d="M-14,4 C-40,2 -64,5 -86,16" fill="none" stroke="#536b22" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M6,0 C44,-14 78,6 96,54 C54,66 18,48 4,14 Z" fill="url(#leafLightGrad)" stroke="#2e1b12" strokeWidth="2.3" strokeLinejoin="round" />
          <path d="M14,10 C42,18 64,32 84,48" fill="none" stroke="#536b22" strokeWidth="1.7" strokeLinecap="round" />
        </g>

        <g id="garnish-nut" opacity="0" transform="translate(278, 212) scale(0.3)">
          <ellipse cx="0" cy="0" rx="23" ry="20" fill="url(#nutGrad)" stroke="#2e1b12" strokeWidth="2.2" />
          <ellipse cx="-7" cy="-5" rx="6.0" ry="3.8" fill="#f0d4bd" opacity="0.58" />
          <ellipse cx="-1" cy="-6" rx="2.8" ry="3.5" fill="#70442a" opacity="0.78" />
        </g>
      </g>

      {/* Animated Tools: Gooseneck Espresso Kettle */}
      <g id="tool-brush" opacity="0">
        <g transform="translate(26, -34) rotate(-22)">
          {/* Kettle handle (right side) */}
          <path
            d="M28,-44 C46,-44 50,-16 32,-12"
            fill="none"
            stroke="#2e1b12"
            strokeWidth="6.5"
            strokeLinecap="round"
          />
          <path
            d="M28,-44 C46,-44 50,-16 32,-12"
            fill="none"
            stroke="url(#rosewoodGrad)"
            strokeWidth="3.2"
            strokeLinecap="round"
          />

          {/* Gooseneck spout (left side curving down to pour tip) */}
          <path
            d="M-24,-18 C-42,-16 -46,-36 -60,-34"
            fill="none"
            stroke="#2e1b12"
            strokeWidth="7.5"
            strokeLinecap="round"
          />
          <path
            d="M-24,-18 C-42,-16 -46,-36 -60,-34"
            fill="none"
            stroke="url(#steelGrad)"
            strokeWidth="4.2"
            strokeLinecap="round"
          />

          {/* Kettle body */}
          <path
            d="M-26,-8 L-20,-48 C-14,-52 14,-52 20,-48 L26,-8 C26,-2 -26,-2 -26,-8 Z"
            fill="url(#steelGrad)"
            stroke="#2e1b12"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Subtle metallic vertical highlight */}
          <path
            d="M-14,-44 L-17,-10"
            stroke="#ffffff"
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.7"
          />
          {/* Kettle lid & wood knob */}
          <ellipse cx="0" cy="-48" rx="19" ry="4.5" fill="url(#steelGrad)" stroke="#2e1b12" strokeWidth="1.9" />
          <circle cx="0" cy="-54" r="4.2" fill="url(#rosewoodGrad)" stroke="#2e1b12" strokeWidth="1.7" />

          {/* Pouring espresso stream & droplet from spout tip */}
          <path
            d="M-61,-33 C-65,-18 -62,0 -52,18"
            fill="none"
            stroke="#4a2415"
            strokeWidth="3.6"
            strokeLinecap="round"
          />
          <path
            d="M-61,-31 C-64,-18 -61,0 -53,16"
            fill="none"
            stroke="#7c4228"
            strokeWidth="1.3"
            strokeLinecap="round"
            opacity="0.75"
          />
          {/* Falling espresso droplets from spout tip */}
          <ellipse id="espresso-drop-0" cx="-58" cy="-20" rx="2.3" ry="3.8" fill="#4a2415" opacity="0" />
          <ellipse id="espresso-drop-1" cx="-56" cy="-10" rx="2.8" ry="4.4" fill="#3a1b0e" opacity="0" />
          <ellipse id="espresso-drop-2" cx="-54" cy="0" rx="2.2" ry="3.6" fill="#5c2b16" opacity="0" />
          <ellipse id="espresso-drop-3" cx="-52" cy="10" rx="2.6" ry="4.2" fill="#4a2415" opacity="0" />
          <ellipse id="espresso-drop-4" cx="-50" cy="18" rx="2.1" ry="3.4" fill="#3a1b0e" opacity="0" />
          <ellipse id="espresso-drop-5" cx="-49" cy="24" rx="2.5" ry="3.8" fill="#4a2415" opacity="0" />
        </g>
      </g>

      <g id="tool-piping" opacity="0">
        <g transform="translate(10, -8) rotate(-18)">
          <path d="M52,-112 C56,-116 64,-114 66,-108 C68,-102 64,-96 60,-92 L28,-54 L18,-62 Z" fill="url(#rosewoodGrad)" stroke="#2e1b12" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="54" cy="-98" r="2.2" fill="#e5b869" stroke="#2e1b12" strokeWidth="1" />
          <circle cx="40" cy="-81" r="2.2" fill="#e5b869" stroke="#2e1b12" strokeWidth="1" />
          <path d="M23,-58 L10,-40 L2,-20" fill="none" stroke="#2e1b12" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M23,-58 L10,-40 L2,-20" fill="none" stroke="url(#steelGrad)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M4,-22 L-48,4 C-54,7 -52,14 -45,13 L10,-12 C12,-14 10,-20 4,-22 Z" fill="url(#steelGrad)" stroke="#2e1b12" strokeWidth="1.9" strokeLinejoin="round" />
          <path d="M1,-17 L-42,4" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" opacity="0.8" />
          <path d="M-46,12 C-38,18 -24,17 -14,11 C-6,6 2,2 6,-6 C-4,-2 -18,4 -32,9 C-39,11 -44,12 -46,12 Z" fill="#fff9ee" stroke="#2e1b12" strokeWidth="1.6" strokeLinejoin="round" />
        </g>
      </g>

      <g id="tool-sifter" opacity="0">
        <g id="sifter-body">
          <path d="M36,-14 L96,-26" stroke="#2e1b12" strokeWidth="6.5" strokeLinecap="round" />
          <path d="M36,-14 L96,-26" stroke="url(#steelGrad)" strokeWidth="3.2" strokeLinecap="round" />
          <ellipse cx="99" cy="-27" rx="5.5" ry="4" transform="rotate(-11 99 -27)" fill="none" stroke="#2e1b12" strokeWidth="2" />
          <path d="M-36,-18 C-34,4 -18,14 0,14 C18,14 34,4 36,-18 Z" fill="#d8d2cb" stroke="#2e1b12" strokeWidth="2.1" strokeLinejoin="round" />
          <path d="M-35,-17 C-33,3 -17,13 0,13 C17,13 33,3 35,-17 Z" fill="url(#meshPattern)" opacity="0.85" />
          <ellipse cx="0" cy="-18" rx="37" ry="10" fill="url(#steelGrad)" stroke="#2e1b12" strokeWidth="2.1" />
          <ellipse cx="0" cy="-18" rx="31" ry="7.2" fill="#6b280e" />
          <path d="M-24,-18 C-14,-25 14,-25 24,-18 C12,-14 -12,-14 -24,-18 Z" fill="#8c3b1a" />
          <circle cx="-8" cy="-20" r="1.4" fill="#a84e24" />
          <circle cx="6" cy="-19" r="1.6" fill="#521c08" />
          <circle cx="14" cy="-18" r="1.2" fill="#a84e24" />
        </g>
        <g id="cocoa-particles" />
      </g>
    </svg>
  );
}
