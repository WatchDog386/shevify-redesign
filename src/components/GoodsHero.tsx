import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

const DISPLAY_FONT = "Anton, Impact, Haettenschweiler, 'Arial Narrow Bold', sans-serif";

const ease = [0.22, 1, 0.36, 1] as const;

const GoodsHero = () => {
  const { isMember: memberFlag } = useAuth();
  const isMember = memberFlag;

  return (
    <div className="relative w-full overflow-hidden bg-white">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, ease }}
        className="relative z-[2] mx-auto flex w-full max-w-[1440px] flex-col items-center px-6 py-10 md:py-20 lg:flex-row lg:py-24"
      >
        {/* Left typography */}
        <div className="flex flex-1 flex-col items-center pb-6 text-center lg:items-start lg:pb-0 lg:pr-10 lg:text-left">
          <span
            className={`mb-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[9px] font-bold uppercase tracking-[2px] lg:mb-4 lg:px-4 lg:py-2 lg:text-[10px] ${
              isMember ? "bg-[#ef4444] text-white" : "bg-[#0b0c10]/5 text-[#0b0c10]/70"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${isMember ? "bg-white" : "bg-[#ef4444]"}`}
            />
            {isMember ? "Members ship free" : "Member perks"}
          </span>
          <h2
            className="text-[1.7rem] uppercase leading-[1.05] tracking-[-0.5px] text-[#0b0c10] md:text-[2.2rem] lg:text-[4rem]"
            style={{ fontFamily: DISPLAY_FONT }}
          >
            Free shipment goodies
            <br />
            for members
          </h2>
          <p className="mb-0 max-w-[580px] text-[0.85rem] font-bold leading-[1.5] text-[#111] lg:mb-6 lg:text-[1rem] lg:leading-[1.6]">
            Hoodies, tees, caps and cups — shipped free to your door, every drop, just for being a
            member.
          </p>
          {/* Desktop buttons — stay in left column */}
          <div className="hidden flex-wrap justify-center gap-4 lg:flex lg:justify-start">
            <Link
              to="/goods"
              className="inline-block rounded-[50px] border-2 border-[#ef4444] bg-[#ef4444] px-8 py-3.5 text-[0.85rem] font-extrabold uppercase tracking-[0.5px] text-white transition-all duration-300 hover:border-[#dc2626] hover:bg-[#dc2626]"
            >
              Shop the Drop
            </Link>
            <Link
              to="/pricing"
              className="inline-block rounded-[50px] border-2 border-[#ef4444] bg-transparent px-8 py-3.5 text-[0.85rem] font-extrabold uppercase tracking-[0.5px] text-[#ef4444] transition-all duration-300 hover:bg-[#fee2e2]"
            >
              Member Perks
            </Link>
          </div>
        </div>

        {/* Right image */}
        <div className="flex w-full flex-1 justify-center lg:justify-start lg:pl-10">
          <div className="relative w-full max-w-[650px]">
            <motion.img
              src="/goodies.png"
              alt="Shevify Hoodie"
              loading="lazy"
              initial={{ opacity: 0, y: 30, rotate: -3 }}
              whileInView={{ opacity: 1, y: 0, rotate: -2 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.15, ease }}
              className="h-auto w-full object-contain"
            />
          </div>
        </div>

        {/* Mobile buttons — below image, side by side */}
        <div className="mt-7 flex w-full max-w-[650px] justify-center gap-3 lg:hidden">
          <Link
            to="/goods"
            className="inline-flex flex-1 items-center justify-center rounded-[50px] border-2 border-[#ef4444] bg-[#ef4444] px-4 py-2.5 text-[0.72rem] font-extrabold uppercase tracking-[0.5px] text-white transition-all duration-300 hover:border-[#dc2626] hover:bg-[#dc2626]"
          >
            Shop the Drop
          </Link>
          <Link
            to="/pricing"
            className="inline-flex flex-1 items-center justify-center rounded-[50px] border-2 border-[#ef4444] bg-transparent px-4 py-2.5 text-[0.72rem] font-extrabold uppercase tracking-[0.5px] text-[#ef4444] transition-all duration-300 hover:bg-[#fee2e2]"
          >
            Member Perks
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default GoodsHero;