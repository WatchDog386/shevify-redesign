import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { successStories } from "@/data/successStories";

const CtaBanner = () => {
  const story = successStories[0];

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
            <h2 className="trusted-display-font text-2xl font-bold leading-[1.15] tracking-tight text-white md:text-[48px]">
              Success Stories
            </h2>
          </div>
          <Link
            to="/success-stories/all"
            className="trusted-display-font inline-flex items-center gap-2 rounded-full bg-[#db3333] px-4 py-2 text-[11px] font-bold uppercase tracking-[1px] text-white transition-colors hover:bg-[#f7453b] md:px-6 md:py-3 md:text-sm"
          >
            View All
          </Link>
        </div>

        {/* Static feature image */}
        <div className="relative w-full overflow-hidden">
          <div className="relative aspect-[16/9] w-full sm:aspect-[21/9]">
            <img
              src={story.image}
              alt="Success story presentation"
              loading="lazy"
              className="h-full w-full object-cover"
            />
          </div>

          {/* Bottom gradient overlay */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[40%] bg-gradient-to-t from-black/70 to-transparent"
          />

          {/* Overlay content */}
          <div className="absolute inset-x-0 bottom-6 z-10 text-center md:bottom-10">
            <motion.h3
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="trusted-display-font text-lg font-bold uppercase tracking-[0.5px] text-white md:text-[26px]"
            >
              {story.title}
            </motion.h3>
            <Link
              to="/success-stories/all"
              className="mt-1.5 inline-block text-[11px] text-white hover:underline md:text-sm"
            >
              View more details
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CtaBanner;
