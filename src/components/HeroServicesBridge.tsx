import { motion } from "framer-motion";
import { Plus } from "lucide-react";

const trustLogos = [
  {
    name: "Rhode",
    src: "/rhode.png",
  },
  {
    name: "Essence",
    src: "/essence.png",
  },
  {
    name: "Gordons",
    src: "/gordons.png",
  },
  {
    name: "Deloitte",
    src: "/dellote.png",
  },
  {
    name: "Postpidia",
    src: "/postpidia.png",
  },
];

const HeroServicesBridge = () => {
  return (
  <section className="relative overflow-hidden bg-white py-10 font-sans md:py-14">
    <div className="pointer-events-none absolute inset-0 z-[1]" aria-hidden="true" />

    <div className="relative z-10 mx-auto max-w-[1600px] px-8">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4 }}
      >
        {/* Compact Hero Text */}
        <div className="flex justify-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="section-badge-pill"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Trusted by global brands</span>
          </motion.div>
        </div>

        {/* Mobile Marquee */}
        <div className="mt-3 w-full overflow-hidden md:hidden">
          <motion.div
            className="flex w-max items-center gap-12 whitespace-nowrap"
            animate={{ x: ["0%", "-50%"] }}
            transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
          >
            {[...trustLogos, ...trustLogos, ...trustLogos].map((logo, index) => (
              <div
                key={`${logo.name}-${index}`}
                className="flex shrink-0 items-center justify-center opacity-95"
              >
                <img
                  src={logo.src}
                  alt={logo.name}
                  className="h-14 w-auto max-w-none object-contain"
                />
              </div>
            ))}
          </motion.div>
        </div>

        {/* Desktop View */}
        <div className="mt-3 hidden flex-wrap items-center justify-center gap-x-20 gap-y-4 md:flex md:gap-x-24">
          {trustLogos.map((logo) => (
            <div
              key={logo.name}
              className="flex items-center justify-center opacity-90 transition-opacity duration-300 hover:opacity-100"
            >
              <img
                src={logo.src}
                alt={logo.name}
                loading="lazy"
                className="h-40 w-auto object-contain md:h-48 lg:h-56"
              />
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  </section>
  );
};

export default HeroServicesBridge;