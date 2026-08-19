import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useRef } from "react";

const ease = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  const ref = useRef<HTMLElement>(null);

  return (
    <section
      ref={ref}
      id="top"
      className="relative z-0 -mt-[92px] flex min-h-[58svh] w-full flex-col justify-between overflow-hidden px-6 pb-6 text-white sm:px-8 md:-mt-[136px] md:min-h-[100svh] md:px-10 md:pb-10"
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

      {/* Sleek mobile app background (below md only) */}
      <div
        className="absolute inset-0 md:hidden"
        aria-hidden="true"
        style={{
          background:
            "linear-gradient(180deg, #8b1818 0%, #160404 45%, #0a0101 100%)",
        }}
      />

      {/* Main hero content */}
      <div className="relative z-10 flex flex-grow flex-col justify-start gap-3 pt-[110px] md:justify-between md:gap-10 md:pt-52">
        {/* ===== MOBILE HERO (below md) ===== */}
        <div className="flex flex-col items-center text-center md:hidden">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.15, ease }}
            className="mb-4 text-[30px] font-extrabold leading-[1.05] tracking-[-0.02em] text-white sm:text-[36px]"
          >
            <span className="block whitespace-nowrap">Professional Editors</span>
            <span className="block">for</span>
            <span className="relative block whitespace-nowrap">
              <span className="bg-gradient-to-r from-[#ff7a5c] to-[#f0514e] bg-clip-text text-transparent">
                Content That Sells
              </span>
              <svg
                className="absolute -bottom-1 left-0 w-full text-[#f0514e]"
                viewBox="0 0 300 12"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M2 9C60 3 160 2 298 6"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.25, ease }}
            className="mb-9 max-w-[300px] text-[13px] font-normal leading-relaxed text-white/70"
          >
            Premium video editing &amp; sales-focused content for social commerce platforms
          </motion.p>

          {/* Primary CTA */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.35, ease }}
            className="mb-9 flex w-full max-w-[340px] items-center justify-center gap-2.5"
          >
            <a
              href="#services"
              onClick={(e) => {
                e.preventDefault();
                document
                  .getElementById("services")
                  ?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
              className="flex-1 cursor-pointer rounded-full bg-[#eb4537] py-3 text-center text-[12px] font-bold text-white transition-colors hover:bg-[#d13c30]"
            >
              View Services
            </a>
            <Link
              to="/pricing"
              className="flex-1 rounded-full bg-[#1fc341] py-3 text-center text-[12px] font-bold text-white transition-colors hover:bg-[#1aa83a]"
            >
              See Pricing
            </Link>
          </motion.div>

          {/* Slim stats bar */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.45, ease }}
            className="flex w-full max-w-[340px] items-center justify-between rounded-full border border-black/10 bg-white px-5 py-3"
          >
            <div className="flex flex-1 flex-col items-center">
              <span className="text-sm font-extrabold leading-none text-[#ff6b5e]">2K+</span>
              <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-black">
                Projects
              </span>
            </div>
            <span className="h-6 w-px bg-black/10" />
            <div className="flex flex-1 flex-col items-center">
              <span className="text-sm font-extrabold leading-none text-[#1fc341]">96%</span>
              <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-black">
                Success
              </span>
            </div>
            <span className="h-6 w-px bg-black/10" />
            <div className="flex flex-1 flex-col items-center">
              <span className="text-sm font-extrabold leading-none text-[#ffd166]">1K+</span>
              <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-black">
                Clients
              </span>
            </div>
          </motion.div>
        </div>

        {/* ===== DESKTOP HERO (md+) ===== */}
        <div className="hidden flex-col items-center gap-3 text-center md:flex md:flex-row md:items-center md:justify-between md:gap-4 md:pl-10 md:pr-10 md:text-left">
          {/* Left column - hero text */}
          <motion.div
            className="relative z-10 w-full max-w-[520px]"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.15, ease }}
          >
            <h1 className="mb-4 text-[2rem] font-extrabold uppercase leading-[1.1] tracking-[0.5px]">
              Professional Editors
              <br />
              For Content That Sells
            </h1>
            <p className="mb-4 max-w-[340px] text-[1rem] leading-[1.55] text-white/70">
              Our team of editors turns your footage into polished videos made to sell your
              business online. From rough cuts to final delivery.
            </p>
            <Link
              to="/pricing"
              className="inline-block rounded-full bg-brand-accent px-8 py-3.5 text-[1rem] font-semibold text-white transition-colors hover:bg-brand-hover"
            >
              Get Started
            </Link>
          </motion.div>

          {/* Center subject image — desktop only */}
          <div className="relative z-[2] hidden w-full max-w-[280px] mx-auto md:pointer-events-none md:absolute md:left-1/2 md:top-[58%] md:block md:w-[min(58rem,108vw)] md:-translate-x-1/2 md:-translate-y-1/2 md:mx-0 md:max-w-none">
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
                className="h-auto w-full max-h-[118svh] object-contain drop-shadow-[0_30px_80px_rgba(0,0,0,0.55)]"
              />
            </motion.div>
          </div>

          {/* Right column - expert editors — desktop only */}
          <motion.div
            className="relative z-10 w-full max-w-[520px] -mt-[40px] ml-auto pl-40"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.15, ease }}
          >
            <h2 className="mb-4 whitespace-nowrap text-[2rem] font-extrabold uppercase leading-[1.1] tracking-[0.5px] text-left">
              EXPERT EDITORS
            </h2>
            <p className="mx-auto max-w-[320px] text-[0.95rem] leading-[1.5] text-white/70 md:mx-0 md:text-left">
              Shevify is a <strong className="font-bold text-white">team of expert video editors</strong>{" "}
              who help businesses sell online. We treat your video as craft, not
              infrastructure — every edit built to grab attention and drive results.
            </p>
          </motion.div>
        </div>

        {/* Bottom area: desktop stats + partner card */}
        <div className="hidden flex-col items-center gap-3 md:flex md:flex-row md:items-end md:justify-between md:gap-6 md:pl-10 md:pr-10">
          {/* Stats group */}
          <motion.div
            className="flex gap-3"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.45, ease }}
          >
            <div className="flex h-[110px] min-w-[140px] max-w-[140px] flex-col justify-between rounded-xl border border-white/10 bg-black p-4 backdrop-blur-[12px]">
              <div className="flex items-center gap-[6px] text-[0.75rem] font-semibold leading-[1.2] text-[#a39595] opacity-80">
                <span className="h-[7px] w-[7px] shrink-0 rounded-full bg-[#d1d1d1]" />
                Projects Delivered
              </div>
              <div className="text-[2rem] font-extrabold leading-none tracking-[-0.5px]">2K+</div>
            </div>

            <div className="flex h-[110px] min-w-[140px] max-w-[140px] flex-col justify-between rounded-xl bg-shevify-green p-4 text-[#111111]">
              <div className="flex items-center gap-[6px] text-[0.75rem] font-semibold leading-[1.2] text-[#0b3d14] opacity-80">
                <span className="h-[7px] w-[7px] shrink-0 rounded-full bg-black" />
                Success Rate
              </div>
              <div className="text-[2rem] font-extrabold leading-none tracking-[-0.5px]">96%</div>
            </div>
          </motion.div>

          {/* Partner / glass info card — desktop only */}
          <motion.div
            className="w-full max-w-[340px] rounded-2xl border border-white/10 bg-[#3a2222] p-6 backdrop-blur-[16px]"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6, ease }}
          >
            <div className="mb-2 flex items-start justify-between gap-2">
              <div className="text-[1.1rem] font-bold leading-[1.4]">
                Your Partner in Video
                <br />
                Growth
              </div>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1a1010] text-[0.95rem] text-white">
                {"\u2197"}
              </span>
            </div>
            <p className="mb-4 text-[0.85rem] leading-[1.5] text-white/70">
              From concept to cut to campaign. We handle every stage so your stories always ship
              polished and on time.
            </p>
            <div className="flex items-center gap-2">
              <div className="flex">
                <span className="h-4 w-4 rounded-full border border-[#3a2222] bg-[#ff6b6b]" />
                <span className="-ml-1.5 h-4 w-4 rounded-full border border-[#3a2222] bg-[#38c653]" />
                <span className="-ml-1.5 h-4 w-4 rounded-full border border-[#3a2222] bg-[#4a90e2]" />
              </div>
              <span className="text-[0.85rem] font-bold text-white">1000+ Happy Clients</span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export default Hero;