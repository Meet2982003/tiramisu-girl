"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import TiramisuScene from "./TiramisuScene";

export default function HeroAnimation() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const cocoaRef = useRef<HTMLDivElement | null>(null);
  const creamRef = useRef<HTMLDivElement | null>(null);
  const spongeRef = useRef<HTMLDivElement | null>(null);

  const [inView, setInView] = useState(true);
  const [tabHidden, setTabHidden] = useState(false);
  const [introDone, setIntroDone] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [finished, setFinished] = useState(false);
  const [spongeTop, setSpongeTop] = useState("54.5%");
  const [creamTop, setCreamTop] = useState("48.5%");

  // Start TiramisuScene right as the brown intro overlay dissolves into the Hero
  useEffect(() => {
    const onIntroDone = () => setIntroDone(true);
    window.addEventListener("tiramisu:intro-done", onIntroDone);
    const fallback = setTimeout(() => setIntroDone(true), 4500);
    return () => {
      window.removeEventListener("tiramisu:intro-done", onIntroDone);
      clearTimeout(fallback);
    };
  }, []);

  // Pause when scrolled off screen
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
      },
      { threshold: 0.35 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Pause when browser tab is hidden
  useEffect(() => {
    const onVisibility = () => {
      setTabHidden(document.visibilityState === "hidden");
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  const handleStepChange = useCallback((_caption: string, isDone: boolean, idx: number) => {
    setStepIdx(idx);
    setFinished(isDone);
    // Lock position while fading out; only update when that layer is active or final reveal starts
    if (idx === 1) setSpongeTop("54.5%");
    else if (idx === 3) setSpongeTop("43.5%");
    else if (isDone || idx >= 6) setSpongeTop("54.5%");

    if (idx === 2) setCreamTop("48.5%");
    else if (idx === 4) setCreamTop("38%");
    else if (isDone || idx >= 6) setCreamTop("38%");
  }, []);

  // While building, show only the active layer's callout pointing directly to it;
  // when finished (or final garnish step), show all three together.
  const isFinalReveal = finished || stepIdx >= 6;
  const activeSponge = stepIdx === 1 || stepIdx === 3;
  const activeCream = stepIdx === 2 || stepIdx === 4;
  const activeCocoa = stepIdx === 5;

  const showSponge = activeSponge || isFinalReveal;
  const showCream = activeCream || isFinalReveal;
  const showCocoa = activeCocoa || isFinalReveal;

  useEffect(() => {
    if (!spongeRef.current) return;
    if (showSponge) {
      gsap.fromTo(
        spongeRef.current,
        { opacity: 0, x: 24, scale: 0.94 },
        { opacity: 1, x: 0, scale: 1, duration: 0.9, ease: "power3.out", overwrite: "auto" }
      );
    } else {
      gsap.to(spongeRef.current, {
        opacity: 0,
        x: 18,
        scale: 0.94,
        duration: 0.65,
        ease: "power2.inOut",
        overwrite: "auto",
      });
    }
  }, [showSponge, spongeTop]);

  useEffect(() => {
    if (!creamRef.current) return;
    if (showCream) {
      gsap.fromTo(
        creamRef.current,
        { opacity: 0, x: -24, scale: 0.94 },
        { opacity: 1, x: 0, scale: 1, duration: 0.9, ease: "power3.out", overwrite: "auto" }
      );
    } else {
      gsap.to(creamRef.current, {
        opacity: 0,
        x: -18,
        scale: 0.94,
        duration: 0.65,
        ease: "power2.inOut",
        overwrite: "auto",
      });
    }
  }, [showCream, creamTop]);

  useEffect(() => {
    if (!cocoaRef.current) return;
    if (showCocoa) {
      gsap.fromTo(
        cocoaRef.current,
        { opacity: 0, x: 24, scale: 0.94 },
        { opacity: 1, x: 0, scale: 1, duration: 0.9, ease: "power3.out", overwrite: "auto" }
      );
    } else {
      gsap.to(cocoaRef.current, {
        opacity: 0,
        x: 18,
        scale: 0.94,
        duration: 0.65,
        ease: "power2.inOut",
        overwrite: "auto",
      });
    }
  }, [showCocoa]);

  return (
    <div ref={containerRef} className="relative w-full flex flex-col items-center">
      <div className="relative w-full max-w-[520px] aspect-square">
        <TiramisuScene
          active={introDone}
          loop={true}
          paused={!inView || tabHidden}
          onStepChange={handleStepChange}
        />

        {/* Callout 1: Dark cocoa */}
        <div
          ref={cocoaRef}
          className="hidden sm:flex items-center gap-2 pointer-events-none absolute opacity-0"
          style={{ top: "29%", left: "65.8%" }}
        >
          <span className="h-2 w-2 rounded-full bg-[#8C3B1A] border border-[#FAF3E8] shrink-0" />
          <span
            className={`h-[1.5px] w-16 lg:w-20 transition-colors duration-300 ${
              activeCocoa ? "bg-[#8C3B1A]" : "bg-[#2E1B12]/40"
            }`}
          />
          <div
            className={`rounded-xl px-3 py-1.5 border shadow-sm whitespace-nowrap transition-colors duration-300 ${
              activeCocoa
                ? "bg-[#2E1B12] border-[#8C3B1A] text-[#FAF3E8]"
                : "bg-[#FAF3E8]/95 border-[#2E1B12]/20 text-[#2E1B12]"
            }`}
          >
            <strong className="block font-display text-xs sm:text-sm leading-tight">
              Dark cocoa
            </strong>
            <span
              className={`block text-[11px] ${
                activeCocoa ? "text-[#FAF3E8]/75" : "text-[#2E1B12]/65"
              }`}
            >
              Bittersweet sifted finish
            </span>
          </div>
        </div>

        {/* Callout 2: Mascarpone cream */}
        <div
          ref={creamRef}
          className="hidden sm:flex items-center gap-2 pointer-events-none absolute opacity-0"
          style={{ top: creamTop, right: "71.3%" }}
        >
          <div
            className={`rounded-xl px-3 py-1.5 border shadow-sm whitespace-nowrap transition-colors duration-300 ${
              activeCream
                ? "bg-[#2E1B12] border-[#8C3B1A] text-[#FAF3E8]"
                : "bg-[#FAF3E8]/95 border-[#2E1B12]/20 text-[#2E1B12]"
            }`}
          >
            <strong className="block font-display text-xs sm:text-sm leading-tight">
              Mascarpone cream
            </strong>
            <span
              className={`block text-[11px] ${
                activeCream ? "text-[#FAF3E8]/75" : "text-[#2E1B12]/65"
              }`}
            >
              Whipped fresh daily
            </span>
          </div>
          <span
            className={`h-[1.5px] w-14 lg:w-16 transition-colors duration-300 ${
              activeCream ? "bg-[#8C3B1A]" : "bg-[#2E1B12]/40"
            }`}
          />
          <span className="h-2 w-2 rounded-full bg-[#8C3B1A] border border-[#FAF3E8] shrink-0" />
        </div>

        {/* Callout 3: Espresso sponge */}
        <div
          ref={spongeRef}
          className="hidden sm:flex items-center gap-2 pointer-events-none absolute opacity-0"
          style={{ top: spongeTop, left: "70.8%" }}
        >
          <span className="h-2 w-2 rounded-full bg-[#8C3B1A] border border-[#FAF3E8] shrink-0" />
          <span
            className={`h-[1.5px] w-16 lg:w-20 transition-colors duration-300 ${
              activeSponge ? "bg-[#8C3B1A]" : "bg-[#2E1B12]/40"
            }`}
          />
          <div
            className={`rounded-xl px-3 py-1.5 border shadow-sm whitespace-nowrap transition-colors duration-300 ${
              activeSponge
                ? "bg-[#2E1B12] border-[#8C3B1A] text-[#FAF3E8]"
                : "bg-[#FAF3E8]/95 border-[#2E1B12]/20 text-[#2E1B12]"
            }`}
          >
            <strong className="block font-display text-xs sm:text-sm leading-tight">
              Espresso sponge
            </strong>
            <span
              className={`block text-[11px] ${
                activeSponge ? "text-[#FAF3E8]/75" : "text-[#2E1B12]/65"
              }`}
            >
              Freshly brewed soak
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
