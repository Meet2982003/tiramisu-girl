"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

interface MenuItem {
  code: string;
  name: string;
  meta: string;
  note: string;
  topColor: string;
  creamColor: string;
  baseColor: string;
}

const MENU_ITEMS: MenuItem[] = [
  {
    code: "01",
    name: "Classic",
    meta: "₹120 • 130 g",
    note: "Dark cocoa & mascarpone",
    topColor: "#8C3B1A",
    creamColor: "#FAF3E8",
    baseColor: "#2E1B12",
  },
  {
    code: "02",
    name: "Chocolate",
    meta: "Square box",
    note: "Dark ganache & cocoa cream",
    topColor: "#2E1B12",
    creamColor: "#D9C3B0",
    baseColor: "#2E1B12",
  },
  {
    code: "03",
    name: "Oreo",
    meta: "Square box",
    note: "Crushed cocoa biscuits",
    topColor: "#2E1B12",
    creamColor: "#FAF3E8",
    baseColor: "#5C3522",
  },
  {
    code: "04",
    name: "Strawberry",
    meta: "Square box",
    note: "Fresh berry compote",
    topColor: "#9E3B33",
    creamColor: "#FAF3E8",
    baseColor: "#8C583A",
  },
  {
    code: "05",
    name: "Blueberry",
    meta: "Square box",
    note: "Wild blueberry swirl",
    topColor: "#4A3E5C",
    creamColor: "#FAF3E8",
    baseColor: "#7A4C32",
  },
  {
    code: "06",
    name: "Biscoff",
    meta: "Square box",
    note: "Caramelised biscuit cream",
    topColor: "#B36A33",
    creamColor: "#F5E6D0",
    baseColor: "#4A2717",
  },
  {
    code: "07",
    name: "Cheesecakes",
    meta: "Square box",
    note: "Creamy chilled square",
    topColor: "#FAF3E8",
    creamColor: "#F2E2CC",
    baseColor: "#8C3B1A",
  },
];

const N = MENU_ITEMS.length;
const INACTIVITY_RESUME_MS = 60_000; // 1 minute

export default function MenuSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const posRef = useRef({ value: 0 });
  const tweenRef = useRef<gsap.core.Tween | null>(null);
  const autoTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pausedRef = useRef(false);
  const inViewRef = useRef(true);

  const [isUserPaused, setIsUserPaused] = useState(false);

  const layoutCards = useCallback((pos: number) => {
    const w = typeof window !== "undefined" ? window.innerWidth : 1280;
    const isMobile = w < 640;
    const step1 = isMobile ? w * 0.34 : Math.max(245, w * 0.2);
    const step2 = isMobile ? w * 0.58 : Math.max(430, w * 0.34);
    const step3 = isMobile ? w * 0.76 : Math.max(580, w * 0.445);

    cardRefs.current.forEach((el, i) => {
      if (!el) return;
      let d = (((i - pos) % N) + N) % N;
      if (d > N / 2) d -= N;

      const absD = Math.abs(d);
      const sign = d < 0 ? -1 : 1;

      let x = 0;
      if (absD <= 1) x = sign * (absD * step1);
      else if (absD <= 2) x = sign * (step1 + (absD - 1) * (step2 - step1));
      else x = sign * (step2 + (absD - 2) * (step3 - step2));

      const scale = Math.max(0.28, 1 - absD * 0.23);

      let opacity = 1;
      if (absD <= 3) {
        opacity = 1 - absD * 0.25;
      } else {
        opacity = Math.max(0, 0.25 * (1 - (absD - 3) / 0.35));
      }

      const zIndex = Math.round(100 - absD * 20);

      // Smooth 60fps color interpolation as a card enters/leaves the center (no React re-render)
      const focus = Math.max(0, Math.min(1, 1 - absD / 0.85));
      const backgroundColor = gsap.utils.interpolate("#FAF3E8", "#2E1B12", focus);
      const color = gsap.utils.interpolate("#2E1B12", "#FAF3E8", focus);
      const borderColor = gsap.utils.interpolate("rgba(46,27,18,0.3)", "#8C3B1A", focus);

      gsap.set(el, {
        x,
        scale,
        opacity,
        zIndex,
        backgroundColor,
        color,
        borderColor,
        force3D: true,
      });
    });
  }, []);

  const rotateTo = useCallback(
    (targetPos: number, duration = 0.9) => {
      tweenRef.current?.kill();

      if (
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        posRef.current.value = targetPos;
        layoutCards(targetPos);
        return;
      }

      tweenRef.current = gsap.to(posRef.current, {
        value: targetPos,
        duration,
        ease: "power2.inOut",
        onUpdate: () => layoutCards(posRef.current.value),
      });
    },
    [layoutCards]
  );

  const startAutoRotation = useCallback(() => {
    if (autoTimerRef.current) clearInterval(autoTimerRef.current);
    pausedRef.current = false;
    setIsUserPaused(false);

    autoTimerRef.current = setInterval(() => {
      if (!pausedRef.current && inViewRef.current && !document.hidden) {
        rotateTo(Math.round(posRef.current.value) + 1, 1.0);
      }
    }, 3000);
  }, [rotateTo]);

  const pauseWithInactivityResume = useCallback(() => {
    pausedRef.current = true;
    setIsUserPaused(true);

    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(() => {
      startAutoRotation();
    }, INACTIVITY_RESUME_MS);
  }, [startAutoRotation]);

  useEffect(() => {
    layoutCards(0);

    const onResize = () => layoutCards(posRef.current.value);
    window.addEventListener("resize", onResize);

    const observer =
      typeof IntersectionObserver !== "undefined" && sectionRef.current
        ? new IntersectionObserver(
            ([entry]) => {
              inViewRef.current = entry.isIntersecting;
            },
            { threshold: 0.15 }
          )
        : null;
    if (observer && sectionRef.current) observer.observe(sectionRef.current);

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let ctx: gsap.Context | null = null;

    if (!prefersReduced && sectionRef.current) {
      gsap.registerPlugin(ScrollTrigger);
      ctx = gsap.context(() => {
        gsap.from("[data-menu-reveal]", {
          y: 44,
          opacity: 0,
          duration: 0.95,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 75%",
            once: true,
            onEnter: () => {
              startAutoRotation();
            },
          },
        });
      }, sectionRef);
    }

    return () => {
      window.removeEventListener("resize", onResize);
      observer?.disconnect();
      ctx?.revert();
      tweenRef.current?.kill();
      if (autoTimerRef.current) clearInterval(autoTimerRef.current);
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    };
  }, [layoutCards, startAutoRotation]);

  const handleCardClick = (idx: number) => {
    const current = posRef.current.value;
    let d = (((idx - current) % N) + N) % N;
    if (d > N / 2) d -= N;
    rotateTo(current + d, 0.9);
    pauseWithInactivityResume();
  };

  const handleStep = (delta: number) => {
    rotateTo(Math.round(posRef.current.value) + delta, 0.85);
    pauseWithInactivityResume();
  };

  return (
    <section
      ref={sectionRef}
      id="menu"
      className="border-t border-[#2E1B12]/12 bg-[#FAF3E8] py-16 sm:py-24 overflow-hidden"
    >
      <div data-menu-reveal className="max-w-7xl mx-auto px-5 sm:px-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-12">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#2E1B12]">
              The menu
            </h2>
            <p className="mt-1.5 text-sm sm:text-base text-[#2E1B12]/72">
              {isUserPaused
                ? "Paused on your selection — resumes automatically after 1 minute of inactivity."
                : "Click any square box to pause and inspect."}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleStep(-1)}
              aria-label="Previous flavour"
              className="h-10 w-10 rounded-full border border-[#2E1B12]/25 text-[#2E1B12] hover:bg-[#2E1B12] hover:text-[#FAF3E8] flex items-center justify-center transition-colors cursor-pointer"
            >
              ←
            </button>
            <button
              type="button"
              onClick={() => handleStep(1)}
              aria-label="Next flavour"
              className="h-10 w-10 rounded-full bg-[#2E1B12] text-[#FAF3E8] hover:bg-[#8C3B1A] flex items-center justify-center transition-colors cursor-pointer"
            >
              →
            </button>
          </div>
        </div>
      </div>

      {/* Full-width 3D Perspective Infinite Card Slider Stage */}
      <div
        data-menu-reveal
        className="relative w-full h-[380px] sm:h-[440px] flex items-center justify-center select-none"
        style={{ contain: "layout paint" }}
      >
        {MENU_ITEMS.map((item, idx) => (
          <div
            key={item.name}
            ref={(el) => {
              cardRefs.current[idx] = el;
            }}
            onClick={() => handleCardClick(idx)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleCardClick(idx);
              }
            }}
            aria-label={`Select ${item.name}`}
            className="absolute w-[235px] sm:w-[275px] h-[340px] sm:h-[400px] rounded-2xl border-2 p-4 sm:p-5 flex flex-col justify-between cursor-pointer will-change-transform shadow-sm"
          >
            {/* Top symmetrical label */}
            <div className="flex items-center justify-between text-[10px] tracking-[0.16em] uppercase opacity-75">
              <span>Tiramisu</span>
              <span>{item.meta}</span>
            </div>

            {/* Center emblem + Tiramisu box preview */}
            <div className="relative flex flex-col items-center justify-center my-auto py-2">
              <span className="hidden sm:block absolute -left-2 top-1/2 -translate-y-1/2 -rotate-90 text-[9px] tracking-[0.22em] uppercase opacity-45">
                {item.code}
              </span>
              <span className="hidden sm:block absolute -right-2 top-1/2 -translate-y-1/2 rotate-90 text-[9px] tracking-[0.22em] uppercase opacity-45">
                {item.code}
              </span>

              <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full flex items-center justify-center border border-current/20 bg-current/[0.04]">
                <svg viewBox="0 0 240 190" className="w-24 sm:w-28 h-auto">
                  <path
                    d="M52,102 L120,138 L188,102 L188,122 L120,158 L52,122 Z"
                    fill={item.baseColor}
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M52,80 L120,116 L188,80 L188,102 L120,138 L52,102 Z"
                    fill={item.creamColor}
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M120,44 L188,80 L120,116 L52,80 Z"
                    fill={item.topColor}
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              <h3 className="mt-3 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-center">
                {item.name}
              </h3>
              <p className="mt-1 text-xs text-center opacity-75">{item.note}</p>
            </div>

            {/* Bottom inverted label */}
            <div className="flex items-center justify-between text-[10px] tracking-[0.16em] uppercase opacity-75">
              <span className="rotate-180">Tiramisu</span>
              <span>{item.code}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
