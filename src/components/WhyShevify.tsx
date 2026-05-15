import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

const WhyShevify = () => {
  const [isDesktop, setIsDesktop] = useState(window.innerWidth >= 768);
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const items = [
    {
      title: "Reclaim your creative freedom",
      content:
        "Editing is the most time-consuming part of the process. By handing the “grunt work” to SHEVIFY, you free up dozens of hours each month to focus on what you love: brainstorming, filming, and connecting with your audience.",
    },
    {
      title: "Professional polish that pops",
      content:
        "We don’t just cut clips; we craft stories. With SHEVIFY, you get access to high-end color grading, seamless transitions, and professional sound design that makes your content stand out in a crowded feed.",
    },
    {
      title: "Predictable pricing, zero surprises",
      content:
        "Forget the stress of negotiating project-by-project fees with freelancers. Our monthly and annual subscriptions offer flat-rate pricing, making it easy for you to budget your production costs with 100% transparency.",
    },
    {
      title: "Scalability on autopilot",
      content:
        "Whether you want to post once a week or every single day, SHEVIFY scales with you. Our team is built to handle consistent volume, so you never have to worry about your editor being “too busy” to take on your next big project.",
    },
    {
      title: "Multi-platform optimization",
      content:
        "One video, infinite possibilities. We can repurpose your long-form footage into high-energy Reels, TikToks, and Shorts, ensuring your brand stays relevant across every platform without extra effort from you.",
    },
    {
      title: "Faster turnaround times",
      content:
        "Speed is currency in the digital world. SHEVIFY’s streamlined workflows mean your raw footage becomes a finished masterpiece in record time, keeping you ahead of the trends and consistent with your posting schedule.",
    },
    {
      title: "Consistent brand identity",
      content:
        "We take the time to learn your “vibe.” From specific font choices to your unique pacing style, SHEVIFY ensures every video looks and feels like you, building a recognizable brand that your followers trust.",
    },
  ] as { title: string; content: string }[];

  useEffect(() => {
    const handleResize = () => setIsDesktop(window.innerWidth >= 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <section
      id="why"
      className="relative overflow-hidden bg-[url('/background.png')] bg-cover bg-center bg-no-repeat py-8 font-sans transition-colors dark:bg-white md:py-12"
    >
      <div className="pointer-events-none absolute inset-0 z-[1]" aria-hidden="true">
        <div className="hidden dark:block absolute inset-0 bg-white/45" />
      </div>
      {/* Floating Elements */}
      <div className="absolute left-[10%] top-[60%] text-[#2a2c41] opacity-70">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
        </svg>
      </div>

      <div className="absolute left-[15%] top-[55%] h-2 w-2 rounded-full bg-[#5eead4] opacity-80"></div>

      <div className="relative z-10 w-full px-6 sm:px-8 lg:px-[5cm]">
        <div className="grid items-center gap-12 lg:grid-cols-[1fr_1fr]">
          
          {/* LEFT SIDE - BUTTONS */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="flex flex-col space-y-6 items-center text-center"
          >
            <h2 className="text-4xl font-bold tracking-tight text-white dark:text-white sm:text-5xl lg:text-[3.5rem]">
              Why Grow With <span className="text-[#6d28d9]">Shevify?</span>
            </h2>

            <div className="pt-4 w-full max-w-[900px] mx-auto">
              <div className="bg-white/5 border border-white/6 rounded-3xl p-6 md:p-8 shadow-sm">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* LEFT COLUMN */}
                <div className="flex flex-col gap-4 items-center">
                  {items.slice(0, 3).map((item, i) => {
                    const idx = i;
                    const isActive = openIndex === idx;

                    const leftColors = [
                      "bg-[#f05041]",
                      "bg-[#ffb86b]",
                      "bg-[#7c5cff]",
                    ];

                    const accent = leftColors[i % leftColors.length];

                    return (
                      <div key={idx} className="w-full flex flex-col items-center">
                        <button
                          onClick={() => setOpenIndex(isActive ? null : idx)}
                          aria-expanded={isActive}
                          className={`${accent} inline-flex items-center justify-center rounded-full px-6 py-4 min-w-[220px] text-base font-semibold text-white transition-all duration-300 hover:scale-[1.03]`}
                        >
                          {item.title}
                        </button>

                        {/* Mobile: expand inline so user can read description without looking to the right */}
                        {!isDesktop && isActive && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.25 }}
                            className="mt-3 text-[15px] text-white dark:text-white bg-white/2 p-3 rounded-sm border border-white/5 max-w-[92%]"
                          >
                            {(() => {
                              const colors = ["#ff7f11", "#18b4de", "#6d28d9", "#5eead4", "#60a5fa", "#f472b6", "#a78bfa"];
                              const highlight = colors[idx % colors.length];
                              const parts = item.content.split(" ");
                              const last = parts.pop();
                              const prefix = parts.join(" ");
                              return (
                                <p className="text-[15px] leading-[1.6] text-white dark:text-white">
                                  {prefix} <span style={{ color: highlight }}>{last}</span>
                                </p>
                              );
                            })()}
                          </motion.div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* RIGHT COLUMN */}
                <div className="flex flex-col gap-4 items-center">
                  {items.slice(3, 6).map((item, i) => {
                    const idx = i + 3;
                    const isActive = openIndex === idx;

                    const rightColors = [
                      "bg-[#5eead4]",
                      "bg-[#60a5fa]",
                      "bg-[#f472b6]",
                    ];

                    const accent = rightColors[i % rightColors.length];

                    return (
                      <div key={idx} className="w-full flex flex-col items-center">
                        <button
                          onClick={() => setOpenIndex(isActive ? null : idx)}
                          aria-expanded={isActive}
                          className={`${accent} inline-flex items-center justify-center rounded-full px-6 py-4 min-w-[220px] text-base font-semibold text-white transition-all duration-300 hover:scale-[1.03]`}
                        >
                          {item.title}
                        </button>

                        {!isDesktop && isActive && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.25 }}
                            className="mt-3 text-[15px] text-white dark:text-white bg-white/2 p-3 rounded-sm border border-white/5 max-w-[92%]"
                          >
                            {(() => {
                              const colors = ["#ff7f11", "#18b4de", "#6d28d9", "#5eead4", "#60a5fa", "#f472b6", "#a78bfa"];
                              const highlight = colors[idx % colors.length];
                              const parts = item.content.split(" ");
                              const last = parts.pop();
                              const prefix = parts.join(" ");
                              return (
                                <p className="text-[15px] leading-[1.6] text-white">
                                  {prefix} <span style={{ color: highlight }}>{last}</span>
                                </p>
                              );
                            })()}
                          </motion.div>
                        )}
                      </div>
                    );
                  })}
                </div>
                </div>

                {/* LAST BUTTON */}
                {items[6] && (
                  <div className="mt-6 flex flex-col items-center w-full">
                    <button
                      onClick={() => setOpenIndex(openIndex === 6 ? null : 6)}
                      aria-expanded={openIndex === 6}
                      className="bg-[#a78bfa] inline-flex items-center justify-center rounded-full px-6 py-4 min-w-[260px] text-base font-semibold text-white transition-colors duration-200 shadow-md"
                    >
                      {items[6].title}
                    </button>
                    {/* Mobile: show description inline for last item (stacked under button) */}
                    {!isDesktop && openIndex === 6 && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="mt-3 text-[15px] text-white dark:text-white bg-white/2 p-3 rounded-sm border border-white/5 max-w-[92%]"
                      >
                        {(() => {
                          const colors = [
                            "#ff7f11",
                            "#18b4de",
                            "#6d28d9",
                            "#5eead4",
                            "#60a5fa",
                            "#f472b6",
                            "#a78bfa",
                          ];
                          const idx = 6;
                          const highlight = colors[idx % colors.length];
                          const parts = items[6].content.split(" ");
                          const last = parts.pop();
                          const prefix = parts.join(" ");
                          return (
                            <p className="text-[15px] leading-[1.6]">
                              {prefix} <span style={{ color: highlight }}>{last}</span>
                            </p>
                          );
                        })()}
                      </motion.div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </motion.div>

          {/* RIGHT SIDE - FREE FLOATING DESCRIPTION */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="relative flex min-h-[500px] w-full items-center justify-center"
          >
            <div className="w-full max-w-[760px] mx-auto text-center lg:pr-10">
              
              <AnimatePresence mode="wait">
                {openIndex !== null ? (
                  <motion.div
                    key={openIndex}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.35 }}
                    className="space-y-6"
                  >
                    {(() => {
                      const colors = ["#ff7f11", "#18b4de", "#6d28d9", "#5eead4", "#60a5fa", "#f472b6", "#a78bfa"];
                      const idx = openIndex % colors.length;
                      const highlight = colors[idx];
                      const title = items[openIndex].title || "";
                      const parts = title.split(" ");
                      const last = parts.pop();
                      const prefix = parts.join(" ");

                      return (
                        <>
                          <h3 className="text-4xl font-bold leading-[1.15] text-white dark:text-white sm:text-5xl lg:text-[3.5rem] max-w-[56ch] mx-auto">
                            {prefix} <span style={{ color: highlight }}>{last}</span>
                          </h3>

                          {(() => {
                            const contentParts = items[openIndex].content.split(" ");
                            const cLast = contentParts.pop();
                            const cPrefix = contentParts.join(" ");
                            return (
                              <p className="mx-auto max-w-[70ch] text-[18px] leading-[1.9] text-white dark:text-white md:text-[20px]">
                                {cPrefix} <span style={{ color: highlight }}>{cLast}</span>
                              </p>
                            );
                          })()}
                        </>
                      );
                    })()}
                  </motion.div>
                ) : (
                  <motion.div
                    key="default"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.35 }}
                    className="space-y-6"
                  >
                    <h3 className="text-4xl font-bold leading-[1.15] text-white dark:text-white sm:text-5xl lg:text-[3.5rem] max-w-[56ch] mx-auto">
                      Creators love us for <span className="text-[#6d28d9]">reliability</span> and results.
                    </h3>

                    <p className="mx-auto max-w-[70ch] text-[18px] leading-[1.8] text-white dark:text-white md:text-[20px]">
                      We make creativity effortless, reliable, and impactful for every creator.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

            </div>
          </motion.div>
        </div>
      </div>

      {/* Decorative image restored for visual accent */}
        <img
          src="/back.png"
          alt="Shevify Creator"
          className="pointer-events-none absolute bottom-0 left-1/2 z-0 h-[115%] w-[95%] object-contain object-center opacity-90"
          style={{ transform: "translateX(-30%)" }}
        />
    </section>
  );
};

export default WhyShevify;