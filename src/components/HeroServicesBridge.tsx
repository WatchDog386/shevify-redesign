import { motion } from "framer-motion";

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
  <section className="relative overflow-hidden bg-[#dfe1e3] py-2 font-sans md:py-3">
    <div className="pointer-events-none absolute inset-0 z-[1]" aria-hidden="true" />

    <div className="relative z-10 mx-auto max-w-[1600px] px-8">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4 }}
      >
        {/* Compact Hero Text */}
        <h2 className="text-center text-[16px] font-medium tracking-tight text-[#222] md:text-[20px]">
          Trusted by global brands
        </h2>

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