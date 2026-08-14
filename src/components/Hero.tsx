import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Link } from "react-router-dom";
import { useRef } from "react";
import { useIsMobile } from "@/hooks/use-mobile";

const ease = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const isMobile = useIsMobile();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "8%"]);

  return (
    <section
      ref={ref}
      id="top"
      className="relative z-0 -mt-[84px] flex min-h-[100svh] w-full flex-col justify-between overflow-hidden px-6 pb-8 text-white sm:px-8 md:-mt-[136px] md:px-10 md:pb-10"
      style={{
        background:
          "radial-gradient(circle at 50% 30%, #8b1818 0%, #350b0b 80%)",
      }}
    >
      {/* Giant watermark marquee text */}
      <div
        className="pointer-events-none absolute inset-x-0 top-[55%] z-[1] -translate-y-1/2 select-none overflow-hidden"
        aria-hidden="true"
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, ease }}
          className="trusted-marquee-track marquee-track text-[clamp(4rem,14vw,15rem)] font-extrabold leading-none tracking-[-0.02em] text-white/[0.04]"
        >
          {[0, 1].map((copy) => (
            <span key={copy} className="flex shrink-0 items-center whitespace-nowrap">
              <span className="px-6">GROW YOUR BUSINESS WITH SHEVIFY</span>
              <span className="px-6 text-[0.35em] font-normal tracking-[0.3em]">✦</span>
            </span>
          ))}
        </motion.div>
      </div>

      {/* Main hero content */}
      <div className="relative z-10 flex flex-grow flex-col justify-start gap-5 pt-[124px] md:justify-between md:gap-10 md:pt-52">
        {/* Top group: mobile stacked + centered, desktop side-by-side columns */}
        <div className="flex flex-col items-center gap-5 text-center md:flex-row md:items-start md:justify-between md:gap-4 md:pl-10 md:pr-10 md:text-left">
          {/* Left column - hero text */}
          <motion.div
            className="w-full max-w-[320px] md:max-w-[520px]"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.15, ease }}
          >
            <h1 className="mb-2 text-[1.15rem] font-extrabold uppercase leading-[1.2] tracking-[0.5px] md:mb-3 md:text-[1.9rem] md:leading-[1.15]">
              Professional Editors
              <br />
              For Content That Sells
            </h1>
            <p className="mx-auto mb-4 max-w-[320px] text-[0.75rem] leading-[1.5] text-white/70 md:mx-0 md:text-[0.95rem]">
              Our team of editors turns your footage into polished videos made to sell your
              business online. From rough cuts to final delivery.
            </p>
            <Link
              to="/pricing"
              className="inline-block rounded-full bg-brand-accent px-6 py-2.5 text-[0.75rem] font-semibold text-white transition-colors hover:bg-brand-hover md:px-6 md:py-3 md:text-[1rem]"
            >
              Get Started
            </Link>
          </motion.div>

          {/* Center subject image - in flow on mobile, absolute on desktop */}
          <div className="relative z-[2] w-[190px] max-w-full sm:w-[230px] md:pointer-events-none md:absolute md:left-1/2 md:top-[62%] md:w-[min(74rem,128vw)] md:-translate-x-1/2 md:-translate-y-1/2">
            <motion.div
              style={isMobile ? { y } : undefined}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.1, ease }}
            >
              <img
                src="/hero.png"
                width={1600}
                height={1600}
                alt="Shevify video editing company"
                className="h-auto w-full max-h-[32svh] object-contain drop-shadow-[0_30px_80px_rgba(0,0,0,0.55)] md:max-h-[118svh]"
              />
            </motion.div>
          </div>

          {/* Right column - expert editors */}
          <motion.div
            className="w-full max-w-[320px] md:max-w-[520px]"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3, ease }}
          >
            <h2 className="mb-2 whitespace-nowrap text-[1.1rem] font-extrabold uppercase leading-none tracking-[-0.5px] md:mb-4 md:whitespace-nowrap md:text-[3rem] md:leading-[0.95] md:text-left">
              EXPERT EDITORS
            </h2>
            <p className="mx-auto max-w-[320px] text-[0.75rem] leading-[1.5] text-white/70 md:mx-0 md:text-[0.95rem] md:text-left">
              Shevify is a <strong className="font-bold text-white">team of expert video editors</strong>{" "}
              who help businesses sell online. We treat your video as craft, not
              infrastructure — every edit built to grab attention and drive results.
            </p>
          </motion.div>
        </div>

        {/* Bottom cards: mobile stacked, desktop row */}
        <div className="flex flex-col items-center gap-4 md:flex-row md:items-end md:justify-between md:gap-6 md:pl-10 md:pr-10">
          {/* Stats group */}
          <motion.div
            className="grid w-full max-w-[320px] grid-cols-2 gap-4 md:flex md:w-auto md:max-w-none md:gap-3"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.45, ease }}
          >
            <div className="flex flex-1 h-[84px] flex-col justify-between rounded-2xl border border-white/10 bg-[#3a2222] p-4 backdrop-blur-[12px] md:h-[120px] md:min-w-[150px] md:max-w-[150px] md:rounded-xl md:p-4">
              <div className="flex items-center gap-[6px] text-[0.68rem] font-semibold leading-[1.2] text-[#a39595] md:text-[0.8rem] md:opacity-80">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#d1d1d1] md:h-[7px] md:w-[7px]" />
                Projects Delivered
              </div>
              <div className="text-[1.5rem] font-extrabold leading-none tracking-[-0.5px] md:text-[2.2rem]">2K+</div>
            </div>

            <div className="flex flex-1 h-[84px] flex-col justify-between rounded-2xl bg-white p-4 text-[#111111] md:h-[120px] md:min-w-[150px] md:max-w-[150px] md:rounded-xl md:p-4">
              <div className="flex items-center gap-[6px] text-[0.68rem] font-semibold leading-[1.2] text-[#555555] md:text-[0.8rem] md:opacity-80">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-black md:h-[7px] md:w-[7px]" />
                Success Rate
              </div>
              <div className="text-[1.5rem] font-extrabold leading-none tracking-[-0.5px] md:text-[2.2rem]">96%</div>
            </div>
          </motion.div>

          {/* Avatars row - mobile only */}
          <div className="w-full max-w-[320px] md:hidden">
            <div className="flex items-center justify-center rounded-full bg-[#3a2222] px-5 py-2">
              <div className="flex">
                <span className="h-8 w-8 rounded-full border-2 border-[#3a2222] bg-[#ff8a8a]" />
                <span className="-ml-3 h-8 w-8 rounded-full border-2 border-[#3a2222] bg-[#888888]" />
                <span className="-ml-3 h-8 w-8 rounded-full border-2 border-[#3a2222] bg-[#38c653]" />
                <span className="-ml-3 h-8 w-8 rounded-full border-2 border-[#3a2222] bg-[#888888]" />
                <span className="-ml-3 h-8 w-8 rounded-full border-2 border-[#3a2222] bg-[#4a90e2]" />
              </div>
            </div>
          </div>

          {/* Partner / glass info card */}
          <motion.div
            className="w-full max-w-[320px] rounded-2xl border border-white/10 bg-[#3a2222] p-5 backdrop-blur-[16px] md:max-w-[340px] md:rounded-xl md:p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6, ease }}
          >
            <div className="mb-2 flex items-start justify-between gap-2">
              <div className="text-[0.85rem] font-bold leading-[1.4] md:text-[1.1rem]">
                Your Partner in Video
                <br />
                Growth
              </div>
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#1a1010] text-[0.75rem] text-white md:h-8 md:w-8 md:text-[0.95rem]">
                {"\u2197"}
              </span>
            </div>
            <p className="mb-3 text-[0.7rem] leading-[1.5] text-white/70 md:mb-4 md:text-[0.85rem]">
              From concept to cut to campaign. We handle every stage so your stories always ship
              polished and on time.
            </p>
            <div className="flex items-center gap-2">
              <div className="flex">
                <span className="h-4 w-4 rounded-full border border-[#3a2222] bg-[#ff6b6b]" />
                <span className="-ml-1.5 h-4 w-4 rounded-full border border-[#3a2222] bg-[#38c653]" />
                <span className="-ml-1.5 h-4 w-4 rounded-full border border-[#3a2222] bg-[#4a90e2]" />
              </div>
              <span className="text-[0.7rem] font-semibold md:text-[0.85rem] md:font-bold">1000+ Happy Clients</span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
