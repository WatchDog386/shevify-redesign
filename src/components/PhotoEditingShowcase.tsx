import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";

const ease = [0.22, 1, 0.36, 1] as const;
const DISPLAY_FONT =
  "Anton, Impact, Haettenschweiler, 'Arial Narrow Bold', sans-serif";

const offers = [
  {
    image: "https://i.pinimg.com/1200x/2c/23/a5/2c23a58933a9ba2f4a5838cd8f2ddb89.jpg",
    title: "Background Removal & Cutouts",
    detail: "Clean edges, pure white or any brand color — ready for every marketplace.",
    points: ["White & brand backgrounds", "Fine-edge retention"],
  },
  {
    image: "/color.png",
    title: "Color Correction & Grading",
    detail: "Balanced tones and true-to-life color across your entire catalog.",
    points: ["White balance fixes", "Catalog-wide consistency"],
  },
  {
    image: "https://i.pinimg.com/1200x/bd/9b/1f/bd9b1f1cb79621d0a75bcd57af824548.jpg",
    title: "Retouching & Enhancement",
    detail: "Dust, scratches and distractions gone. Fabrics and finishes look brand new.",
    points: ["Defect & blemish removal", "Realistic detail recovery"],
  },
];

const PhotoEditingShowcase = () => {
  return (
    <section id="photo-editing" className="relative overflow-hidden font-sans">
      {/* ============ HERO BANNER — white ============ */}
      <div
        className="relative overflow-hidden"
        style={{ background: "#ffffff" }}
      >
        {/* Vertical watermark text */}
        <div
          aria-hidden="true"
          className="absolute left-[-80px] top-1/2 z-[1] hidden select-none whitespace-nowrap text-[130px] tracking-[4px] text-[#dcdcdf] lg:block"
          style={{
            transform: "translateY(-50%) rotate(-90deg)",
            fontFamily: DISPLAY_FONT,
          }}
        >
          15 YEARS
        </div>

        <div className="relative z-[2] mx-auto flex w-[90%] max-w-[1200px] flex-row items-center justify-between gap-5 py-16 lg:gap-0 lg:py-20">
          {/* Left: text content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease }}
            className="flex flex-1 flex-col items-start self-stretch pb-0 text-left lg:pl-20 lg:pr-10"
          >
            <h2
              className="text-[1.1rem] uppercase leading-[1.05] tracking-[1px] text-[#111] md:text-[3.5rem]"
              style={{ fontFamily: DISPLAY_FONT }}
            >
              E-COMMERCE PHOTO
              <br />
              EDITING
            </h2>
            <p className="mt-3 mb-5 max-w-[480px] text-[0.7rem] font-bold leading-[1.5] text-[#222] md:text-[0.9rem]">
              Your product photos are your storefront. Our editors turn flat, unedited shots into
              polished, consistent images that stop the scroll — and turn interest into cart.
            </p>
            <div className="mt-auto hidden flex-row items-center gap-2 lg:flex">
              <Link
                to="/pricing"
                className="inline-block rounded-[30px] border-2 border-[#ef4545] bg-[#ef4545] px-6 py-3 text-[0.75rem] font-bold uppercase tracking-wide text-white transition-all duration-300 hover:border-[#d13a3a] hover:bg-[#d13a3a]"
              >
                Get started now
              </Link>
              <Link
                to="/portfolio"
                className="inline-block rounded-[30px] border-2 border-[#ef4545] bg-transparent px-6 py-3 text-[0.75rem] font-bold uppercase tracking-wide text-[#ef4545] transition-all duration-300 hover:bg-[#ef4545] hover:text-white"
              >
                Portfolio
              </Link>
            </div>
          </motion.div>

          {/* Right: image content */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.15, ease }}
            className="flex flex-1 justify-center"
          >
            <div className="relative inline-block shadow-[0_15px_40px_rgba(0,0,0,0.45)] lg:mr-8">
              <img
                src="https://i.pinimg.com/736x/d4/62/99/d46299615f20adcc474d7066f8f1e747.jpg"
                alt="Shevify product photo editing"
                loading="lazy"
                className="block w-full max-w-[150px] object-contain sm:max-w-[220px] md:max-w-[300px] lg:max-w-[380px]"
              />
              {/* Top-left red corner */}
              <span
                aria-hidden="true"
                className="absolute left-0 top-0 z-10 h-[35px] w-[35px] border-l-4 border-t-4 border-[#ef4545]"
              />
              {/* Bottom-right white corner */}
              <span
                aria-hidden="true"
                className="absolute bottom-0 right-0 z-10 h-[35px] w-[35px] border-b-4 border-r-4 border-white"
              />
            </div>
          </motion.div>
        </div>

        {/* Mobile: buttons below the image, side by side */}
        <div className="relative z-[2] mx-auto flex w-[90%] max-w-[1200px] flex-row items-center justify-center gap-3 pt-4 md:hidden">
          <Link
            to="/pricing"
            className="inline-block flex-1 rounded-[30px] border-2 border-[#ef4545] bg-[#ef4545] px-3 py-2 text-center text-[0.7rem] font-bold uppercase tracking-wide text-white transition-all duration-300 hover:border-[#d13a3a] hover:bg-[#d13a3a]"
          >
            Get started now
          </Link>
          <Link
            to="/portfolio"
            className="inline-block flex-1 rounded-[30px] border-2 border-[#ef4545] bg-transparent px-3 py-2 text-center text-[0.7rem] font-bold uppercase tracking-wide text-[#ef4545] transition-all duration-300 hover:bg-[#ef4545] hover:text-white"
          >
            Portfolio
          </Link>
        </div>

        {/* Right edge slider arrow */}
        <div className="absolute right-0 top-1/2 z-10 hidden h-[50px] w-[25px] -translate-y-1/2 items-center justify-center rounded-l-[50px] bg-white shadow-[-2px_0_5px_rgba(0,0,0,0.1)] lg:flex">
          <span
            aria-hidden="true"
            className="ml-1 inline-block rotate-[-45deg] border-b-2 border-r-2 border-[#888] p-[4px]"
          />
        </div>
      </div>

      {/* ============ WHAT CAN WE DO FOR YOUR BUSINESS? — feature grid ============ */}
      <div className="relative overflow-hidden bg-white px-4 py-10 md:px-6 md:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 top-0 h-[420px] w-[420px] rounded-full bg-[#ef4545]/[0.05] blur-[120px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-40 bottom-0 h-[380px] w-[380px] rounded-full bg-[#ef4545]/[0.05] blur-[120px]"
        />

        <div className="relative z-10 mx-auto w-full max-w-[1240px]">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2">
              <div className="h-[1.5px] w-6 bg-[#ef4545]" />
              <span className="text-[10px] font-bold uppercase tracking-[2.5px] text-[#8a8578]">
                Picture services
              </span>
            </div>
            <h3
              className="mt-4 text-xl uppercase leading-[1.05] tracking-tight text-[#111] md:text-5xl"
              style={{ fontFamily: DISPLAY_FONT }}
            >
              What can we do <span className="text-[#ef4545]">for your business?</span>
            </h3>
            <p className="mt-5 max-w-xl text-[13px] leading-relaxed text-[#5c584e] md:text-[15px]">
              From clean cutouts to catalog-wide color — every image that leaves our studio is
              polished, consistent and built to sell.
            </p>
          </motion.div>

          {/* Service detail blocks — alternating */}
          <div className="mt-10 md:mt-20">
            {offers.map((offer, index) => {
              const flipped = index % 2 === 1;
              return (
                <motion.div
                  key={offer.title}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.6, delay: 0.05, ease }}
                  className="grid items-center gap-6 border-b border-[#161616]/10 py-8 last:border-b-0 md:py-14 lg:grid-cols-2 lg:gap-14"
                >
                  {/* Image side */}
                  <div className={flipped ? "lg:order-2" : ""}>
                    <div className="group relative overflow-hidden border border-[#161616]/10 bg-[#f2f2f4] shadow-[0_20px_50px_-30px_rgba(0,0,0,0.3)]">
                      <span
                        aria-hidden="true"
                        className="absolute right-5 top-2 leading-none text-[#161616]/[0.06]"
                        style={{ fontFamily: DISPLAY_FONT, fontSize: "76px" }}
                      >
                        0{index + 1}
                      </span>
                      <span
                        aria-hidden="true"
                        className="absolute left-4 top-4 z-10 h-[26px] w-[26px] border-l-[3px] border-t-[3px] border-[#ef4545]"
                      />
                      <img
                        src={offer.image}
                        alt={offer.title}
                        loading="lazy"
                        className="mx-auto h-auto w-full max-w-[420px] object-contain transition-transform duration-700 group-hover:scale-[1.04]"
                      />
                    </div>
                  </div>

                  {/* Text side */}
                  <div className={flipped ? "lg:order-1" : ""}>
                    <span className="text-[10px] font-bold uppercase tracking-[2.5px] text-[#ef4545]">
                      Service {String(index + 1).padStart(2, "0")}
                    </span>
                    <h4
                      className="mt-2 text-base uppercase leading-[1.1] tracking-tight text-[#111] md:text-3xl"
                      style={{ fontFamily: DISPLAY_FONT }}
                    >
                      {offer.title}
                    </h4>
                    <p className="mt-3 max-w-lg text-[13px] leading-relaxed text-[#5c584e] md:text-[15px]">
                      {offer.detail}
                    </p>
                    <ul className="mt-5 flex flex-col gap-2.5">
                      {offer.points.map((point) => (
                        <li key={point} className="flex items-center gap-2.5 text-[12px] text-[#555] md:text-[13px]">
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#ef4545]/12">
                            <Check className="h-3 w-3 text-[#ef4545]" strokeWidth={3} />
                          </span>
                          {point}
                        </li>
                      ))}
                    </ul>
                    <Link
                      to="/pricing"
                      className="group mt-7 inline-flex items-center gap-2 rounded-full bg-[#ef4545] px-4 py-2.5 text-[12px] font-semibold text-white shadow-lg shadow-[#ef4545]/30 transition hover:opacity-90 md:px-5 md:py-3 md:text-[13px]"
                    >
                      Get started
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default PhotoEditingShowcase;