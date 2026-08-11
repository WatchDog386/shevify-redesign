import { useState } from "react";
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

  // UPDATED SLOT 9
  { id: "preview-9", title: "Shevify", videoId: "94Ds2UEEJSM" },

  // UPDATED SLOT 10
  { id: "preview-10", title: "Shevify", videoId: "3unpwlgHQ-8" },

  { id: "preview-11", title: "Shevify", videoId: "D4uKEh0m8ZQ" },
  { id: "preview-12", title: "Shevify", videoId: "6OSGcU-LTGk" },
];

const mosaicItems = [
  { video: previewVideos[0], label: "Corporate Videos" },
  { video: previewVideos[1], label: "Film Re-Editing" },
  { video: previewVideos[2], label: "Holiday Vacation Video" },
  { video: previewVideos[3], label: "Interview Videos" },
  { video: previewVideos[4], label: "Product Video" },
  { video: previewVideos[5], label: "Real Estate Video Tour" },
  { video: previewVideos[6], label: "Production Content" },
];

const shevifyGoods = [
  { id: "sweat", image: "/sweat.png" },
  { id: "cup", image: "/cup.png" },
  { id: "cup2", image: "/cup2.png" },
  { id: "cap", image: "/cap.png" },
  { id: "cap1", image: "/cap1.png" },
  { id: "shirt", image: "/shirt.png" },
  { id: "shirt1", image: "/shirt1.png" }
];

const getCategoryStyles = (label: string) => {
  const cat = label.toLowerCase();
  const base =
    "px-3 py-1 text-[9px] font-bold uppercase tracking-wider rounded-r-full rounded-bl-full rounded-tl-none";
  if (cat.includes("corporate") || cat.includes("interview") || cat.includes("production"))
    return `${base} bg-[#f0514e] text-white`;
  if (cat.includes("film") || cat.includes("product")) return `${base} bg-[#ff6a00] text-white`;
  if (cat.includes("holiday") || cat.includes("real estate")) return `${base} bg-[#00c3ff] text-white`;
  return `${base} bg-[#006aff] text-white`;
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

const bottomVariants = {
  hidden: {
    opacity: 0,
    y: 30,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: "easeOut" as const,
    },
  },
};

const VideoShowcasePreview = () => {
  const [failedVideos, setFailedVideos] = useState<Set<string>>(new Set());

  return (
    <div className="flex flex-col">
      {/* TOP SECTION */}
      <section
        className="relative overflow-hidden bg-[#111111] py-10 md:py-14 font-sans transition-colors"
        id="portfolio-preview"
      >
        <div className="relative z-20 mx-auto w-full max-w-[1100px] px-4 sm:px-6">
          {/* HEADER */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45 }}
            className="mx-auto mb-8 md:mb-10 max-w-[760px] text-center"
          >
            <div className="inline-flex items-center gap-2 mb-2 md:mb-3">
              <div className="h-[1.5px] w-6 bg-[#f0514e]"></div>
              <span className="text-[10px] font-bold uppercase tracking-[2.5px] text-gray-500">
                Portfolio
              </span>
              <div className="h-[1.5px] w-6 bg-[#f0514e]"></div>
            </div>
            <h2 className="text-3xl md:text-4xl leading-[1.15] mb-2 tracking-tight text-white">
              <span className="font-light">Video Categories </span>
              <span className="font-bold text-[#f0514e]">We Support</span>
            </h2>
            <p className="text-[13px] text-gray-400 max-w-xl mx-auto leading-relaxed">
              Short-form content made to convert — from corporate edits to scroll-stopping product videos.
            </p>
          </motion.div>

          {/* VIDEO GRID - featured + gallery */}
          <div className="grid gap-4 md:gap-5 lg:grid-cols-[1.05fr_1fr]">
            {mosaicItems.map((item, index) => (
              <motion.div
                key={item.video.id}
                variants={cardVariants}
                custom={index}
                whileHover={{ y: -8, scale: 1.02 }}
                transition={{
                  type: "spring",
                  stiffness: 260,
                  damping: 22,
                }}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                className={`group flex flex-col will-change-transform ${index > 0 ? "lg:hidden" : ""}`}
              >
                <div
                  className={`relative w-full overflow-hidden rounded-[2px] border border-[#222] bg-[#1a1a1a] transition-colors duration-300 group-hover:border-[#333] h-[420px] md:h-[560px]`}
                >
                  {!failedVideos.has(item.video.videoId) ? (
                    <iframe
                      src={`https://www.youtube.com/embed/${item.video.videoId}?autoplay=1&mute=1&loop=1&playlist=${item.video.videoId}&controls=0&modestbranding=1&playsinline=1&rel=0`}
                      title={item.label}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen; autoplay"
                      allowFullScreen
                      onLoad={() => {
                        setFailedVideos((prev) => {
                          if (!prev.has(item.video.videoId)) return prev;
                          const next = new Set(prev);
                          next.delete(item.video.videoId);
                          return next;
                        });
                      }}
                      onError={() => {
                        setFailedVideos((prev) => {
                          if (prev.has(item.video.videoId)) return prev;
                          const next = new Set(prev);
                          next.add(item.video.videoId);
                          return next;
                        });
                      }}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  ) : (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/80">
                        <span className="inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 font-semibold text-black">
                          Unavailable
                        </span>
                      </div>
                  )}

                  <span className={`absolute left-2 top-2 sm:left-3 sm:top-3 ${getCategoryStyles(item.label)}`}>
                    {item.label.split(" ")[0]}
                  </span>
                  <div className="pointer-events-none absolute inset-0 bg-black/0 transition-colors duration-300 group-hover:bg-black/20" />
                </div>

                <span className="mt-2 text-[10px] font-bold uppercase tracking-[0.5px] text-white md:mt-2.5 md:text-[13px] md:tracking-[1px]">
                  {item.label}
                </span>
              </motion.div>
            ))}

            <div className="grid grid-cols-2 gap-4 md:gap-5 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
              {mosaicItems.slice(1).map((item, index) => (
                <motion.div
                  key={item.video.id}
                  variants={cardVariants}
                  custom={index + 1}
                  whileHover={{ y: -8, scale: 1.02 }}
                  transition={{
                    type: "spring",
                    stiffness: 260,
                    damping: 22,
                  }}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  className="group flex flex-col will-change-transform"
                >
                  <div className="relative h-[200px] w-full overflow-hidden rounded-[2px] border border-[#222] bg-[#1a1a1a] transition-colors duration-300 group-hover:border-[#333] md:h-[220px]">
                    {!failedVideos.has(item.video.videoId) ? (
                      <iframe
                        src={`https://www.youtube.com/embed/${item.video.videoId}?autoplay=1&mute=1&loop=1&playlist=${item.video.videoId}&controls=0&modestbranding=1&playsinline=1&rel=0`}
                        title={item.label}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen; autoplay"
                        allowFullScreen
                        onLoad={() => {
                          setFailedVideos((prev) => {
                            if (!prev.has(item.video.videoId)) return prev;
                            const next = new Set(prev);
                            next.delete(item.video.videoId);
                            return next;
                          });
                        }}
                        onError={() => {
                          setFailedVideos((prev) => {
                            if (prev.has(item.video.videoId)) return prev;
                            const next = new Set(prev);
                            next.add(item.video.videoId);
                            return next;
                          });
                        }}
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                    ) : (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/80">
                          <span className="inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 font-semibold text-black">
                            Unavailable
                          </span>
                        </div>
                    )}

                    <span className={`absolute left-2 top-2 sm:left-3 sm:top-3 ${getCategoryStyles(item.label)}`}>
                      {item.label.split(" ")[0]}
                    </span>
                    <div className="pointer-events-none absolute inset-0 bg-black/0 transition-colors duration-300 group-hover:bg-black/20" />
                  </div>

                  <span className="mt-2 text-[10px] font-bold uppercase tracking-[0.5px] text-white md:mt-2.5 md:text-[13px] md:tracking-[1px]">
                    {item.label}
                  </span>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* BOTTOM SECTION - METRICS & SOCIALS */}
      <section className="relative w-full overflow-hidden bg-[#080808] font-sans py-6 transition-colors md:py-12 lg:py-16">
        <div className="relative z-10 mx-auto max-w-[1440px] px-3 sm:px-6">
          {/* SHEVIFY GOODS CAROUSEL */}
          <motion.div
            variants={bottomVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="w-full mt-6 md:mt-10"
          >
            <div className="flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
                <div>
                  <h3 className="text-lg md:text-2xl font-bold text-white">
                    About Shevify Goods
                  </h3>
                </div>
              </div>

              <Carousel items={shevifyGoods} />
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

const Carousel = ({ items }: { items: typeof shevifyGoods }) => {
  const marqueeGroups = [0, 1];

  return (
    <div className="relative overflow-hidden py-3 md:py-4">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-14 bg-gradient-to-r from-[#080808] via-[#080808]/85 to-transparent md:w-24" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-14 bg-gradient-to-l from-[#080808] via-[#080808]/85 to-transparent md:w-24" />

      <div className="trusted-marquee-track marquee-track flex w-max items-stretch gap-0 will-change-transform">
        {marqueeGroups.map((groupIndex) => (
          <div key={groupIndex} className="flex shrink-0 items-stretch gap-6 pr-6 md:gap-8 md:pr-8">
            {items.map((item, index) => (
              <div
                key={`${groupIndex}-${item.id}-${index}`}
                className={`flex-shrink-0 ${
                  item.id === "shirt" || item.id === "shirt1"
                    ? "w-56 sm:w-72"
                    : "w-48 sm:w-56"
                }`}
              >
                <div className="w-full flex items-center justify-center">
                  <img
                    src={item.image}
                    alt={item.name || ""}
                    className={`w-full object-contain ${
                      item.id === "shirt" || item.id === "shirt1"
                        ? "h-52 sm:h-60"
                        : "h-44 sm:h-52"
                    }`}
                  />
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export default VideoShowcasePreview;