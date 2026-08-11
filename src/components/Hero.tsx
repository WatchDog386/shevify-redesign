import { motion } from "framer-motion";
import { Link } from "react-router-dom";


const heroSide3DImage = "/hero.png";

export const heroSubtitleClassName =
  "hero-secondary-font mt-2 max-w-[24ch] text-[0.97rem] font-semibold tracking-[-0.01em] text-slate-600 sm:max-w-[28ch] sm:text-[1.02rem] md:max-w-[90%] lg:max-w-[90%]";

const Hero = () => {
  return (
    <section
      id="home-hero"
      className="hero-dark-bg relative overflow-hidden py-8 text-white sm:py-12 md:py-16 lg:py-28 xl:py-32"
    >
      <div className="relative z-10 mx-auto grid w-full max-w-[1200px] grid-cols-1 items-center gap-6 px-4 sm:gap-8 md:grid-cols-12 md:gap-8 md:px-8 lg:gap-12 xl:px-10">
        {/* Text Column */}
        <div className="space-y-5 md:col-span-7 md:space-y-7">
          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.6, ease: "easeOut" }}
            className="hero-anton-font text-[1.9rem] leading-[1.08] text-white sm:text-[2.4rem] sm:leading-[1.05] lg:text-6xl"
          >
            Professional Video
            <br />
            <span className="whitespace-nowrap">
              Editing & <span className="hero-outlined-text">Post-Production</span>
            </span>
            <br />
            Services
          </motion.h1>

          {/* CTA Group */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5, ease: "easeOut" }}
            className="flex flex-wrap items-center gap-3 pt-1 sm:gap-4"
          >
            <Link
              to="/schedule-demo"
              className="inline-flex items-center gap-2 rounded-full bg-[#e53935] px-5 py-2.5 text-[0.78rem] font-bold uppercase tracking-[0.5px] text-white shadow-lg shadow-[#e53935]/30 transition hover:bg-[#c62828] sm:px-7 sm:py-3 sm:text-[0.85rem]"
            >
              Get Started Now
            </Link>
            <a
              href="#services"
              className="inline-flex items-center gap-2 rounded-full border-2 border-[#e53935] bg-transparent px-5 py-2.5 text-[0.78rem] font-bold uppercase tracking-[0.5px] text-[#e53935] transition hover:bg-[#e53935]/10 sm:px-7 sm:py-3 sm:text-[0.85rem]"
            >
              Portfolio
            </a>
          </motion.div>

          {/* Description */}
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.5, ease: "easeOut" }}
            className="max-w-[450px] text-[0.88rem] font-bold leading-[1.5] text-[#d1d1d1] sm:text-[0.95rem]"
          >
            Shevify is a leading video editing and post-production outsourcing
            partner to video content creators and production houses worldwide.
          </motion.p>

        </div>

        {/* Media Column */}
        <div className="relative flex items-center justify-center py-4 sm:py-6 md:col-span-5 lg:ml-0 xl:ml-0">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: [0.2, 0.85, 0.2, 1], delay: 0.2 }}
            className="relative z-10 w-full max-w-[320px] sm:max-w-[440px] md:max-w-none"
          >
            <img
              src={heroSide3DImage}
              alt="Hero Visual"
              className="pointer-events-none block w-full select-none object-contain drop-shadow-[0_20px_30px_rgba(0,0,0,0.7)] lg:w-[560px] lg:max-w-none lg:translate-y-20 xl:w-[620px] xl:translate-y-28"
              style={{
                filter: "contrast(1.06) saturate(1.02)",
                imageRendering: "-webkit-optimize-contrast",
              }}
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
