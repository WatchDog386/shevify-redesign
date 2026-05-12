import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { VideoIcon, YoutubeIcon, Podcast, Share2Icon, SendIcon, UsersIcon, BoxIcon, HomeIcon, ChevronDown } from "lucide-react";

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
const VISIBLE_RESULTS_MD = 2;
const VISIBLE_RESULTS_LG = 3;

const sweepVariants = {
  enter: (direction: number) => ({ x: direction > 0 ? 90 : -90, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (direction: number) => ({ x: direction > 0 ? -90 : 90, opacity: 0 }),
};

const Services = () => {
  const [activePage, setActivePage] = useState(0);
  const [direction, setDirection] = useState(1);
  const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 768);
  const [expandedStep, setExpandedStep] = useState<string | null>("tour-platform");

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const visibleCount = windowWidth < 768 ? VISIBLE_RESULTS_MOBILE : windowWidth < 1280 ? VISIBLE_RESULTS_MD : VISIBLE_RESULTS_LG;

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
  }, [visibleCount]);

  return (
    <section id="services" className="relative overflow-hidden bg-[#dfe1e3] pt-0 pb-14 font-sans transition-colors dark:bg-black md:pt-0 md:pb-20">
      {/* Dark mode overlay */}
      <div className="pointer-events-none absolute inset-0 z-[1]" aria-hidden="true">
        <div className="hidden dark:block absolute inset-0 bg-black/45" />
      </div>
      <div className="relative z-10">
        {/* Services Grid Section */}
        <div className="flex flex-col items-center py-12 md:py-16 lg:py-20 font-sans transition-colors px-3 sm:px-6">
          <div className="relative z-10 mx-auto flex w-full max-w-[1540px] flex-col items-center">
            {/* Section Title */}
            <div className="mb-8 pt-2 text-center md:mb-12">
              <motion.h3
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.36, ease: "easeOut" }}
                className="text-lg font-normal leading-[1.12] tracking-tight text-[#11131a] dark:text-[#edf2ff] md:text-[1.6rem] lg:text-[2.1rem]"
              >
                Shevify delivers results
              </motion.h3>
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
                        className="flex flex-col items-center text-center"
                      >
                        {/* Icon */}
                        <div className="mb-6 flex items-center justify-center">
                          <Icon size={64} strokeWidth={1.5} className="text-[#ff6b35]" />
                        </div>

                        {/* Title */}
                        <h4 className="mb-4 text-lg font-bold leading-[1.1] tracking-tight text-[#ff6b35] md:text-xl">
                          {item.brand}
                        </h4>

                        {/* Description */}
                        <p className="mb-6 text-sm leading-[1.6] text-[#6a7280] dark:text-[#d1d5db] md:text-base">
                          {item.result}
                        </p>
                      </motion.article>
                    );
                  })}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Schedule Demo Section */}
        <div className="relative z-10 bg-[#dfe1e3] px-3 md:px-5 lg:px-8 py-0 transition-colors dark:bg-[#05070c]">
          <div className="mx-auto grid w-full max-w-[1760px] grid-cols-1 lg:grid-cols-2 rounded-2xl md:rounded-none overflow-hidden shadow-md">
            {/* Left Image - Hidden on mobile */}
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.42, ease: "easeOut" }}
              className="hidden md:block relative min-h-[120px] md:min-h-[180px] lg:min-h-[260px] overflow-hidden"
            >
              <img
                src={topVisualImage}
                alt="Service planning visual"
                className="h-full w-full object-cover object-center"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-white/74 dark:bg-black/45" />
            </motion.div>

            {/* Right CTA Section */}
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.42, ease: "easeOut" }}
              className="flex min-h-[120px] md:min-h-[180px] lg:min-h-[260px] flex-col justify-center bg-[#f18a2b] px-4 md:px-7 py-3 md:py-5 font-sans text-[#11131a] subpixel-antialiased [text-rendering:optimizeLegibility] md:px-12 lg:min-h-[260px] lg:px-14 lg:py-6"
            >
              <h3 className="font-sans text-center text-lg md:text-xl font-extrabold leading-[1.03] tracking-tight text-[#11131a] lg:text-2xl md:whitespace-nowrap">
                Schedule <span className="text-[#11131a]">a demo</span>
              </h3>

              <div className="mt-8 grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-5">
                {scheduleDemoSteps.map((step) => (
                  <div key={step.id}>
                    {/* Mobile: Collapsible */}
                    <button
                      onClick={() => setExpandedStep(expandedStep === step.id ? null : step.id)}
                      className="md:hidden w-full rounded-lg bg-white/35 px-4 py-3 text-left backdrop-blur-[1px] transition-colors hover:bg-white/45"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="font-sans text-sm font-bold leading-none tracking-tight text-[#11131a]">
                          {step.titleStart}
                          <span className={step.titleHighlightClass}>{step.titleHighlight}</span>
                        </h4>
                        <motion.div
                          animate={{ rotate: expandedStep === step.id ? 180 : 0 }}
                          transition={{ duration: 0.2 }}
                          className="shrink-0"
                        >
                          <ChevronDown size={18} className="text-[#11131a]" />
                        </motion.div>
                      </div>
                      
                      <AnimatePresence>
                        {expandedStep === step.id && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="overflow-hidden"
                          >
                            <p className="font-sans mt-2 text-xs leading-[1.4] text-[#11131a]/90">{step.description}</p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </button>

                    {/* Desktop: Static Cards */}
                    <article className="hidden md:block h-full rounded-none bg-white/35 px-4 py-4 text-left backdrop-blur-[1px]">
                      <h4 className="font-sans text-base font-bold leading-none tracking-tight text-[#11131a] md:text-lg">
                        {step.titleStart}
                        <span className={step.titleHighlightClass}>{step.titleHighlight}</span>
                      </h4>
                      <p className="font-sans mt-2 text-sm leading-[1.55] text-[#11131a]/90 md:text-base">{step.description}</p>
                    </article>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex justify-center md:mt-9">
                <a
                  href="https://calendly.com/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-10 items-center justify-center rounded-full bg-[#0ea5e9] px-7 font-sans text-xs font-bold text-[#11131a] shadow-[0_12px_30px_rgba(14,165,233,0.32)] transition-all duration-200 hover:bg-[#0284c7] hover:-translate-y-0.5"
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
