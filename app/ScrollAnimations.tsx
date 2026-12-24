"use client";

import { useEffect } from "react";
import gsap from "gsap";

export default function ScrollAnimations() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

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
      window.removeEventListener("tiramisu:intro-done", revealHero);
      clearTimeout(fallback);
    };
  }, []);

  return null;
}
