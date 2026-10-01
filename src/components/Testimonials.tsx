import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

const testimonials = [
  {
    name: "Sophia Turner",
    role: "TikTok Creator",
    company: "TikTok · 1.2M followers",
    review:
      "My edits finally match the energy of my content. Every video comes back punchy, trendy, and ready to post. My engagement has never been better!",
  },
  {
    name: "Marcus Reid",
    role: "Instagram Creator",
    company: "Instagram · 850K followers",
    review:
      "Reels have become my biggest growth driver since teaming up with Shevify. They nail hooks, pacing, and captions — my followers noticed the difference instantly.",
  },
  {
    name: "Elena Kovač",
    role: "Twitch Creator",
    company: "Twitch · 320K followers",
    review:
      "Highlights, clips, stream trailers — everything comes back clean and fast. They understand the streaming audience and always deliver the hype moments.",
  },
  {
    name: "Liam Chen",
    role: "Rednote Creator",
    company: "Rednote · 210K followers",
    review:
      "My Rednote posts look polished and authentic at the same time. Shevify understands the platform's vibe and helps me stay consistent every week.",
  },
  {
    name: "Ava Brooks",
    role: "YouTube Creator",
    company: "YouTube · 2.4M subscribers",
    review:
      "Long-form editing, thumbnails, retention cuts — they handle it all. My upload schedule is steadier than ever and watch time keeps climbing.",
  },
  {
    name: "Jordan Miles",
    role: "TikTok Shop Creator",
    company: "TikTok Shop · 90K followers",
    review:
      "Product videos that actually convert. Shevify makes my drops look irresistible and my shop keeps growing every single week.",
  },
  {
    role: "Marketing Head",
    company: "Fashion Retail Brand, USA",
    review:
      "These guys totally nailed our vision! Every video is spot-on, creative, and delivered right on time. Can't ask for a smoother process.",
  },
  {
    role: "Brand Manager",
    company: "Food & Beverage Company, Canada",
    review:
      "Fast turnaround and smart creative touches have seriously boosted our social media. They took our raw footage and turned it into videos that actually grab attention.",
  },
  {
    role: "Marketing Director",
    company: "Automotive Company, Germany",
    review:
      "Their editing skills brought our ideas to life better than we imagined. Always on schedule, super responsive, and easy to work with.",
  },
];

const ease = [0.22, 1, 0.36, 1] as const;

const TestimonialCard = ({ item }: { item: (typeof testimonials)[number] }) => (
  <article className="flex flex-col rounded-[2px] bg-[#21212c] px-5 py-6 md:px-[35px] md:py-10">
    <div className="mb-6 text-[#f1b373] tracking-[3px]" aria-label="5 out of 5 stars">
      ★★★★★
    </div>
    <p className="mb-11 flex-1 text-[0.85rem] leading-[1.7] text-[#f1f1f1] md:text-[0.95rem]">{item.review}</p>
    <div className="mt-auto">
      <h4 className="mb-1.5 text-[0.85rem] font-bold uppercase tracking-[0.5px]">
        {item.name ?? item.role}
      </h4>
      <p className="m-0 text-[0.8rem] text-[#8b8b98]">
        {item.role} · {item.company}
      </p>
    </div>
  </article>
);

const Testimonials = () => {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const goTo = (next: number, dir: number) => {
    setDirection(dir);
    setIndex((next + testimonials.length) % testimonials.length);
  };

  const resetTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setDirection(1);
      setIndex((prev) => (prev + 1) % testimonials.length);
    }, 5000);
  };

  useEffect(() => {
    resetTimer();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const variants = {
    enter: (dir: number) => ({ x: dir > 0 ? "100%" : "-100%", opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (dir: number) => ({ x: dir > 0 ? "-100%" : "100%", opacity: 0 }),
  };

  return (
    <section
      id="testimonials"
      className="relative overflow-hidden bg-[#0b0b0e] py-12 font-sans text-white md:py-24"
    >
      <div className="relative mx-auto w-full max-w-[1100px] px-4 sm:px-6">
        {/* Giant background text */}
        <div
          className="pointer-events-none absolute right-0 top-16 select-none text-[2.5rem] font-extrabold uppercase tracking-[4px] text-white/[0.03] md:top-[70px] md:text-[4.5rem]"
          aria-hidden="true"
        >
          TESTIMONIALS
        </div>

        {/* Header */}
        <div className="relative z-[2] mb-8 flex flex-col items-start md:mb-[50px] md:flex-row md:items-center">
          <div className="shrink-0">
            <p className="mb-2.5 text-[0.85rem] font-semibold uppercase tracking-[1px] text-[#f1b373]">
              Clients Feedback
            </p>
            <h2 className="m-0 text-xl font-light leading-[1.2] tracking-tight text-white md:text-[44px]">
              What Our Clients <span className="font-bold text-[#f0514e]">Say About Shevify</span>
            </h2>
          </div>

          <div className="mt-5 flex gap-3 opacity-15 md:ml-[50px] md:mt-[-15px] md:scale-100">
            <span className="h-[85px] w-8 bg-white [clip-path:polygon(0_0,100%_0,100%_100%,0_70%)]" />
            <span className="h-[85px] w-8 bg-white [clip-path:polygon(0_0,100%_0,100%_100%,0_70%)]" />
          </div>
        </div>

        {/* Mobile carousel — one card sweeps in at a time */}
        <div className="relative z-[2] md:hidden">
          <div className="relative overflow-hidden">
            <AnimatePresence initial={false} custom={direction} mode="popLayout">
              <motion.div
                key={index}
                custom={direction}
                variants={variants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.45, ease }}
              >
                <TestimonialCard item={testimonials[index]} />
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Controls */}
          <div className="mt-5 flex items-center justify-between">
            <button
              type="button"
              aria-label="Previous testimonial"
              onClick={() => {
                goTo(index - 1, -1);
                resetTimer();
              }}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2">
              {testimonials.map((_, dotIndex) => (
                <button
                  key={dotIndex}
                  type="button"
                  aria-label={`Go to testimonial ${dotIndex + 1}`}
                  onClick={() => {
                    goTo(dotIndex, dotIndex > index ? 1 : -1);
                    resetTimer();
                  }}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    dotIndex === index ? "w-6 bg-[#f0514e]" : "w-2 bg-white/25"
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              aria-label="Next testimonial"
              onClick={() => {
                goTo(index + 1, 1);
                resetTimer();
              }}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Desktop slideshow — three cards slide in at a time */}
        <div className="relative z-[2] hidden md:block">
          <div className="relative overflow-hidden">
            <AnimatePresence initial={false} custom={direction} mode="popLayout">
              <motion.div
                key={index}
                custom={direction}
                variants={variants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.45, ease }}
                className="grid grid-cols-3 gap-5"
              >
                {[0, 1, 2].map((offset) => {
                  const item = testimonials[(index + offset) % testimonials.length];
                  return <TestimonialCard key={`${index}-${item.role}`} item={item} />;
                })}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Controls */}
          <div className="mt-8 flex items-center justify-center gap-6">
            <button
              type="button"
              aria-label="Previous testimonials"
              onClick={() => {
                goTo(index - 1, -1);
                resetTimer();
              }}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2">
              {testimonials.map((_, dotIndex) => (
                <button
                  key={dotIndex}
                  type="button"
                  aria-label={`Go to testimonial ${dotIndex + 1}`}
                  onClick={() => {
                    goTo(dotIndex, dotIndex > index ? 1 : -1);
                    resetTimer();
                  }}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    dotIndex === index ? "w-6 bg-[#f0514e]" : "w-2 bg-white/25"
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              aria-label="Next testimonials"
              onClick={() => {
                goTo(index + 1, 1);
                resetTimer();
              }}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
