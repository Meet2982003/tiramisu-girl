"use client";

import { useEffect, useState } from "react";
import TiramisuScene from "./TiramisuScene";

const WORD = "Tiramisu";

export default function Home() {
  const [visibleCount, setVisibleCount] = useState(WORD.length);
  const [showTiramisu, setShowTiramisu] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [revealedCards, setRevealedCards] = useState(0);
  const [closedCards, setClosedCards] = useState<boolean[]>([false, false, false, false]);

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    const initialDelay = 800;
    const stepDelay = 140;

    // Disappear character by character from the end until only "T" remains
    for (let i = 1; i < WORD.length; i++) {
      const remaining = WORD.length - i;
      timers.push(
        setTimeout(() => {
          setVisibleCount(remaining);
        }, initialDelay + (i - 1) * stepDelay)
      );
    }

    // Smoothly transition into the tiramisu creation animation right after "T" settles
    const transitionAt = initialDelay + (WORD.length - 1) * stepDelay + 350;
    timers.push(
      setTimeout(() => {
        setShowTiramisu(true);
      }, transitionAt)
    );

    return () => timers.forEach(clearTimeout);
  }, []);

  // Reveal cards one by one when details overlay opens
  useEffect(() => {
    if (!showDetails) {
      setRevealedCards(0);
      setClosedCards([false, false, false, false]);
      return;
    }

    const timers: ReturnType<typeof setTimeout>[] = [];
    for (let i = 1; i <= 4; i++) {
      timers.push(
        setTimeout(() => {
          setRevealedCards(i);
        }, 60 + (i - 1) * 220)
      );
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowDetails(false);
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [showDetails]);

  const closeCard = (index: number) => {
    setClosedCards((prev) => {
      const next = [...prev];
      next[index] = true;
      if (next.every(Boolean)) {
        setTimeout(() => setShowDetails(false), 220);
      }
      return next;
    });
  };

  // Smooth damped wheel scrolling
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let currentY = window.scrollY;
    let targetY = window.scrollY;
    let rafId = 0;
    let isAnimating = false;

    const getMaxScroll = () =>
      Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const step = () => {
      const diff = targetY - currentY;
      if (Math.abs(diff) < 0.5) {
        currentY = targetY;
        window.scrollTo(0, currentY);
        isAnimating = false;
        return;
      }
      currentY += diff * 0.1;
      window.scrollTo(0, currentY);
      rafId = requestAnimationFrame(step);
    };

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return;
      e.preventDefault();
      targetY = Math.max(0, Math.min(getMaxScroll(), targetY + e.deltaY));
      if (!isAnimating) {
        currentY = window.scrollY;
        isAnimating = true;
        rafId = requestAnimationFrame(step);
      }
    };

    const onScroll = () => {
      if (!isAnimating) {
        currentY = window.scrollY;
        targetY = window.scrollY;
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(rafId);
    };
  }, []);

  const isCardVisible = (idx: number) => revealedCards >= idx + 1 && !closedCards[idx];

  return (
    <main
      className="relative min-h-[120vh] w-full overflow-x-hidden flex flex-col items-center justify-start transition-colors duration-1000 ease-in-out"
      style={{
        backgroundColor: showTiramisu ? "#faf3e8" : "#8a5638",
      }}
    >
      {/* Subtle warm caramel glow on initial screen */}
      <div
        className="pointer-events-none fixed inset-0 transition-opacity duration-1000 ease-in-out"
        style={{
          background:
            "radial-gradient(circle at 78% 82%, rgba(217, 155, 88, 0.32) 0%, rgba(138, 86, 56, 0) 62%)",
          opacity: showTiramisu ? 0 : 1,
        }}
      />

      {/* Top-left "Tiramisu" corner mark (visible once tiramisu scene is active) */}
      <div
        className="fixed top-6 left-7 sm:top-8 sm:left-10 z-50 select-none pointer-events-none transition-all duration-700 ease-out"
        style={{
          opacity: showTiramisu ? 1 : 0,
          transform: showTiramisu ? "translateY(0)" : "translateY(-6px)",
        }}
      >
        <div className="flex items-center gap-2.5">
          <span className="h-5 w-[3px] rounded-full bg-gradient-to-b from-[#8c3b1a] to-[#d99b58]" />
          <div className="flex flex-col">
            <span
              className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-none bg-clip-text text-transparent"
              style={{
                backgroundImage:
                  "linear-gradient(135deg, #2e1b12 0%, #8c3b1a 60%, #c77839 100%)",
              }}
            >
              Tiramisu
            </span>
            <span className="mt-1 text-[9px] uppercase tracking-[0.28em] text-[#8c3b1a]/80 font-semibold">
              By Tarannum
            </span>
          </div>
        </div>
      </div>

      {/* Phase 1: "Tiramisu" -> "T" word animation at bottom-right */}
      <div
        className="fixed bottom-8 right-8 sm:bottom-12 sm:right-14 flex items-baseline select-none leading-[0.85] font-bold tracking-[-0.04em] text-[#fffaf2] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] pointer-events-none z-20"
        style={{
          fontSize: "clamp(4.5rem, 11.5vw, 13rem)",
          opacity: showTiramisu ? 0 : 1,
          transform: showTiramisu ? "translateY(14px) scale(0.96)" : "translateY(0) scale(1)",
        }}
        aria-label={WORD}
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

      {/* Phase 2: Tiramisu creation animation */}
      <section
        className="relative z-10 w-full flex flex-col items-center justify-center pt-16 sm:pt-20 pb-24 px-4 transition-all duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{
          opacity: showTiramisu ? 1 : 0,
          transform: showTiramisu ? "scale(1) translateY(0)" : "scale(0.96) translateY(12px)",
        }}
      >
        <div
          role="button"
          tabIndex={showTiramisu ? 0 : -1}
          aria-label="View tiramisu details and history"
          onClick={() => showTiramisu && setShowDetails(true)}
          onKeyDown={(e) => {
            if (showTiramisu && (e.key === "Enter" || e.key === " ")) {
              e.preventDefault();
              setShowDetails(true);
            }
          }}
          className="w-full max-w-[600px] aspect-square cursor-pointer transition-transform duration-300 ease-out hover:scale-[1.015] focus:outline-none"
        >
          <TiramisuScene active={showTiramisu} />
        </div>
      </section>

      {/* Editorial Floating Cards View (triggered on clicking the tiramisu) */}
      {showDetails && (
        <div
          className="fixed inset-0 z-40 overflow-y-auto bg-white/94 backdrop-blur-[2px] flex items-center justify-center p-6 sm:p-10"
          onClick={() => setShowDetails(false)}
        >
          {/* Compact proper circular close-all button at top-right */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setShowDetails(false);
            }}
            title="Close all"
            aria-label="Close all text areas"
            className="fixed top-6 right-7 sm:top-8 sm:right-10 z-50 h-9 w-9 rounded-full bg-white border border-zinc-300/90 text-zinc-600 hover:bg-[#2e1b12] hover:text-white hover:border-[#2e1b12] flex items-center justify-center shadow-sm transition-all duration-200 cursor-pointer"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            >
              <path d="M2 2L12 12M12 2L2 12" />
            </svg>
          </button>

          <div
            className="relative w-full max-w-7xl min-h-[82vh] flex flex-col lg:block items-center justify-center gap-8 py-16"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Card 1 (Upper-Left): Minimal Architectural Layer Diagram */}
            <div
              className="relative lg:absolute lg:top-[12%] lg:left-[4%] w-full max-w-[270px] bg-white border border-zinc-200/80 shadow-[0_14px_40px_rgba(0,0,0,0.06)] p-5 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                opacity: isCardVisible(0) ? 1 : 0,
                transform: isCardVisible(0)
                  ? "translateY(0) scale(1)"
                  : "translateY(14px) scale(0.96)",
                pointerEvents: isCardVisible(0) ? "auto" : "none",
              }}
            >
              <span className="pointer-events-none absolute -top-2 -left-2 h-3 w-3 border-t border-l border-zinc-400" />
              <span className="pointer-events-none absolute -bottom-2 -right-2 h-3 w-3 border-b border-r border-zinc-400" />
              <button
                type="button"
                onClick={() => closeCard(0)}
                aria-label="Close cross-section card"
                className="absolute top-2.5 right-3 text-zinc-400 hover:text-zinc-900 text-base leading-none cursor-pointer"
              >
                ×
              </button>

              <p className="text-[10px] uppercase tracking-[0.2em] text-zinc-400 mb-3">
                Cross-Section
              </p>
              <svg viewBox="0 0 220 130" className="w-full h-auto stroke-zinc-700" fill="none">
                <rect x="20" y="18" width="180" height="14" strokeWidth="1" fill="#7c3113" fillOpacity="0.12" />
                <text x="26" y="28" className="text-[8px] fill-zinc-700 stroke-none font-mono">01 COCOA DUST</text>

                <rect x="20" y="38" width="180" height="22" strokeWidth="1" fill="#f3e1c3" fillOpacity="0.35" />
                <text x="26" y="52" className="text-[8px] fill-zinc-700 stroke-none font-mono">02 MASCARPONE</text>

                <rect x="20" y="66" width="180" height="20" strokeWidth="1" fill="#cc8643" fillOpacity="0.2" />
                <text x="26" y="79" className="text-[8px] fill-zinc-700 stroke-none font-mono">03 SAVOIARDI</text>

                <rect x="20" y="92" width="180" height="18" strokeWidth="1" fill="#4a2415" fillOpacity="0.18" />
                <text x="26" y="104" className="text-[8px] fill-zinc-700 stroke-none font-mono">04 ESPRESSO BASE</text>
              </svg>
            </div>

            {/* Card 2 (Top-Center): Brief History & Description */}
            <div
              className="relative lg:absolute lg:top-[5%] lg:left-[38%] w-full max-w-[330px] bg-white border border-zinc-200/80 shadow-[0_18px_50px_rgba(0,0,0,0.08)] p-6 z-10 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                opacity: isCardVisible(1) ? 1 : 0,
                transform: isCardVisible(1)
                  ? "translateY(0) scale(1)"
                  : "translateY(14px) scale(0.96)",
                pointerEvents: isCardVisible(1) ? "auto" : "none",
              }}
            >
              <button
                type="button"
                onClick={() => closeCard(1)}
                aria-label="Close history card"
                className="absolute top-3 right-3.5 text-zinc-400 hover:text-zinc-900 text-base leading-none cursor-pointer"
              >
                ×
              </button>

              <h2 className="text-sm font-bold italic text-zinc-900 pr-5 leading-snug">
                &lsquo;Tiramisu&rsquo;, from Treviso to a timeless classic
              </h2>
              <p className="mt-4 text-xs text-zinc-700 leading-relaxed">
                Originating in Treviso, Italy in the late 1960s, tiramisu
                literally means &ldquo;pick me up&rdquo;&mdash;named for its
                uplifting blend of espresso and cocoa. Lightly soaked ladyfingers
                are layered with whipped mascarpone cream and finished with a
                delicate dusting of dark cocoa.
              </p>
            </div>

            {/* Card 3 (Mid-Right): Minimalist Visual Detail */}
            <div
              className="relative lg:absolute lg:top-[32%] lg:right-[5%] w-full max-w-[240px] bg-white border border-zinc-200/80 shadow-[0_14px_40px_rgba(0,0,0,0.06)] p-5 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                opacity: isCardVisible(2) ? 1 : 0,
                transform: isCardVisible(2)
                  ? "translateY(0) scale(1)"
                  : "translateY(14px) scale(0.96)",
                pointerEvents: isCardVisible(2) ? "auto" : "none",
              }}
            >
              <span className="pointer-events-none absolute -top-2 -left-2 h-3 w-3 border-t border-l border-zinc-400" />
              <span className="pointer-events-none absolute -bottom-2 -right-2 h-3 w-3 border-b border-r border-zinc-400" />
              <button
                type="button"
                onClick={() => closeCard(2)}
                aria-label="Close accent card"
                className="absolute top-2.5 right-3 text-zinc-400 hover:text-zinc-900 text-base leading-none cursor-pointer"
              >
                ×
              </button>

              <div className="pt-2 pb-1 flex flex-col items-center text-center">
                <div className="w-24 h-24 rounded-full border border-zinc-200 flex items-center justify-center bg-[#faf3e8]/60">
                  <span className="text-3xl font-bold tracking-tight text-[#2e1b12]">T</span>
                </div>
                <p className="mt-3 text-[11px] tracking-wide text-zinc-500">
                  Espresso &bull; Mascarpone &bull; Cocoa
                </p>
              </div>
            </div>

            {/* Card 4 (Lower-Left-Center): Clean Layer & Metadata Specs */}
            <div
              className="relative lg:absolute lg:bottom-[8%] lg:left-[22%] w-full max-w-[290px] bg-white border border-zinc-200/80 shadow-[0_18px_50px_rgba(0,0,0,0.08)] p-5 z-20 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                opacity: isCardVisible(3) ? 1 : 0,
                transform: isCardVisible(3)
                  ? "translateY(0) scale(1)"
                  : "translateY(14px) scale(0.96)",
                pointerEvents: isCardVisible(3) ? "auto" : "none",
              }}
            >
              <span className="pointer-events-none absolute -top-[1px] left-0 w-4 h-[2px] bg-zinc-900" />
              <button
                type="button"
                onClick={() => closeCard(3)}
                aria-label="Close specifications card"
                className="absolute top-2.5 right-3 text-zinc-400 hover:text-zinc-900 text-base leading-none cursor-pointer"
              >
                ×
              </button>

              <dl className="space-y-1.5 text-xs text-zinc-800 pr-4">
                <div>
                  <dt className="inline font-semibold">Dessert: </dt>
                  <dd className="inline text-zinc-600">Classic Tiramisu</dd>
                </div>
                <div>
                  <dt className="inline font-semibold">Layers: </dt>
                  <dd className="inline text-zinc-600">
                    Espresso Base, Savoiardi, Mascarpone Cream, Cocoa Dust
                  </dd>
                </div>
                <div>
                  <dt className="inline font-semibold">Origin: </dt>
                  <dd className="inline text-zinc-600">Treviso, Italy</dd>
                </div>
                <div>
                  <dt className="inline font-semibold">Era: </dt>
                  <dd className="inline text-zinc-600">Late 1960s</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
