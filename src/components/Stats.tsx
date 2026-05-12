import { Play, X } from "lucide-react";
import { useState } from "react";

type VideoCard = {
  id: string;
  title: string;
  sourceFolder: "Kandle Gaming Videos" | "Talking Head Videos";
  src: string;
};

const videoCards: VideoCard[] = [
  {
    id: "kandle-01",
    title: "CoinDCX x Kandle Partnership Campaign",
    sourceFolder: "Kandle Gaming Videos",
    src: "/01-CoinDCX-Kandle-Partnership-Campaign.mp4",
  },
  {
    id: "kandle-03",
    title: "Google Ad Campaign",
    sourceFolder: "Kandle Gaming Videos",
    src: "/03-Kandle-Google-Ad-Campaign.mp4",
  },
  {
    id: "kandle-05",
    title: "Mega League Giveaway Campaign",
    sourceFolder: "Kandle Gaming Videos",
    src: "/05-Kandle-Mega-League-Giveaway-Campaign.mp4",
  },
  {
    id: "kandle-07",
    title: "Launch Video",
    sourceFolder: "Kandle Gaming Videos",
    src: "/07-Kandle-Launch-Video.mp4",
  },
];

const Stats = () => {
  const [activeVideo, setActiveVideo] = useState<VideoCard | null>(null);
  const totalVideos = videoCards.length;
  const gamingVideos = videoCards.filter((video) => video.sourceFolder === "Kandle Gaming Videos").length;
  const talkingHeadVideos = totalVideos - gamingVideos;
  const [featuredVideo, ...galleryVideos] = videoCards;

  const renderVideoCard = (video: VideoCard, featured = false) => (
    <button
      key={video.id}
      type="button"
      aria-label={`Play ${video.title}`}
      onClick={() => setActiveVideo(video)}
      className={`group relative overflow-hidden rounded-2xl border border-white/15 bg-[#06070b] text-left shadow-[0_10px_24px_rgba(10,12,21,0.18)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_36px_rgba(10,12,21,0.24)] ${
        featured ? "h-full min-h-[500px]" : "min-h-[255px]"
      }`}
    >
      <video
        src={video.src}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        className="h-full w-full object-cover"
      />

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/20 via-black/2 to-black/58" />

      <div className="pointer-events-none absolute left-3 top-3 flex items-start gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f3f7ff] text-[10px] font-black text-[#171e2f]">
          Sh
        </span>
        <div className="leading-none text-white">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.04em]">Postpidia</p>
          <p className="mt-1 text-[9px] font-semibold text-white/85">{video.sourceFolder}</p>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <span
          className={`inline-flex items-center justify-center rounded-full bg-[#ff184f]/90 shadow-[0_10px_24px_rgba(255,24,79,0.36)] transition-transform duration-200 group-hover:scale-105 ${
            featured ? "h-[78px] w-[78px]" : "h-[60px] w-[60px]"
          }`}
        >
          <Play size={featured ? 32 : 26} fill="white" color="white" className="translate-x-[2px]" />
        </span>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3">
        <p className={`font-semibold leading-[1.24] text-white ${featured ? "text-[14px]" : "text-[11px] line-clamp-1"}`}>
          {video.title}
        </p>
        {featured ? <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-white/75">Featured Video</p> : null}
      </div>
    </button>
  );

  return (
    <>
      <section id="reliability-metrics" className="relative overflow-hidden bg-[#d9d9d9] py-14 shevify-sans md:py-20">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -left-20 top-8 h-48 w-48 rounded-full bg-[#39cba0]/18 blur-3xl" />
          <div className="absolute right-4 top-20 h-56 w-56 rounded-full bg-[#0f7cfe]/16 blur-3xl" />
          <div className="absolute bottom-6 left-1/2 h-36 w-80 -translate-x-1/2 rounded-full bg-black/10 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-[1260px] px-4 md:px-6">
          <header className="mx-auto mb-8 max-w-[1120px] md:mb-10">
            <div className="rounded-[28px] border border-white/60 bg-white/75 p-6 shadow-[0_20px_45px_rgba(24,34,56,0.12)] backdrop-blur md:p-8">
              <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-[700px]">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#159f7b]">Creative Library</p>
                  <h2 className="mt-2 text-[2rem] font-semibold leading-[1.06] tracking-[-0.03em] text-[#10141f] md:text-[2.8rem]">
                    What Postpidia Can Do for Your Brand
                  </h2>
                  <p className="mt-3 text-[18px] font-semibold leading-[1.2] tracking-[-0.015em] text-[#177f65] md:text-[26px]">
                    Every video in your library, each displayed in its own card.
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#0f172a] md:min-w-[360px] md:text-[11px]">
                  <div className="rounded-xl border border-[#152445]/15 bg-white/80 px-3 py-2 text-center">
                    <p className="text-[18px] font-black leading-none text-[#111827]">{totalVideos}</p>
                    <p className="mt-1 text-[#4b5563]">Total Videos</p>
                  </div>
                  <div className="rounded-xl border border-[#152445]/15 bg-white/80 px-3 py-2 text-center">
                    <p className="text-[18px] font-black leading-none text-[#111827]">{gamingVideos}</p>
                    <p className="mt-1 text-[#4b5563]">Gaming Ads</p>
                  </div>
                  <div className="rounded-xl border border-[#152445]/15 bg-white/80 px-3 py-2 text-center">
                    <p className="text-[18px] font-black leading-none text-[#111827]">{talkingHeadVideos}</p>
                    <p className="mt-1 text-[#4b5563]">Talking Heads</p>
                  </div>
                </div>
              </div>
            </div>
          </header>

          <div className="mx-auto grid max-w-[1120px] gap-4 lg:grid-cols-[1.04fr_1fr]">
            {featuredVideo ? renderVideoCard(featuredVideo, true) : null}

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
              {galleryVideos.map((video) => renderVideoCard(video))}
            </div>
          </div>
        </div>
      </section>

      {activeVideo ? (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 p-4"
          onClick={() => setActiveVideo(null)}
          role="presentation"
        >
          <div
            className="relative w-full max-w-[460px] overflow-hidden bg-[#0e1016] shadow-[0_20px_45px_rgba(0,0,0,0.55)]"
            onClick={(event) => event.stopPropagation()}
            role="presentation"
          >
            <button
              type="button"
              onClick={() => setActiveVideo(null)}
              className="absolute right-2 top-2 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white"
              aria-label="Close video"
            >
              <X size={18} />
            </button>

            <video
              key={activeVideo.id}
              src={activeVideo.src}
              controls
              autoPlay
              loop
              playsInline
              className="aspect-[9/16] w-full object-cover"
            />

            <div className="border-t border-white/10 px-4 py-3">
              <p className="text-sm font-semibold text-white">{activeVideo.title}</p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-[0.08em] text-white/70">{activeVideo.sourceFolder}</p>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
};

export default Stats;
