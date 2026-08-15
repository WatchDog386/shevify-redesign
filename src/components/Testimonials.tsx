import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

const testimonials = [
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
  <article className="flex flex-col rounded-[2px] bg-[#21212c] px-[35px] py-10">
    <div className="mb-6 text-[#f1b373] tracking-[3px]" aria-label="5 out of 5 stars">
      ★★★★★
    </div>
    <p className="mb-11 flex-1 text-[0.95rem] leading-[1.7] text-[#f1f1f1]">{item.review}</p>
    <div className="mt-auto">
      <h4 className="mb-1.5 text-[0.85rem] font-bold uppercase tracking-[0.5px]">{item.role}</h4>
      <p className="m-0 text-[0.8rem] text-[#8b8b98]">{item.company}</p>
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
            <h2 className="m-0 text-2xl font-light leading-[1.2] tracking-tight text-white md:text-[44px]">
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

        {/* Desktop grid — cards sweep in staggered on scroll */}
        <div className="relative z-[2] hidden grid-cols-1 gap-5 md:grid md:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((item, i) => (
            <motion.div
              key={item.role}
              initial={{ opacity: 0, x: 60 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.55, delay: i * 0.15, ease }}
            >
              <TestimonialCard item={item} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
