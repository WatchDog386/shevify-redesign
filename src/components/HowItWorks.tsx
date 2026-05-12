import { motion } from "framer-motion";
import { CheckCircle2, Download, MessageSquareText, UploadCloud, ChevronRight, ChevronLeft } from "lucide-react";
import { useState, useEffect } from "react";

const caseStudies = [
  {
    id: "upload-footage",
    step: "01",
    icon: UploadCloud,
    description:
      "Securely upload your raw video file through our Dropbox platform.",
    brandName: "Upload Your Footage",
  },
  {
    id: "edit-video",
    step: "02",
    icon: CheckCircle2,
    description:
      "Our professional editors work their magic: cuts, effects, color grading, and sound design.",
    brandName: "We Edit Your Video",
  },
  {
    id: "review-revision",
    step: "03",
    icon: MessageSquareText,
    description:
      "Preview your edited video and request revisions until it is perfect.",
    brandName: "Review & Revision",
  },
  {
    id: "download-publish",
    step: "04",
    icon: Download,
    description:
      "Download your final video in any format and resolution. Ready to publish anywhere.",
    brandName: "Download & Publish",
  },
];

const stepCardStyles = [
  {
    container: "bg-[#16a34a] border-[#15803d]",
    icon: "bg-white/20 text-white",
    title: "text-white",
    body: "text-white/90",
  },
  {
    container: "bg-[#a855f7] border-[#9333ea]",
    icon: "bg-white/20 text-white",
    title: "text-white",
    body: "text-white/90",
  },
  {
    container: "bg-[#f97316] border-[#ea580c]",
    icon: "bg-white/20 text-white",
    title: "text-white",
    body: "text-white/90",
  },
  {
    container: "bg-[#ef4444] border-[#dc2626]",
    icon: "bg-white/20 text-white",
    title: "text-white",
    body: "text-white/90",
  },
] as const;

const HowItWorks = () => {
  const [activePage, setActivePage] = useState(0);
  const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 768);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isMobile = windowWidth < 768;

  const handlePrev = () => {
    setActivePage((prev) => (prev - 1 + caseStudies.length) % caseStudies.length);
  };

  const handleNext = () => {
    setActivePage((prev) => (prev + 1) % caseStudies.length);
  };

  const isDesktop = windowWidth >= 1280;

  const getVisibleItems = () => {
    if (isDesktop) {
      return caseStudies;
    } else if (isMobile) {
      return [caseStudies[activePage]];
    } else {
      return [caseStudies[activePage], caseStudies[(activePage + 1) % caseStudies.length]];
    }
  };

  const visibleItems = getVisibleItems();

  return (
    <section
      id="how-it-works"
      className="trusted-display-font relative overflow-hidden bg-[#dfe1e3] py-3 md:py-5 lg:py-6 transition-colors dark:bg-black"
    >
      {/* Hero-style dark overlay for dark mode */}
      <div className="pointer-events-none absolute inset-0 z-[1]" aria-hidden="true">
        <div className="hidden dark:block absolute inset-0 bg-black/45" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1320px] px-3 md:px-6">
        <motion.h2
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="mb-3 flex justify-center md:mb-4 lg:mb-5"
        >
          <a
            href="https://www.postpidia.com/how-it-works/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/10 px-6 py-3 text-lg font-extrabold leading-[1.03] tracking-tight text-[#11131a] backdrop-blur-md shadow-[0_8px_24px_rgba(2,6,23,0.12)] transition-colors duration-200 hover:bg-white/15 dark:bg-black/50 dark:text-white dark:hover:bg-black/60 md:text-xl lg:text-2xl"
          >
            <span>See How&nbsp;</span>
            <span className="text-[#6d28d9]">It Works</span>
          </a>
        </motion.h2>
      </div>

      <div className="relative z-10 w-full px-3 md:px-6 xl:px-10">
        <div className="mx-auto max-w-[1380px]">
          {/* Mobile/Tablet Navigation Controls */}
          {!isDesktop && isMobile && (
            <div className="mb-6 flex items-center justify-between">
              <button
                onClick={handlePrev}
                disabled={activePage === 0}
                className={`inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
                  activePage === 0
                    ? "cursor-not-allowed bg-gray-200 text-gray-400 dark:bg-gray-700 dark:text-gray-500"
                    : "bg-[#6d28d9] text-white hover:bg-[#5b21b6]"
                }`}
                aria-label="Previous step"
              >
                <ChevronLeft size={20} />
              </button>
              <span className="text-sm font-semibold text-[#11131a] dark:text-white">
                Step {activePage + 1} of {caseStudies.length}
              </span>
              <button
                onClick={handleNext}
                disabled={activePage === caseStudies.length - 1}
                className={`inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
                  activePage === caseStudies.length - 1
                    ? "cursor-not-allowed bg-gray-200 text-gray-400 dark:bg-gray-700 dark:text-gray-500"
                    : "bg-[#6d28d9] text-white hover:bg-[#5b21b6]"
                }`}
                aria-label="Next step"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          )}

          <div className="relative grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-8 xl:grid-cols-4 xl:gap-x-8">
            {/* Animated Arrow (Mobile Only) */}
            {!isDesktop && isMobile && activePage < caseStudies.length - 1 && (
              <motion.div
                key={`arrow-${activePage}`}
                initial={{ opacity: 0, y: 0 }}
                animate={{ opacity: 1, y: 8 }}
                exit={{ opacity: 0, y: 0 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className="pointer-events-none absolute left-1/2 top-full z-10 flex -translate-x-1/2 flex-col items-center gap-1"
              >
                <motion.div
                  animate={{ y: [0, 6, 0], opacity: [0.6, 1, 0.6] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                  className="text-[#6d28d9] drop-shadow-[0_0_8px_rgba(109,40,217,0.6)]"
                >
                  <ChevronRight size={24} className="rotate-90" />
                </motion.div>
              </motion.div>
            )}

            {visibleItems.map((item, index) => {
              const Icon = item.icon;
              const itemIndex = isDesktop ? caseStudies.indexOf(item) : (isMobile ? activePage : (activePage + index) % caseStudies.length);
              const cardStyle = stepCardStyles[itemIndex % stepCardStyles.length];

              return (
                <motion.article
                  key={`${item.id}-${activePage}`}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.08, duration: 0.4, ease: "easeOut" }}
                  className={`mx-auto w-full text-center transition-transform duration-300 ${
                    isDesktop
                      ? "hover:-translate-y-1"
                      : `rounded-2xl border p-4 shadow-[0_12px_26px_rgba(15,23,42,0.16)] hover:-translate-y-1 md:rounded-[26px] md:p-6 ${cardStyle.container}`
                  }`}
                >
                  <div className={`mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl md:h-12 md:w-12 ${
                    isDesktop 
                      ? "bg-[#6d28d9]/20 text-[#6d28d9]"
                      : cardStyle.icon
                  }`}>
                    <Icon className="h-6 w-6 md:h-8 md:w-8" strokeWidth={1.9} aria-hidden="true" />
                  </div>
                  <h3 className={`text-base font-bold leading-none tracking-tight md:text-lg lg:text-xl ${
                    isDesktop
                      ? "text-[#11131a] dark:text-white"
                      : cardStyle.title
                  }`}>
                    {item.brandName}
                  </h3>
                  <p className={`mx-auto mt-2 max-w-[94%] text-xs font-normal leading-[1.56] sm:text-sm md:text-sm lg:text-base ${
                    isDesktop
                      ? "text-[#6a7280] dark:text-[#d1d5db]"
                      : cardStyle.body
                  }`}>
                    {item.description}
                  </p>
                </motion.article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
