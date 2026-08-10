import { useState } from "react";
import {
  CheckCircle2,
  Users,
} from "lucide-react";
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
  { video: previewVideos[0], label: "Corporate Videos", placement: "md:col-start-1 md:row-start-1 md:row-span-2", tall: true },
  { video: previewVideos[1], label: "Film Re-Editing", placement: "md:col-start-2 md:row-start-1", tall: false },
  { video: previewVideos[2], label: "Holiday Vacation Video", placement: "md:col-start-3 md:row-start-1", tall: false },
  { video: previewVideos[3], label: "Interview Videos", placement: "md:col-start-3 md:row-start-2 md:row-span-2", tall: true },
  { video: previewVideos[4], label: "Product Video", placement: "md:col-start-2 md:row-start-2", tall: false },
  { video: previewVideos[5], label: "Real Estate Video Tour", placement: "md:col-start-1 md:row-start-3", tall: false },
  { video: previewVideos[6], label: "Production Content", placement: "md:col-start-2 md:row-start-3", tall: false },
];

const metrics = [
  {
    value: "7,543+",
    label: "Videos Delivered",
    icon: <CheckCircle2 size={24} strokeWidth={2} />,
    cardBg: "bg-[#edf0f4]",
    iconBg: "bg-[#3b6cf7]",
    iconColor: "text-white",
    valueColor: "text-[#141824]",
    labelColor: "text-[#6b7280]",
  },
  {
    value: "Fast",
    label: "Turnaround",
    url: "https://www.tiktok.com/@shevify",
    cardBg: "bg-[#f7a531]",
    iconBg: "bg-[#ff8c00]",
    iconColor: "text-white",
    valueColor: "text-[#1f2937]",
    labelColor: "text-[#374151]",
  },
  {
    value: "Low",
    label: "Revision Rates",
    url: "https://www.linkedin.com/login/?session_redirect=https%3A%2F%2Fwww.linkedin.com%2Fcompany%2F110777019%2Fadmin",
    cardBg: "bg-[#25c7af]",
    iconBg: "bg-[#16a892]",
    iconColor: "text-white",
    valueColor: "text-[#0f172a]",
    labelColor: "text-[#155e56]",
  },
  {
    value: "High",
    label: "Client Retention",
    icon: <Users size={24} strokeWidth={2} />,
    cardBg: "bg-gradient-to-br from-[#8e4bff] to-[#e24cb6]",
    iconBg: "bg-[#7f3dff]",
    iconColor: "text-white",
    valueColor: "text-[#111827]",
    labelColor: "text-[#312e81]",
  },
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

const metricCardVariants = {
  hidden: {
    opacity: 0,
    y: 20,
    scale: 0.95,
  },
  visible: (index: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.5,
      ease: "easeOut" as const,
      delay: 0.2 + index * 0.1,
    },
  }),
};

const VideoShowcasePreview = () => {
  const [failedVideos, setFailedVideos] = useState<Set<string>>(new Set());

  return (
    <div className="flex flex-col">
      {/* TOP SECTION */}
      <section
        className="relative overflow-hidden bg-[#0b0b0b] py-10 md:py-14 font-sans transition-colors"
        id="portfolio-preview"
      >
        <div className="relative z-20 mx-auto w-full max-w-[1100px] px-4 sm:px-6">
          {/* HEADER */}
          <motion.h2
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45 }}
            className="mb-8 md:mb-10 text-center text-2xl md:text-[28px] font-bold uppercase tracking-[2px] text-white"
          >
            Video Categories We Support
          </motion.h2>

          {/* MOSAIC GRID */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-2 gap-3 md:grid-cols-[1.2fr_1.2fr_2fr] md:grid-rows-[auto_auto_auto] md:gap-5"
          >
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
                className={`group flex flex-col will-change-transform ${item.placement}`}
              >
                <div
                  className={`relative w-full overflow-hidden rounded-[12px] bg-[#111217] ${
                    item.tall ? "h-[480px]" : "h-[220px]"
                  } max-md:h-[200px]`}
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

                  <div className="pointer-events-none absolute inset-0 bg-black/0 transition-colors duration-300 group-hover:bg-black/20" />
                </div>

                <span className="mt-2 text-[10px] font-bold uppercase tracking-[0.5px] text-white md:mt-2.5 md:text-[13px] md:tracking-[1px]">
                  {item.label}
                </span>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* BOTTOM SECTION - METRICS & SOCIALS */}
      <section className="relative w-full overflow-hidden bg-[#050505] font-sans py-6 transition-colors md:py-12 lg:py-16">
        <div className="relative z-10 mx-auto max-w-[1440px] px-3 sm:px-6">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-4 gap-2 bg-[#070707] p-3 sm:gap-[20px] sm:p-8 md:p-10 lg:gap-[20px]"
          >
            {metrics.map((metric, i) => (
              <motion.div
                key={i}
                variants={metricCardVariants}
                custom={i}
                whileHover={{ y: -6 }}
                className="relative flex flex-col items-center justify-center px-1 py-4 text-center sm:py-10 lg:py-12"
              >
                <span className="pointer-events-none absolute left-0 top-0 h-[10px] w-[10px] border-l-[1.5px] border-t-[1.5px] border-white/25 sm:h-[14px] sm:w-[14px]" />
                <span className="pointer-events-none absolute bottom-0 right-0 h-[10px] w-[10px] border-b-[1.5px] border-r-[1.5px] border-white/25 sm:h-[14px] sm:w-[14px]" />

                <h3
                  className="text-[1.15rem] font-black leading-none tracking-[-0.5px] text-transparent sm:text-[2.6rem] sm:tracking-[-1px] lg:text-[4.2rem]"
                  style={{
                    background: "linear-gradient(180deg,#FF9E00 0%,#FF9E00 52%,#070707 52%,#070707 100%)",
                    WebkitBackgroundClip: "text",
                    backgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    WebkitTextStroke: "1.5px rgba(255,255,255,0.75)",
                  }}
                >
                  {metric.value}
                </h3>
                <p className="mt-1 text-[0.42rem] font-extrabold uppercase leading-[1.3] tracking-[0.3px] text-white sm:mt-5 sm:text-[0.85rem] sm:tracking-[0.5px] lg:text-[0.85rem]">
                  {metric.label}
                </p>
              </motion.div>
            ))}
          </motion.div>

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
                  <p className="text-sm text-gray-400 mt-1">
                    Premium US caps & shirts — made for creators.
                  </p>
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
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-14 bg-gradient-to-r from-[#050505] via-[#050505]/85 to-transparent md:w-24" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-14 bg-gradient-to-l from-[#050505] via-[#050505]/85 to-transparent md:w-24" />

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