import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  ChevronRight,
  BadgeDollarSign,
  Gem,
  Hourglass,
  ShieldCheck,
  Check,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import BackToHome from "@/components/BackToHome";
import Footer from "@/components/Footer";

const ease = [0.22, 1, 0.36, 1] as const;

const caseStudies = [
  {
    image:
      "https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=400&q=80",
    title: "Live Video Editing for a Swedish Film Production House",
    category: "Live Editing",
    summary:
      "A fast-moving production house needed real-time editing support for daily broadcast deliverables.",
    detail:
      "Shevify embedded a dedicated editor into their live workflow, syncing multi-camera feeds and cutting highlights as the shoot happened. We delivered broadcast-ready packages within minutes of wrap, keeping their post-production on schedule with zero drop in quality.",
    results: [
      "Same-day delivery of highlight reels",
      "Zero missed broadcast deadlines",
      "Multi-camera sync across 4+ angles",
    ],
  },
  {
    image:
      "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=400&q=80",
    title: "YouTube Video Editing for American Digital Media Company",
    category: "YouTube",
    summary:
      "A growing media company needed consistent long-form edits that kept viewers watching.",
    detail:
      "We took over the full post-production pipeline — from rough cuts to final exports. Our team optimized pacing, added dynamic captions and motion graphics, and tuned every upload for retention. The channel saw steadier watch time and a professional look across every video.",
    results: [
      "Consistent 2–3 uploads per week",
      "Higher average watch time",
      "Fully branded, retention-focused edits",
    ],
  },
  {
    image:
      "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=400&q=80",
    title:
      "Destination Content Video Editing for a US-Based Travel and Tourism Company",
    category: "Travel",
    summary:
      "A tourism brand needed scrolling-stopping vertical content from hours of travel footage.",
    detail:
      "We turned raw destination footage into a library of short-form clips — vertical crops, snappy hooks, and evocative color grading that made every location feel cinematic. The brand reused the same assets across TikTok, Reels and Shorts.",
    results: [
      "30+ platform-ready vertical clips",
      "Cinematic color grading throughout",
      "Assets repurposed across 3 platforms",
    ],
  },
  {
    image:
      "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=400&q=80",
    title: "Norwegian Company Outsources Explainer Video Animation to Shevify",
    category: "Animation",
    summary:
      "A tech company needed a polished animated explainer that made a complex product simple.",
    detail:
      "Our motion design team scripted, storyboarded and animated a full explainer video. We handled custom 2D animation, voiceover syncing and sound design, turning a dense product story into a clear 90-second narrative that converts.",
    results: [
      "90-second polished explainer",
      "Custom 2D animation + sound design",
      "Clear, conversion-focused storytelling",
    ],
  },
  {
    image:
      "https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?auto=format&fit=crop&w=400&q=80",
    title: "Video Production and Editing Support for Travel Tech Firm",
    category: "Brand Content",
    summary:
      "A travel tech firm needed ongoing editing support across webinars, ads and brand films.",
    detail:
      "We became their dedicated post-production partner — cutting webinars, repurposing ads and polishing brand films. Flexible bandwidth meant they could scale up during launches and scale down between campaigns, all under one consistent editing style.",
    results: [
      "Unlimited monthly edits",
      "Webinar to short-form repurposing",
      "Consistent brand style across formats",
    ],
  },
  {
    image:
      "https://images.unsplash.com/photo-1478737270239-2f02b77fc618?auto=format&fit=crop&w=400&q=80",
    title:
      "Audio Editing of 8400 Clinical Files for Leading Digital Speech Therapy Specialist",
    category: "Audio",
    summary:
      "A speech therapy specialist needed 8,400 clinical audio files cleaned and normalized.",
    detail:
      "We built a scalable audio pipeline that removed background noise, equalized levels and delivered files in the exact format clinicians needed. Tight turnaround and strict confidentiality were handled under NDA with secure transfers throughout.",
    results: [
      "8,400 files processed",
      "Noise removed, levels normalized",
      "Handled securely under NDA",
    ],
  },
];

const features = [
  {
    title: "Benefit",
    description:
      "We offer a highly skilled workforce of editors and animators, trained on the latest software to give you quality optimization for all your multi-media projects....",
    Icon: BadgeDollarSign,
  },
  {
    title: "Quality",
    description:
      "We follow ISO standards in terms of conducting stringent, multi-tier quality checks, transparency in all projects and escalations resolved within 4 hours....",
    Icon: Gem,
  },
  {
    title: "Turnaround Time",
    description:
      "Our speed of executing your project translates to fast TAT without any quality compromise by stretching our working hours and increasing our work force....",
    Icon: Hourglass,
  },
  {
    title: "Security",
    description:
      "Our NDA makes it compulsory to have your data protected by multiple layers of legal, physical and digital security to prevent unauthorized access to it....",
    Icon: ShieldCheck,
  },
];

const CaseStudyCard = ({ item, index }: { item: (typeof caseStudies)[number]; index: number }) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, delay: (index % 2) * 0.1, ease }}
      className="flex flex-col"
    >
      <div className="flex items-center gap-5">
        <img
          src={item.image}
          alt={item.title}
          loading="lazy"
          className="h-[140px] w-[140px] shrink-0 rounded-xl object-cover"
        />
        <div className="flex flex-col gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wide text-[#666]">
            {item.category}
          </span>
          <h3 className="text-[15px] font-extrabold leading-[1.4] text-[#111] dark:text-white md:text-[16px]">
            {item.title}
          </h3>
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="mt-1 flex items-center gap-2.5 text-left text-[12px] font-bold text-black transition-colors hover:text-[#ef4537] dark:text-white"
          >
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full bg-black text-white transition-transform duration-300 dark:bg-white dark:text-black ${
                expanded ? "rotate-90" : ""
              }`}
            >
              <ChevronRight className="h-3 w-3" />
            </span>
            {expanded ? "SHOW LESS" : "LEARN MORE"}
          </button>
        </div>
      </div>

      {expanded && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          transition={{ duration: 0.35, ease }}
          className="mt-5 overflow-hidden"
        >
          <div className="rounded-xl border border-black/10 bg-[#f4f5f7] p-5 dark:border-white/10 dark:bg-white/5">
            <p className="text-[13px] font-bold leading-relaxed text-[#333] dark:text-gray-200">
              {item.summary}
            </p>
            <p className="mt-3 text-[13px] leading-relaxed text-[#555] dark:text-gray-400">
              {item.detail}
            </p>
            <ul className="mt-4 space-y-2">
              {item.results.map((result) => (
                <li key={result} className="flex items-start gap-2 text-[13px] font-semibold text-[#333] dark:text-gray-200">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#ef4537] text-white">
                    <Check className="h-2.5 w-2.5" strokeWidth={3} />
                  </span>
                  {result}
                </li>
              ))}
            </ul>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

const SuccessStoriesPage = () => {
  return (
    <div className="flex min-h-dvh flex-col overflow-x-hidden bg-white transition-colors dark:bg-[#05070c]">
      <div className="hidden md:block">
        <Navbar />
      </div>
      <BackToHome />
      <main className="flex-1">
        {/* ===== CASE STUDIES SECTION ===== */}
        <section className="pb-14">
          {/* Hero banner */}
          <div className="relative flex flex-col items-center overflow-hidden bg-[#f4f5f7] px-5 py-14 text-center md:py-20">
            <span
              aria-hidden="true"
              className="trusted-display-font pointer-events-none absolute right-[-5%] top-1/2 z-[1] -translate-y-1/2 select-none whitespace-nowrap text-[60px] font-black leading-none text-black/[0.04] md:text-[120px]"
            >
              CASE STUDIES
            </span>
            <div className="relative z-[2] w-full max-w-[1000px] px-5 text-left">
              <h1 className="trusted-display-font text-[28px] font-black uppercase leading-tight text-[#111] dark:text-white md:text-[42px]">
                Case Studies
              </h1>
              <p className="mt-2 text-[13px] font-semibold text-[#555] dark:text-gray-400 md:text-[14px]">
                Explore our case studies to view our diverse video editing
                expertise
              </p>
            </div>
          </div>

          {/* Breadcrumb */}
          <div className="mx-auto flex w-full max-w-[1000px] px-5 pt-6">
            <span className="inline-block bg-white px-5 py-2.5 text-[12px] font-semibold text-[#666] shadow-sm">
              <Link to="/" className="hover:underline">
                Home
              </Link>{" "}
              &gt; <span className="text-[#111]">Case Study</span>
            </span>
          </div>

          {/* Case study cards */}
          <div className="mx-auto my-14 grid max-w-[1000px] grid-cols-1 gap-10 px-5 sm:grid-cols-2">
            {caseStudies.map((item, index) => (
              <CaseStudyCard key={item.title} item={item} index={index} />
            ))}
          </div>

          {/* Load more */}
          <div className="text-center">
            <button
              type="button"
              className="rounded-full bg-[#f1453d] px-7 py-3 text-[14px] font-bold uppercase tracking-wide text-white transition-all hover:bg-[#d13a3a]"
            >
              Load More
            </button>
          </div>
        </section>

        {/* ===== OUR FEATURES SECTION ===== */}
        <section className="mx-auto max-w-[1200px] px-5 py-16 md:py-20">
          <h2 className="trusted-display-font mb-16 text-center text-[26px] font-black uppercase text-[#111] dark:text-white md:text-[28px]">
            Our Features
          </h2>

          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.6, delay: index * 0.08, ease }}
                className="relative flex flex-col items-start p-5"
              >
                {/* Bracket borders */}
                <div className="pointer-events-none absolute left-0 top-0 h-[60px] w-10 border-l-2 border-t-2 border-[#ed3224]" />
                <div className="pointer-events-none absolute bottom-0 right-0 h-[60px] w-10 border-b-2 border-r-2 border-[#ed3224]" />

                {/* Parallelogram icon */}
                <div className="mb-5 ml-5 mt-6">
                  <div className="flex h-[60px] w-20 -skew-x-20 items-center justify-center bg-black">
                    <feature.Icon className="h-[30px] w-[30px] skew-x-20 text-white" />
                  </div>
                </div>

                <h3 className="mb-4 text-[15px] font-black uppercase text-[#111] dark:text-white">
                  {feature.title}
                </h3>
                <p className="text-[13px] leading-relaxed text-[#666] dark:text-gray-400">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </section>
      </main>
      <div className="hidden md:block">
        <Footer />
      </div>
    </div>
  );
};

export default SuccessStoriesPage;
