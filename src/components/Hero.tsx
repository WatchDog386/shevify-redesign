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
      className="relative z-0 -mt-[92px] flex min-h-[calc(100svh-56px)] w-full flex-col justify-between overflow-hidden px-6 pb-3 text-white sm:px-8 md:-mt-[136px] md:min-h-[100svh] md:px-10 md:pb-10"
      style={{
        background:
          "radial-gradient(circle at 50% 30%, #8b1818 0%, #350b0b 80%)",
      }}
    >
      {/* Giant watermark marquee text — desktop only */}
      <div
        className="pointer-events-none absolute inset-x-0 top-[55%] z-[1] -translate-y-1/2 select-none overflow-hidden hidden md:block"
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

      {/* Mobile background image — fills hero behind content, mobile only */}
      <div className="pointer-events-none absolute inset-0 z-[1] overflow-hidden md:hidden" aria-hidden="true">
        <motion.img
          src="/hero.png"
          width={1600}
          height={1600}
          alt=""
          style={isMobile ? { y } : undefined}
          className="h-full w-full object-cover opacity-25"
        />
        {/* Bottom darkening gradient — mobile only */}
        <div className="absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-black/75 via-black/40 to-transparent" />
      </div>

      {/* Main hero content */}
      <div className="relative z-10 flex flex-grow flex-col justify-start gap-10 pt-[96px] pb-0 md:justify-between md:gap-10 md:pt-52 md:pb-0">
        {/* Top group: compact mobile stack, desktop side-by-side columns */}
        <div className="flex flex-col items-center gap-3 text-center md:static md:flex-row md:items-center md:justify-between md:gap-4 md:pl-10 md:pr-10 md:text-left">
          {/* Left column - hero text */}
          <motion.div
            className="relative z-10 w-full max-w-[350px] md:max-w-[520px]"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.15, ease }}
          >
            {/* Mobile: compact trust pill above headline */}
            <h1 className="mb-3 text-[1.85rem] font-bold normal-case leading-[1.25] tracking-normal md:mb-4 md:text-[2rem] md:font-extrabold md:uppercase md:leading-[1.1] md:tracking-[0.5px]">
              Professional Editors
              <br />
              For Content That Sells
            </h1>
            <p className="mx-auto mb-8 max-w-[350px] text-[1rem] leading-[1.6] text-white/85 md:mx-0 md:mb-5 md:max-w-none md:text-[1rem] md:leading-[1.55] md:text-white/70">
              Our team of editors turns your footage into polished videos made to sell your
              business online. From rough cuts to final delivery.
            </p>
            {/* Mobile CTA pair */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.35, ease }}
              className="flex w-full max-w-[360px] mx-auto items-center justify-center gap-3 md:hidden"
            >
              <a
                href="#services"
                onClick={(e) => {
                  e.preventDefault();
                  document
                    .getElementById("services")
                    ?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
                className="flex-1 cursor-pointer rounded-full bg-[#eb4537] py-4 text-center text-[15px] font-bold text-white transition-colors hover:bg-[#d13c30]"
              >
                View Services
              </a>
              <Link
                to="/pricing"
                className="flex-1 rounded-full bg-[#1fc341] py-4 text-center text-[15px] font-bold text-white transition-colors hover:bg-[#1aa83a]"
              >
                See Pricing
              </Link>
            </motion.div>

            <Link
              to="/pricing"
              className="hidden rounded-full bg-brand-accent px-7 py-3 text-[0.82rem] font-semibold text-white transition-colors hover:bg-brand-hover md:inline-block md:px-8 md:py-3.5 md:text-[1rem]"
            >
              Get Started
            </Link>
          </motion.div>

          {/* Center subject image — desktop only (mobile version is the background) */}
          <div className="relative z-[2] hidden w-full max-w-[280px] mx-auto md:pointer-events-none md:absolute md:left-1/2 md:bottom-0 md:block md:w-[58rem] md:translate-x-[-50%] md:translate-y-[3rem] md:mx-0 md:max-w-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.1, ease }}
            >
              <img
                src="/hero.png"
                width={1600}
                height={1600}
                alt="Shevify video editing company"
                className="h-auto w-full max-w-[100vw] object-contain object-bottom drop-shadow-[0_30px_80px_rgba(0,0,0,0.55)] md:max-h-[min(58rem,calc(100svh-14rem))]"
              />
            </motion.div>
          </div>

          {/* Right column - expert editors — desktop only */}
          <motion.div
            className="relative z-10 hidden w-full max-w-[320px] md:block md:max-w-[520px] md:-mt-[40px] md:ml-auto md:pl-40"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.15, ease }}
          >
            <h2 className="mb-4 whitespace-nowrap text-[1.1rem] font-extrabold uppercase leading-[1.15] tracking-[0.5px] text-left md:text-[2rem] md:leading-[1.1]">
              EXPERT EDITORS
            </h2>
            <p className="mx-auto max-w-[320px] text-[0.95rem] leading-[1.5] text-white/70 md:mx-0 md:text-left">
              Shevify is a <strong className="font-bold text-white">team of expert video editors</strong>{" "}
              who help businesses sell online. We treat your video as craft, not
              infrastructure — every edit built to grab attention and drive results.
            </p>
          </motion.div>
        </div>

        {/* Bottom area: Positioned on mobile with refined bottom clearance */}
        <div className="mt-[80px] flex flex-col items-center gap-4 md:mt-0 md:flex-row md:items-end md:justify-between md:gap-6 md:pl-10 md:pr-10 md:-mb-3">
          {/* Mobile-only happy clients chip */}
          <motion.div
            className="flex items-center gap-2 -mt-6 md:hidden"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.55, ease }}
          >
            <div className="flex">
              <span className="h-5 w-5 rounded-full border border-[#3a2222] bg-[#ff6b6b]" />
              <span className="-ml-1.5 h-5 w-5 rounded-full border border-[#3a2222] bg-[#38c653]" />
              <span className="-ml-1.5 h-5 w-5 rounded-full border border-[#3a2222] bg-[#4a90e2]" />
            </div>
            <span className="text-[0.85rem] font-semibold text-white">1000+ Happy Clients</span>
          </motion.div>

          {/* Stats group — compact on mobile */}
          <motion.div
            className="grid w-full max-w-[360px] grid-cols-2 gap-3 md:flex md:w-auto md:max-w-none md:gap-3"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.45, ease }}
          >
            <div className="flex flex-1 h-[100px] flex-col justify-between rounded-xl border border-white/10 bg-black px-4 py-4 backdrop-blur-[12px] md:h-[110px] md:min-w-[140px] md:max-w-[140px] md:rounded-xl md:p-4">
              <div className="flex items-center gap-[6px] text-[0.7rem] font-semibold leading-[1.2] text-[#a39595] md:text-[0.75rem] md:opacity-80">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#d1d1d1] md:h-[7px] md:w-[7px]" />
                Projects Delivered
              </div>
              <div className="text-[2rem] font-extrabold leading-none tracking-[-0.5px] md:text-[2rem]">2K+</div>
            </div>

            <div className="flex flex-1 h-[100px] flex-col justify-between rounded-xl bg-shevify-green px-4 py-4 text-[#111111] md:h-[110px] md:min-w-[140px] md:max-w-[140px] md:rounded-xl md:p-4">
              <div className="flex items-center gap-[6px] text-[0.7rem] font-semibold leading-[1.2] text-[#0b3d14] md:text-[0.75rem] md:opacity-80">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-black md:h-[7px] md:w-[7px]" />
                Success Rate
              </div>
              <div className="text-[2rem] font-extrabold leading-none tracking-[-0.5px] md:text-[2rem]">96%</div>
            </div>
          </motion.div>

          {/* Partner / glass info card — desktop only */}
          <motion.div
            className="hidden w-full max-w-[340px] rounded-2xl border border-white/10 bg-[#3a2222] p-5 backdrop-blur-[16px] md:block md:max-w-[340px] md:rounded-xl md:p-6"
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
              <span className="text-[0.85rem] font-semibold text-white md:font-bold">1000+ Happy Clients</span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export default Hero;