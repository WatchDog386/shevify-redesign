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
  const backgroundClassName = sectionClassName ?? "relative overflow-hidden bg-[#dfe1e3] py-14 font-sans transition-colors dark:bg-black md:py-20";

  return (
    <section id="faq" className={backgroundClassName}>
      <div className="pointer-events-none absolute inset-0 z-[1]" aria-hidden="true">
        <div className="hidden dark:block absolute inset-0 bg-black/45" />
      </div>

      <div className="relative z-10 mx-auto flex max-w-[1280px] flex-col gap-6 px-4 py-6 pb-28 md:flex-row md:gap-8 md:px-6 md:py-10 md:pb-32 lg:gap-16 lg:px-8 lg:py-16">
         
         {/* Left Column - ABOUT US */}
         <div className="w-full md:w-5/12 pt-3 md:pt-6 lg:pt-10">
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#3b3663] dark:text-[#9eabcc]">
              ABOUT US
            </p>
            <h2 className="trusted-display-font mb-4 md:mb-6 text-lg md:text-xl lg:text-2xl font-extrabold leading-[1.03] tracking-tight text-[#101015] dark:text-[#eff3ff]">
              Video Editing <span className="text-[#6d28d9]">Studio</span>
            </h2>
            
            <div className="space-y-4 md:space-y-6 max-w-[420px]">
               <p className="text-xs md:text-sm font-medium leading-[1.58] text-[#303341] dark:text-[#b5bfd5]">
                 Postpidia is a video editing studio dedicated to transforming your raw footage into polished, professional videos.
               </p>
               <p className="text-xs md:text-sm font-medium leading-[1.58] text-[#303341] dark:text-[#b5bfd5]">
                 We make the production process simple: you film and share your assets, and we take care of the rest.
               </p>
               <p className="text-sm md:text-base font-medium leading-[1.58] text-[#303341] dark:text-[#b5bfd5] lg:pr-10">
                 Serving clients from US, UK, Canada and Australia. We provide High Volume seamless, video editing that makes your content stand out in today's crowded digital landscape.
               </p>
            </div>
         </div>

         {/* Right Column - FAQs */}
         <div className="w-full md:w-7/12 pt-3 md:pt-6">
            <h2 className="trusted-display-font mb-6 md:mb-8 pl-0 text-lg md:text-xl lg:text-2xl font-extrabold leading-[1.03] tracking-tight text-[#101015] dark:text-[#eff3ff] md:pl-6">
              Frequently Asked <span className="text-[#6d28d9]">Questions</span>
            </h2>

            <div className="flex flex-col w-full pl-0 md:pl-6">
              {faqs.map((faq, i) => {
                const isActive = openIndex === i;
                const colors = ["#ff7f11", "#18b4de", "#6d28d9"];
                const highlightColor = colors[i % colors.length];
                
                return (
                  <div key={i} className="border-b border-[#303341]/20 pb-2 md:pb-3 pt-3 md:pt-4 dark:border-[#3a4661]">
                    <button
                      onClick={() => setOpenIndex(isActive ? null : i)}
                      className={`w-full flex items-center justify-between text-left transition-colors ${
                        isActive 
                          ? "font-bold text-xs md:text-sm lg:text-base mb-1 md:mb-2" 
                            : "font-bold text-xs md:text-sm lg:text-base hover:text-[#303341]/80 dark:hover:text-[#d9e4fb]"
                      }`}
                    >
                      <span className={`pr-2 md:pr-4 ${isActive ? "text-[#111111] dark:text-[#f3f6ff]" : "text-[#303341] dark:text-[#b5bfd5]"}` } style={{fontSize: isActive ? '0.90rem' : '0.85rem'}}>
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
                        isActive ? "text-[#111111] dark:text-[#f3f6ff]" : "text-[#303341] dark:text-[#b5bfd5]"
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
                            <p className="pb-3 pt-1 pr-6 text-sm font-medium leading-[1.58] text-[#303341] dark:text-[#b5bfd5] md:text-base">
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
