import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

type FAQProps = {
  sectionClassName?: string;
};

const faqs = [
  {
    q: "How does video submission and editing work?",
    a: "After subscribing, upload your footage to the client portal with instructions. Our team will edit it and notify you by email when ready.",
  },
  {
    q: "How does the subscription work? Can I cancel anytime?",
    a: "Our subscriptions are month-to-month with no long-term contracts. You can upgrade, downgrade, or cancel at any time. Annual plans offer a 20% discount.",
  },
  {
    q: "Do you provide stock music and motion graphics?",
    a: "Yes! All plans include access to royalty-free music libraries. Silver and Gold plans include custom motion graphics, lower thirds, and animated elements tailored to your brand.",
  },
  {
    q: "Is there a limit to the amount of raw footage I can send?",
    a: "There's no limit on raw footage per video. However, we recommend keeping footage organized and labeled to ensure the fastest turnaround. Our team can handle any volume.",
  },
  {
    q: "Can you edit for different platforms simultaneously?",
    a: "Absolutely. We can repurpose a single video into multiple formats — horizontal for YouTube, vertical for TikTok/Reels — all optimized for each platform's requirements.",
  },
  {
    q: "How does the \"unlimited\" editing actually work?",
    a: "With the Gold plan, you can submit as many editing requests as you'd like. We work on one active project at a time, completing it before moving to the next.",
  },
];

const FAQ = ({ sectionClassName }: FAQProps) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const backgroundClassName =
    sectionClassName ??
    "relative overflow-hidden bg-[#f2f3f5] py-16 font-sans text-[#161616] md:py-24";

  return (
    <section id="faq" className={backgroundClassName}>
      <div className="pointer-events-none absolute inset-0 z-[1]" aria-hidden="true">
        <div className="absolute -left-32 top-10 h-96 w-96 rounded-full bg-[#f0514e]/10 blur-3xl" />
        <div className="absolute -right-32 bottom-10 h-96 w-96 rounded-full bg-[#f0514e]/10 blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto flex max-w-[1280px] flex-col gap-8 px-4 md:flex-row md:gap-8 md:px-6 lg:gap-16 lg:px-8">
        {/* Left Column - ABOUT US */}
        <div className="w-full md:w-5/12">
          <div className="inline-flex items-center gap-2 mb-2 md:mb-3">
            <div className="h-[1.5px] w-6 bg-[#f0514e]"></div>
            <span className="text-[10px] font-bold uppercase tracking-[2.5px] text-gray-500">
              About Us
            </span>
            <div className="h-[1.5px] w-6 bg-[#f0514e]"></div>
          </div>
          <h2 className="mt-5 text-3xl md:text-4xl leading-[1.15] tracking-tight text-[#161616]">
            <span className="font-light">Video Editing </span>
            <span className="font-bold text-[#f0514e]">Studio</span>
          </h2>

          <div className="mt-6 space-y-4 md:space-y-5 max-w-[420px]">
            <p className="text-sm font-medium leading-[1.6] text-gray-600 md:text-base">
              Shevify is a video editing studio dedicated to transforming your raw footage into polished, professional videos.
            </p>
            <p className="text-sm font-medium leading-[1.6] text-gray-600 md:text-base">
              We make the production process simple: you film and share your assets, and we take care of the rest.
            </p>
            <p className="text-sm font-medium leading-[1.6] text-gray-600 md:text-base lg:pr-10">
              Serving clients from US, UK, Canada and Australia. We provide High Volume seamless, video editing that makes your content stand out in today's crowded digital landscape.
            </p>
          </div>
        </div>

        {/* Right Column - FAQs */}
        <div className="w-full md:w-7/12">
          <h2 className="mb-8 text-3xl md:text-4xl leading-[1.15] tracking-tight text-[#161616] md:pl-6">
            <span className="font-light">Frequently Asked </span>
            <span className="font-bold text-[#f0514e]">Questions</span>
          </h2>

          <div className="flex flex-col w-full md:pl-6">
            {faqs.map((faq, i) => {
              const isActive = openIndex === i;
              const highlightColor = "#f0514e";

              return (
                <div key={i} className="border-b border-gray-200 pb-3 pt-4">
                  <button
                    onClick={() => setOpenIndex(isActive ? null : i)}
                    className="w-full flex items-center justify-between text-left transition-colors"
                  >
                    <span className={`pr-4 text-[0.9rem] ${isActive ? "font-bold text-[#161616]" : "font-semibold text-gray-500"}`}>
                      {i === 0 && (
                        <>How does <span style={{ color: highlightColor }}>video submission</span> and editing work?</>
                      )}
                      {i === 1 && (
                        <>How does the <span style={{ color: highlightColor }}>subscription</span> work?</>
                      )}
                      {i === 2 && (
                        <>Do you provide <span style={{ color: highlightColor }}>stock music</span> and motion graphics?</>
                      )}
                      {i === 3 && (
                        <>Is there a limit to the <span style={{ color: highlightColor }}>amount of raw footage</span>?</>
                      )}
                      {i === 4 && (
                        <>Can you edit for <span style={{ color: highlightColor }}>different platforms</span> simultaneously?</>
                      )}
                      {i === 5 && (
                        <>How does the <span style={{ color: highlightColor }}>unlimited editing</span> actually work?</>
                      )}
                    </span>
                    <span className={`text-lg shrink-0 font-light flex items-center justify-center -translate-y-0.5 ${
                      isActive ? "text-[#f0514e]" : "text-[#f0514e]/60"
                    }`}>
                      {isActive ? "-" : "+"}
                    </span>
                  </button>

                  <AnimatePresence>
                    {isActive && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: "easeOut" }}
                        className="overflow-hidden"
                      >
                        <p className="pb-3 pt-1 pr-6 text-sm font-medium leading-[1.6] text-gray-500 md:text-base">
                          {faq.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default FAQ;
