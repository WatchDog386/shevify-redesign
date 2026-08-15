import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

const slides = ["/software.png", "/softwares2.png"];

const SoftwareShowcase = () => {
  const [index, setIndex] = useState(0);

  const next = useCallback(() => {
    setIndex((prev) => (prev + 1) % slides.length);
  }, []);

  useEffect(() => {
    const timer = setInterval(next, 3500);
    return () => clearInterval(timer);
  }, [next]);

  return (
    <section
      className="relative overflow-hidden py-3 md:py-8"
      style={{
        background:
          "radial-gradient(circle at center, #151515 0%, #000000 80%)",
      }}
    >
      {/* Dot grid background */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: "radial-gradient(#1a1a1a 1.5px, transparent 1.5px)",
          backgroundSize: "14px 14px",
        }}
      />

      <div className="relative mx-auto w-full max-w-[1220px] px-4 md:px-6">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-2 text-center md:mb-6 md:text-left"
        >
          <div className="h5 mb-1 text-[12px] font-medium text-white md:text-[20px]">
            WE USE THE LATEST
          </div>
          <h2 className="text-[18px] font-semibold uppercase leading-tight text-white md:text-[40px]">
            Video Editing Software
          </h2>
        </motion.div>

        {/* Mobile: slideshow — software.png then softwares2.png */}
        <div className="relative md:hidden">
          <div className="relative overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.img
                key={index}
                src={slides[index]}
                alt="Video editing software"
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -40 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="block h-auto w-full object-contain"
              />
            </AnimatePresence>
          </div>

          {/* Slideshow dots */}
          <div className="mt-3 flex items-center justify-center gap-2">
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Slide ${i + 1}`}
                onClick={() => setIndex(i)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  i === index ? "w-6 bg-white" : "w-2 bg-white/30"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Desktop: original 3 columns */}
        <div className="relative hidden h-auto grid-cols-12 items-center gap-6 md:grid">
          {/* Left: software banner image */}
          <div className="relative col-span-4">
            <div className="md:scale-110">
              <motion.img
                src="/software.png"
                alt="Video editing software"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="h-auto w-full self-center object-cover"
              />
            </div>

            {/* Decorative white dot matrix below the software banner — desktop only */}
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="absolute -z-10 bottom-[-18px] right-[-32px] hidden h-[114px] w-[50%] md:block"
              style={{
                backgroundImage: "radial-gradient(#ffffff 2px, transparent 2px)",
                backgroundSize: "20px 20px",
              }}
            />
          </div>

          {/* Center: person image */}
          <div className="col-span-4 flex items-center">
            <motion.img
              initial={{ opacity: 0, scale: 0.92 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
              src="/back.png"
              alt="Video Editor"
              className="mx-auto h-auto max-h-[420px] w-full object-contain -mb-[3cm] drop-shadow-[0_30px_80px_rgba(0,0,0,0.55)]"
            />
          </div>

          {/* Right: software2 image */}
          <div className="col-span-4">
            <div className="md:scale-110">
              <motion.img
                src="/softwares2.png"
                alt="Video editing software"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="h-auto w-full self-center object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SoftwareShowcase;