import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { ChevronDown, VideoIcon, YoutubeIcon, Podcast, Share2Icon, SendIcon, UsersIcon, BoxIcon, HomeIcon } from "lucide-react";

const topVisualImage = "/shevify.png";

const scheduleDemoSteps = [
  {
    id: "tour-platform",
    titleStart: "Tour ",
    titleHighlight: "the platform",
    titleHighlightClass: "text-[#11131a]",
    description:
      "A Shevify rep walks you through the platform and your best-fit services.",
  },
  {
    id: "get-answers",
    titleStart: "Get ",
    titleHighlight: "answers",
    titleHighlightClass: "text-[#11131a]",
    description:
      "Ask questions and get clear guidance on how to use Shevify better.",
  },
  {
    id: "choose-plan",
    titleStart: "Choose ",
    titleHighlight: "the right plan",
    titleHighlightClass: "text-[#11131a]",
    description:
      "Pick a plan that matches your budget and brand goals.",
  },
];

const serviceTonePresets = [
  {
    overlayGradient:
      "linear-gradient(165deg, rgba(62,223,244,0.82) 0%, rgba(28,190,233,0.76) 34%, rgba(22,168,214,0.74) 100%)",
    panelGradient:
      "linear-gradient(180deg, rgba(23,190,235,0.1) 0%, rgba(29,196,236,0.86) 46%, rgba(24,176,217,0.98) 100%)",
    metricColor: "#6b2dff",
    actionColor: "#ff8a00",
    logoTone: "text-[#102d59]",
  },
  {
    overlayGradient:
      "linear-gradient(165deg, rgba(40,224,170,0.84) 0%, rgba(30,207,151,0.8) 40%, rgba(21,178,131,0.76) 100%)",
    panelGradient:
      "linear-gradient(180deg, rgba(40,222,172,0.12) 0%, rgba(35,211,159,0.88) 45%, rgba(27,192,140,0.98) 100%)",
    metricColor: "#6829ff",
    actionColor: "#7a27ff",
    logoTone: "text-white",
  },
  {
    overlayGradient:
      "linear-gradient(165deg, rgba(137,56,255,0.84) 0%, rgba(120,46,237,0.79) 40%, rgba(98,28,210,0.76) 100%)",
    panelGradient:
      "linear-gradient(180deg, rgba(128,47,255,0.15) 0%, rgba(116,41,235,0.9) 46%, rgba(90,26,194,0.98) 100%)",
    metricColor: "#ffde41",
    actionColor: "#1dd182",
    logoTone: "text-white",
  },
  {
    overlayGradient:
      "linear-gradient(165deg, rgba(255,143,42,0.84) 0%, rgba(255,127,17,0.78) 36%, rgba(241,106,0,0.74) 100%)",
    panelGradient:
      "linear-gradient(180deg, rgba(255,128,16,0.12) 0%, rgba(255,128,16,0.88) 44%, rgba(255,117,0,0.98) 100%)",
    metricColor: "#ffd52f",
    actionColor: "#7a2dff",
    logoTone: "text-white",
  },
] as const;

const shevifyResultsCards = [
  {
    id: "short-form",
    brand: "Short-Form Vertical Video Editing",
    result: "Fast hooks, cleaner pacing, and sharper cuts for higher retention.",
    icon: VideoIcon,
  },
  {
    id: "youtube-vlogs",
    brand: "YouTube Content & Vlogs Video Editing",
    result: "Long-form videos shaped for momentum, clarity, and better watch time.",
    icon: YoutubeIcon,
  },
  {
    id: "vodcast",
    brand: "Video Podcast Production",
    result: "Crisp pacing, clean audio presentation, and a more premium feel.",
    icon: Podcast,
  },
  {
    id: "repurposing",
    brand: "Social Media Content Repurposing",
    result: "Turn one recording into platform-ready assets across every channel.",
    icon: Share2Icon,
  },
  {
    id: "social-ads",
    brand: "Social Media Ads",
    result: "Ad cuts built to look sharper, land faster, and drive action.",
    icon: SendIcon,
  },
  {
    id: "testimonials",
    brand: "Corporate Testimonials",
    result: "Testimonials framed with natural lighting, warmth, and cleaner delivery.",
    icon: UsersIcon,
  },
  {
    id: "ecom-demos",
    brand: "Product Demos and unboxing",
    result: "Close-up edits that highlight texture, motion, and buying confidence.",
    icon: BoxIcon,
  },
  {
    id: "real-estate",
    brand: "Real Estate Tours and walkthrough",
    result: "Walkthroughs that feel brighter, more spacious, and easier to trust.",
    icon: HomeIcon,
  },
].map((card, index) => ({
  ...card,
  ...serviceTonePresets[index % serviceTonePresets.length],
}));

const VISIBLE_RESULTS_MOBILE = 1;
const VISIBLE_RESULTS_DESKTOP = 3;

const resultCardFills = [
  "#f59e0b",
  "#16a34a",
  "#7c3aed",
  "#2563eb",
  "#ea580c",
  "#0f766e",
  "#dc2626",
  "#4f46e5",
] as const;

const sweepVariants = {
  enter: (direction: number) => ({ x: direction > 0 ? 90 : -90, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (direction: number) => ({ x: direction > 0 ? -90 : 90, opacity: 0 }),
};

const Services = () => {
  const [activePage, setActivePage] = useState(0);
  const [direction, setDirection] = useState(1);
  const [windowWidth, setWindowWidth] = useState(typeof window !== "undefined" ? window.innerWidth : 768);
  const [isMobileDescriptionOpen, setIsMobileDescriptionOpen] = useState(false);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const visibleCount = windowWidth < 768 ? VISIBLE_RESULTS_MOBILE : VISIBLE_RESULTS_DESKTOP;
  const isMobile = windowWidth < 768;

  useEffect(() => {
    setIsMobileDescriptionOpen(false);
  }, [activePage, isMobile]);

  const visibleResults = useMemo(
    () =>
      Array.from({ length: visibleCount }, (_, index) => {
        const itemIndex = (activePage + index) % shevifyResultsCards.length;
        return shevifyResultsCards[itemIndex];
      }),
    [activePage, visibleCount],
  );

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setDirection(1);
      setActivePage((prev) => (prev + 1) % shevifyResultsCards.length);
    }, 4200);

    return () => window.clearInterval(intervalId);
  }, []);

  return (
    <section id="services" className="relative overflow-hidden bg-[#dfe1e3] pt-3 pb-14 font-sans transition-colors dark:bg-black md:pt-5 md:pb-20">
      {/* Dark mode overlay */}
      <div className="pointer-events-none absolute inset-0 z-[1]" aria-hidden="true">
        <div className="hidden dark:block absolute inset-0 bg-black/45" />
      </div>
      <div className="relative z-10">
        {/* Services Grid Section */}
        <div className="flex flex-col items-center py-12 md:py-16 lg:py-20 font-sans transition-colors">
          <div className="relative z-10 mx-auto flex w-full max-w-[1540px] flex-col items-center px-3 md:px-6 lg:px-10">
            {/* Section Title */}
            <div className="mb-8 max-w-[780px] pt-2 text-center md:mb-12">
              <motion.h3
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.36, ease: "easeOut" }}
                className="trusted-display-font text-[1.7rem] font-semibold leading-[1.12] tracking-[-0.02em] text-[#11131a] dark:text-white md:text-[2.2rem] lg:text-[2.7rem]"
              >
                Shevify delivers results
              </motion.h3>
              <p className="mx-auto mt-4 max-w-3xl text-sm leading-6 text-[#4a5568] dark:text-[#b9c2d3] md:text-base lg:text-[1.02rem]">
                Each card now explains the outcome more clearly, with richer color, depth, and a more realistic preview feel.
              </p>
            </div>

            {/* Cards Grid */}
            <div className="w-full max-w-[1540px]">
              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={activePage}
                  custom={direction}
                  variants={sweepVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.42, ease: "easeInOut" }}
                  className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6 xl:grid-cols-3 xl:gap-8"
                >
                  {visibleResults.map((item, index) => {
                    const Icon = item.icon;
                    return (
                      <motion.article
                        key={`${item.id}-${activePage}`}
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, ease: "easeOut", delay: index * 0.06 }}
                        className="group h-full overflow-hidden rounded-[32px] border border-white/20 text-left shadow-[0_20px_48px_rgba(15,23,42,0.16)] transition-transform duration-300 hover:-translate-y-1 hover:shadow-[0_24px_56px_rgba(15,23,42,0.22)] mx-auto md:max-w-[420px]"
                        style={{ background: resultCardFills[index % resultCardFills.length] }}
                      >
                        <div className="flex min-h-[200px] flex-col items-center justify-center px-6 py-7 text-center sm:min-h-[290px] sm:px-7 sm:py-10">
                          <div className="inline-flex h-28 w-28 items-center justify-center rounded-full border border-white/35 bg-white/20 shadow-[0_14px_28px_rgba(0,0,0,0.15)] backdrop-blur-[2px] transition-transform duration-300 group-hover:scale-105 md:h-32 md:w-32">
                            <Icon size={56} strokeWidth={1.8} className="text-white md:size-14" />
                          </div>

                          {isMobile ? (
                            <button
                              type="button"
                              onClick={() => setIsMobileDescriptionOpen((open) => !open)}
                              className="mt-6 inline-flex w-full max-w-[360px] items-center justify-between gap-3 rounded-[18px] bg-white/16 px-5 py-4 text-left transition-colors hover:bg-white/22"
                            >
                              <h4 className="text-[1.05rem] font-extrabold leading-[1.08] tracking-[-0.02em] text-white">
                                {item.brand}
                              </h4>
                              <motion.span
                                animate={{ rotate: isMobileDescriptionOpen ? 180 : 0 }}
                                transition={{ duration: 0.2 }}
                                className="shrink-0 text-white"
                              >
                                <ChevronDown size={20} />
                              </motion.span>
                            </button>
                          ) : (
                            <>
                              <h4 className="mt-6 text-[1.05rem] font-extrabold leading-[1.08] tracking-[-0.02em] text-white md:text-[1.18rem] lg:text-[1.28rem]">
                                {item.brand}
                              </h4>

                              <div className="mt-4 max-w-[360px] rounded-[22px] bg-white/16 px-5 py-4 text-[0.95rem] leading-[1.65] text-white/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                                {item.result}
                              </div>
                            </>
                          )}

                          <AnimatePresence initial={false}>
                            {isMobile && isMobileDescriptionOpen ? (
                              <motion.div
                                initial={{ height: 0, opacity: 0, y: -6 }}
                                animate={{ height: "auto", opacity: 1, y: 0 }}
                                exit={{ height: 0, opacity: 0, y: -6 }}
                                transition={{ duration: 0.25, ease: "easeOut" }}
                                className="mt-3 w-full max-w-[360px] overflow-hidden rounded-[22px] bg-white/16 px-5 py-4 text-[0.95rem] leading-[1.65] text-white/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                              >
                                {item.result}
                              </motion.div>
                            ) : null}
                          </AnimatePresence>
                        </div>
                      </motion.article>
                    );
                  })}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Schedule Demo Section */}
        <div className="relative z-10 px-3 md:px-5 lg:px-8 py-6 transition-colors">
          {/* match Pricing full-bleed background image + overlay (contained to this section) */}
          <img
            src="/background.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 h-full w-full select-none object-cover object-center"
            style={{ imageRendering: "-webkit-optimize-contrast" }}
          />
          <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(255,255,255,0.48)_0%,rgba(255,255,255,0.18)_30%,rgba(255,255,255,0.6)_100%)] dark:bg-[linear-gradient(180deg,rgba(0,0,0,0.32)_0%,rgba(0,0,0,0.18)_30%,rgba(0,0,0,0.5)_100%)]" />

          <div className="mx-auto grid w-full max-w-[1760px] grid-cols-1 lg:grid-cols-2">
            {/* Left Image */}
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.42, ease: "easeOut" }}
              className="relative min-h-[64px] md:min-h-[96px] lg:min-h-[128px] overflow-hidden"
            >
              <img
                src={topVisualImage}
                alt="Service planning visual"
                className="w-full object-contain object-center max-h-[340px] md:max-h-[400px] lg:max-h-[460px]"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-white/74 dark:bg-black/45" />
            </motion.div>

            {/* Right CTA Section (no orange wrapper) */}
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.42, ease: "easeOut" }}
              className="flex min-h-[64px] md:min-h-[96px] lg:min-h-[128px] flex-col justify-center px-4 md:px-7 py-4 md:py-5 font-sans text-[#11131a] subpixel-antialiased [text-rendering:optimizeLegibility] md:px-12 lg:px-14"
            >
              <h3 className="font-sans text-center text-xl md:text-2xl font-extrabold leading-[1.02] tracking-tight text-[#11131a] lg:text-3xl md:whitespace-nowrap">
                Schedule <span className="text-[#11131a]">a demo</span>
              </h3>

              <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-5">
                {scheduleDemoSteps.map((step) => (
                  <article key={step.id} className="h-full rounded-[10px] bg-white/35 px-4 py-4 text-left backdrop-blur-[1px]">
                    <h4 className="font-sans text-lg font-bold leading-none tracking-tight text-[#11131a] md:text-xl">
                      {step.titleStart}
                      <span className={step.titleHighlightClass}>{step.titleHighlight}</span>
                    </h4>
                    <p className="font-sans mt-2 text-base leading-[1.6] text-[#11131a]/90 md:text-lg">{step.description}</p>
                  </article>
                ))}
              </div>

              <div className="mt-8 flex justify-center md:mt-9">
                <a
                  href="https://calendly.com/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-10 items-center justify-center rounded-full bg-[#0ea5e9] px-7 font-sans text-sm md:text-base font-bold text-[#11131a] shadow-[0_12px_30px_rgba(14,165,233,0.32)] transition-all duration-200 hover:bg-[#0284c7] hover:-translate-y-0.5"
                >
                  Schedule A Demo
                </a>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Services;
