import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  ChevronRight,
  BadgeDollarSign,
  Gem,
  Hourglass,
  ShieldCheck,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const ease = [0.22, 1, 0.36, 1] as const;

const caseStudies = [
  {
    image:
      "https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=400&q=80",
    title: "Live Video Editing for a Swedish Film Production House",
  },
  {
    image:
      "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=400&q=80",
    title: "YouTube Video Editing for American Digital Media Company",
  },
  {
    image:
      "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=400&q=80",
    title:
      "Destination Content Video Editing for a US-Based Travel and Tourism Company",
  },
  {
    image:
      "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=400&q=80",
    title:
      "Norwegian Company Outsources Explainer Video Animation to Shevify",
  },
  {
    image:
      "https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?auto=format&fit=crop&w=400&q=80",
    title: "Video Production and Editing Support for Travel Tech Firm",
  },
  {
    image:
      "https://images.unsplash.com/photo-1478737270239-2f02b77fc618?auto=format&fit=crop&w=400&q=80",
    title:
      "Audio Editing of 8400 Clinical Files for Leading Digital Speech Therapy Specialist",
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

const SuccessStoriesPage = () => {
  return (
    <div className="min-h-screen bg-white dark:bg-[#05070c] transition-colors">
      <Navbar />
      <main>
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
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.6, delay: (index % 2) * 0.1, ease }}
                className="flex items-center gap-5"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  className="h-[140px] w-[140px] shrink-0 rounded-xl object-cover"
                />
                <div className="flex flex-col gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wide text-[#666]">
                    Video Editing
                  </span>
                  <h3 className="text-[15px] font-extrabold leading-[1.4] text-[#111] dark:text-white md:text-[16px]">
                    {item.title}
                  </h3>
                  <Link
                    to="/portfolio"
                    className="mt-1 flex items-center gap-2.5 text-[12px] font-bold text-black transition-colors hover:text-[#ef4537] dark:text-white"
                  >
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-black text-white dark:bg-white dark:text-black">
                      <ChevronRight className="h-3 w-3" />
                    </span>
                    READ MORE
                  </Link>
                </div>
              </motion.div>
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
      <Footer />
    </div>
  );
};

export default SuccessStoriesPage;