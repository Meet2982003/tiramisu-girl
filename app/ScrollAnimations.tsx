"use client";

import { useEffect } from "react";
import gsap from "gsap";

export default function ScrollAnimations() {
  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Smooth GSAP anchor scrolling (without global scroll-behavior: smooth lag)
    let activeScrollTween: gsap.core.Tween | null = null;
    const handleAnchorClick = (e: MouseEvent) => {
      const anchor = (e.target as HTMLElement | null)?.closest("a[href^='#']") as HTMLAnchorElement | null;
      if (!anchor) return;
      const hash = anchor.getAttribute("href");
      if (!hash || hash === "#") return;
      const target = document.querySelector(hash);
      if (!target) return;

      e.preventDefault();
      const targetY = target.getBoundingClientRect().top + window.scrollY;

      if (prefersReduced) {
        window.scrollTo(0, targetY);
        return;
      }

      activeScrollTween?.kill();
      const state = { y: window.scrollY };
      activeScrollTween = gsap.to(state, {
        y: targetY,
        duration: 1.0,
        ease: "power3.inOut",
        onUpdate: () => window.scrollTo(0, state.y),
      });
    };

    document.addEventListener("click", handleAnchorClick);

    if (prefersReduced) {
      return () => {
        document.removeEventListener("click", handleAnchorClick);
      };
    }

    // Hide hero-left initially so it reveals cleanly right as the brown intro dissolves
    gsap.set("[data-gsap='hero-left']", { opacity: 0, x: -24 });

    const revealHero = () => {
      gsap.to("[data-gsap='hero-left']", {
        x: 0,
        opacity: 1,
        duration: 1.0,
        stagger: 0.12,
        ease: "power3.out",
        clearProps: "transform",
      });
    };

    window.addEventListener("tiramisu:intro-done", revealHero, { once: true });
    const fallback = setTimeout(revealHero, 4500);

    return () => {
      document.removeEventListener("click", handleAnchorClick);
      activeScrollTween?.kill();
      window.removeEventListener("tiramisu:intro-done", revealHero);
      clearTimeout(fallback);
    };
  }, []);

  return null;
}
