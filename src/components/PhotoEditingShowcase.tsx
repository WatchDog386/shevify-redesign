import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Palette, Layers, Clock, ShieldCheck, Gauge, ShoppingBag } from "lucide-react";

const ease = [0.22, 1, 0.36, 1] as const;
const DISPLAY_FONT =
  "Anton, Impact, Haettenschweiler, 'Arial Narrow Bold', sans-serif";

const offers = [
  {
    image: "/shirt.png",
    title: "Background Removal & Cutouts",
    detail: "Clean edges, pure white or any brand color — ready for every marketplace.",
    points: ["White & brand backgrounds", "Fine-edge retention"],
  },
  {
    image: "/cup2.png",
    title: "Color Correction & Grading",
    detail: "Balanced tones and true-to-life color across your entire catalog.",
    points: ["White balance fixes", "Catalog-wide consistency"],
  },
  {
    image: "/sweat.png",
    title: "Retouching & Enhancement",
    detail: "Dust, scratches and distractions gone. Fabrics and finishes look brand new.",
    points: ["Defect & blemish removal", "Realistic detail recovery"],
  },
];

const benefits = [
  {
    icon: Palette,
    title: "Studio-Grade Color",
    detail: "Every image white-balanced, graded and color-matched to your brand.",
  },
  {
    icon: Layers,
    title: "Catalog-Wide Consistency",
    detail: "Same treatment, same shadows, same crop across every product in your store.",
  },
  {
    icon: Clock,
    title: "24-Hour Turnaround",
    detail: "Web-ready files back within one business day, every time.",
  },
  {
    icon: ShieldCheck,
    title: "Secure File Handling",
    detail: "Encrypted transfers and confidential storage of your imagery.",
  },
  {
    icon: Gauge,
    title: "Scales With Volume",
    detail: "From 10 images to 10,000 — a dedicated pipeline sized to your workload.",
  },
  {
    icon: ShoppingBag,
    title: "E-Commerce Expertise",
    detail: "Formats, sizes and specs tuned for marketplaces, ads and socials.",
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

        <div className="relative z-[2] mx-auto flex w-[90%] max-w-[1200px] flex-col items-center justify-between py-16 lg:flex-row lg:py-20">
          {/* Left: text content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease }}
            className="flex flex-1 flex-col items-center pb-12 text-center lg:items-start lg:pb-0 lg:pl-20 lg:pr-10 lg:text-left"
          >
            <h2
              className="text-[2.6rem] uppercase leading-[1.05] tracking-[1px] text-[#111] md:text-[3.5rem]"
              style={{ fontFamily: DISPLAY_FONT }}
            >
              E-COMMERCE PHOTO
              <br />
              EDITING
            </h2>
            <p className="mt-5 mb-8 max-w-[480px] text-[0.9rem] font-bold leading-[1.5] text-[#222]">
              Your product photos are your storefront. Our editors turn flat, unedited shots into
              polished, consistent images that stop the scroll — and turn interest into cart.
            </p>
            <div className="flex flex-wrap justify-center gap-3.5 lg:justify-start">
              <Link
                to="/schedule-demo"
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
                className="block w-full max-w-[300px] object-contain sm:max-w-[380px]"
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

        {/* Right edge slider arrow */}
        <div className="absolute right-0 top-1/2 z-10 hidden h-[50px] w-[25px] -translate-y-1/2 items-center justify-center rounded-l-[50px] bg-white shadow-[-2px_0_5px_rgba(0,0,0,0.1)] lg:flex">
          <span
            aria-hidden="true"
            className="ml-1 inline-block rotate-[-45deg] border-b-2 border-r-2 border-[#888] p-[4px]"
          />
        </div>
      </div>

      {/* ============ OFFERS + BENEFITS — white block ============ */}
      <div className="relative overflow-hidden bg-white px-4 py-16 md:px-6 md:py-24">
        <div className="relative z-10 mx-auto w-full max-w-[1240px]">
          {/* Offer cards */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <p className="text-[10px] font-bold uppercase tracking-[2.5px] text-gray-500">
              Picture services
            </p>
            <h3
              className="mt-3 text-2xl uppercase tracking-tight text-[#111] md:text-3xl"
              style={{ fontFamily: DISPLAY_FONT }}
            >
              Shevify offers
            </h3>
          </motion.div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {offers.map((offer, index) => (
              <motion.div
                key={offer.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.55, delay: index * 0.1, ease }}
                className="group overflow-hidden rounded-2xl border border-[#161616]/10 bg-white transition-colors duration-300 hover:border-[#ef4545]/40"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[#f2f2f4]">
                  <img
                    src={offer.image}
                    alt={offer.title}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-contain p-8 transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="p-6 md:p-7">
                  <h4 className="text-[15px] font-bold uppercase leading-snug tracking-[1px] text-[#111] md:text-[16px]">
                    {offer.title}
                  </h4>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#555]">{offer.detail}</p>
                  <ul className="mt-4 flex flex-col gap-1.5 border-t border-[#161616]/10 pt-4 text-[12px] text-[#666]">
                    {offer.points.map((point) => (
                      <li key={point} className="flex items-center gap-2">
                        <span className="h-1 w-1 rounded-full bg-[#ef4545]" />
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Benefits split */}
          <div className="mt-16 md:mt-24">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <p className="text-[10px] font-bold uppercase tracking-[2.5px] text-gray-500">
                Why Shevify
              </p>
              <h3
                className="mt-3 text-2xl uppercase tracking-tight text-[#111] md:text-3xl"
                style={{ fontFamily: DISPLAY_FONT }}
              >
                Benefits of editing with us
              </h3>
            </motion.div>

            <div className="mt-8 grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-stretch">
              {/* Image side */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.7, delay: 0.05, ease }}
                className="relative min-h-[280px] overflow-hidden rounded-2xl border border-[#161616]/10 bg-[#f2f2f4]"
              >
                <img
                  src="/cup.png"
                  alt="Shevify product photography editing"
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-contain p-10"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0f1013]/85 via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6">
                  <span className="text-[10px] font-bold uppercase tracking-[2px] text-gray-400">
                    From raw shoot
                  </span>
                  <p className="mt-1 text-lg font-bold text-white">To shop-ready in 24 hours.</p>
                </div>
              </motion.div>

              {/* Benefits list */}
              <div className="grid gap-px overflow-hidden rounded-2xl border border-[#161616]/10 bg-[#161616]/10 sm:grid-cols-2">
                {benefits.map((benefit, index) => (
                  <motion.div
                    key={benefit.title}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{ duration: 0.5, delay: (index % 2) * 0.08, ease }}
                    className="bg-white p-6"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#ef4545]/12 text-[#ef4545] ring-1 ring-inset ring-[#ef4545]/20">
                        <benefit.icon className="h-4 w-4" strokeWidth={1.8} />
                      </span>
                      <h5 className="text-[13px] font-bold uppercase tracking-[1px] text-[#111]">
                        {benefit.title}
                      </h5>
                    </div>
                    <p className="mt-3 text-[13px] leading-relaxed text-[#555]">
                      {benefit.detail}
                    </p>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PhotoEditingShowcase;