"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

interface MenuItem {
  code: string;
  category: "tiramisu" | "cheesecake";
  name: string;
  meta: string;
  note: string;
  image: string;
  accentBorder: string;
  activeBg: string;
  description: string;
  ingredients: string;
  calories: string;
  weight: string;
  base: string;
}

const MENU_ITEMS: MenuItem[] = [
  {
    code: "01",
    category: "tiramisu",
    name: "Classic Tiramisu",
    meta: "₹120 • 130 g",
    note: "Dark cocoa & mascarpone",
    image: "/menu/classic.jpg",
    accentBorder: "#8C3B1A",
    activeBg: "#EAD7C0",
    description:
      "Velvety homemade whipped mascarpone layered over freshly brewed espresso sponge, finished with bittersweet dark cocoa.",
    ingredients:
      "Homemade whipped mascarpone cream, freshly brewed espresso, eggless sponge base, and unsweetened dark cocoa powder. Prepared fresh with no extra added sugar.",
    calories: "~260 kcal / box",
    weight: "130 g (Square Box)",
    base: "Eggless espresso sponge",
  },
  {
    code: "02",
    category: "cheesecake",
    name: "Classic Cheesecake",
    meta: "Square box",
    note: "Cream cheese & vanilla",
    image: "/menu/cheesecake.jpg",
    accentBorder: "#B8844A",
    activeBg: "#F3E8D6",
    description:
      "Velvety, chilled classic cream cheese layered over a wholesome digestive biscuit crust with a light cream swirl.",
    ingredients:
      "Homemade cream cheese, fresh whipped cream, natural vanilla, and a toasted digestive biscuit base. 100% eggless, pure veg, and no extra added sugar.",
    calories: "~255 kcal / box",
    weight: "130 g (Square Box)",
    base: "Digestive biscuit base",
  },
  {
    code: "03",
    category: "tiramisu",
    name: "Chocolate Tiramisu",
    meta: "Square box",
    note: "Dark ganache & cocoa cream",
    image: "/menu/chocolate.jpg",
    accentBorder: "#4A2B1D",
    activeBg: "#E5D2C1",
    description:
      "Rich dark chocolate ganache and handmade chocolate curls over silky cocoa mascarpone and espresso-soaked sponge.",
    ingredients:
      "Pure dark chocolate ganache, homemade mascarpone cream, freshly brewed espresso, eggless cocoa sponge, and dark chocolate curls. No extra added sugar.",
    calories: "~295 kcal / box",
    weight: "130 g (Square Box)",
    base: "Eggless cocoa sponge",
  },
  {
    code: "04",
    category: "cheesecake",
    name: "Chocolate Cheesecake",
    meta: "Square box",
    note: "Cream cheese & dark ganache",
    image: "/menu/chocolate-cheesecake.jpg",
    accentBorder: "#5E3724",
    activeBg: "#EDE0D4",
    description:
      "Silky chocolate cream cheese finished with dark chocolate ganache and chocolate chunks on a digestive biscuit base.",
    ingredients:
      "Homemade cream cheese, pure dark chocolate ganache, dark chocolate pieces, and a toasted digestive biscuit base. 100% eggless, pure veg, and no extra added sugar.",
    calories: "~295 kcal / box",
    weight: "130 g (Square Box)",
    base: "Digestive biscuit base",
  },
  {
    code: "05",
    category: "tiramisu",
    name: "Oreo Tiramisu",
    meta: "Square box",
    note: "Crushed cocoa biscuits",
    image: "/menu/oreo.jpg",
    accentBorder: "#3A3432",
    activeBg: "#E4DFD9",
    description:
      "Light cookies-and-cream mascarpone folded with crushed dark cocoa biscuits over espresso-kissed sponge and topped with a whole cookie.",
    ingredients:
      "Homemade whipped mascarpone cream, crushed dark cocoa biscuits, vanilla bean essence, and eggless cocoa sponge. All-natural, 100% eggless, and no extra added sugar.",
    calories: "~285 kcal / box",
    weight: "130 g (Square Box)",
    base: "Eggless cocoa sponge",
  },
  {
    code: "06",
    category: "cheesecake",
    name: "Oreo Cheesecake",
    meta: "Square box",
    note: "Cream cheese & crushed oreo",
    image: "/menu/oreo-cheesecake.jpg",
    accentBorder: "#4A4340",
    activeBg: "#ECE8E3",
    description:
      "Smooth cookies-and-cream cheesecake folded with crushed Oreo biscuits over a crisp digestive biscuit base.",
    ingredients:
      "Homemade cream cheese, fresh whipped cream, crushed Oreo biscuits, and a toasted digestive biscuit base. 100% eggless, pure veg, and no extra added sugar.",
    calories: "~290 kcal / box",
    weight: "130 g (Square Box)",
    base: "Digestive biscuit base",
  },
  {
    code: "07",
    category: "tiramisu",
    name: "Strawberry Tiramisu",
    meta: "Square box",
    note: "Berry & mascarpone",
    image: "/menu/strawberry-tiramisu.jpg",
    accentBorder: "#A63A3B",
    activeBg: "#F2DCD9",
    description:
      "Slow-simmered homemade strawberry compote layered with velvety whipped mascarpone and light eggless sponge.",
    ingredients:
      "Fresh strawberries, homemade whipped mascarpone cream, light eggless sponge, and natural berry reduction. No artificial syrup or extra added sugar.",
    calories: "~245 kcal / box",
    weight: "130 g (Square Box)",
    base: "Eggless vanilla sponge",
  },
  {
    code: "08",
    category: "cheesecake",
    name: "Strawberry Cheesecake",
    meta: "Square box",
    note: "Crushed strawberry & cream cheese",
    image: "/menu/strawberry-cheesecake.jpg",
    accentBorder: "#B24849",
    activeBg: "#F6E5E3",
    description:
      "Slow-simmered homemade strawberry compote swirled into creamy cream cheese over a crisp digestive biscuit base.",
    ingredients:
      "Homemade cream cheese, fresh strawberries, whipped cream, and a toasted digestive biscuit base. No artificial syrup or extra added sugar.",
    calories: "~245 kcal / box",
    weight: "130 g (Square Box)",
    base: "Digestive biscuit base",
  },
  {
    code: "09",
    category: "tiramisu",
    name: "Blueberry Tiramisu",
    meta: "Square box",
    note: "Wild blueberry swirl",
    image: "/menu/blueberry-tiramisu.jpg",
    accentBorder: "#4E3F6B",
    activeBg: "#E3DDEC",
    description:
      "Glossy wild blueberry compote with whole berries layered over velvety homemade mascarpone cream and eggless sponge.",
    ingredients:
      "Whole wild blueberries, homemade whipped mascarpone cream, freshly brewed coffee-kissed eggless sponge, and natural berry glaze. Prepared fresh with no extra added sugar.",
    calories: "~255 kcal / box",
    weight: "130 g (Square Box)",
    base: "Eggless espresso sponge",
  },
  {
    code: "10",
    category: "cheesecake",
    name: "Blueberry Cheesecake",
    meta: "Square box",
    note: "Cream cheese & wild berries",
    image: "/menu/blueberry-cheesecake.jpg",
    accentBorder: "#5D4B7D",
    activeBg: "#EAE5F2",
    description:
      "Rich homemade cream cheese topped with glossy wild blueberry compote over a crisp digestive biscuit base.",
    ingredients:
      "Homemade cream cheese, fresh whipped cream, whole wild blueberry compote, and a golden digestive biscuit base. 100% eggless, pure veg, and no extra added sugar.",
    calories: "~260 kcal / box",
    weight: "130 g (Square Box)",
    base: "Digestive biscuit base",
  },
  {
    code: "11",
    category: "tiramisu",
    name: "Biscoff Tiramisu",
    meta: "Square box",
    note: "Caramelised biscuit cream",
    image: "/menu/biscoff.jpg",
    accentBorder: "#B0652E",
    activeBg: "#EDD7BE",
    description:
      "Warm spiced caramelised biscuit spread over whipped mascarpone, edged with crunchy biscuit crumble.",
    ingredients:
      "Caramelised spiced biscuit spread, homemade whipped mascarpone, espresso-kissed eggless sponge, and crushed Biscoff biscuit crumble. No extra added sugar.",
    calories: "~305 kcal / box",
    weight: "130 g (Square Box)",
    base: "Eggless espresso sponge",
  },
  {
    code: "12",
    category: "cheesecake",
    name: "Biscoff Cheesecake",
    meta: "Square box",
    note: "Cream cheese & spiced lotus",
    image: "/menu/biscoff-cheesecake.jpg",
    accentBorder: "#BD7239",
    activeBg: "#F3E3CF",
    description:
      "Smooth cream cheese layered over a digestive biscuit base and topped with melted Lotus Biscoff spread and crumbs.",
    ingredients:
      "Homemade cream cheese, fresh whipped cream, caramelised Lotus Biscoff spread, crushed Biscoff crumbs, and a digestive biscuit base. 100% eggless and no extra added sugar.",
    calories: "~305 kcal / box",
    weight: "130 g (Square Box)",
    base: "Digestive biscuit base",
  },
];

const N = MENU_ITEMS.length;
const SLOTS = [-3, -2, -1, 0, 1, 2, 3];

export default function MenuSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const contentRefs = useRef<(HTMLDivElement | null)[]>([]);
  const autoTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const inViewRef = useRef(true);
  const directionRef = useRef(1);
  const phaseRef = useRef<"idle" | "exiting" | "entering">("idle");
  const queuedDeltaRef = useRef(0);
  const swapTweenRef = useRef<gsap.core.Tween | null>(null);
  const dragStartXRef = useRef<number | null>(null);
  const didSwipeRef = useRef(false);
  const wheelLockRef = useRef(0);

  // Modal refs & origin rect for GSAP FLIP-like expand animation
  const modalBackdropRef = useRef<HTMLDivElement | null>(null);
  const modalCardRef = useRef<HTMLDivElement | null>(null);
  const modalOriginRef = useRef<DOMRect | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [modalItem, setModalItem] = useState<MenuItem | null>(null);

  // Position the 7 fixed card frames across the full screen width
  const positionFrames = useCallback(() => {
    const w = typeof window !== "undefined" ? window.innerWidth : 1280;
    const isMobile = w < 640;
    const step1 = isMobile ? w * 0.34 : Math.max(245, w * 0.2);
    const step2 = isMobile ? w * 0.58 : Math.max(430, w * 0.34);
    const step3 = isMobile ? w * 0.76 : Math.max(580, w * 0.445);

    SLOTS.forEach((d, sIdx) => {
      const el = slotRefs.current[sIdx];
      if (!el) return;
      const absD = Math.abs(d);
      const sign = d < 0 ? -1 : 1;

      let x = 0;
      if (absD === 1) x = sign * step1;
      else if (absD === 2) x = sign * step2;
      else if (absD === 3) x = sign * step3;

      const scale = Math.max(0.3, 1 - absD * 0.22);
      const opacity = 1 - absD * 0.24;
      const zIndex = 40 - absD * 10;

      gsap.set(el, { x, scale, opacity, zIndex, force3D: true });
    });
  }, []);

  // Preload & decode all product images once so card swaps never hitch on image decode
  useEffect(() => {
    MENU_ITEMS.forEach((item) => {
      const img = new window.Image();
      img.src = item.image;
      img.decode?.().catch(() => {});
    });
  }, []);

  // Two-phase transition: smoothly slide/fade old content out -> swap index -> slide/fade new content in
  // Queues rapid swipes during exit and smoothly redirects during enter so there is never a mid-fade snap
  const stepBy = useCallback((delta: number) => {
    const dir = delta >= 0 ? 1 : -1;
    directionRef.current = dir;

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setActiveIndex((prev) => (((prev + delta) % N) + N) % N);
      return;
    }

    const targets = contentRefs.current.filter(Boolean) as HTMLDivElement[];
    if (targets.length === 0) {
      setActiveIndex((prev) => (((prev + delta) % N) + N) % N);
      return;
    }

    if (phaseRef.current === "exiting") {
      queuedDeltaRef.current += delta;
      return;
    }

    queuedDeltaRef.current = delta;
    phaseRef.current = "exiting";
    swapTweenRef.current?.kill();
    swapTweenRef.current = gsap.to(targets, {
      x: -dir * 16,
      opacity: 0,
      scale: 0.97,
      duration: 0.28,
      ease: "sine.in",
      force3D: true,
      onComplete: () => {
        const totalDelta = queuedDeltaRef.current || delta;
        queuedDeltaRef.current = 0;
        setActiveIndex((prev) => (((prev + totalDelta) % N) + N) % N);
      },
    });
  }, []);

  // Synchronously animate new content in before paint (zero 1-frame flash)
  const mountedRef = useRef(false);
  useLayoutEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      phaseRef.current = "idle";
      return;
    }

    const dir = directionRef.current;
    const targets = contentRefs.current.filter(Boolean) as HTMLDivElement[];
    phaseRef.current = "entering";
    swapTweenRef.current?.kill();
    swapTweenRef.current = gsap.fromTo(
      targets,
      { x: dir * 20, opacity: 0, scale: 0.97, force3D: true },
      {
        x: 0,
        opacity: 1,
        scale: 1,
        duration: 0.52,
        ease: "power3.out",
        force3D: true,
        onComplete: () => {
          phaseRef.current = "idle";
        },
      }
    );
  }, [activeIndex]);

  const startAutoRotation = useCallback(() => {
    if (autoTimerRef.current) clearInterval(autoTimerRef.current);

    autoTimerRef.current = setInterval(() => {
      if (inViewRef.current && !document.hidden) {
        stepBy(1);
      }
    }, 4500);
  }, [stepBy]);

  useEffect(() => {
    positionFrames();
    window.addEventListener("resize", positionFrames);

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
      window.removeEventListener("resize", positionFrames);
      observer?.disconnect();
      ctx?.revert();
      swapTweenRef.current?.kill();
      if (autoTimerRef.current) clearInterval(autoTimerRef.current);
    };
  }, [positionFrames, startAutoRotation]);

  // Animate modal opening directly from the clicked card's position & scale
  useLayoutEffect(() => {
    if (!modalItem || !modalBackdropRef.current || !modalCardRef.current) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const backdrop = modalBackdropRef.current;
    const card = modalCardRef.current;
    const origin = modalOriginRef.current;
    const dest = card.getBoundingClientRect();

    let fromX = 0;
    let fromY = 24;
    let fromScale = 0.88;

    if (origin) {
      fromX = origin.left + origin.width / 2 - (dest.left + dest.width / 2);
      fromY = origin.top + origin.height / 2 - (dest.top + dest.height / 2);
      fromScale = Math.max(0.28, Math.min(0.9, origin.width / dest.width));
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { force3D: true } });

      tl.fromTo(
        backdrop,
        { opacity: 0 },
        { opacity: 1, duration: 0.36, ease: "power2.out" },
        0
      )
        .fromTo(
          card,
          { x: fromX, y: fromY, scale: fromScale, opacity: 0 },
          {
            x: 0,
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.52,
            ease: "expo.out",
            clearProps: "transform",
          },
          0
        )
        .from(
          "[data-modal-photo]",
          {
            scale: 0.92,
            opacity: 0,
            duration: 0.55,
            ease: "power3.out",
            clearProps: "transform",
          },
          0.14
        )
        .from(
          "[data-modal-stagger]",
          {
            x: 28,
            opacity: 0,
            duration: 0.58,
            stagger: 0.065,
            ease: "power3.out",
            clearProps: "transform",
          },
          0.28
        )
        .from(
          "[data-highlight-pill]",
          {
            scale: 0.86,
            y: 8,
            opacity: 0,
            duration: 0.42,
            stagger: 0.06,
            ease: "back.out(1.6)",
            clearProps: "transform",
          },
          0.32
        )
        .fromTo(
          "[data-highlight-pill]",
          { boxShadow: "0 0 0 0 rgba(140, 59, 26, 0.28)" },
          {
            boxShadow: "0 0 0 6px rgba(140, 59, 26, 0)",
            duration: 0.85,
            stagger: 0.08,
            ease: "power2.out",
            clearProps: "boxShadow",
          },
          0.58
        );
    });

    return () => ctx.revert();
  }, [modalItem]);

  const closeModal = useCallback(() => {
    if (!modalItem) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setModalItem(null);
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        setModalItem(null);
      },
    });

    if (modalCardRef.current) {
      tl.to(modalCardRef.current, {
        scale: 0.92,
        y: 16,
        opacity: 0,
        duration: 0.34,
        ease: "power2.inOut",
      });
    }
    if (modalBackdropRef.current) {
      tl.to(
        modalBackdropRef.current,
        { opacity: 0, duration: 0.3, ease: "power2.inOut" },
        "<"
      );
    }
  }, [modalItem]);

  // Close modal on Escape key
  useEffect(() => {
    if (!modalItem) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modalItem, closeModal]);

  const handleSlotClick = (slotOffset: number, sIdx: number) => {
    if (didSwipeRef.current) {
      didSwipeRef.current = false;
      return;
    }
    const itemIdx = (((activeIndex + slotOffset) % N) + N) % N;
    const clickedEl = slotRefs.current[sIdx];
    modalOriginRef.current = clickedEl ? clickedEl.getBoundingClientRect() : null;

    if (slotOffset !== 0) {
      stepBy(slotOffset);
    }
    setModalItem(MENU_ITEMS[itemIdx]);
  };

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    dragStartXRef.current = e.clientX;
    didSwipeRef.current = false;
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartXRef.current === null) return;
    const dx = e.clientX - dragStartXRef.current;
    if (Math.abs(dx) >= 110) {
      didSwipeRef.current = true;
      dragStartXRef.current = e.clientX;
      stepBy(dx < 0 ? 1 : -1);
    }
  };

  const handleStagePointerEnd = () => {
    dragStartXRef.current = null;
  };

  const handleStageWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (Math.abs(e.deltaX) > 32 && Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
      const now = Date.now();
      if (now - wheelLockRef.current > 320) {
        wheelLockRef.current = now;
        stepBy(e.deltaX > 0 ? 1 : -1);
      }
    }
  };

  const handleArrowClick = (delta: number) => {
    stepBy(delta);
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
              Swipe or drag cards, or click any square box to view ingredients and details.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleArrowClick(-1)}
              aria-label="Previous flavour"
              className="h-10 w-10 rounded-full border border-[#2E1B12]/25 text-[#2E1B12] hover:bg-[#2E1B12] hover:text-[#FAF3E8] flex items-center justify-center transition-colors cursor-pointer"
            >
              ←
            </button>
            <button
              type="button"
              onClick={() => handleArrowClick(1)}
              aria-label="Next flavour"
              className="h-10 w-10 rounded-full bg-[#2E1B12] text-[#FAF3E8] hover:bg-[#8C3B1A] flex items-center justify-center transition-colors cursor-pointer"
            >
              →
            </button>
          </div>
        </div>
      </div>

      {/* Fixed 3D Perspective Card Frames — Content Swaps Inside */}
      <div
        data-menu-reveal
        onPointerDown={handleStagePointerDown}
        onPointerMove={handleStagePointerMove}
        onPointerUp={handleStagePointerEnd}
        onPointerCancel={handleStagePointerEnd}
        onWheel={handleStageWheel}
        className="relative w-full h-[430px] sm:h-[510px] flex items-center justify-center select-none touch-pan-y cursor-grab active:cursor-grabbing"
      >
        {SLOTS.map((slotOffset, sIdx) => {
          const itemIdx = (((activeIndex + slotOffset) % N) + N) % N;
          const item = MENU_ITEMS[itemIdx];
          const isCenter = slotOffset === 0;
          const isCheesecake = item.category === "cheesecake";

          return (
            <div
              key={slotOffset}
              ref={(el) => {
                slotRefs.current[sIdx] = el;
              }}
              onClick={() => handleSlotClick(slotOffset, sIdx)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleSlotClick(slotOffset, sIdx);
                }
              }}
              aria-label={`View details for ${item.name}`}
              className={`absolute w-[240px] sm:w-[285px] h-[350px] sm:h-[410px] p-4 sm:p-5 cursor-pointer transition-[background-color,border-color,border-radius] duration-500 ease-out ${
                isCheesecake ? "rounded-[28px]" : "rounded-2xl"
              } ${
                isCenter
                  ? isCheesecake
                    ? "border-2 ring-1 ring-inset ring-[#2E1B12]/12 shadow-[0_24px_56px_rgba(46,27,18,0.18),0_6px_16px_rgba(46,27,18,0.08)]"
                    : "border-2 shadow-[0_24px_56px_rgba(46,27,18,0.18),0_6px_16px_rgba(46,27,18,0.08)]"
                  : isCheesecake
                    ? "border border-[#2E1B12]/25 bg-[#F5EDE0] ring-1 ring-inset ring-[#2E1B12]/10 shadow-[0_10px_26px_rgba(46,27,18,0.08)]"
                    : "border border-[#2E1B12]/25 bg-[#EFE3D2] shadow-[0_10px_26px_rgba(46,27,18,0.08)]"
              }`}
              style={
                isCenter
                  ? {
                      backgroundColor: item.activeBg,
                      borderColor: item.accentBorder,
                    }
                  : undefined
              }
            >
              {/* Inner swapping content */}
              <div
                ref={(el) => {
                  contentRefs.current[sIdx] = el;
                }}
                className="w-full h-full flex flex-col justify-between text-[#2E1B12] will-change-transform"
              >
                {/* Top clean meta */}
                <div className="flex items-center justify-between text-[10px] tracking-[0.14em] uppercase opacity-75">
                  <span className={isCheesecake ? "font-semibold text-[#8C3B1A]" : ""}>
                    {isCheesecake ? "Cheesecake • Eggless" : "Tiramisu • Eggless"}
                  </span>
                  <span className={isCenter ? "font-semibold text-[#8C3B1A]" : ""}>
                    {item.meta}
                  </span>
                </div>

                {/* Center framed photo + title */}
                <div className="relative flex flex-col items-center justify-center my-auto py-2">
                  <div
                    className={`w-40 h-40 sm:w-48 sm:h-48 overflow-hidden ${
                      isCheesecake ? "rounded-[24px]" : "rounded-2xl"
                    } ${
                      isCenter
                        ? "ring-1 ring-[#2E1B12]/10 shadow-[inset_0_2px_10px_rgba(46,27,18,0.06)]"
                        : ""
                    }`}
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      draggable={false}
                      className="w-full h-full object-cover mix-blend-multiply pointer-events-none"
                    />
                  </div>

                  <h3 className="mt-3.5 font-display text-xl sm:text-2xl leading-tight font-semibold tracking-tight text-center px-1">
                    {item.name}
                  </h3>
                  <p className="mt-1 text-xs text-center opacity-75">{item.note}</p>
                </div>

                <div className="flex justify-center">
                  <span className="text-[10px] tracking-[0.12em] uppercase opacity-65">
                    {isCheesecake ? "Cream Cheese • Digestive Base" : "Mascarpone • Eggless Sponge"}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Two-Part Split Product Detail Modal (GSAP Origin-Expanding) */}
      {modalItem && (
        <div
          ref={modalBackdropRef}
          onClick={closeModal}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#2E1B12]/45 backdrop-blur-[6px] overflow-y-auto"
        >
          <div
            ref={modalCardRef}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[880px] rounded-[26px] bg-[#FAF3E8] border border-[#2E1B12]/15 shadow-[0_32px_80px_rgba(24,12,6,0.35)] grid grid-cols-1 md:grid-cols-12 overflow-hidden will-change-transform my-auto"
          >
            <button
              type="button"
              onClick={closeModal}
              aria-label="Close product details"
              className="absolute top-4 right-4 z-10 h-9 w-9 rounded-full border border-[#2E1B12]/20 bg-[#FAF3E8] text-[#2E1B12] hover:bg-[#2E1B12] hover:text-[#FAF3E8] flex items-center justify-center transition-colors text-lg leading-none cursor-pointer"
            >
              ×
            </button>

            {/* Left Part: Product Photo */}
            <div
              className="md:col-span-5 p-7 sm:p-8 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-[#2E1B12]/10"
              style={{ backgroundColor: modalItem.activeBg }}
            >
              <div
                data-modal-photo
                className="w-56 h-56 sm:w-68 sm:h-68 rounded-2xl overflow-hidden will-change-transform"
              >
                <img
                  src={modalItem.image}
                  alt={modalItem.name}
                  className="w-full h-full object-cover mix-blend-multiply"
                />
              </div>

              <div
                data-highlight-pill
                className="mt-5 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FAF3E8] border border-[#8C3B1A]/25 text-xs font-semibold text-[#2E1B12] shadow-sm"
              >
                <span className="h-2 w-2 rounded-full bg-[#8C3B1A] animate-pulse" />
                <span>100% Eggless &bull; Pure Veg</span>
              </div>
            </div>

            {/* Right Part: Ingredients, Calories & Pure/Homemade Details */}
            <div className="md:col-span-7 p-6 sm:p-9 flex flex-col justify-between gap-5">
              <div data-modal-stagger>
                <p className="text-xs sm:text-sm font-semibold text-[#8C3B1A]">
                  {modalItem.meta}
                </p>
                <h3 className="mt-1 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#2E1B12]">
                  {modalItem.name}
                </h3>
                <p className="mt-2 text-sm text-[#2E1B12]/78 leading-relaxed">
                  {modalItem.description}
                </p>
              </div>

              <div data-modal-stagger className="flex flex-wrap gap-2">
                <span
                  data-highlight-pill
                  className="px-3.5 py-1.5 rounded-full bg-[#8C3B1A]/12 border border-[#8C3B1A]/25 text-xs font-semibold text-[#8C3B1A]"
                >
                  No Added Extra Sugar
                </span>
                <span
                  data-highlight-pill
                  className="px-3.5 py-1.5 rounded-full bg-[#8C3B1A]/12 border border-[#8C3B1A]/25 text-xs font-semibold text-[#8C3B1A]"
                >
                  All-Natural &amp; Homemade
                </span>
                <span
                  data-highlight-pill
                  className="px-3.5 py-1.5 rounded-full bg-[#8C3B1A]/12 border border-[#8C3B1A]/25 text-xs font-semibold text-[#8C3B1A]"
                >
                  Eggless &amp; Pure Veg
                </span>
              </div>

              <div data-modal-stagger>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#8C3B1A] mb-1.5">
                  Ingredients
                </p>
                <p className="text-sm text-[#2E1B12]/85 leading-relaxed">
                  {modalItem.ingredients}
                </p>
              </div>

              <div
                data-modal-stagger
                className="grid grid-cols-2 gap-3 rounded-2xl bg-[#2E1B12]/[0.04] border border-[#2E1B12]/10 p-4"
              >
                <div>
                  <span className="block text-[11px] text-[#2E1B12]/60">Approx. Calories</span>
                  <strong className="text-sm font-semibold text-[#2E1B12]">
                    {modalItem.calories}
                  </strong>
                </div>
                <div>
                  <span className="block text-[11px] text-[#2E1B12]/60">Weight</span>
                  <strong className="text-sm font-semibold text-[#2E1B12]">
                    {modalItem.weight}
                  </strong>
                </div>
                <div>
                  <span className="block text-[11px] text-[#2E1B12]/60">Sweetness</span>
                  <strong className="text-sm font-semibold text-[#2E1B12]">
                    No extra added sugar
                  </strong>
                </div>
                <div>
                  <span className="block text-[11px] text-[#2E1B12]/60">Base</span>
                  <strong className="text-sm font-semibold text-[#2E1B12]">
                    {modalItem.base}
                  </strong>
                </div>
              </div>

              <div data-modal-stagger className="flex flex-wrap items-center gap-4 pt-1">
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(
                    `Hi Tiramisu by Tarannum! I'd like to order ${modalItem.name} (${modalItem.weight}).`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-3 rounded-full bg-[#8C3B1A] text-[#FAF3E8] text-sm font-semibold hover:bg-[#8C3B1A]/90 transition-colors"
                >
                  Order {modalItem.name}
                </a>
                <span className="text-xs text-[#2E1B12]/65">
                  Cheesecakes use a digestive biscuit base
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
