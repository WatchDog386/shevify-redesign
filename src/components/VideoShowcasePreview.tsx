import { useState, useEffect } from "react";
import {
  CheckCircle2,
  Users,
  MoreVertical,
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

const previewChips = [
  {
    id: "chip-videos",
    text: "12 Videos",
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
        className="relative overflow-hidden py-2 md:py-4 lg:py-8 font-sans"
        id="portfolio-preview"
      >
        {/* BACKGROUND IMAGE (black) */}
        <img
          src="/black.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full select-none object-cover object-center"
          style={{ imageRendering: "-webkit-optimize-contrast" }}
        />

        {/* dark overlay to match contact/home form treatment */}
        <div className="absolute inset-0 z-10 bg-[linear-gradient(180deg,rgba(0,0,0,0.58)_0%,rgba(0,0,0,0.34)_35%,rgba(0,0,0,0.7)_100%)]" />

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
              <h2 className="text-xl md:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
                Shorts
              </h2>

              <p className="mt-2 text-sm text-white/90">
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
            className="grid grid-cols-12 gap-x-2 gap-y-6 sm:gap-x-4 sm:gap-y-8"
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
                className="col-span-6 sm:col-span-4 md:col-span-3 lg:col-span-2 group flex flex-col gap-2 will-change-transform"
              >
                <div className="relative aspect-[9/16] w-full overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-800 transition-transform duration-300 group-hover:scale-[1.015]">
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
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  ) : (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/80">
                        <span className="inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 font-semibold text-black">
                          Unavailable
                        </span>
                      </div>
                  )}

                  <div className="absolute inset-0 bg-black/0 transition-colors duration-300 group-hover:bg-black/10" />

                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                </div>

                <div className="flex items-start justify-between px-1">
                  <h3 className="text-[15px] font-medium leading-tight text-white line-clamp-2">
                    {video.title}
                  </h3>

                  <button className="text-white opacity-0 group-hover:opacity-100 transition-opacity p-1 -mr-1 -mt-1 hover:bg-white/10 rounded-full">
                    <MoreVertical size={18} strokeWidth={2} />
                  </button>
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

      {/* BOTTOM SECTION - METRICS & SOCIALS */}
      <section className="relative w-full overflow-hidden bg-white font-sans py-6 transition-colors md:py-12 lg:py-16">
        <div className="absolute top-0 left-1/4 h-96 w-96 rounded-full bg-blue-400/10 blur-[100px] pointer-events-none dark:bg-blue-600/10" />
        <div className="absolute bottom-0 right-1/4 h-96 w-96 rounded-full bg-purple-400/10 blur-[100px] pointer-events-none dark:bg-purple-600/10" />

        <div className="relative z-10 mx-auto max-w-[1440px] px-3 sm:px-6">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-4 sm:grid-cols-2 lg:grid-cols-4 gap-1.5 sm:gap-3 md:gap-4 w-full mb-6 md:mb-10"
          >
            {metrics.map((metric, i) => (
              <motion.div
                key={i}
                variants={metricCardVariants}
                custom={i}
                whileHover={{ y: -10, scale: 1.03, rotate: 0.5 }}
                className={`group relative flex flex-col justify-between items-center text-center min-h-[60px] sm:min-h-[120px] md:min-h-[150px] overflow-hidden rounded-[12px] md:rounded-[20px] p-1 sm:p-3 md:p-6 border border-white/80 shadow-[0_10px_22px_rgba(15,23,42,0.14)] transition-all duration-300 hover:shadow-[0_16px_30px_rgba(15,23,42,0.18)] ${metric.cardBg}`}
                style={{ boxShadow: undefined }}
              >
                <div className="relative z-10">
                  <div className={`mb-1 sm:mb-2 md:mb-4 inline-flex rounded-[8px] md:rounded-[12px] p-0.5 shadow-md transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3 ${metric.iconBg} ${metric.iconColor}`}>
                    <div className="flex h-3 w-3 items-center justify-center sm:h-4 sm:w-4 md:h-5 md:w-5">
                      {metric.icon}
                    </div>
                  </div>
                  <div>
                    <h3 className={`text-[10px] sm:text-lg md:text-3xl font-black tracking-tighter ${metric.valueColor}`}>
                      {metric.value}
                    </h3>
                    <p className={`mt-0.5 text-[7px] sm:text-[10px] md:text-xs font-bold uppercase tracking-[0.22em] line-clamp-2 ${metric.labelColor}`}>
                      {metric.label}
                    </p>
                  </div>
                </div>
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
                  <h3 className="text-lg md:text-2xl font-bold text-gray-900">
                    About Shevify Goods
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">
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
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-14 bg-gradient-to-r from-white via-white/85 to-transparent md:w-24" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-14 bg-gradient-to-l from-white via-white/85 to-transparent md:w-24" />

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