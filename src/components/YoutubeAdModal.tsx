import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

const YoutubeAdModal = () => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // Pop up slightly after the page loads
    const timer = setTimeout(() => {
      setIsOpen(true);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="relative w-full max-w-sm"
          >
            {/* Close Button */}
            <button
              onClick={() => setIsOpen(false)}
              className="absolute -top-10 right-0 p-2 text-white/80 hover:text-white transition-colors"
              aria-label="Close"
            >
              <X size={24} />
            </button>

            {/* The YouTube Card */}
            <a
              href="https://www.youtube.com/@Shevify-llc"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-4 sm:gap-6 bg-white p-6 rounded-2xl shadow-2xl hover:shadow-[0_0_40px_rgba(81,219,173,0.3)] transition-all group border border-gray-100 w-full"
            >
              <div className="flex-shrink-0 text-[1.8rem] sm:text-[2.2rem] font-extrabold tracking-tight text-black pt-1">
                Shevi<span className="text-[#00c56c]">fy</span>
              </div>
              <div className="flex flex-col text-left">
                <h3 className="text-xl sm:text-2xl font-bold text-black leading-none">Shevify</h3>
                <div className="text-[12px] sm:text-[13px] text-gray-600 mt-1.5 font-medium tracking-tight">
                  @Shevify-llc • 1 subscriber • 12 videos
                </div>
                <div className="text-[12px] sm:text-[13px] text-gray-500 mt-1">
                  More about this channel <span className="font-semibold text-gray-800">...more</span>
                </div>
                <div className="mt-3.5">
                  <span className="inline-block bg-[#0f0f0f] text-white text-sm font-semibold px-4 py-1.5 rounded-full shadow-md group-hover:bg-[#272727] transition-colors">
                    Subscribe
                  </span>
                </div>
              </div>
            </a>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default YoutubeAdModal;