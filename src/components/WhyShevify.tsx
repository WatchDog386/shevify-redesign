import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, ShieldCheck, Zap, Plus, Minus } from "lucide-react";

const reasons = [
  {
    icon: ShieldCheck,
    title: "Scalability on autopilot",
    description:
      "Whether you want to post once a week or every single day, SHEVIFY scales with you. Our team is built to handle consistent volume, so you never have to worry about your editor being “too busy” to take on your next big project.",
  },
  {
    icon: Clock,
    title: "Multi-platform optimization",
    description:
      "One video, infinite possibilities. We can repurpose your long-form footage into high-energy Reels, TikToks, and Shorts, ensuring your brand stays relevant across every platform without extra effort from you.",
  },
  {
    icon: Zap,
    title: "Faster turnaround times",
    description:
      "Speed is currency in the digital world. SHEVIFY’s streamlined workflows mean your raw footage becomes a finished masterpiece in record time, keeping you ahead of the trends and consistent with your posting schedule.",
  },
];

const highlights = [
  {
    id: "highlight-creative-freedom",
    title: "Reclaim your creative freedom",
    description:
      "Editing is the most time-consuming part of the process. By handing the “grunt work” to SHEVIFY, you free up dozens of hours each month to focus on what you love: brainstorming, filming, and connecting with your audience.",
  },
  {
    id: "highlight-professional-polish",
    title: "Professional polish that pops",
    description:
      "We don’t just cut clips; we craft stories. With SHEVIFY, you get access to high-end color grading, seamless transitions, and professional sound design that makes your content stand out in a crowded feed.",
  },
  {
    id: "highlight-predictable-pricing",
    title: "Predictable pricing, zero surprises",
    description:
      "Forget the stress of negotiating project-by-project fees with freelancers. Our monthly and annual subscriptions offer flat-rate pricing, making it easy for you to budget your production costs with 100% transparency.",
  },
  {
    id: "highlight-consistent-identity",
    title: "Consistent brand identity",
    description:
      "We take the time to learn your “vibe.” From specific font choices to your unique pacing style, SHEVIFY ensures every video looks and feels like you, building a recognizable brand that your followers trust.",
  },
];

const WhyShevify = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleAccordion = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="why" className="relative overflow-hidden bg-[#dfe1e3] py-6 font-sans md:py-8">
      {/* Background Ambient Glows */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute left-[-8%] top-[12%] h-82 w-82 rounded-full bg-white/40 blur-3xl" />
        <div className="absolute right-[-10%] top-[35%] h-96 w-96 rounded-full bg-[#f97316]/10 blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        
        {/* Top Hero Section Split */}
        <div className="grid items-center gap-6 lg:grid-cols-2 lg:gap-8">
          
          {/* Left Column: Header and Interactive Accordion */}
          <div className="flex flex-col justify-center">
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              viewport={{ once: true }}
              className="text-[34px] font-bold block-inline leading-[1.05] tracking-[-0.03em] text-[#111111] md:text-[50px]"
            >
              Why Grow With <span className="text-[#6d28d9]">Shevify?</span>
            </motion.h2>

            {/* Structured Accordion Layout */}
            <div className="mt-4 flex w-full max-w-xl flex-col gap-3">
              {highlights.map((item, index) => {
                const isOpen = openIndex === index;
                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 15 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: index * 0.08 }}
                    viewport={{ once: true }}
                    className={`rounded-2xl border bg-white/80 backdrop-blur-sm shadow-[0_4px_20px_rgba(17,24,39,0.03)] transition-all duration-300 ${
                      isOpen 
                        ? "border-[#6d28d9]/40 shadow-[0_12px_30px_rgba(109,40,217,0.08)]" 
                        : "border-black/5 hover:border-black/15 hover:bg-white"
                    }`}
                  >
                    <button
                      onClick={() => toggleAccordion(index)}
                      aria-expanded={isOpen}
                      aria-controls={`accordion-panel-${item.id}`}
                      className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors duration-200"
                    >
                      <div className="flex items-center gap-3.5">
                        <span 
                          className={`h-2.5 w-2.5 rounded-full transition-all duration-300 ${
                            isOpen ? "bg-[#6d28d9] scale-125" : "bg-[#f97316]"
                          }`} 
                        />
                        <h3 className="text-[14px] font-semibold leading-snug text-[#111111] md:text-[15px]">
                          {item.title}
                        </h3>
                      </div>
                      <div className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-black/5 text-[#111111] transition-transform duration-300 ${isOpen ? "rotate-180 bg-[#6d28d9]/10 text-[#6d28d9]" : ""}`}>
                        {isOpen ? <Minus className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                      </div>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={`accordion-panel-${item.id}`}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3, ease: [0.25, 1, 0.5, 1] }}
                          className="overflow-hidden"
                        >
                          <p className="ml-5 px-4 pb-3 text-[12px] font-normal leading-relaxed text-[#4b5563] md:text-[13px]">
                            {item.description}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Hero Graphic/Image Container */}
          <div className="flex w-full justify-center lg:justify-end">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              viewport={{ once: true }}
              className="relative w-full max-w-[360px] lg:max-w-[400px]"
            >
              <img
                src="/back.png"
                alt="Shevify Creator"
                className="relative z-20 h-auto w-full object-contain"
              />
            </motion.div>
          </div>
        </div>

        {/* Core Value Pillars Grid */}
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          {reasons.map((reason, index) => (
            <motion.article
              key={reason.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              viewport={{ once: true }}
              whileHover={{ y: -6 }}
              className="group rounded-[24px] border border-black/5 bg-white/70 p-4 shadow-[0_10px_30px_rgba(17,24,39,0.04)] backdrop-blur-sm transition-all duration-300 hover:border-black/15 hover:bg-white hover:shadow-[0_20px_40px_rgba(17,24,39,0.08)]"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#111827] text-white transition-all duration-300 group-hover:scale-105 group-hover:bg-[#6d28d9]">
                <reason.icon className="h-5 w-5" />
              </div>
              <h4 className="mt-4 text-[15px] font-semibold tracking-tight text-[#111111] md:text-[17px]">
                {reason.title}
              </h4>
              <p className="mt-2 text-[12px] font-normal leading-relaxed text-[#4b5563] md:text-[13px]">
                {reason.description}
              </p>
            </motion.article>
          ))}
        </div>

        {/* Footnote Branding Callout */}
        <div className="mt-4 rounded-[24px] border border-black/5 bg-white/70 p-4 md:p-6 shadow-[0_10px_30px_rgba(17,24,39,0.04)] backdrop-blur-sm">
          <div className="max-w-3xl">
            <motion.h3
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="text-3xl font-bold leading-[1.05] tracking-tight text-[#111111] md:text-[42px]"
            >
              Creators love us for <span className="text-[#6d28d9]">reliability</span> and results.
            </motion.h3>
            <motion.p
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              viewport={{ once: true }}
              className="mt-3 text-[15px] leading-relaxed text-[#4b5563] md:text-[16px]"
            >
              We make creativity effortless, reliable, and impactful for every creator.
            </motion.p>
          </div>
        </div>

      </div>
    </section>
  );
};

export default WhyShevify;