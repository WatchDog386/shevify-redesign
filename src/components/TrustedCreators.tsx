import { motion } from "framer-motion";

const testimonials = [
  {
    quote: "Shevify keeps my uploads consistent and my edits polished.",
    image:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=600&q=80",
  },
  {
    quote: "The turnaround is fast, and the final videos always feel premium.",
    image:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80",
  },
  {
    quote: "My content looks sharper, cleaner, and much more brand-ready.",
    image:
      "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=600&q=80",
  },
  {
    quote: "They make long-form footage feel engaging in every format.",
    image:
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=600&q=80",
  },
  {
    quote: "Shevify gave my videos a more polished, trustworthy look.",
    image:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80",
  },
  {
    quote: "The quality stays consistent even when the workload gets heavy.",
    image:
      "https://images.unsplash.com/photo-1507591064344-4c6ce005b128?auto=format&fit=crop&w=600&q=80",
  },
];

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
          className="mx-auto mb-4 max-w-[760px] text-center md:mb-6"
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

        <motion.div
          className="marquee-track flex w-max items-stretch gap-0 px-1 py-2 will-change-transform"
          animate={{ x: [0, "-25%"] }}
          transition={{ duration: 26, repeat: Infinity, ease: "linear" }}
        >
          {[0, 1, 2, 3].map((loopIndex) => (
            <div key={loopIndex} className="flex shrink-0 items-stretch gap-4">
              {testimonials.map((item, index) => (
                <article
                  key={`${loopIndex}-${item.quote}-${index}`}
                  className="flex w-[260px] shrink-0 flex-col items-center bg-transparent px-1 py-2 text-center md:w-[320px] lg:w-[360px]"
                >
                  <div className="flex h-24 w-24 items-center justify-center rounded-full border-[5px] border-white bg-[#f3f4f6] p-1 shadow-[0_10px_22px_rgba(17,24,39,0.14)] dark:border-[#0f141c] md:h-28 md:w-28">
                    <img
                      src={item.image}
                      alt="Creator testimonial"
                      className="h-full w-full rounded-full object-cover"
                      loading="lazy"
                    />
                  </div>

                  <p className="mt-4 max-w-[28ch] text-[0.9rem] font-medium leading-[1.55] text-[#303341] dark:text-[#d6dcef] md:text-[0.98rem]">
                    “{item.quote}”
                  </p>
                </article>
              ))}
            </div>
          ))}
        </motion.div>

        <div className="mt-4 flex items-center justify-center gap-3" aria-hidden="true">
          <span className="h-3 w-3 rounded-full bg-[#ff7f11] shadow-[0_0_0_4px_rgba(255,127,17,0.18)]" />
          <span className="h-4 w-4 rounded-full bg-[#6d28d9] shadow-[0_0_0_4px_rgba(109,40,217,0.16)]" />
          <span className="h-3 w-3 rounded-full bg-[#18b4de] shadow-[0_0_0_4px_rgba(24,180,222,0.18)]" />
        </div>
      </div>
    </section>
  );
};

export default TrustedCreators;
