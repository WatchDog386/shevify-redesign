import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const RED = "#f0514e";
const INK = "#161616";
const DISPLAY_FONT = "Anton, Impact, Haettenschweiler, 'Arial Narrow Bold', sans-serif";

type GoodsVariant = {
  image: string;
  price: string;
  color: string;
};

type GoodsItem = {
  id: string;
  name: string;
  sale?: string;
  tag?: string;
  sizes: string[];
  variants: GoodsVariant[];
};

const goods: GoodsItem[] = [
  {
    id: "sweat",
    name: "Shevify Hoodie",
    sale: "$95.00",
    tag: "best seller",
    sizes: ["S", "M", "L", "XL"],
    variants: [{ image: "/sweat.png", price: "$75.00", color: INK }],
  },
  {
    id: "shirt",
    name: "Shevify Tee",
    sale: "$60.00",
    tag: "new drop",
    sizes: ["S", "M", "L", "XL"],
    variants: [
      { image: "/shirt.png", price: "$45.00", color: "#ffffff" },
      { image: "/shirt1.png", price: "$40.00", color: INK },
    ],
  },
  {
    id: "shirt1",
    name: "Classic Tee",
    sale: "$60.00",
    sizes: ["S", "M", "L", "XL"],
    variants: [
      { image: "/shirt1.png", price: "$45.00", color: INK },
      { image: "/shirt.png", price: "$40.00", color: "#ffffff" },
    ],
  },
  {
    id: "cup",
    name: "Shevify Mug",
    sale: "$30.00",
    sizes: ["OS"],
    variants: [
      { image: "/cup.png", price: "$25.00", color: "#ffffff" },
      { image: "/cup2.png", price: "$22.00", color: RED },
    ],
  },
  {
    id: "cup2",
    name: "Shevify Tumbler",
    sale: "$35.00",
    tag: "limited",
    sizes: ["OS"],
    variants: [
      { image: "/cup2.png", price: "$28.00", color: INK },
      { image: "/cup.png", price: "$24.00", color: "#ffffff" },
    ],
  },
  {
    id: "cap",
    name: "Shevify Cap",
    sale: "$45.00",
    sizes: ["OS"],
    variants: [
      { image: "/cap.png", price: "$35.00", color: INK },
      { image: "/cap1.png", price: "$32.00", color: "#ffffff" },
    ],
  },
  {
    id: "cap1",
    name: "Dad Cap",
    sale: "$40.00",
    sizes: ["OS"],
    variants: [
      { image: "/cap1.png", price: "$32.00", color: RED },
      { image: "/cap.png", price: "$35.00", color: "#ffffff" },
    ],
  },
];

const ease = [0.22, 1, 0.36, 1] as const;

const marqueeItems = [
  "Shevify Goods",
  "Free shipping for members",
  "New drops",
  "Limited edition",
  "Official merch",
];

type ProductCardProps = {
  item: GoodsItem;
  index: number;
};

const ProductCard = ({ item, index }: ProductCardProps) => {
  const [active, setActive] = useState(0);
  const current = item.variants[active];

  const selectVariant = (i: number) => setActive(i);

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, delay: index * 0.06, ease }}
      whileHover={{ y: -6 }}
      className="group"
    >
      <div className="relative overflow-hidden rounded-2xl bg-[#f5f5f5] transition-shadow duration-300 group-hover:shadow-[0_18px_40px_-16px_rgba(22,22,22,0.25)]">
        <div className="aspect-[4/5]">
          <motion.img
            key={current.image}
            src={current.image}
            alt={item.name}
            loading="lazy"
            draggable={false}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.35 }}
            className="absolute inset-0 h-full w-full object-contain p-6"
          />
          {item.variants.length > 1 && (
            <img
              src={item.variants[1].image}
              alt=""
              loading="lazy"
              draggable={false}
              className="absolute inset-0 h-full w-full object-contain p-6 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            />
          )}
        </div>

        {item.tag && (
          <span className="absolute left-3 top-3 z-10 rounded-full bg-[#161616] px-2.5 py-1 text-[9px] font-bold uppercase tracking-[1.5px] text-white">
            {item.tag}
          </span>
        )}

        {item.sale && (
          <span className="absolute right-3 top-3 z-10 rounded-full bg-white/90 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[1.5px] text-[#161616] backdrop-blur-sm">
            Sale
          </span>
        )}

        <div className="absolute inset-x-0 bottom-0 translate-y-3 rounded-b-2xl bg-[#161616]/95 p-3 opacity-0 backdrop-blur-sm transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[13px] font-bold uppercase tracking-wide text-white">
              {item.sizes.map((s, i) => (
                <span key={i} className="opacity-85">
                  ({s})
                </span>
              ))}
            </div>
            <div className="flex items-center gap-1.5">
              {item.variants.map((v, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`${item.name} color ${i + 1}`}
                  onClick={() => selectVariant(i)}
                  onMouseEnter={() => selectVariant(i)}
                  className={`h-3.5 w-3.5 rounded-full border transition-transform duration-200 ${
                    active === i
                      ? "scale-125 border-white ring-1 ring-white"
                      : "border-white/40 hover:scale-110"
                  }`}
                  style={{ backgroundColor: v.color }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-baseline justify-between gap-3 px-0.5">
        <h4 className="truncate text-[13px] font-semibold text-[#161616] transition-colors group-hover:text-[#f0514e]">
          {item.name}
        </h4>
        <span className="shrink-0 text-[13px] font-bold text-[#161616]">
          {item.sale && (
            <del className="mr-1.5 text-[12px] font-medium text-gray-400">{item.sale}</del>
          )}
          {current.price}
        </span>
      </div>
    </motion.article>
  );
};

const ShevifyGoods = () => {
  const { session, hasActiveSubscription } = useAuth();
  const isMember = hasActiveSubscription;

  return (
    <section
      id="shevify-goods"
      className="relative overflow-hidden bg-[#f2f3f5] py-16 font-sans md:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 top-0 h-[420px] w-[420px] rounded-full bg-[#f0514e]/5 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 bottom-0 h-[380px] w-[380px] rounded-full bg-[#f0514e]/5 blur-[120px]"
      />

      {/* HERO — split light/dark banner, full-bleed */}
      <div
        className="relative w-full overflow-hidden"
        style={{ background: "linear-gradient(to right, #f2f3f5 65%, #0b0c10 65%)" }}
      >
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease }}
          className="relative z-[2] mx-auto flex w-full max-w-[1440px] flex-col items-center px-6 py-16 md:py-20 lg:flex-row lg:py-24"
        >
            {/* Left typography */}
            <div className="flex flex-1 flex-col items-center pb-12 text-center lg:items-start lg:pb-0 lg:pr-10 lg:text-left">
              <span
                className={`mb-4 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[10px] font-bold uppercase tracking-[2px] ${
                  isMember ? "bg-[#ef4444] text-white" : "bg-[#0b0c10]/5 text-[#0b0c10]/70"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${isMember ? "bg-white" : "bg-[#ef4444]"}`}
                />
                {isMember ? "Members ship free" : "Member perks"}
              </span>
              <h2
                className="text-[2.6rem] uppercase leading-[1.05] tracking-[-0.5px] text-[#0b0c10] md:text-[3.2rem] lg:text-[4rem]"
                style={{ fontFamily: DISPLAY_FONT }}
              >
                The on-set
                <br />
                collection
              </h2>
              <p className="mb-10 max-w-[580px] text-[1rem] font-bold leading-[1.6] text-[#111]">
                Cut for the crew, worn on the job. Official Shevify goods — hoodies, tees, caps and
                cups — shipped to your door, free for members.
              </p>
              <div className="flex flex-wrap justify-center gap-4 lg:justify-start">
                <Link
                  to="/pricing"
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
                <div className="relative flex h-[420px] items-center justify-center bg-[#0b0c10] shadow-[0_20px_40px_rgba(0,0,0,0.4)] sm:h-[450px]">
                  <motion.img
                    src="/sweat.png"
                    alt="Shevify Hoodie"
                    loading="lazy"
                    initial={{ opacity: 0, y: 30, rotate: -3 }}
                    whileInView={{ opacity: 1, y: 0, rotate: -2 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, delay: 0.15, ease }}
                    className="h-full w-auto object-contain p-10"
                  />
                </div>
                {/* Red top-left bracket */}
                <span
                  aria-hidden="true"
                  className="absolute -left-5 -top-5 h-[30px] w-[30px] border-l-4 border-t-4 border-[#ef4444]"
                />
                {/* White bottom-right bracket */}
                <span
                  aria-hidden="true"
                  className="absolute -bottom-5 -right-5 h-[30px] w-[30px] border-b-4 border-r-4 border-white"
                />
              </div>
            </div>
          </motion.div>
      </div>

      <div className="relative mx-auto w-full max-w-[1240px] px-4 md:px-6">
        {/* MARQUEE TICKER */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mt-10 overflow-hidden rounded-xl bg-[#f0514e] py-2.5"
        >
          <div className="marquee-track trusted-marquee-track">
            {[0, 1].map((copy) => (
              <span
                key={copy}
                className="flex shrink-0 items-center whitespace-nowrap text-[11px] font-bold uppercase tracking-[2px] text-white"
              >
                {marqueeItems.map((item) => (
                  <span key={item} className="flex items-center">
                    <span className="px-5">{item}</span>
                    <span className="text-[0.7em]">✦</span>
                  </span>
                ))}
              </span>
            ))}
          </div>
        </motion.div>

        {/* THE GOODS — featured grid with variant swatches */}
        <div className="mt-14 md:mt-20">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mb-7 flex flex-wrap items-baseline justify-between gap-3"
          >
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[2.5px] text-gray-500">
                The Goods
              </p>
              <h3 className="mt-3 text-2xl font-bold tracking-tight text-[#161616] md:text-3xl">
                Featured drops
              </h3>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-[2px] text-gray-400">
              ( hover a swatch to switch )
            </span>
          </motion.div>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-5">
            {goods.map((item, index) => (
              <ProductCard key={item.id} item={item} index={index} />
            ))}

            <motion.article
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.55, delay: goods.length * 0.06, ease }}
              whileHover={{ y: -6 }}
            >
              <Link
                to="/pricing"
                className="group flex h-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-200 bg-white p-6 text-center transition-colors hover:border-[#f0514e]/50"
                style={{ aspectRatio: "4/5" }}
              >
                <span className="text-[13px] font-bold text-[#161616]">More drops</span>
                <span className="mt-1.5 text-[10px] font-bold uppercase tracking-[2px] text-gray-400">
                  Members see first
                </span>
                <span className="mt-4 flex h-9 w-9 items-center justify-center rounded-full bg-[#f0514e] text-white transition-transform duration-300 group-hover:-rotate-45">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
            </motion.article>
          </div>
        </div>

        {/* SPLIT PROMO — headwear story */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7, ease }}
          className="mt-14 grid gap-4 md:mt-20 lg:grid-cols-2"
        >
          <div className="relative overflow-hidden rounded-2xl bg-[#080808] px-7 py-10 text-white sm:px-10">
            <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-[#f0514e]/15 blur-[110px]" />
            <motion.img
              src="/cap.png"
              alt="Shevify Cap"
              loading="lazy"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.15, ease }}
              className="pointer-events-none absolute -bottom-6 -right-8 z-0 w-52 rotate-[-12deg] opacity-90 drop-shadow-[0_20px_40px_rgba(0,0,0,0.45)] sm:w-60"
            />
            <div className="relative z-10">
              <p className="text-[10px] font-bold uppercase tracking-[2.5px] text-gray-500">
                New Drop
              </p>
              <h3 className="mt-4 text-3xl font-bold uppercase tracking-tight text-white md:text-4xl">
                Headwear
              </h3>
              <p className="mt-3 max-w-[26ch] text-[14px] leading-relaxed text-gray-400">
                Low-profile caps, built for a full day on set. Members ship free.
              </p>
              <Link
                to="/pricing"
                className="group relative mt-7 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[2px] text-white"
              >
                Shop headwear
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                <span className="absolute -bottom-1.5 left-0 h-px w-full origin-left scale-x-0 bg-[#f0514e] transition-transform duration-500 group-hover:scale-x-100" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 md:gap-5">
            <ProductCard item={goods[5]} index={0} />
            <ProductCard item={goods[6]} index={1} />
          </div>
        </motion.div>

        {/* MEMBERSHIP — dark campaign panel */}
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7, ease }}
          className="mt-16 md:mt-24"
        >
          <div className="relative overflow-hidden rounded-2xl bg-[#080808] px-6 py-12 text-white sm:px-10 md:px-14 md:py-16">
            <div className="pointer-events-none absolute -right-32 -top-40 h-96 w-96 rounded-full bg-[#f0514e]/15 blur-[120px]" />
            <div className="pointer-events-none absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-[#f0514e]/10 blur-[120px]" />

            <div className="relative z-10 grid gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
              <div className="flex flex-col justify-center">
                <motion.p
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5 }}
                  className="mb-4 text-[10px] font-bold uppercase tracking-[2.5px] text-gray-500"
                >
                  Membership · {isMember ? "Active" : "Free shipping"}
                </motion.p>

                <h3 className="text-3xl leading-[1.15] tracking-tight text-white md:text-4xl lg:text-[44px]">
                  {isMember ? (
                    <>
                      <span className="font-light">Welcome back, </span>
                      <span className="font-bold text-[#f0514e]">member.</span>
                    </>
                  ) : (
                    <>
                      <span className="font-light">Free shipping, </span>
                      <span className="font-bold text-[#f0514e]">no catch.</span>
                    </>
                  )}
                </h3>

                <p className="mt-6 max-w-md text-[15px] leading-relaxed text-gray-400">
                  {isMember
                    ? "Your subscription already covers it — free shipping is unlocked on every Shevify order. Enjoy the drops, on us."
                    : "Become a member and the shipping is on us — every order, every drop. Early access to drops and priority dispatch included."}
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  {isMember ? (
                    <Link
                      to="/pricing"
                      className="group inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-medium text-[#161616] transition hover:bg-gray-200"
                    >
                      Manage Membership
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                  ) : (
                    <>
                      <Link
                        to="/pricing"
                        className="group inline-flex items-center gap-2 rounded-full bg-[#f0514e] px-7 py-3.5 text-sm font-medium text-white shadow-lg shadow-[#f0514e]/30 transition hover:opacity-90"
                      >
                        Become a Member
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </Link>
                      {session && (
                        <span className="text-[10px] font-bold uppercase tracking-[2px] text-gray-500">
                          ( signed in )
                        </span>
                      )}
                    </>
                  )}
                </div>
              </div>

              <div className="flex flex-col justify-center">
                {[
                  { title: "Free shipping", detail: "Every order, every drop", active: isMember },
                  { title: "Member drops", detail: "First access before anyone", active: isMember },
                  { title: "Priority dispatch", detail: "Straight to the front", active: isMember },
                ].map((perk, index) => (
                  <motion.div
                    key={perk.title}
                    initial={{ opacity: 0, x: 16 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.45, delay: 0.1 + index * 0.1 }}
                    className="flex items-center justify-between gap-4 border-b border-white/10 py-5 first:border-t"
                  >
                    <div>
                      <p className="text-[15px] font-semibold text-white">{perk.title}</p>
                      <p className="mt-0.5 text-[12px] text-gray-400">{perk.detail}</p>
                    </div>
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[12px] font-bold ${
                        isMember
                          ? "bg-[#f0514e] text-white"
                          : "border border-white/25 text-white/40"
                      }`}
                    >
                      {isMember ? "✓" : "+"}
                    </span>
                  </motion.div>
                ))}

                <motion.p
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, delay: 0.4 }}
                  className="pt-6 text-[10px] font-bold uppercase tracking-[2px] text-gray-500"
                >
                  {isMember
                    ? "( free shipping applies at checkout — automatically )"
                    : "( plans start at $649/mo )"}
                </motion.p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default ShevifyGoods;
