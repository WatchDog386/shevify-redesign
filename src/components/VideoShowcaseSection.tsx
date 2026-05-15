import { Play } from "lucide-react";
import { motion, cubicBezier } from "framer-motion";

type ShowcaseVideo = {
  id: string;
  title: string;
  sourceFolder: "Kandle Gaming Videos" | "Talking Head Videos";
  src: string;
};

const showcaseVideos: ShowcaseVideo[] = [
  {
    id: "kandle-01",
    title: "CoinDCX x Kandle Partnership Campaign",
    sourceFolder: "Kandle Gaming Videos",
    src: "/02. Kandle Gaming Videos/01. Marketing Videos/01-CoinDCX-Kandle-Partnership-Campaign.mp4",
  },
  {
    id: "kandle-03",
    title: "Google Ad Campaign",
    sourceFolder: "Kandle Gaming Videos",
    src: "/02. Kandle Gaming Videos/01. Marketing Videos/03-Kandle-Google-Ad-Campaign.mp4",
  },
  {
    id: "kandle-05",
    title: "Mega League Giveaway Campaign",
    sourceFolder: "Kandle Gaming Videos",
    src: "/02. Kandle Gaming Videos/01. Marketing Videos/05-Kandle-Mega-League-Giveaway-Campaign.mp4",
  },
  {
    id: "kandle-07",
    title: "Launch Video",
    sourceFolder: "Kandle Gaming Videos",
    src: "/02. Kandle Gaming Videos/01. Marketing Videos/07-Kandle-Launch-Video.mp4",
  },
];

const cardRevealVariants = {
  hidden: { opacity: 0, y: 26, scale: 0.985 },
  visible: (order: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.46,
      ease: cubicBezier(0.2, 0.65, 0.22, 0.98),
      delay: 0.06 + order * 0.055,
    },
  }),
};

const VideoShowcaseSection = () => {
  const totalVideos = showcaseVideos.length;
  const gamingVideos = showcaseVideos.filter((video) => video.sourceFolder === "Kandle Gaming Videos").length;
  const talkingHeadVideos = totalVideos - gamingVideos;
  const [featuredVideo, ...galleryVideos] = showcaseVideos;

  const renderVideoCard = (video: ShowcaseVideo, featured = false, cardOrder = 0) => (
    <motion.div
      key={video.id}
      custom={cardOrder}
      variants={cardRevealVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.24 }}
      className={`group relative overflow-hidden rounded-[3px] border border-black/20 bg-[#06070b] text-left shadow-[0_18px_36px_rgba(10,12,21,0.34)] ${
        featured ? "h-full min-h-[470px]" : "min-h-[220px]"
      }`}
      style={{ transformStyle: "preserve-3d", perspective: "1200px" }}
    >
      <video
        src={video.src}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
      />

      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(8,9,14,0.06)_0%,rgba(5,7,14,0.16)_38%,rgba(4,6,12,0.83)_100%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(95%_60%_at_50%_5%,rgba(255,255,255,0.24)_0%,rgba(255,255,255,0.05)_36%,rgba(0,0,0,0)_72%)]" />

      <div className="pointer-events-none absolute -left-[120%] top-0 h-full w-[70%] bg-[linear-gradient(120deg,rgba(255,255,255,0)_10%,rgba(255,255,255,0.18)_48%,rgba(255,255,255,0)_86%)] transition-transform duration-700 group-hover:translate-x-[290%]" />

      <div className="pointer-events-none absolute left-3 top-3 flex items-start gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-[#f3f7ff] text-[10px] font-black text-[#171e2f]">
          Sh
        </span>
        <div className="leading-none text-white">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.06em]">Postpidia</p>
          <p className="mt-1 text-[9px] font-semibold text-white/88">{video.sourceFolder}</p>
        </div>
      </div>

      <div className="pointer-events-none absolute right-3 top-3 flex h-7 min-w-[38px] items-center justify-center rounded-[3px] border border-white/28 bg-black/38 px-2 text-[10px] font-extrabold tracking-[0.1em] text-white/95">
        {String(cardOrder + 1).padStart(2, "0")}
      </div>

      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <motion.span
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ duration: 2.4, ease: "easeInOut", repeat: Infinity }}
          className={`inline-flex items-center justify-center rounded-full bg-[#ff4a44]/95 shadow-[0_12px_28px_rgba(255,74,68,0.5)] ${
            featured ? "h-[76px] w-[76px]" : "h-[56px] w-[56px]"
          }`}
        >
          <Play size={featured ? 31 : 24} fill="white" color="white" className="translate-x-[2px]" />
        </motion.span>
      </div>

      <div
        className={`pointer-events-none absolute inset-x-0 bottom-0 p-3 transition-all duration-300 ${
          featured ? "translate-y-0" : "translate-y-4 group-hover:translate-y-0"
        }`}
      >
        <div className="absolute inset-x-0 -bottom-3 h-full bg-[linear-gradient(180deg,rgba(0,0,0,0)_0%,rgba(2,3,8,0.84)_42%,rgba(2,3,8,0.94)_100%)]" />
        <div className="relative">
        <p className={`font-semibold leading-[1.24] text-white ${featured ? "text-[15px]" : "text-[11px] line-clamp-1"}`}>
          {video.title}
        </p>
        {featured ? <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-white/80">Featured Video</p> : null}
        {!featured ? null : null}
        </div>
      </div>
    </motion.div>
  );

  return (
    <>
      <section id="video-showcase" className="relative overflow-hidden bg-[#dfe1e3] py-14 shevify-sans md:py-20">
        {/* Background image (full-bleed) */}
        <img
          src="/background.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 h-full w-full select-none object-cover object-center"
          style={{ imageRendering: "-webkit-optimize-contrast" }}
        />
        {/* subtle overlay to keep text readable */}
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(255,255,255,0.45)_0%,rgba(255,255,255,0.18)_30%,rgba(255,255,255,0.6)_100%)] dark:bg-[linear-gradient(180deg,rgba(0,0,0,0.28)_0%,rgba(0,0,0,0.18)_30%,rgba(0,0,0,0.48)_100%)]" />
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -left-16 top-4 h-48 w-48 rounded-full bg-[#ff6948]/10 blur-3xl" />
          <div className="absolute right-4 top-20 h-56 w-56 rounded-full bg-[#2c65c8]/10 blur-3xl" />
          <div className="absolute bottom-4 left-1/2 h-36 w-[420px] -translate-x-1/2 rounded-full bg-black/8 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-[1260px] px-4 md:px-6">
          <header className="mx-auto mb-8 max-w-[1120px] md:mb-10">
            <div className="overflow-hidden rounded-[12px] border border-black/10 bg-[linear-gradient(145deg,#f6f7f9_0%,#edf0f4_56%,#e8ebef_100%)] p-6 shadow-[0_16px_34px_rgba(18,23,36,0.11)] md:p-8">
              <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-[700px]">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#f05041]">Creative Library</p>
                  <h2 className="mt-2 text-[2rem] font-semibold leading-[1.06] tracking-[-0.03em] text-[#10141f] md:text-[2.7rem]">
                    What Postpidia Can Do for Your Brand
                  </h2>
                  <p className="mt-3 max-w-[640px] text-[16px] font-semibold leading-[1.3] tracking-[-0.01em] text-[#2b3342] md:text-[21px]">
                    Real client campaigns, short-form ads, and talking-head edits arranged in a production-ready showcase.
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#0f172a] md:min-w-[360px] md:text-[11px]">
                  <div className="rounded-[9px] border border-black/10 bg-white px-3 py-2 text-center shadow-[0_7px_18px_rgba(16,24,40,0.09)]">
                    <p className="text-[18px] font-black leading-none text-[#111827]">{totalVideos}</p>
                    <p className="mt-1 text-[#4b5563]">Total Videos</p>
                  </div>
                  <div className="rounded-[9px] border border-black/10 bg-white px-3 py-2 text-center shadow-[0_7px_18px_rgba(16,24,40,0.09)]">
                    <p className="text-[18px] font-black leading-none text-[#111827]">{gamingVideos}</p>
                    <p className="mt-1 text-[#4b5563]">Gaming Ads</p>
                  </div>
                  <div className="rounded-[9px] border border-black/10 bg-white px-3 py-2 text-center shadow-[0_7px_18px_rgba(16,24,40,0.09)]">
                    <p className="text-[18px] font-black leading-none text-[#111827]">{talkingHeadVideos}</p>
                    <p className="mt-1 text-[#4b5563]">Talking Heads</p>
                  </div>
                </div>
              </div>
            </div>
          </header>

          <div className="mx-auto grid max-w-[1120px] gap-4 lg:grid-cols-[1.05fr_1fr]">
            {featuredVideo ? renderVideoCard(featuredVideo, true, 0) : null}

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
              {galleryVideos.map((video, index) => renderVideoCard(video, false, index + 1))}
            </div>
          </div>
        </div>
      </section>

    </>
  );
};

export default VideoShowcaseSection;
