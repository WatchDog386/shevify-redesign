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
      className="relative overflow-hidden bg-[#f2f3f5] py-16 font-sans text-[#161616] md:py-24"
    >
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -left-32 top-10 h-96 w-96 rounded-full bg-[#f0514e]/10 blur-3xl" />
        <div className="absolute -right-32 bottom-10 h-96 w-96 rounded-full bg-[#f0514e]/10 blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
          className="mx-auto mb-10 max-w-[760px] text-center md:mb-14"
        >
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="inline-flex items-center gap-2 mb-2 md:mb-3"
          >
            <div className="h-[1.5px] w-6 bg-[#f0514e]"></div>
            <span className="text-[10px] font-bold uppercase tracking-[2.5px] text-gray-500">
              Trusted by Creators
            </span>
            <div className="h-[1.5px] w-6 bg-[#f0514e]"></div>
          </motion.div>
          <h2 className="text-3xl md:text-4xl leading-[1.15] mb-2 tracking-tight text-[#161616]">
            <span className="font-light">Creators who move with </span>
            <span className="font-bold text-[#f0514e]">Shevify</span>
          </h2>
          <p className="mx-auto mt-3 max-w-[680px] text-sm font-medium text-gray-600 sm:text-base">
            Real creators, real feedback, and a smooth workflow that keeps content moving.
          </p>
        </motion.div>

        <div className="relative overflow-hidden py-3 md:py-4">
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-14 bg-gradient-to-r from-white via-white/85 to-transparent md:w-24" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-14 bg-gradient-to-l from-white via-white/85 to-transparent md:w-24" />

          <div className="trusted-marquee-track marquee-track flex w-max items-stretch gap-0 will-change-transform">
            {marqueeGroups.map((groupIndex) => (
              <div key={groupIndex} className="flex shrink-0 items-stretch gap-6 pr-6 md:gap-8 md:pr-8">
                {testimonials.map((item, index) => (
                  <article
                    key={`${groupIndex}-${item.name}-${index}`}
                    className="flex w-[250px] shrink-0 flex-col items-center py-4 text-center md:w-[300px]"
                  >
                    <div className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-[#f0514e]/40 bg-[#1a1a1a] p-1 shadow-[0_8px_18px_rgba(0,0,0,0.4)] md:h-24 md:w-24">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full rounded-full object-cover"
                        loading="lazy"
                      />
                    </div>

                    <p className="mt-3 text-[0.9rem] font-medium leading-[1.55] text-gray-600 md:text-[0.98rem]">
                      "{item.quote}"
                    </p>
                    <p className="mt-2 text-[0.8rem] font-bold uppercase tracking-[0.06em] text-[#f0514e]">
                      {item.name} · {item.role}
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