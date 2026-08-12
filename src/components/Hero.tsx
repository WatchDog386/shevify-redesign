import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Link } from "react-router-dom";
import { useRef } from "react";

const ease = [0.22, 1, 0.36, 1] as const;

const NAV_LINKS = [
  { label: "Work", href: "#top" },
  { label: "Services", href: "/services" },
  { label: "About", href: "#top" },
  { label: "Contact", href: "/contact" },
];

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "8%"]);

  return (
    <section
      ref={ref}
      id="top"
      className="relative z-0 -mt-[124px] flex min-h-[100svh] w-full flex-col justify-between overflow-hidden px-6 pb-8 text-white sm:px-8 md:-mt-[136px] md:px-10 md:pb-10"
      style={{
        background:
          "radial-gradient(circle at 40% 45%, #e84d31 0%, #8a1d1d 30%, #2a080c 65%, #120205 100%)",
      }}
    >
      {/* Giant watermark text */}
      <motion.div
        className="pointer-events-none absolute left-1/2 top-[55%] z-[1] -translate-x-1/2 -translate-y-1/2 select-none whitespace-nowrap text-[clamp(6rem,16vw,15rem)] font-extrabold leading-none tracking-[-0.02em] text-white/[0.22]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.2, ease }}
        aria-hidden="true"
      >
        CREATIVE
      </motion.div>

      {/* Center subject image */}
      <div className="pointer-events-none absolute left-1/2 top-[62%] z-[2] w-[min(56rem,100vw)] -translate-x-1/2 -translate-y-1/2">
        <motion.div
          style={{ y }}
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.1, ease }}
        >
          <img
            src="/hero.png"
            width={1600}
            height={1600}
            alt="Shevify video editing studio"
            className="h-auto w-full max-h-[95svh] object-contain drop-shadow-[0_30px_80px_rgba(0,0,0,0.55)]"
          />
        </motion.div>
      </div>

      {/* Main hero content */}
      <div className="relative z-10 flex flex-grow flex-col justify-between gap-10 pt-48 md:pt-52">
        <div className="flex flex-col justify-between gap-10 pl-[75px] pr-[75px] md:flex-row md:items-start md:pl-[75px] md:pr-[75px]">
          {/* Left column */}
          <motion.div
            className="w-full max-w-[310px]"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.15, ease }}
          >
            <h1 className="mb-3 text-[1.35rem] font-extrabold uppercase leading-[1.15] tracking-[0.5px]">
              Give your brand a story it can actually grow into
            </h1>
            <p className="mb-5 text-[0.72rem] leading-[1.4] text-white/70">
              From considered edits to campaigns your audience trusts. First principles to
              production-ready deliver.
            </p>
            <Link
              to="/schedule-demo"
              className="inline-block rounded-full bg-brand-accent px-5 py-[9px] text-[0.78rem] font-semibold text-white transition-colors hover:bg-brand-hover"
            >
              Book a Session
            </Link>
          </motion.div>

          {/* Right column */}
          <motion.div
            className="max-w-[280px] text-left md:text-right"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3, ease }}
          >
            <h2 className="mb-4 text-[2.2rem] font-extrabold uppercase leading-[0.95] tracking-[-0.5px]">
              CREATIVE
              <br />
              STUDIO
            </h2>
            <p className="text-[0.7rem] leading-[1.45] text-white/70">
              Shevify is a <strong className="font-bold text-white">Creative Studio</strong> that
              treats video as craft, not infrastructure. We build for teams who want every frame to
              feel intentional, working from first cut to final delivery.
            </p>
          </motion.div>
        </div>

        {/* Bottom floating cards */}
        <div className="flex flex-wrap items-end justify-between gap-6 pl-[75px] pr-[75px]">
          {/* Stats group */}
          <motion.div
            className="flex gap-3"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.45, ease }}
          >
            <div className="flex flex-1 h-[85px] min-w-[105px] max-w-[105px] flex-col justify-between rounded-xl border border-white/15 bg-white/10 p-3 backdrop-blur-[12px]">
              <div className="flex items-center gap-[5px] text-[0.58rem] font-semibold opacity-80">
                <span className="h-[5px] w-[5px] rounded-full bg-current" />
                Projects Delivered
              </div>
              <div className="text-[1.55rem] font-extrabold tracking-[-0.5px]">2K+</div>
            </div>

            <div className="flex flex-1 h-[85px] min-w-[105px] max-w-[105px] flex-col justify-between rounded-xl bg-white p-3 text-[#111111]">
              <div className="flex items-center gap-[5px] text-[0.58rem] font-semibold opacity-80">
                <span className="h-[5px] w-[5px] rounded-full bg-current" />
                Success Rate
              </div>
              <div className="text-[1.55rem] font-extrabold tracking-[-0.5px]">96%</div>
            </div>
          </motion.div>

          {/* Glass info card */}
          <motion.div
            className="w-full max-w-[240px] rounded-xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-[16px]"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6, ease }}
          >
            <div className="mb-2 flex items-start justify-between">
              <div className="max-w-[150px] text-[0.8rem] font-bold leading-[1.2]">
                Your Partner in Video Growth
              </div>
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-black text-[0.7rem] text-white">
                {"\u2197"}
              </span>
            </div>
            <p className="mb-3 text-[0.58rem] leading-[1.35] text-white/70">
              From concept to cut to campaign. We handle every stage so your stories always ship
              polished and on time.
            </p>
            <div className="flex items-center gap-2">
              <div className="flex">
                <span className="h-[18px] w-[18px] rounded-full border-[1.5px] border-[#222] bg-[#e06c75]" />
                <span className="ml-[-5px] h-[18px] w-[18px] rounded-full border-[1.5px] border-[#222] bg-[#98c379]" />
                <span className="ml-[-5px] h-[18px] w-[18px] rounded-full border-[1.5px] border-[#222] bg-[#61afef]" />
              </div>
              <span className="text-[0.6rem] font-bold">1000+ Happy Clients</span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export default Hero;