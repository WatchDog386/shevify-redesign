import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";

const WhyShevify = () => {
  const [isDesktop, setIsDesktop] = useState(window.innerWidth >= 768);

  useEffect(() => {
    const handleResize = () => setIsDesktop(window.innerWidth >= 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);
  return (
    <section
      id="why"
      className="relative z-10 w-full overflow-hidden bg-gradient-to-r from-[#4ca5a1] to-[#2a8380] pb-12 pt-16 font-sans lg:pb-16 lg:pt-20"
    >
      {/* Top Wavy Divider removed per design */}

      {/* Floating Elements (Background Decorations) */}
      <div className="absolute left-[10%] top-[60%] text-[#2a2c41] opacity-70">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
        </svg>
      </div>
      <div className="absolute left-[15%] top-[55%] h-2 w-2 rounded-full bg-[#5eead4] opacity-80"></div>

      <div className="relative z-10 mx-auto w-full max-w-[1300px] px-6 sm:px-8 lg:px-12">
          <div className="grid items-center gap-12 lg:grid-cols-[1fr_1fr]">
          
          {/* Left Column: Content & Lists */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="flex max-w-[600px] flex-col space-y-6"
          >
            <h2 className="text-4xl font-bold tracking-tight text-black sm:text-5xl lg:text-[3.5rem]">
              Why Grow With Shevify?
            </h2>

            <div className="flex flex-col space-y-4 pt-4">
              <div className="flex items-start text-[15px] font-medium text-black">
                <span className="mr-3 mt-[2px] font-bold text-[#f05041]">+</span>
                Reclaim your creative freedom
              </div>
              {/* Note: In your image, the second item doesn't have a plus, just indented text */}
              <div className="flex items-start pl-[22px] text-[15px] font-medium text-black">
                Professional polish that pops
              </div>
            </div>

            <p className="max-w-[55ch] text-[16px] md:text-[18px] leading-[1.75] text-white">
              We don't just cut clips: we craft stories. With SHEVIFY, you get access to high-
              end color grading, seamless transitions, and professional sound design that 
              makes your content stand out in a crowded feed.
            </p>

            <div className="flex flex-col space-y-4">
              {[
                "Predictable pricing, zero surprises",
                "Scalability on autopilot",
                "Multi-platform optimization",
                "Faster turnaround times",
                "Consistent brand identity",
              ].map((item, index) => (
                <div key={index} className="flex items-start text-[16px] md:text-[17px] font-medium text-black">
                  <span className="mr-3 mt-[2px] font-bold text-[#f05041]">+</span>
                  {item}
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right Column: Image & Overlay Text */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="relative flex h-full min-h-[420px] w-full flex-col justify-center"
          >
            <div className="relative z-10 max-w-[450px]">
              <h3 className="mb-6 text-4xl font-bold leading-[1.15] text-white sm:text-5xl">
                Creators love us for reliability and results.
              </h3>
              <p className="max-w-[40ch] text-[18px] md:text-[20px] leading-[1.65] text-white/90">
                We make creativity effortless, reliable, and impactful for every creator.
              </p>
            </div>
          </motion.div>

        </div>
      </div>
      {/* Section-level background image anchored to section bottom */}
      <motion.img
        src="/back.png"
        alt="Shevify Creator"
        className="absolute bottom-0 right-0 z-0 h-[115%] w-[95%] object-contain object-right-bottom opacity-90 pointer-events-none"
        style={{ transform: isDesktop ? 'translate(-3cm, -30%)' : 'translate(0, 0)' }}
        initial={{ opacity: 0, scale: 1.04 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
      />
    </section>
  );
};

export default WhyShevify;