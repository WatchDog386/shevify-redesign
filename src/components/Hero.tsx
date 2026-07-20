import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const heroSide3DImage = "/login.png";

// Static prefix that never changes
const heroStaticPrefix = "Video Editing";

// Suffix phrases that cycle in the typewriter animation
const heroTypingSuffixes = [
  "For Your Ideas",
  "For Your Business",
  "To Sell Online",
];

export const heroSubtitleClassName =
  "hero-secondary-font mt-2 max-w-[20ch] text-[0.97rem] font-semibold tracking-[-0.01em] text-white sm:max-w-[24ch] sm:text-[1.02rem] md:max-w-[90%] lg:max-w-[90%]";

const Hero = () => {
  // Simple rotating suffix (crossfade) — shows each full phrase for 4s
  const [suffixIndex, setSuffixIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setSuffixIndex((prev) => (prev + 1) % heroTypingSuffixes.length);
    }, 4000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <section id="home-hero" className="relative min-h-[287px] overflow-hidden bg-[#dfe1e3] pt-14 pb-8 text-[#11131a] transition-colors flex flex-col justify-center md:min-h-[437px] md:pb-9 lg:min-h-[737px]">
      <img
        src="/video.png"
        alt=""
        aria-hidden="true"
        fetchpriority="high"
        loading="eager"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full select-none object-cover object-center"
        style={{
          imageRendering: "-webkit-optimize-contrast",
        }}
      />
      <div
        aria-hidden="true"
        className="hidden md:block absolute inset-0 z-0 bg-[linear-gradient(180deg,rgba(223,225,227,0.05)_0%,rgba(223,225,227,0.03)_34%,rgba(223,225,227,0.08)_100%)]"
      />
      
      {/* Mobile Card (redesigned) - visible only on small screens */}
      <div className="relative z-10 mx-auto w-full max-w-[820px] px-4 mt-6 md:hidden">
        <div className="mx-auto w-full rounded-3xl p-6 shadow-[0_8px_28px_rgba(2,6,23,0.06)] bg-transparent">
          <div className="flex flex-col items-center text-center gap-3 text-white">
            <h2 className="hero-primary-font text-3xl font-extrabold leading-snug sm:text-4xl md:text-5xl">
              <span><span className="text-white">Re-</span><span className="text-[#22C55E]">Imaging</span></span> <span><span className="text-white">Shevi</span><span className="text-[#22C55E]">fy</span></span>
            </h2>
            <div
              className="text-lg font-bold text-white min-h-[1.5rem] flex flex-wrap items-center justify-center"
              aria-label={`${heroStaticPrefix} ${heroTypingSuffixes[suffixIndex]}`}
            >
              <span className="whitespace-nowrap mr-2 text-xl font-extrabold">{heroStaticPrefix}</span>
              <span className="whitespace-nowrap text-xl font-semibold">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={suffixIndex}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.35 }}
                    className="inline-block"
                  >
                    {heroTypingSuffixes[suffixIndex]}
                  </motion.span>
                </AnimatePresence>
                <span className="ml-1 inline-block animate-pulse">|</span>
              </span>
            </div>
            <p className="mt-2 max-w-[36ch] text-[0.95rem] font-semibold text-white">
              We turn your raw footage into content that drives results.
            </p>

            <div className="mt-4 w-full flex flex-row gap-3 justify-center flex-wrap">
              <Link to="/pricing" className="header-display-font inline-flex h-10 items-center justify-center rounded-full bg-[linear-gradient(135deg,#7E3AF2_0%,#6D28D9_100%)] px-4 text-sm font-semibold text-white min-w-[120px]">
                Get Started
              </Link>
              <a href="#services" className="header-display-font inline-flex h-10 items-center justify-center rounded-full bg-[linear-gradient(135deg,#22C55E_0%,#10B981_100%)] px-4 text-sm font-semibold text-white min-w-[120px]">
                View Services
              </a>
            </div>
          </div>
        </div>
      </div>
      
      {/* Main Content Container (hidden on mobile; mobile uses the redesigned card above) */}
      <div className="relative z-10 mx-auto w-full max-w-[1500px] px-4 hidden md:grid md:grid-cols-[1.05fr_1fr] md:gap-8 md:px-8 lg:min-h-[480px] xl:px-10">
        {/* Image Section (Left) - hidden on small screens */}
        <motion.div
          initial={{ opacity: 0, scale: 0.82, x: -45, y: 30 }}
          animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
          transition={{ duration: 0.95, ease: [0.2, 0.85, 0.2, 1], delay: 0.2 }}
          className="hidden md:flex order-2 translate-y-4 items-end justify-center lg:order-1 lg:translate-y-0 lg:justify-start"
        >
          <img
            src={heroSide3DImage}
            alt="Hero Visual"
            aria-hidden="true"
            className="pointer-events-none block w-[90%] max-w-[520px] select-none object-contain object-left-bottom md:w-[80%] lg:w-[100%] lg:max-w-[540px]"
            style={{
              filter: "contrast(1.06) saturate(1.02)",
              imageRendering: "-webkit-optimize-contrast",
            }}
          />
        </motion.div>

        {/* Text Section (Right) */}
        <div className="flex w-full flex-col items-center justify-center gap-2 text-center md:order-2 md:max-w-[640px] md:gap-0">
            <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6, ease: "easeOut" }}
            className="leading-[1.06] text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.55)]"
          >
            <span className="hero-primary-font block max-w-[16ch] text-[2.5rem] font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-[3rem] md:mb-2 md:max-w-none md:text-[3.5rem] lg:mb-3 lg:text-[4rem]">
              <span><span className="text-[#0b0b0b]">Re-</span><span className="text-[#22C55E]">Imaging</span></span> <span><span className="text-[#0b0b0b]">Shevi</span><span className="text-[#22C55E]">fy</span></span>
            </span>
            <span
              className="hero-secondary-font block text-[1rem] font-medium leading-[1.18] tracking-[-0.01em] text-white sm:text-[1.06rem] md:max-w-none md:text-[1.28rem] lg:text-[1.5rem] flex flex-wrap items-center justify-center"
              aria-label={`${heroStaticPrefix} ${heroTypingSuffixes[suffixIndex]}`}
            >
                <span className="whitespace-nowrap mr-2 text-[1.15rem] font-extrabold">{heroStaticPrefix}</span>
                <span className="whitespace-nowrap text-[1.15rem] font-semibold">
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={suffixIndex}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.35 }}
                      className="inline-block"
                    >
                      {heroTypingSuffixes[suffixIndex]}
                    </motion.span>
                  </AnimatePresence>
                  <span className="ml-1 inline-block animate-pulse">|</span>
                </span>
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6, ease: "easeOut" }}
            className={heroSubtitleClassName}
          >
            We turn your raw footage into content that drives results.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.5, type: "spring", stiffness: 100 }}
            className="mt-5 flex w-full max-w-[360px] flex-col items-stretch justify-center gap-3 sm:w-auto sm:max-w-none sm:flex-row sm:items-center sm:flex-wrap"
          >
            <Link
              to="/pricing"
              className="header-display-font inline-flex h-12 w-full items-center justify-center rounded-full bg-[linear-gradient(135deg,#7E3AF2_0%,#6D28D9_100%)] px-7 text-[0.88rem] font-semibold text-white transition-transform hover:-translate-y-0.5 sm:w-auto sm:min-w-[126px]"
            >
              Get Started
            </Link>
            <a
              href="#services"
              className="header-display-font inline-flex h-12 w-full items-center justify-center rounded-full bg-[linear-gradient(135deg,#22C55E_0%,#10B981_100%)] px-7 text-[0.88rem] font-semibold text-white transition-transform hover:-translate-y-0.5 sm:w-auto sm:min-w-[154px]"
            >
              View Services
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Hero;