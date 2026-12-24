"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

const WORD = "Tiramisu";

export default function IntroOverlay() {
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const wordRef = useRef<HTMLDivElement | null>(null);
  const [visibleCount, setVisibleCount] = useState(WORD.length);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDone(true);
      window.dispatchEvent(new Event("tiramisu:intro-done"));
      return;
    }

    const timers: ReturnType<typeof setTimeout>[] = [];
    const initialDelay = 650;
    const stepDelay = 165;

    // Disappear character by character from the end until only "T" remains
    for (let i = 1; i < WORD.length; i++) {
      const remaining = WORD.length - i;
      timers.push(
        setTimeout(() => {
          setVisibleCount(remaining);
        }, initialDelay + (i - 1) * stepDelay)
      );
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: initialDelay / 1000 });

      // Dissolve slowly, easing out gently at the end
      tl.to(overlayRef.current, {
        opacity: 0,
        duration: 3.2,
        ease: "power2.out",
        onComplete: () => {
          setDone(true);
        },
      })
        // Reveal Hero & start TiramisuScene gently as the screen clears
        .call(
          () => {
            window.dispatchEvent(new Event("tiramisu:intro-done"));
          },
          [],
          1.05
        )
        // Slowly fade out the final "T" at the end
        .to(
          wordRef.current,
          {
            opacity: 0,
            y: 10,
            duration: 1.15,
            ease: "power2.out",
          },
          1.75
        );
    });

    return () => {
      timers.forEach(clearTimeout);
      ctx.revert();
    };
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
        {WORD.split("").map((char, idx) => {
          const isVisible = idx < visibleCount;
          return (
            <span
              key={idx}
              className="inline-block overflow-hidden transition-all duration-200 ease-out"
              style={{
                opacity: isVisible ? 1 : 0,
                maxWidth: isVisible ? "1.15em" : "0px",
                transform: isVisible ? "translateY(0)" : "translateY(10px)",
              }}
            >
              {char}
            </span>
          );
        })}
      </div>
    </div>
  );
}
