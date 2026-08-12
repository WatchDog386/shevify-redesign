import { useState, useEffect } from "react";
import { motion } from "framer-motion";

type PreviewVideo = {
  id: string;
  title: string;
  videoId: string;
};

const previewVideos: PreviewVideo[] = [
  { id: "preview-1", title: "Shevify", videoId: "YeVm-dg7kx8" },
  { id: "preview-2", title: "Shevify", videoId: "QDwe2RF3n0k" },
  { id: "preview-3", title: "Shevify", videoId: "LelSMhWCrlA" },
  { id: "preview-4", title: "Shevify", videoId: "EoykME_auro" },
  { id: "preview-5", title: "Shevify", videoId: "crc2A2a2n3E" },
  { id: "preview-6", title: "Shevify", videoId: "AXFGVQl8Mz8" },
  { id: "preview-7", title: "Shevify", videoId: "jW6ePOJBpd8" },

  // FIXED SLOT 8
  { id: "preview-8", title: "Shevify", videoId: "ho99v8xee94" },

  // UPDATED SLOT 10
  { id: "preview-10", title: "Shevify", videoId: "3unpwlgHQ-8" },

  { id: "preview-11", title: "Shevify", videoId: "D4uKEh0m8ZQ" },
];

const previewChips = [
  {
    id: "chip-videos",
    text: "10 Videos",
    className: "rounded-full bg-[#111827] px-3 py-1 text-white",
  },
  {
    id: "chip-mix",
    text: "Ad + Talking Head Mix",
    className: "rounded-full bg-[#6d28d9] px-3 py-1 text-white",
  },
  {
    id: "chip-editing",
    text: "Conversion-Focused Editing",
    className:
      "rounded-full border border-[#111827]/30 bg-white px-3 py-1 text-[#111827]",
  },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.07,
      delayChildren: 0.08,
    },
  },
};

const cardVariants = {
  hidden: {
    opacity: 0,
    y: 34,
    scale: 0.96,
  },
  visible: (index: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: "spring" as const,
      stiffness: 120,
      damping: 18,
      mass: 0.85,
      delay: index * 0.03,
    },
  }),
};

const VideoShowcasePreview = () => {
  const [showAllMobileVideos, setShowAllMobileVideos] = useState(false);
  const [failedVideos, setFailedVideos] = useState<Set<string>>(new Set());

  const [windowWidth, setWindowWidth] = useState(
    typeof window !== "undefined" ? window.innerWidth : 768
  );

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);

    window.addEventListener("resize", handleResize);

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const isDesktop = windowWidth >= 768;

  const mobileVisibleVideos = showAllMobileVideos
    ? previewVideos
    : previewVideos.slice(0, 4);

  const visibleVideos = isDesktop ? previewVideos : mobileVisibleVideos;

  return (
    <div className="flex flex-col">
      {/* TOP SECTION */}
      <section
        className="relative overflow-hidden py-2 md:py-4 lg:py-8 font-sans text-white"
        id="portfolio-preview"
        style={{
          background:
            "radial-gradient(circle at 40% 45%, #e84d31 0%, #8a1d1d 30%, #2a080c 65%, #120205 100%)",
        }}
      >
        <div className="relative z-20 mx-auto w-full max-w-[1460px] px-4 sm:px-6">
          {/* HEADER */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45 }}
            className="mb-6 md:mb-8 lg:mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between"
          >
            <div className="max-w-[760px]">
              <p className="text-[10px] font-bold uppercase tracking-[2.5px] text-gray-400">
                Recent Work
              </p>
              <h2 className="mt-4 text-3xl leading-[1.15] tracking-tight text-white md:text-4xl lg:text-[44px]">
                <span className="font-light">A curated slice of </span>
                <span className="font-bold text-[#f0514e]">real campaigns</span>
              </h2>

              <p className="mt-3 text-[13px] leading-relaxed text-gray-400 max-w-xl">
                Explore a curated slice of real campaigns.
              </p>

              <div className="mt-4 flex flex-wrap gap-2 text-[10px] font-semibold uppercase tracking-wider">
                {previewChips.map((chip, index) => (
                  <motion.span
                    key={chip.id}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{
                      duration: 0.34,
                      delay: 0.2 + index * 0.06,
                    }}
                    className={chip.className}
                  >
                    {chip.text}
                  </motion.span>
                ))}
              </div>
            </div>
          </motion.div>

          {/* VIDEO GRID */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="flex flex-wrap justify-center gap-x-2 gap-y-6 sm:gap-x-4 sm:gap-y-8"
          >
            {visibleVideos.map((video, index) => (
              <motion.div
                key={video.id}
                variants={cardVariants}
                custom={index}
                whileHover={{ y: -8, scale: 1.025 }}
                transition={{
                  type: "spring",
                  stiffness: 260,
                  damping: 22,
                }}
                className="w-[calc(50%-4px)] sm:w-[calc(33.333%-10.667px)] md:w-[calc(25%-12px)] lg:w-[calc(16.667%-13.333px)] group flex flex-col gap-2 will-change-transform"
              >
                <div className="relative aspect-[9/16] w-full overflow-hidden rounded-2xl bg-[#141416]">
                  {!failedVideos.has(video.videoId) ? (
                    <iframe
                      src={`https://www.youtube.com/embed/${video.videoId}?autoplay=1&mute=1&loop=1&playlist=${video.videoId}&controls=0&modestbranding=1&playsinline=1&rel=0`}
                      title={video.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen; autoplay"
                      allowFullScreen
                      onLoad={() => {
                        // remove from failed set if it previously errored and now loaded
                        setFailedVideos((prev) => {
                          if (!prev.has(video.videoId)) return prev;
                          const next = new Set(prev);
                          next.delete(video.videoId);
                          return next;
                        });
                      }}
                      onError={() => {
                        setFailedVideos((prev) => {
                          if (prev.has(video.videoId)) return prev;
                          const next = new Set(prev);
                          next.add(video.videoId);
                          return next;
                        });
                      }}
                      className="absolute inset-0 h-full w-full scale-100 object-cover transition-[transform,opacity] duration-[900ms] ease-out group-hover:scale-105 group-hover:opacity-90"
                    />
                  ) : (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/80">
                        <span className="inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 font-semibold text-black">
                          Unavailable
                        </span>
                      </div>
                  )}

                  <div className="bg-gradient-to-t from-[#141416]/90 via-[#141416]/30 to-transparent absolute inset-0" />

                  <div className="absolute bottom-0 left-0 right-0 p-4 text-white md:p-5">
                    <h3 className="text-sm font-bold leading-snug line-clamp-2 md:text-base">
                      {video.title}
                    </h3>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>

          {/* MOBILE BUTTON */}
          <div className="mt-6 flex justify-center md:hidden">
            <button
              type="button"
              onClick={() => setShowAllMobileVideos((current) => !current)}
              className="inline-flex items-center justify-center rounded-full border border-green-600/20 bg-[#16a34a] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#15803d]"
            >
              {showAllMobileVideos ? "View Less" : "View All"}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default VideoShowcasePreview;
