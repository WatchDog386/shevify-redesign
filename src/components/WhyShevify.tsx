import { Link } from "react-router-dom";
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, ShieldCheck, Zap } from "lucide-react";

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
    title: "Reclaim your creative freedom",
    description:
      "Editing is the most time-consuming part of the process. By handing the “grunt work” to SHEVIFY, you free up dozens of hours each month to focus on what you love: brainstorming, filming, and connecting with your audience.",
  },
  {
    title: "Professional polish that pops",
    description:
      "We don’t just cut clips; we craft stories. With SHEVIFY, you get access to high-end color grading, seamless transitions, and professional sound design that makes your content stand out in a crowded feed.",
  },
  {
    title: "Predictable pricing, zero surprises",
    description:
      "Forget the stress of negotiating project-by-project fees with freelancers. Our monthly and annual subscriptions offer flat-rate pricing, making it easy for you to budget your production costs with 100% transparency.",
  },
  {
    title: "Consistent brand identity",
    description:
      "We take the time to learn your “vibe.” From specific font choices to your unique pacing style, SHEVIFY ensures every video looks and feels like you, building a recognizable brand that your followers trust.",
  },

];

const WhyShevify = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  return (
    <section id="why" className="relative overflow-hidden bg-[#dfe1e3] py-4 font-sans md:py-6">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute left-[-8%] top-[12%] h-64 w-64 rounded-full bg-white/35 blur-3xl" />
        <div className="absolute right-[-10%] top-[35%] h-72 w-72 rounded-full bg-[#f97316]/10 blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-12">
          <div className="max-w-[760px]">
            <motion.h2
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.05 }}
              viewport={{ once: true }}
              className="mt-2 text-[32px] font-bold leading-[0.95] tracking-[-0.04em] text-[#111111] md:text-[56px]"
            >
              Why Grow With <span className="text-[#6d28d9]">Shevify?</span>
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.12 }}
              viewport={{ once: true }}
              className="mt-3 max-w-[58ch] text-[14px] font-normal leading-relaxed text-[#222] md:text-[16px]"
            >
                Local expertise, consistent clinical standards, and community-first service — all under one trusted Kenyan brand.
            </motion.p>

            <div className="mt-6 grid max-w-3xl gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {highlights.map((item, index) => (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.16 + index * 0.06 }}
                  viewport={{ once: true }}
                  whileHover={{ y: -2 }}
                  onClick={() => setOpenIndex(openIndex === index ? null : index)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") setOpenIndex(openIndex === index ? null : index);
                  }}
                  className="group rounded-2xl border border-black/10 bg-white/70 px-4 py-4 shadow-[0_12px_30px_rgba(17,24,39,0.06)] backdrop-blur-sm transition-all duration-300 hover:border-[#f97316]/30 hover:shadow-[0_18px_45px_rgba(249,115,22,0.12)] lg:cursor-pointer"
                >
                  <div className="flex items-start gap-3">
                    <span className="mt-1 h-2.5 w-2.5 rounded-full bg-[#f97316] transition-transform duration-300 group-hover:scale-125" />
                    <div className="space-y-1 w-full">
                      <div className="flex items-center justify-between">
                        <h3 className="text-[14px] font-semibold leading-snug text-[#111111] md:text-[15px]">{item.title}</h3>
                        <span className="text-sm text-[#6b7280] hidden lg:inline">{openIndex === index ? "−" : "+"}</span>
                      </div>
                      {/* Mobile: always show description */}
                      <p className="text-[13px] font-normal leading-relaxed text-[#222] md:text-[14px] lg:hidden">{item.description}</p>

                      {/* Desktop: collapsible description */}
                      <AnimatePresence>
                        {openIndex === index && (
                          <motion.p
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.25 }}
                            className="mt-2 text-[13px] font-normal leading-relaxed text-[#222] md:text-[14px] hidden lg:block"
                          >
                            {item.description}
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          <div className="relative w-full max-w-[600px] lg:absolute lg:right-[5cm] lg:top-8 lg:w-[560px] lg:mr-0 lg:translate-y-0 xl:max-w-[640px] xl:translate-y-6 2xl:translate-y-8">
            <div className="absolute inset-6 rounded-[2rem] bg-white/45 blur-2xl lg:hidden" aria-hidden="true" />
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}
              viewport={{ once: true }}
              className="relative overflow-hidden rounded-[2rem] border border-black/10 bg-white/60 p-4 shadow-[0_24px_70px_rgba(17,24,39,0.12)] backdrop-blur-sm lg:bg-transparent lg:border-0 lg:shadow-none lg:rounded-none lg:p-0 lg:overflow-visible"
            >
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(249,115,22,0.18)_0%,transparent_36%),radial-gradient(circle_at_80%_30%,rgba(17,24,39,0.08)_0%,transparent_40%)] lg:hidden" aria-hidden="true" />
              <motion.img
                src="/back.png"
                alt="Shevify Creator"
                className="relative z-10 h-[320px] w-full object-contain object-center md:h-[440px] lg:static lg:h-[520px] lg:w-[560px] lg:translate-x-6 lg:-translate-y-6"
                initial={{ opacity: 0, scale: 0.98 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}
                viewport={{ once: true }}
              />
            </motion.div>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3 md:gap-6">
          {reasons.map((reason, index) => (
            <motion.article
              key={reason.title}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.08 }}
              viewport={{ once: true }}
              whileHover={{ y: -8, scale: 1.01 }}
              className="group h-full rounded-[24px] border border-black/10 bg-white/70 p-6 shadow-[0_14px_34px_rgba(17,24,39,0.07)] backdrop-blur-sm transition-all duration-300 hover:border-[#f97316]/30 hover:shadow-[0_20px_48px_rgba(249,115,22,0.14)]"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#111827] text-white transition-transform duration-300 group-hover:scale-110 group-hover:bg-[#f97316]">
                <reason.icon className="h-5 w-5" />
              </div>
              <h4 className="mt-5 text-[16px] font-medium text-[#222] md:text-[18px]">{reason.title}</h4>
              <p className="mt-3 text-[13px] font-normal leading-relaxed text-[#222] md:text-[14px]">
                {reason.description}
              </p>
            </motion.article>
          ))}
        </div>

        <div className="mt-8 rounded-[24px] border border-black/10 bg-white/70 p-6 shadow-[0_14px_34px_rgba(17,24,39,0.07)] backdrop-blur-sm">
          <motion.h3
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.05 }}
            viewport={{ once: true }}
            className="text-3xl font-bold leading-[1.15] text-[#111111] md:text-[3.5rem]"
          >
            Creators love us for <span className="text-[#6d28d9]">reliability</span> and results.
          </motion.h3>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.12 }}
            viewport={{ once: true }}
            className="mt-4 max-w-[70ch] text-[18px] leading-[1.8] text-[#222] md:text-[20px]"
          >
            We make creativity effortless, reliable, and impactful for every creator.
          </motion.p>
        </div>
      </div>
    </section>
  );
};

export default WhyShevify;