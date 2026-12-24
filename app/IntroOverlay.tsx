"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

const WORD = "Tiramisu";

export default function IntroOverlay() {
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const wordRef = useRef<HTMLDivElement | null>(null);
  const charRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [done, setDone] = useState(false);

  useEffect(() => {
    // Always start at the top of the page on refresh
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo(0, 0);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDone(true);
      window.dispatchEvent(new Event("tiramisu:intro-done"));
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: 0.65 });

      // Collapse trailing characters ("u" -> "i") smoothly using GSAP (no React state re-renders)
      const trailingChars = charRefs.current.slice(1).reverse().filter(Boolean);
      tl.to(trailingChars, {
        opacity: 0,
        y: 10,
        width: 0,
        duration: 0.24,
        stagger: 0.14,
        ease: "power2.inOut",
      });

      // Dissolve the brown screen smoothly while characters disappear
      tl.to(
        overlayRef.current,
        {
          opacity: 0,
          duration: 2.35,
          ease: "power2.out",
          onComplete: () => {
            setDone(true);
          },
        },
        0.15
      );

      // Reveal Hero & start TiramisuScene gently as the screen clears
      tl.call(
        () => {
          window.dispatchEvent(new Event("tiramisu:intro-done"));
        },
        [],
        0.95
      );

      // Fade out the final "T" crisply right after the word finishes collapsing
      tl.to(
        wordRef.current,
        {
          opacity: 0,
          y: 10,
          duration: 0.55,
          ease: "power2.in",
        },
        1.25
      );
    });

    return () => ctx.revert();
  }, []);

  if (done) return null;

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 pointer-events-none will-change-[opacity]"
      style={{ backgroundColor: "#8a5638" }}
      aria-hidden="true"
    >
      {/* Subtle warm caramel glow */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 78% 82%, rgba(217, 155, 88, 0.32) 0%, rgba(138, 86, 56, 0) 62%)",
        }}
      />

      {/* "Tiramisu" -> "T" word animation at bottom-right */}
      <div
        ref={wordRef}
        className="fixed bottom-6 right-5 sm:bottom-12 sm:right-14 flex items-baseline select-none leading-[0.85] font-bold tracking-[-0.04em] text-[#FAF3E8]"
        style={{
          fontSize: "clamp(3.25rem, 11.5vw, 13rem)",
        }}
      >
        {WORD.split("").map((char, idx) => (
          <span
            key={idx}
            ref={(el) => {
              charRefs.current[idx] = el;
            }}
            className="inline-block overflow-hidden will-change-[transform,opacity]"
          >
            {char}
          </span>
        ))}
      </div>
    </div>
  );
}
