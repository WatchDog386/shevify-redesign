import { Link } from "react-router-dom";
import React from "react";
import { motion } from "framer-motion";
import { BadgeDollarSign, Clock, Palette, ShieldCheck, Sparkles, Target, Zap } from "lucide-react";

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
    icon: Sparkles,
    title: "Reclaim your creative freedom",
    description:
      "Editing is the most time-consuming part of the process. By handing the “grunt work” to SHEVIFY, you free up dozens of hours each month to focus on what you love: brainstorming, filming, and connecting with your audience.",
  },
  {
    icon: Palette,
    title: "Professional polish that pops",
    description:
      "We don’t just cut clips; we craft stories. With SHEVIFY, you get access to high-end color grading, seamless transitions, and professional sound design that makes your content stand out in a crowded feed.",
  },
  {
    icon: BadgeDollarSign,
    title: "Predictable pricing, zero surprises",
    description:
      "Forget the stress of negotiating project-by-project fees with freelancers. Our monthly and annual subscriptions offer flat-rate pricing, making it easy for you to budget your production costs with 100% transparency.",
  },
  {
    icon: Target,
    title: "Consistent brand identity",
    description:
      "We take the time to learn your “vibe.” From specific font choices to your unique pacing style, SHEVIFY ensures every video looks and feels like you, building a recognizable brand that your followers trust.",
  },
];

const WhyShevify = () => {
  return (
    <section id="why" className="relative overflow-hidden bg-[#dfe1e3] py-12 font-sans md:py-20">
      {/* Background Blobs */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute left-[-8%] top-[12%] h-64 w-64 rounded-full bg-white/35 blur-3xl" />
        <div className="absolute right-[-10%] top-[35%] h-72 w-72 rounded-full bg-[#f97316]/10 blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        
        {/* Centered Header */}
        <div className="mx-auto mb-12 max-w-3xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.03 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/60 px-4 py-2 text-[13px] font-semibold uppercase tracking-[0.18em] text-[#111111]"
          >
            Creators love us for <span className="text-[#6d28d9]">reliability</span> and results.
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.08 }}
            viewport={{ once: true }}
            className="mt-4 text-[15px] leading-[1.7] text-[#222] md:text-[16px]"
          >
            We make creativity effortless, reliable, and impactful for every creator.
          </motion.p>

          <motion.h2
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.05 }}
            viewport={{ once: true }}
            className="mt-5 text-[32px] font-bold leading-[0.95] tracking-[-0.04em] text-[#111111] md:text-[56px]"
          >
            Why Grow With <span className="text-[#6d28d9]">Shevify?</span>
          </motion.h2>
        </div>

        {/* Main Layout: 2 Cards Left | Image Center | 2 Cards Right */}
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[1fr_auto_1fr] lg:gap-12">
          
          {/* Left Side: First 2 Highlights */}
          <div className="flex flex-col gap-6 order-2 lg:order-1">
            {highlights.slice(0, 2).map((item, index) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.1 + index * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ y: -4 }}
                className="group rounded-2xl border border-black/10 bg-white/70 px-5 py-5 shadow-[0_12px_30px_rgba(17,24,39,0.06)] backdrop-blur-sm transition-all duration-300 hover:border-[#f97316]/30 hover:shadow-[0_18px_45px_rgba(249,115,22,0.12)]"
              >
                <div className="flex items-start gap-4">
                  <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#111827] text-white transition-transform duration-300 group-hover:scale-110 group-hover:bg-[#f97316]">
                    <item.icon className="h-4 w-4" />
                  </div>
                  <div className="space-y-1 w-full">
                    <h3 className="text-[15px] font-semibold leading-snug text-[#111111] md:text-[16px]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-[13px] font-normal leading-relaxed text-[#222] md:text-[14px]">
                      {item.description}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Center: Image */}
          <div className="flex justify-center order-1 lg:order-2">
            <motion.img
              src="/back.png"
              alt="Shevify Creator"
              className="relative z-20 block h-[280px] w-full max-w-[360px] object-contain object-center md:h-[360px] md:max-w-[420px] lg:h-[520px] lg:max-w-[540px] lg:translate-y-12"
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}
              viewport={{ once: true }}
            />
          </div>

          {/* Right Side: Last 2 Highlights */}
          <div className="flex flex-col gap-6 order-3 lg:order-3">
            {highlights.slice(2, 4).map((item, index) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.1 + index * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ y: -4 }}
                className="group rounded-2xl border border-black/10 bg-white/70 px-5 py-5 shadow-[0_12px_30px_rgba(17,24,39,0.06)] backdrop-blur-sm transition-all duration-300 hover:border-[#f97316]/30 hover:shadow-[0_18px_45px_rgba(249,115,22,0.12)]"
              >
                <div className="flex items-start gap-4">
                  <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#111827] text-white transition-transform duration-300 group-hover:scale-110 group-hover:bg-[#f97316]">
                    <item.icon className="h-4 w-4" />
                  </div>
                  <div className="space-y-1 w-full">
                    <h3 className="text-[15px] font-semibold leading-snug text-[#111111] md:text-[16px]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-[13px] font-normal leading-relaxed text-[#222] md:text-[14px]">
                      {item.description}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

        </div>

        {/* Bottom Section: 3 Reasons */}
        <div className="mt-16 grid grid-cols-1 gap-5 md:grid-cols-3 md:gap-6">
          {reasons.map((reason, index) => (
            <motion.article
              key={reason.title}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 + index * 0.1 }}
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

      </div>
    </section>
  );
};

export default WhyShevify;