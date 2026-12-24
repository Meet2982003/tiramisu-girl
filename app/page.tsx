import HeroAnimation from "./HeroAnimation";
import ScrollAnimations from "./ScrollAnimations";
import IntroOverlay from "./IntroOverlay";
import MenuSection from "./MenuSection";

export default function Home() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-[#FAF3E8] text-[#2E1B12]">
      <IntroOverlay />
      <ScrollAnimations />
      {/* Header */}
      <header data-gsap="hero-left" className="max-w-7xl mx-auto px-5 sm:px-10 py-5 flex items-center justify-between gap-4">
        <a href="#" className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#2E1B12]">
          Tiramisu <span className="italic text-[#8C3B1A] font-medium">by Tarannum</span>
        </a>

        <nav className="flex items-center gap-4 sm:gap-7 text-sm font-medium text-[#2E1B12]/80">
          <a href="#menu" className="hidden sm:inline hover:text-[#8C3B1A] transition-colors">
            Menu
          </a>
          <a href="#occasions" className="hidden md:inline hover:text-[#8C3B1A] transition-colors">
            Events and bulk
          </a>
          {/* <a href="#occasions" className="hidden lg:inline hover:text-[#8C3B1A] transition-colors">
            Café partners
          </a> */}
          <a
            href="#enquiry"
            className="px-4 py-2 rounded-full bg-[#8C3B1A] text-[#FAF3E8] text-sm font-semibold hover:bg-[#8C3B1A]/90 transition-colors"
          >
            Order
          </a>
        </nav>
      </header>

      <main>
        {/* Hero (Mobile: Headline -> Animation -> Buttons; Desktop: Full-width two columns) */}
        <section id="hero-section" className="max-w-7xl mx-auto px-5 sm:px-10 pt-2 pb-16 sm:py-12 min-h-[calc(100vh-80px)] flex items-center">
          <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-center">
            {/* Headline */}
            <div data-gsap="hero-left" className="order-1 lg:col-span-5 lg:self-end">
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.06] tracking-tight text-[#2E1B12]">
                Square boxes of <span className="italic text-[#8C3B1A]">tiramisu</span>, layered fresh every morning.
              </h1>
            </div>

            {/* TiramisuScene Animation (mounted only once, blends into #FAF3E8 with no card border) */}
            <div data-gsap="hero-scene" className="order-2 lg:col-span-7 lg:row-span-2 flex justify-center">
              <HeroAnimation />
            </div>

            {/* Short line + Order now + See the menu */}
            <div data-gsap="hero-left" className="order-3 lg:col-span-5 lg:self-start">
              <p className="text-base sm:text-lg text-[#2E1B12]/78 max-w-md leading-relaxed">
                Handcrafted mascarpone, espresso-soaked sponge, and dark cocoa for home tables, events, and cafés.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-5">
                <a
                  href="#enquiry"
                  className="px-7 py-3.5 rounded-full bg-[#8C3B1A] text-[#FAF3E8] text-sm sm:text-base font-semibold hover:bg-[#8C3B1A]/90 transition-colors"
                >
                  Order now
                </a>
                <a
                  href="#menu"
                  className="text-sm sm:text-base font-semibold text-[#2E1B12] border-b border-[#2E1B12]/40 pb-0.5 hover:border-[#8C3B1A] hover:text-[#8C3B1A] transition-colors"
                >
                  See the menu
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Infinite GSAP 3D Perspective Card Slider Menu */}
        <MenuSection />
      </main>
    </div>
  );
}
