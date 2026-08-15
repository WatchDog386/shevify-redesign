import { motion } from "framer-motion";
import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { successStories } from "@/data/successStories";

const carouselSlides = successStories;

const CtaBanner = () => {
  const navigate = useNavigate();
  const [activeIndex, setActiveIndex] = useState(0);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % carouselSlides.length);
  }, []);

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + carouselSlides.length) % carouselSlides.length);
  }, []);

  useEffect(() => {
    const id = window.setInterval(goNext, 6000);
    return () => window.clearInterval(id);
  }, [goNext]);

  return (
    <section
      className="relative overflow-hidden bg-[#111111] px-4 py-8 font-sans md:px-6 md:py-16"
    >
      <div className="relative mx-auto w-full max-w-[1200px]">
        {/* Header */}
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="trusted-display-font text-[10px] font-bold uppercase tracking-[2.5px] text-gray-500">
              Shevify
            </span>
            <h2 className="trusted-display-font text-3xl font-bold leading-[1.15] tracking-tight text-white md:text-[48px]">
              Success Stories
            </h2>
          </div>
          <Link
            to="/success-stories/all"
            className="trusted-display-font inline-flex items-center gap-2 rounded-full bg-[#db3333] px-6 py-3 text-sm font-bold uppercase tracking-[1px] text-white transition-colors hover:bg-[#f7453b]"
          >
            View All
          </Link>
        </div>

        {/* Carousel */}
        <div className="relative w-full overflow-hidden">
          {/* Background image */}
          <div className="relative aspect-[16/9] w-full sm:aspect-[21/9]">
            {carouselSlides.map((slide, index) => (
              <img
                key={index}
                src={slide.image}
                alt="Success story presentation"
                loading="lazy"
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
                  index === activeIndex ? "opacity-100" : "opacity-0"
                }`}
              />
            ))}
          </div>

          {/* Bottom gradient overlay */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[40%] bg-gradient-to-t from-black/70 to-transparent"
          />

          {/* Navigation arrows */}
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous story"
            className="absolute left-[30px] top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded bg-[#db3333] text-white transition-colors hover:bg-[#f7453b]"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Next story"
            className="absolute right-[30px] top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded bg-[#db3333] text-white transition-colors hover:bg-[#f7453b]"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          {/* Overlay content */}
          <div className="absolute inset-x-0 bottom-10 z-10 text-center">
            <motion.h3
              key={activeIndex}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="trusted-display-font text-xl font-bold uppercase tracking-[0.5px] text-white md:text-[26px]"
            >
              {carouselSlides[activeIndex].title}
            </motion.h3>
            <a
              href="/video-showcase"
              onClick={(e) => {
                e.preventDefault();
                navigate("/video-showcase");
              }}
              className="mt-1.5 inline-block text-sm text-white hover:underline"
            >
              View more details
            </a>
          </div>

          {/* Pagination dots */}
          <div className="absolute inset-x-0 bottom-4 z-10 flex items-center justify-center gap-1.5">
            {carouselSlides.map((_, index) => (
              <button
                key={index}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`Go to story ${index + 1}`}
                className={`h-[3px] cursor-pointer transition-colors ${
                  index === activeIndex ? "w-6 bg-white" : "w-6 bg-white/40"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default CtaBanner;
