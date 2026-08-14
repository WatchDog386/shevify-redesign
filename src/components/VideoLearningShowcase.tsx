import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Play, Check, Clock, ArrowRight } from "lucide-react";

const ease = [0.22, 1, 0.36, 1] as const;

type Lesson = {
  number: string;
  title: string;
  detail: string;
  duration: string;
  videoId: string;
  image: string;
};

const lessons: Lesson[] = [
  {
    number: "01",
    title: "Hook the scroll",
    detail:
      "The first 3 seconds decide everything. Learn how to open strong before viewers can look away — with words on screen, movement and a promise.",
    duration: "03 min",
    videoId: "YeVm-dg7kx8",
    image: "https://i.pinimg.com/1200x/9c/00/d2/9c00d2fff400c40d7b05e673146e7757.jpg",
  },
  {
    number: "02",
    title: "Keep them watching",
    detail:
      "Retention editing: jump cuts, b-roll, text, sound design and pattern interrupts that hold attention past the 30-second mark.",
    duration: "02 min",
    videoId: "QDwe2RF3n0k",
    image: "https://i.pinimg.com/736x/85/3d/2c/853d2ca6bfdb00346cec6d824b15a866.jpg",
  },
  {
    number: "03",
    title: "Lead to the click",
    detail:
      "Structure the edit to sell. Learn the story beats that move viewers from watching to wanting, and where to place your best moments.",
    duration: "04 min",
    videoId: "LelSMhWCrlA",
    image: "https://i.pinimg.com/736x/85/3d/2c/853d2ca6bfdb00346cec6d824b15a866.jpg",
  },
  {
    number: "04",
    title: "Close for the sale",
    detail:
      "Strong endings and clear calls to action that convert views into visits, sign-ups and sales. A CTA that actually asks.",
    duration: "02 min",
    videoId: "EoykME_auro",
    image: "https://i.pinimg.com/1200x/9c/00/d2/9c00d2fff400c40d7b05e673146e7757.jpg",
  },
];

const formula = ["The Hook", "Pattern Interrupt", "Proof", "The Offer", "Call to Action"];

const gallery = [
  {
    src: "https://i.pinimg.com/1200x/9c/00/d2/9c00d2fff400c40d7b05e673146e7757.jpg",
    alt: "Editing a selling video in the timeline",
  },
  {
    src: "https://i.pinimg.com/736x/85/3d/2c/853d2ca6bfdb00346cec6d824b15a866.jpg",
    alt: "Breakdown of a video that sells",
  },
  {
    src: "https://i.pinimg.com/736x/85/3d/2c/853d2ca6bfdb00346cec6d824b15a866.jpg",
    alt: "Breakdown of a video that sells",
  },
];

const VideoLearningShowcase = () => {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  const lesson = lessons[active];

  const selectLesson = (index: number) => {
    setPlaying(false);
    setActive(index);
  };

  return (
    <section
      id="learn-video-selling"
      className="relative overflow-hidden px-4 py-16 font-sans text-[#161616] md:px-6 md:py-24"
      style={{
        background:
          "radial-gradient(900px 380px at 10% 8%, rgba(240,81,78,0.08), transparent 60%), radial-gradient(800px 420px at 94% 92%, rgba(240,81,78,0.07), transparent 62%), #f2efe7",
      }}
    >
      {/* Editorial texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: "radial-gradient(#161616 0.6px, transparent 0.6px)",
          backgroundSize: "30px 30px",
          opacity: 0.06,
        }}
      />

      <div className="relative z-10 mx-auto w-full max-w-[1240px]">
        {/* Header */}
        <div className="grid items-end gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease }}
          >
            <div className="inline-flex items-center gap-2">
              <div className="h-[1.5px] w-6 bg-[#f0514e]" />
              <span className="text-[10px] font-bold uppercase tracking-[2.5px] text-[#8a8578]">
                Learn · The Playbook
              </span>
            </div>
            <h2 className="mt-5 text-4xl font-extrabold uppercase leading-[0.95] tracking-[-0.02em] md:text-6xl lg:text-[72px]">
              <span className="font-light normal-case">Learn how to make videos</span>
              <br />
              <span className="text-[#f0514e]">THAT SELL</span>
            </h2>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1, ease }}
          >
            <p className="max-w-md text-[15px] leading-relaxed text-[#5c584e]">
              Selling online comes down to one skill — making people watch until they want to buy.
              Watch our editors break down the anatomy of a selling video, lesson by lesson.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <Link
                to="/schedule-demo"
                className="group inline-flex items-center gap-2 rounded-full bg-[#161616] px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#161616]/25 transition hover:bg-[#2b2b2b]"
              >
                Get one free lesson
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Course player */}
        <motion.div
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7, delay: 0.05, ease }}
          className="mt-12 overflow-hidden rounded-3xl border border-[#161616]/10 bg-white shadow-[0_30px_80px_-30px_rgba(0,0,0,0.25)] md:mt-16"
        >
          <div className="grid lg:grid-cols-[0.85fr_1.15fr]">
            {/* Lesson list */}
            <div className="border-b border-[#161616]/10 lg:border-b-0 lg:border-r">
              <div className="flex items-center justify-between border-b border-[#161616]/10 px-6 py-4">
                <span className="text-[10px] font-bold uppercase tracking-[2.5px] text-[#8a8578]">
                  4 lessons · The anatomy of a selling video
                </span>
              </div>

              <ol className="flex flex-col">
                {lessons.map((item, index) => {
                  const isActive = index === active;
                  return (
                    <li key={item.number} className="border-b border-[#161616]/10 last:border-b-0">
                      <button
                        type="button"
                        onClick={() => selectLesson(index)}
                        className={`flex w-full items-center gap-4 px-6 py-5 text-left transition-colors duration-200 ${
                          isActive ? "bg-[#f0514e]" : "hover:bg-[#161616]/[0.04]"
                        }`}
                      >
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[13px] font-extrabold ${
                            isActive
                              ? "bg-white text-[#f0514e]"
                              : "border border-[#161616]/15 text-[#161616]"
                          }`}
                        >
                          {isActive && index <= active ? "✓" : item.number}
                        </span>
                        <span className="relative hidden h-12 w-12 shrink-0 overflow-hidden rounded-md sm:block">
                          <img
                            src={item.image}
                            alt=""
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        </span>
                        <span className="flex-1">
                          <span
                            className={`flex items-center gap-2 text-[13px] font-bold uppercase tracking-[1px] ${
                              isActive ? "text-white" : "text-[#161616]"
                            }`}
                          >
                            Lesson {item.number}
                            {index === 0 && !isActive && (
                              <span className="rounded-full bg-[#f0514e]/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[1px] text-[#f0514e]">
                                Start here
                              </span>
                            )}
                          </span>
                          <span
                            className={`mt-0.5 block text-[15px] font-semibold ${
                              isActive ? "text-white" : "text-[#161616]"
                            }`}
                          >
                            {item.title}
                          </span>
                        </span>
                        <span
                          className={`hidden shrink-0 items-center gap-1 text-[10px] font-bold uppercase tracking-[1.5px] sm:flex ${
                            isActive ? "text-white/80" : "text-[#8a8578]"
                          }`}
                        >
                          <Clock className="h-3 w-3" />
                          {item.duration}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>

            {/* Video player */}
            <div className="flex flex-col">
              <div className="relative aspect-video w-full overflow-hidden bg-[#080808]">
                {playing ? (
                  <iframe
                    src={`https://www.youtube.com/embed/${lesson.videoId}?autoplay=1&rel=0`}
                    title={`Shevify lesson — ${lesson.title}`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                    className="absolute inset-0 h-full w-full"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => setPlaying(true)}
                    aria-label={`Play lesson ${lesson.number}: ${lesson.title}`}
                    className="group absolute inset-0 block h-full w-full cursor-pointer"
                  >
                    <img
                      src={lesson.image}
                      alt={lesson.title}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover opacity-90 transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/30" />

                    <span className="absolute left-5 top-5 z-10 inline-flex items-center gap-1.5 rounded-full bg-[#f0514e] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[2px] text-white">
                      <Play className="h-3 w-3" fill="currentColor" />
                      Lesson {lesson.number} of 4
                    </span>

                    <span className="absolute inset-0 z-10 flex flex-col items-center justify-center">
                      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-[#161616] shadow-[0_16px_40px_rgba(0,0,0,0.35)] transition-transform duration-300 group-hover:scale-110">
                        <Play className="ml-1 h-6 w-6" fill="currentColor" />
                      </span>
                      <span className="mt-4 text-[11px] font-bold uppercase tracking-[3px] text-white">
                        Play lesson
                      </span>
                    </span>
                  </button>
                )}
              </div>

              {/* Now playing */}
              <div className="flex flex-col justify-center px-6 py-6 sm:px-8">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h4 className="text-xl font-bold tracking-tight text-[#161616] md:text-2xl">
                    {lesson.title}
                  </h4>
                  <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[2px] text-[#8a8578]">
                    <Clock className="h-3 w-3" />
                    {lesson.duration}
                  </span>
                </div>
                <p className="mt-3 max-w-lg text-[14px] leading-relaxed text-[#5c584e]">
                  {lesson.detail}
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Image gallery */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.05, ease }}
          className="mt-12 grid gap-4 sm:grid-cols-2 md:mt-16 lg:grid-cols-3"
        >
          {gallery.map((img, i) => (
            <motion.div
              key={img.src + i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 + i * 0.08, ease }}
              className="group relative overflow-hidden rounded-2xl border border-[#161616]/10 bg-white"
            >
              <img
                src={img.src}
                alt={img.alt}
                loading="lazy"
                className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
              />
            </motion.div>
          ))}
        </motion.div>

        {/* Formula marquee */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mt-10 overflow-hidden rounded-xl bg-[#f0514e] py-2.5"
        >
          <div className="marquee-track trusted-marquee-track">
            {[0, 1].map((copy) => (
              <span
                key={copy}
                className="flex shrink-0 items-center whitespace-nowrap text-[11px] font-bold uppercase tracking-[2px] text-white"
              >
                {formula.map((item) => (
                  <span key={item} className="flex items-center">
                    <span className="px-5">{item}</span>
                    <span className="text-[0.7em]">✦</span>
                  </span>
                ))}
              </span>
            ))}
          </div>
        </motion.div>

        {/* Course completed CTA band */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, ease }}
          className="relative mt-14 overflow-hidden rounded-3xl bg-[#161616] px-6 py-12 text-white sm:px-12 md:mt-20 md:py-16"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-[#f0514e]/25 blur-[110px]"
          />
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-8">
            <div className="flex items-center gap-6">
              <span className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#f0514e] sm:flex">
                <Check className="h-7 w-7" strokeWidth={2.5} />
              </span>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[2.5px] text-gray-500">
                  Finished the playbook?
                </p>
                <h3 className="mt-2 max-w-xl text-2xl leading-[1.1] tracking-tight md:text-4xl">
                  <span className="font-light">Now let us edit, </span>
                  <span className="font-bold text-[#f0514e]">you sell.</span>
                </h3>
              </div>
            </div>
            <Link
              to="/schedule-demo"
              className="group inline-flex items-center gap-2 rounded-full bg-[#f0514e] px-8 py-4 text-sm font-semibold text-white shadow-lg shadow-[#f0514e]/30 transition hover:opacity-90"
            >
              Start your first video
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default VideoLearningShowcase;