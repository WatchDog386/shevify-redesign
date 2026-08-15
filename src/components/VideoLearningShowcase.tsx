import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import {
  Play,
  Check,
  Clock,
  ArrowRight,
  Sparkles,
  Lock,
  X,
  Crown,
  Unlock,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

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
    image: "https://i.pinimg.com/1200x/25/73/6e/25736e91a4978e30b5e66a59925f6767.jpg",
  },
  {
    number: "02",
    title: "Keep them watching",
    detail:
      "Retention editing: jump cuts, b-roll, text, sound design and pattern interrupts that hold attention past the 30-second mark.",
    duration: "02 min",
    videoId: "QDwe2RF3n0k",
    image: "https://i.pinimg.com/1200x/d0/a5/a2/d0a5a2b9a0a3bda5008e34efd013024d.jpg",
  },
  {
    number: "03",
    title: "Lead to the click",
    detail:
      "Structure the edit to sell. Learn the story beats that move viewers from watching to wanting, and where to place your best moments.",
    duration: "04 min",
    videoId: "LelSMhWCrlA",
    image: "/lead.png",
  },
  {
    number: "04",
    title: "Close for the sale",
    detail:
      "Strong endings and clear calls to action that convert views into visits, sign-ups and sales. A CTA that actually asks.",
    duration: "02 min",
    videoId: "EoykME_auro",
    image: "https://i.pinimg.com/736x/46/60/05/466005d5d42d09d74dbd5e17a96015c1.jpg",
  },
];

const formula = ["The Hook", "Pattern Interrupt", "Proof", "The Offer", "Call to Action"];

const VideoLearningShowcase = () => {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [memberPrompt, setMemberPrompt] = useState(false);
  const lesson = lessons[active];
  const navigate = useNavigate();
  const { hasActiveSubscription } = useAuth();
  const isMember = hasActiveSubscription;

  const selectLesson = (index: number) => {
    if (!isMember) {
      setMemberPrompt(true);
      return;
    }
    setActive(index);
    setPlaying(true);
  };

  const handlePlayClick = () => {
    if (!isMember) {
      setMemberPrompt(true);
      return;
    }
    setPlaying(true);
  };

  const handleGoToPricing = () => {
    navigate("/pricing");
  };

  return (
    <section
      id="learn-video-selling"
      className="relative overflow-hidden bg-white py-10 font-sans text-[#1a1a1a] md:py-24"
    >
      <div className="mx-auto max-w-[1180px] px-4 md:px-6">
        {/* ===== Header ===== */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="mb-8 text-center md:mb-14"
        >
          <div className="mb-2 inline-flex items-center gap-2 md:mb-3">
            <div className="h-[1.5px] w-6 bg-[#eb4537]" />
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[2.5px] text-[#666]">
              <Sparkles className="h-3 w-3 text-[#eb4537]" />
              Learn · The Playbook
            </span>
            <div className="h-[1.5px] w-6 bg-[#eb4537]" />
          </div>
          <h3 className="trusted-display-font text-2xl leading-[1.15] tracking-tight text-[#000] md:text-4xl md:text-[44px]">
            <span className="font-light">Learn how to create videos </span>
            <span className="font-bold text-[#eb4537]">that sell</span>
          </h3>
          <p className="mx-auto mt-3 max-w-xl text-[13px] leading-relaxed text-[#666]">
            Selling online comes down to one skill — making people watch until they want to buy.
            Watch our editors break down the anatomy of a selling video, lesson by lesson.
          </p>
        </motion.div>

        {/* ===== Blog-style layout: post grid + sidebar ===== */}
        <div className="flex flex-col gap-8 lg:flex-row lg:gap-[30px]">
          {/* Main content — lesson post cards */}
          <main className="grid flex-[2.2] grid-cols-1 gap-[30px] sm:grid-cols-2">
            {lessons.map((item, index) => {
              const isActive = index === active;
              return (
                <motion.article
                  key={item.number}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.55, delay: index * 0.08, ease }}
                  className="post-card flex flex-col"
                >
                  <button
                    type="button"
                    onClick={() => selectLesson(index)}
                    aria-label={`Play lesson ${item.number}: ${item.title}`}
                    className="group block w-full text-left"
                  >
                    <div
                      className={`relative w-full overflow-hidden rounded-[4px] transition-shadow duration-300 ${
                        isActive ? "ring-2 ring-[#eb4537] ring-offset-2" : ""
                      }`}
                    >
                      <img
                        src={item.image}
                        alt={item.title}
                        loading="lazy"
                        className="aspect-square w-full object-cover transition-transform duration-700 group-hover:scale-[1.05]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                      <span className="absolute inset-0 flex items-center justify-center">
                        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-[#eb4537] opacity-0 shadow-lg transition-all duration-300 group-hover:opacity-100">
                          <Play className="ml-0.5 h-6 w-6" fill="currentColor" />
                        </span>
                      </span>
                      <span className={`absolute left-3 top-3 inline-flex items-center gap-1 rounded px-2 py-1 text-[9px] font-bold uppercase tracking-[1px] text-white ${isMember ? "bg-green-600" : "bg-[#eb4537]"}`}>
                        {isMember ? <Unlock className="h-2.5 w-2.5" /> : <Lock className="h-2.5 w-2.5" />}
                        {isMember ? "Unlocked" : `Lesson ${item.number}`}
                      </span>
                    </div>

                    <div className="post-meta mt-3 text-[0.75rem] font-semibold uppercase tracking-[0.5px] text-[#666]">
                      12 NOV, 2025 | BY <span className="text-[#eb4537]">SHEVIFY EDITORS</span>
                    </div>
                    <h2 className="mt-1 text-[1.1rem] font-bold leading-[1.3] text-[#000]">
                      {item.title}
                      <span className="ml-2 hidden items-center gap-1 align-middle text-[10px] font-semibold uppercase tracking-[1px] text-[#666] sm:inline-flex">
                        <Clock className="h-3 w-3" />
                        {item.duration}
                      </span>
                    </h2>
                    <p className="mt-2 line-clamp-3 text-[13px] leading-relaxed text-[#555]">
                      {item.detail}
                    </p>
                  </button>
                </motion.article>
              );
            })}
          </main>

          {/* Sidebar */}
          <aside className="h-fit flex-1 rounded-[6px] bg-[#f7f7f7] p-6">
            {/* Video player widget */}
            <div className="widget mb-[35px]">
              <h3 className="mb-4 text-[0.95rem] font-bold text-[#000]">Now Playing</h3>
              <div className="relative aspect-video w-full overflow-hidden rounded-[4px] bg-[#080808]">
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
                    onClick={handlePlayClick}
                    aria-label={`Play lesson ${lesson.number}: ${lesson.title}`}
                    className="group absolute inset-0 block h-full w-full cursor-pointer"
                  >
                    <img
                      src={lesson.image}
                      alt={lesson.title}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover opacity-60 transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-black/35" />
                    <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded bg-[#eb4537] px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-[1px] text-white">
                      <Lock className="h-3 w-3" />
                      Members only
                    </span>
                    <span className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#eb4537] text-white shadow-[0_10px_30px_rgba(235,69,55,0.5)] transition-transform duration-300 group-hover:scale-110">
                        <Lock className="h-7 w-7" />
                      </span>
                      <span className="mt-3 text-[10px] font-bold uppercase tracking-[2px] text-white">
                        Unlock with a plan
                      </span>
                    </span>
                  </button>
                )}
              </div>
              <h4 className="mt-4 text-[1rem] font-bold leading-[1.3] text-[#000]">
                Lesson {lesson.number} · {lesson.title}
              </h4>
              <p className="mt-2 text-[13px] leading-relaxed text-[#555]">{lesson.detail}</p>
            </div>

            {/* Stats widget */}
            <div className="widget mb-[35px]">
              <h3 className="mb-4 text-[0.95rem] font-bold text-[#000]">The Playbook</h3>
              <ul className="category-list list-none">
                {formula.map((item) => (
                  <li key={item} className="mb-3 flex items-center justify-between border-b border-[#e0e0e0] pb-3 text-[0.8rem] text-[#555] last:mb-0 last:border-b-0 last:pb-0">
                    <span className="flex items-center gap-2">
                      <span className="h-[5px] w-[5px] shrink-0 rounded-full bg-[#eb4537]" />
                      {item}
                    </span>
                    <span className="text-[10px] font-semibold uppercase tracking-[1px] text-[#666]">
                      Lesson
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Progress widget */}
            <div className="widget mb-[35px]">
              <h3 className="mb-4 text-[0.95rem] font-bold text-[#000]">Your Progress</h3>
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#eb4537] text-sm font-bold text-white">
                  <Check className="h-5 w-5" strokeWidth={3} />
                </span>
                <div className="flex-1">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#e0e0e0]">
                    <motion.div
                      className="h-full rounded-full bg-[#eb4537]"
                      animate={{ width: `${((active + 1) / lessons.length) * 100}%` }}
                      transition={{ duration: 0.5, ease }}
                    />
                  </div>
                  <span className="mt-2 block text-[11px] font-semibold uppercase tracking-[1px] text-[#666]">
                    Lesson {active + 1} of {lessons.length} · {Math.round(((active + 1) / lessons.length) * 100)}% complete
                  </span>
                </div>
              </div>
            </div>

            {/* Tags widget */}
            <div className="widget mb-[35px]">
              <h3 className="mb-4 text-[0.95rem] font-bold text-[#000]">Skills Covered</h3>
              <div className="flex flex-wrap gap-2.5">
                {["Retention editing", "Story structure", "CTA writing", "Pacing", "Sound design"].map(
                  (tag) => (
                    <span
                      key={tag}
                      className="rounded-[3px] border border-[#ddd] bg-white px-3 py-2 text-[0.75rem] text-[#555] transition-all duration-200 hover:bg-[#eee]"
                    >
                      {tag}
                    </span>
                  )
                )}
              </div>
            </div>

            {/* CTA */}
            <Link
              to="/schedule-demo"
              className="trusted-display-font inline-flex h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[#eb4537] px-8 text-[1.05rem] font-bold text-white shadow-[0_10px_20px_rgba(235,69,55,0.3)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#d13c30] hover:shadow-[0_15px_25px_rgba(235,69,55,0.4)]"
            >
              Get one free lesson
              <ArrowRight className="h-5 w-5" />
            </Link>
          </aside>
        </div>
      </div>

      {/* ===== Membership popup ===== */}
      <AnimatePresence>
        {memberPrompt && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
            onClick={() => setMemberPrompt(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.35, ease }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white p-8 text-center shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setMemberPrompt(false)}
                aria-label="Close"
                className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-[#f1f1f1] text-[#666] transition hover:bg-[#e5e5e5]"
              >
                <X className="h-4 w-4" />
              </button>

              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#eb4537]/10 text-[#eb4537]">
                <Crown className="h-8 w-8" />
              </span>

              <h3 className="trusted-display-font mt-5 text-2xl font-bold leading-tight tracking-tight text-[#000] md:text-3xl">
                Become a member to{" "}
                <span className="text-[#eb4537]">unlock this lesson</span>
              </h3>
              <p className="mx-auto mt-3 max-w-sm text-[13px] leading-relaxed text-[#666]">
                Subscribe to one of our packages to get full access to every lesson in the
                playbook — plus every editing service we offer.
              </p>

              <ul className="mx-auto mt-5 flex max-w-xs flex-col gap-2.5 text-left">
                {[
                  "Full access to all 4 lessons",
                  "New lessons added monthly",
                  "Cancel anytime",
                ].map((point) => (
                  <li key={point} className="flex items-center gap-2.5 text-[13px] text-[#444]">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#eb4537]/12">
                      <Check className="h-3 w-3 text-[#eb4537]" strokeWidth={3} />
                    </span>
                    {point}
                  </li>
                ))}
              </ul>

              <Link
                to="/pricing"
                className="trusted-display-font mt-7 inline-flex h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[#eb4537] px-8 text-[1.05rem] font-bold text-white shadow-[0_10px_20px_rgba(235,69,55,0.3)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#d13c30] hover:shadow-[0_15px_25px_rgba(235,69,55,0.4)]"
              >
                View plans & pricing
                <ArrowRight className="h-5 w-5" />
              </Link>
              <button
                type="button"
                onClick={() => setMemberPrompt(false)}
                className="mt-3 text-[11px] font-semibold uppercase tracking-[1.5px] text-[#999] transition hover:text-[#666]"
              >
                Maybe later
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default VideoLearningShowcase;