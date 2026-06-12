import React, { useState, useEffect } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Zap,
  TrendingDown,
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

const socialLinks = [
  {
    id: "yt",
    name: "YouTube",
    handle: "@Shevify-llc",
    url: "https://www.youtube.com/@Shevify-llc",
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="h-6 w-6"
        fill="#FF0000"
        aria-hidden="true"
      >
        <path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z" />
      </svg>
    ),
  },
  {
    id: "tt",
    name: "TikTok",
    handle: "@shevify",
    url: "https://www.tiktok.com/@shevify",
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="h-6 w-6"
        fill="#000000"
        aria-hidden="true"
      >
        <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.12-3.44-3.17-3.67-5.46-.22-2.12.55-4.3 2.05-5.78 1.5-1.46 3.61-2.19 5.67-1.99v4.03c-1.3-.12-2.73.23-3.6 1.18-.84.95-1.08 2.37-.59 3.52.48 1.12 1.65 1.83 2.87 1.87 1.25.04 2.53-.52 3.16-1.64.44-.79.62-1.74.62-2.65V.02h3.01z" />
      </svg>
    ),
  },
  {
    id: "li",
    name: "LinkedIn",
    handle: "Shevify LLC",
    url: "https://www.linkedin.com/company/110777019/",
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="h-6 w-6"
        fill="#0A66C2"
        aria-hidden="true"
      >
        <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
      </svg>
    ),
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
                className="col-span-6 sm:col-span-4 md:col-span-3 lg:col-span-2 group flex flex-col gap-2 cursor-pointer will-change-transform"
                role="button"
                tabIndex={0}
                onClick={() => window.open(`https://www.youtube.com/watch?v=${video.videoId}`, "_blank")}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    window.open(`https://www.youtube.com/watch?v=${video.videoId}`, "_blank");
                  }
                }}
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
                      <button
                        type="button"
                        onClick={() => window.open(`https://www.youtube.com/watch?v=${video.videoId}`, "_blank")}
                        className="inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 font-semibold text-black"
                      >
                        Open on YouTube
                      </button>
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
      <section className="relative w-full overflow-hidden bg-gradient-to-r from-[#4ca5a1] to-[#2a8380] font-sans py-6 transition-colors md:py-12 lg:py-16">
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

          <motion.div
            variants={bottomVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="w-full sm:hidden"
          >
            <div className="mx-auto flex w-fit items-center gap-3 rounded-full border border-black/10 bg-white px-3 py-2 shadow-[0_10px_28px_rgba(2,6,23,0.12)] dark:border-white/15 dark:bg-white/10 dark:shadow-[0_10px_28px_rgba(0,0,0,0.28)] backdrop-blur-md">
              {socialLinks.map((social) => (
                <a
                  key={social.id}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center transition-transform duration-300 hover:scale-110"
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </motion.div>

          <motion.div
            variants={bottomVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="hidden sm:flex w-full justify-center"
          >
            <div className="mx-auto flex w-full max-w-[1080px] items-center justify-between gap-3 rounded-full border border-black/10 bg-white px-4 py-4 shadow-[0_10px_28px_rgba(2,6,23,0.12)] backdrop-blur-md md:px-6 md:py-5">
              {socialLinks.map((social) => (
                <a
                  key={social.id}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-1 items-center justify-center transition-transform duration-300 hover:scale-[1.02]"
                >
                  <div className="flex items-center gap-3 rounded-full px-4 py-2.5">
                    <div className="transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                      {social.icon}
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <span className="text-base md:text-lg font-bold text-[#0f0f0f] leading-tight">
                        {social.name}
                      </span>
                      <span className="text-sm text-gray-500 font-medium">
                        {social.handle}
                      </span>
                    </div>
                  </div>
                </a>
              ))}
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default VideoShowcasePreview;