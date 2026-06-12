import { motion } from "framer-motion";

const testimonials = [
  {
    name: "Ava Thompson",
    role: "Beauty Creator",
    quote: "Shevify keeps my uploads consistent and my edits polished.",
    image:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=600&q=80",
  },
  {
    name: "Marcus Reed",
    role: "Fitness Coach",
    quote: "The turnaround is fast, and the final videos always feel premium.",
    image:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80",
  },
  {
    name: "Nina Patel",
    role: "Brand Strategist",
    quote: "My content looks sharper, cleaner, and much more brand-ready.",
    image:
      "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=600&q=80",
  },
  {
    name: "Jordan Lee",
    role: "YouTube Educator",
    quote: "They make long-form footage feel engaging in every format.",
    image:
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=600&q=80",
  },
  {
    name: "Sofia Martinez",
    role: "Lifestyle Creator",
    quote: "Shevify gave my videos a more polished, trustworthy look.",
    image:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80",
  },
  {
    name: "Daniel Okafor",
    role: "Agency Founder",
    quote: "The quality stays consistent even when the workload gets heavy.",
    image:
      "https://images.unsplash.com/photo-1507591064344-4c6ce005b128?auto=format&fit=crop&w=600&q=80",
  },
];

const marqueeGroups = [0, 1];

const TrustedCreators = () => {
  return (
    <section
      id="trusted-creators"
      className="relative overflow-hidden bg-[#dfe1e3] py-4 font-sans transition-colors dark:bg-black md:py-6"
    >
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="hidden dark:block absolute inset-0 bg-black/45" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1280px] px-4 py-2 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
          className="mx-auto mb-6 max-w-[760px] text-center md:mb-8"
        >
          <p className="text-xs font-bold uppercase tracking-[0.32em] text-[#3b3663] dark:text-[#9eabcc]">
            Trusted by Creators
          </p>
          <h2 className="mt-2 text-[2rem] font-semibold leading-[1.08] tracking-[-0.02em] text-[#101015] dark:text-[#eff3ff] md:text-[2.8rem]">
            Creators who move with <span className="text-[#6d28d9]">Shevify</span>
          </h2>
          <p className="mx-auto mt-3 max-w-[680px] text-[0.98rem] font-medium leading-[1.6] text-[#303341] dark:text-[#b5bfd5] md:text-[1.08rem]">
            Real creators, real feedback, and a smooth workflow that keeps content moving.
          </p>
        </motion.div>

        <div className="relative overflow-hidden py-3 md:py-4">
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-14 bg-gradient-to-r from-[#dfe1e3] via-[#dfe1e3]/85 to-transparent dark:from-black dark:via-black/85 md:w-24" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-14 bg-gradient-to-l from-[#dfe1e3] via-[#dfe1e3]/85 to-transparent dark:from-black dark:via-black/85 md:w-24" />

          <div className="trusted-marquee-track marquee-track flex w-max items-stretch gap-0 will-change-transform">
            {marqueeGroups.map((groupIndex) => (
              <div key={groupIndex} className="flex shrink-0 items-stretch gap-6 pr-6 md:gap-8 md:pr-8">
                {testimonials.map((item, index) => (
                  <article
                    key={`${groupIndex}-${item.name}-${index}`}
                    className="flex w-[250px] shrink-0 flex-col items-center py-4 text-center md:w-[300px]"
                  >
                    <div className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-white bg-[#f3f4f6] p-1 shadow-[0_8px_18px_rgba(17,24,39,0.12)] dark:border-[#0f141c] md:h-24 md:w-24">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full rounded-full object-cover"
                        loading="lazy"
                      />
                    </div>

                    <p className="text-[0.9rem] font-medium leading-[1.55] text-[#303341] dark:text-[#d6dcef] md:text-[0.98rem]">
                      "{item.quote}"
                    </p>
                  </article>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default TrustedCreators;