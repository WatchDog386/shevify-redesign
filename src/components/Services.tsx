import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";

const services = [
  {
    title: "Short-Form Video Editing",
    image: "https://i.pinimg.com/736x/27/4c/db/274cdb3ff3382bc517a47817d6e5cf2e.jpg",
    alt: "Video editor at a desk cutting fast-paced short-form content",
    tags: ["reels & shorts", "hooks & pacing", "captions & sound"],
  },
  {
    title: "YouTube & Vlog Editing",
    image: "https://i.pinimg.com/1200x/c2/da/f6/c2daf63bbafcb0e41e58420687aa727e.jpg",
    alt: "Camera and film setup used to shoot long-form YouTube videos",
    tags: ["long-form edits", "watch-time pacing", "storytelling"],
  },
  {
    title: "Video Podcast Production",
    image: "https://i.pinimg.com/736x/fe/7d/6c/fe7d6c01515ad4253d2f6e40414e7b8d.jpg",
    alt: "Podcast microphone on a broadcast desk",
    tags: ["multi-cam polish", "clean audio", "show-ready exports"],
  },
  {
    title: "Content Repurposing",
    image: "https://i.pinimg.com/1200x/dc/e8/e2/dce8e2f45a605fa3fbeb531f25842bc0.jpg",
    alt: "Editing suite with multiple screens and clips",
    tags: ["platform-ready clips", "vertical crops", "cross-posting"],
  },
];

const Services = () => {
  const [active, setActive] = useState<number | null>(null);
  const [slideIndex, setSlideIndex] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % services.length);
    }, 3500);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  return (
    <section
      id="services"
      className="relative overflow-hidden bg-[#f2f3f5] py-16 font-sans md:py-24"
    >
      <div className="mx-auto max-w-[1500px] px-3 md:px-6 lg:px-10">
        <Reveal>
          <p className="text-[10px] font-bold uppercase tracking-[2.5px] text-gray-500">
            Our Services
          </p>
          <h2 className="mt-4 max-w-[18ch] text-xl leading-[1.15] tracking-tight text-[#161616] md:text-4xl lg:text-[44px]">
            <span className="font-light">Editing services for </span>
            <span className="font-bold text-[#f0514e]">your brand to grow online</span>
          </h2>
        </Reveal>

        {/* Mobile: slideshow — one service card at a time */}
        <div className="relative mt-8 md:hidden">
          <div className="relative overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={slideIndex}
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -40 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="group relative flex h-[360px] w-full flex-col overflow-hidden rounded-2xl bg-[#141416]"
              >
                <img
                  src={services[slideIndex].image}
                  width={1200}
                  height={1500}
                  loading="lazy"
                  alt={services[slideIndex].alt}
                  className="absolute inset-0 h-full w-full object-cover opacity-75"
                />
                <div className="bg-gradient-to-t from-[#141416]/90 via-[#141416]/30 to-transparent absolute inset-0" />
                <div className="relative flex h-full min-h-[280px] flex-col justify-end gap-0 text-white p-4">
                  <h3 className="text-base font-bold leading-snug">
                    {services[slideIndex].title}
                  </h3>
                  <ul className="mt-2.5 flex flex-col gap-1 text-[12px] text-white/70">
                    {services[slideIndex].tags.map((t) => (
                      <li key={t}>· {t}</li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Slideshow dots */}
          <div className="mt-4 flex items-center justify-center gap-2">
            {services.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Service ${i + 1}`}
                onClick={() => setSlideIndex(i)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  i === slideIndex ? "w-6 bg-[#f0514e]" : "w-2 bg-black/20"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Desktop grid */}
        <div className="mt-8 hidden grid-cols-1 gap-4 sm:grid-cols-2 md:mt-20 md:grid md:grid-cols-2 md:gap-6 lg:grid-cols-4">
          {services.map((w, i) => (
            <Reveal key={w.title} delay={i * 0.1}>
              <div
                onMouseEnter={() => setActive(i)}
                onMouseLeave={() => setActive(null)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                className="group relative flex h-[360px] w-full flex-col overflow-hidden rounded-2xl bg-[#141416] md:h-[54vh] md:max-h-[560px] md:min-h-[380px] md:p-0"
              >
                <img
                  src={w.image}
                  width={1200}
                  height={1500}
                  loading="lazy"
                  alt={w.alt}
                  className={`absolute inset-0 h-full w-full object-cover transition-[transform,opacity] duration-[900ms] ease-out ${
                    active === i ? "scale-105 opacity-90" : "scale-100 opacity-75"
                  }`}
                />
                <div className="bg-gradient-to-t from-[#141416]/90 via-[#141416]/30 to-transparent absolute inset-0" />

                <div className="relative flex h-full min-h-[280px] flex-col justify-end gap-0 text-white p-4 md:min-h-0 md:p-8">
                  <h3 className="text-base font-bold leading-snug md:text-2xl">{w.title}</h3>
                  <ul className="mt-2.5 flex flex-col gap-1 text-[12px] text-white/70">
                    {w.tags.map((t) => (
                      <li key={t}>· {t}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        {/* Schedule Demo CTA */}
        <div className="mt-16 md:mt-24">
          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#111114] p-6 text-white shadow-[0_12px_28px_rgba(0,0,0,0.35)] sm:p-12 lg:p-14">
            {/* Ambient glow */}
            <div
              aria-hidden="true"
              className="absolute -bottom-10 -right-10 h-96 w-96 rounded-full bg-[#f0514e]/30 blur-3xl"
            />

            <div className="relative z-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
              {/* Left: heading + CTA */}
              <div className="space-y-4">
                <h3 className="text-xl font-extrabold tracking-tight sm:text-4xl">
                  Let's make <br />
                  <span className="text-[#8B5CF6]">things</span> happen
                </h3>
                <p className="max-w-md text-[13px] leading-relaxed text-gray-300">
                  Schedule a free demo today to learn more about how our video editing
                  services can help your business grow.
                </p>
                <div className="pt-2">
                  <Link
                    to="/schedule-demo"
                    className="inline-flex items-center gap-2.5 rounded-full bg-white px-5 py-2.5 text-[12px] font-bold text-slate-900 transition hover:bg-slate-100"
                  >
                    Get your free proposal
                    <span className="rounded-full bg-[#f0514e] p-1 text-white">
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </Link>
                </div>
              </div>

              {/* Right: steps */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {[
                  {
                    id: "tour-platform",
                    titleStart: "Tour ",
                    titleHighlight: "the platform",
                    titleHighlightClass: "text-[#f0514e]",
                    description:
                      "A Shevify rep walks you through the platform and your best-fit services.",
                  },
                  {
                    id: "get-answers",
                    titleStart: "Get ",
                    titleHighlight: "answers",
                    titleHighlightClass: "text-[#f0514e]",
                    description:
                      "Ask questions and get clear guidance on how to use Shevify better.",
                  },
                  {
                    id: "choose-plan",
                    titleStart: "Choose ",
                    titleHighlight: "the right plan",
                    titleHighlightClass: "text-[#f0514e]",
                    description:
                      "Pick a plan that matches your budget and brand goals.",
                  },
                ].map((step) => (
                  <div
                    key={step.id}
                    className="rounded-2xl border border-white/10 bg-white/5 p-3 backdrop-blur-sm"
                  >
                    <h4 className="text-sm font-bold leading-none tracking-tight md:text-xl">
                      {step.titleStart}
                      <span className={step.titleHighlightClass}>{step.titleHighlight}</span>
                    </h4>
                    <p className="mt-1.5 text-[12px] leading-relaxed text-gray-300">
                      {step.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Services;
