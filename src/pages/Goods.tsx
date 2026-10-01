import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Check,
  ChevronDown,
  CreditCard,
  Crown,
  Heart,
  Loader2,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Star,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import BackToHome from "@/components/BackToHome";
import Footer from "@/components/Footer";
import { useAuth } from "@/context/AuthContext";
import { createPaystackReference, getPaystackPublicKey, openPaystackCheckout } from "@/lib/paystack";
import { supabase } from "@/lib/supabase";
import { PAYSTACK_CHARGE_CURRENCY, toPaystackChargeAmount } from "@/lib/subscriptionPlans";

const ONYX = "#1c1c1e";
const BONE = "#ece4d6";
const CERAMIC = "#f2f2f2";
const EMBER = "#f0514e";

type GoodsColorway = {
  id: string;
  name: string;
  hex: string;
  image: string;
  price: string;
};

type GoodsItem = {
  id: string;
  name: string;
  category: GoodsCategory;
  sale: string;
  tag?: string;
  blurb: string;
  details: string[];
  sizes: string[];
  sizeLabel?: string;
  rating: number;
  reviews: number;
  sold: number;
  stock: number;
  colorways: GoodsColorway[];
};

type GoodsCategory = "Sets" | "Hoodies" | "Outerwear" | "Headwear" | "Drinkware";

const CATEGORIES: GoodsCategory[] = ["Sets", "Hoodies", "Headwear", "Drinkware"];

const goods: GoodsItem[] = [
  {
    id: "hoodie",
    name: "Shevify Heavyweight Hoodie",
    category: "Hoodies",
    sale: "$95.00",
    tag: "best seller",
    blurb:
      "Heavyweight brushed-back fleece with a double-layer hood — the one piece that survives a fourteen hour edit day.",
    details: [
      "420gsm brushed-back cotton fleece",
      "Double-layer hood with matte-tipped drawcords",
      "Kangaroo pocket with hidden phone sleeve",
      "Embroidered chest mark, ribbed hem and cuffs",
    ],
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    rating: 4.8,
    reviews: 214,
    sold: 1284,
    stock: 42,
    colorways: [
      { id: "onyx", name: "Onyx", hex: ONYX, image: "/goods/hoodie.jpg", price: "$75.00" },
      { id: "bone", name: "Bone", hex: BONE, image: "/goods/hoodie.jpg", price: "$75.00" },
      { id: "ember", name: "Ember", hex: EMBER, image: "/goods/hoodie.jpg", price: "$78.00" },
    ],
  },
  {
    id: "twopiece",
    name: "Shevify Two-Piece Set",
    category: "Sets",
    sale: "$140.00",
    tag: "limited run",
    blurb:
      "Matching hoodie and jogger in heavyweight fleece — the full kit for a fourteen hour day, cut to match so nothing clashes on camera.",
    details: [
      "Hoodie in 420gsm brushed-back cotton fleece",
      "Tapered jogger with ribbed cuff and waistband",
      "Side-seam pockets on both pieces",
      "Embroidered chest mark, matte-tipped drawcords",
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
    rating: 4.9,
    reviews: 94,
    sold: 486,
    stock: 11,
    colorways: [
      { id: "bone", name: "Bone", hex: CERAMIC, image: "/twopiece.png", price: "$110.00" },
    ],
  },
  {
    id: "mug",
    name: "Shevify Stoneware Mug 11oz",
    category: "Drinkware",
    sale: "$30.00",
    blurb:
      "Eleven ounce stoneware mug with a matte handle and base. Dishwasher safe, so it survives the studio sink.",
    details: [
      "11oz stoneware body",
      "Matte handle and footed base",
      "Dishwasher and microwave safe",
    ],
    sizes: ["One Size"],
    rating: 4.7,
    reviews: 156,
    sold: 2410,
    stock: 120,
    colorways: [
      { id: "bone", name: "Bone", hex: CERAMIC, image: "/cup.png", price: "$25.00" },
    ],
  },
  {
    id: "tumbler",
    name: "Shevify Vacuum Tumbler",
    category: "Drinkware",
    sale: "$35.00",
    tag: "limited",
    blurb:
      "Vacuum-insulated steel tumbler with a carry loop — twenty hours cold, and it fits under a camera rig.",
    details: [
      "Double-wall vacuum insulation",
      "Leak-resistant lid with carry loop",
      "Powder-coated steel, laser-etched mark",
    ],
    sizes: ["One Size"],
    rating: 4.5,
    reviews: 93,
    sold: 876,
    stock: 65,
    colorways: [
      { id: "onyx", name: "Onyx", hex: ONYX, image: "/cup2.png", price: "$28.00" },
      { id: "ember", name: "Ember", hex: EMBER, image: "/cup2.png", price: "$28.00" },
    ],
  },
  {
    id: "cap",
    name: "Shevify Structured Cap",
    category: "Headwear",
    sale: "$45.00",
    blurb:
      "Structured six-panel cap with a pre-curved brim and a woven strap closure. Holds its shape all day.",
    details: [
      "Structured mid-crown, pre-curved brim",
      "Woven strap closure with metal buckle",
      "Embroidered front mark, stitched rear vent",
    ],
    sizes: ["One Size"],
    rating: 4.6,
    reviews: 121,
    sold: 1502,
    stock: 88,
    colorways: [
      { id: "bone", name: "Bone", hex: CERAMIC, image: "/cap1.png", price: "$35.00" },
    ],
  },
  {
    id: "dadcap",
    name: "Shevify Unstructured Beanie",
    category: "Headwear",
    sale: "$40.00",
    blurb:
      "Unstructured rib-knit beanie with a soft low-profile cuff — the off-duty version of the same mark.",
    details: [
      "Rib-knit merino blend with a folded cuff",
      "Unstructured low-profile fit",
      "Embroidered shevify mark",
    ],
    sizes: ["One Size"],
    rating: 4.4,
    reviews: 74,
    sold: 640,
    stock: 53,
    colorways: [
      { id: "bone", name: "Bone", hex: CERAMIC, image: "/cape.png", price: "$32.00" },
    ],
  },
];

const ease = [0.22, 1, 0.36, 1] as const;

const priceToNumber = (value: string) => parseFloat(value.replace(/[^0-9.]/g, "")) || 0;

const lowestPrice = (item: GoodsItem) => Math.min(...item.colorways.map((c) => priceToNumber(c.price)));

const discountPercent = (item: GoodsItem) => {
  const was = priceToNumber(item.sale);
  const now = lowestPrice(item);
  if (was <= 0 || now >= was) return 0;
  return Math.round(((was - now) / was) * 100);
};

const compactNumber = (value: number) =>
  value >= 1000 ? `${(value / 1000).toFixed(value >= 10000 ? 0 : 1)}k` : `${value}`;

type CartItem = {
  id: string;
  productId: string;
  productName: string;
  colorwayId: string;
  colorName: string;
  hex: string;
  size: string;
  image: string;
  unitPrice: string;
  quantity: number;
};

type SortKey = "featured" | "price-asc" | "price-desc" | "discount" | "rating";

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "featured", label: "Featured" },
  { key: "price-asc", label: "Price: low to high" },
  { key: "price-desc", label: "Price: high to low" },
  { key: "discount", label: "Biggest discount" },
  { key: "rating", label: "Top rated" },
];

const Stars = ({ value, className = "h-3 w-3" }: { value: number; className?: string }) => {
  const full = Math.round(value);
  return (
    <span className="flex items-center gap-px" aria-label={`Rated ${value} out of 5`}>
      {[0, 1, 2, 3, 4].map((i) => (
        <Star
          key={i}
          className={className}
          fill={i < full ? "#f8a51b" : "none"}
          color={i < full ? "#f8a51b" : "#d4d4d4"}
          strokeWidth={1.5}
        />
      ))}
    </span>
  );
};

type ProductCardProps = {
  item: GoodsItem;
  index: number;
  isMember: boolean;
  onSelect: (item: GoodsItem) => void;
};

const ProductCard = ({ item, index, isMember, onSelect }: ProductCardProps) => {
  const [active, setActive] = useState(0);
  const [liked, setLiked] = useState(false);
  const current = item.colorways[active];
  const hoverColorway = item.colorways[1];
  const off = discountPercent(item);
  const lowStock = item.stock <= 15;

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.45, delay: Math.min(index, 6) * 0.05, ease }}
      className="group relative flex flex-col border border-[#e6e6e6] bg-white transition-colors hover:border-[#f5661a]"
    >
      {/* image */}
      <button
        type="button"
        onClick={() => onSelect(item)}
        onMouseEnter={() => setActive(1 % item.colorways.length)}
        onMouseLeave={() => setActive(0)}
        aria-label={`Choose options for ${item.name}`}
        className="relative block w-full overflow-hidden bg-[#fafafa]"
      >
        <div className="aspect-[4/5] w-full">
          <motion.img
            key={current.image}
            src={current.image}
            alt={item.name}
            loading="lazy"
            draggable={false}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0 h-full w-full object-contain p-4"
          />
          {hoverColorway && (
            <img
              src={hoverColorway.image}
              alt=""
              loading="lazy"
              draggable={false}
              className="absolute inset-0 h-full w-full object-contain p-4 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            />
          )}
        </div>

        {off > 0 && (
          <span className="absolute left-0 top-3 bg-[#f5661a] px-2 py-1 text-[11px] font-bold text-white">
            -{off}%
          </span>
        )}
      </button>

      {/* wishlist */}
      <button
        type="button"
        onClick={() => setLiked((v) => !v)}
        aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
        className="absolute right-0 top-3 flex h-8 w-8 items-center justify-center bg-white/90 text-[#9a9a9a] transition-colors hover:text-[#f5661a]"
      >
        <Heart className="h-4 w-4" fill={liked ? "#f5661a" : "none"} color={liked ? "#f5661a" : "currentColor"} />
      </button>

      {/* body */}
      <div className="flex flex-1 flex-col px-2.5 pb-2.5 pt-2">
        {item.tag && (
          <span className="mb-1 w-fit bg-[#fff1e6] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-[#d94f08]">
            {item.tag}
          </span>
        )}

        <button
          type="button"
          onClick={() => onSelect(item)}
          className="line-clamp-2 text-left text-[12px] font-medium leading-snug text-[#161616] transition-colors hover:text-[#f5661a]"
        >
          {item.name}
        </button>

        <div className="mt-1 flex items-center gap-1">
          <Stars value={item.rating} className="h-2.5 w-2.5" />
          <span className="text-[10px] font-semibold text-[#161616]">{item.rating.toFixed(1)}</span>
          <span className="text-[10px] text-[#9a9a9a]">({compactNumber(item.reviews)})</span>
        </div>

        <div className="mt-1.5 flex items-baseline gap-1.5">
          <span className="text-[15px] font-bold leading-none text-[#f5661a]">{current.price}</span>
          <del className="text-[11px] text-[#9a9a9a]">{item.sale}</del>
        </div>

        {isMember ? (
          <p className="mt-1 flex items-center gap-1 text-[10px] font-semibold text-[#0a8f3c]">
            <Truck className="h-2.5 w-2.5" />
            Free member delivery
          </p>
        ) : (
          <p className="mt-1 flex items-center gap-1 text-[10px] text-[#666]">
            <Truck className="h-2.5 w-2.5" />
            Delivery in 3–5 days
          </p>
        )}

        <p className="text-[10px] text-[#9a9a9a]">
          {compactNumber(item.sold)}+ sold
          {lowStock && <span className="ml-1 font-semibold text-[#f5661a]">Only {item.stock} left</span>}
        </p>

        {/* colourways */}
        <div className="mt-1.5 flex items-center gap-1">
          {item.colorways.map((c, i) => (
            <button
              key={c.id}
              type="button"
              aria-label={`${item.name} in ${c.name}`}
              aria-pressed={active === i}
              onClick={() => setActive(i)}
              className={`h-3 w-3 rounded-full border transition-transform duration-150 ${
                active === i
                  ? "scale-110 border-[#161616] ring-1 ring-[#161616]/25"
                  : "border-black/15 hover:scale-105"
              }`}
              style={{ backgroundColor: c.hex }}
            />
          ))}
<span className="ml-auto text-[9px] uppercase tracking-wide text-[#9a9a9a]">{current.name}</span>
        </div>

        <div className="mt-auto flex gap-1 pt-2">
          <button
            type="button"
            onClick={() => onSelect(item)}
            className="flex-1 bg-[#f5661a] py-1.5 text-[10px] font-bold uppercase tracking-wide text-white transition-colors hover:bg-[#d94f08]"
          >
            Add to cart
          </button>
          <button
            type="button"
            onClick={() => onSelect(item)}
            aria-label={`View details for ${item.name}`}
            className="flex w-8 items-center justify-center border border-[#e6e6e6] text-[#161616] transition-colors hover:border-[#f5661a] hover:text-[#f5661a]"
          >
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </motion.article>
  );
};

type ProductDetailModalProps = {
  item: GoodsItem;
  isMember: boolean;
  onClose: () => void;
  onAdd: (item: GoodsItem, colorway: GoodsColorway, size: string, quantity: number) => void;
};

const ProductDetailModal = ({ item, isMember, onClose, onAdd }: ProductDetailModalProps) => {
  const [colorIndex, setColorIndex] = useState(0);
  const [size, setSize] = useState(item.sizes[0]);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const colorway = item.colorways[colorIndex];
  const sizeLabel = item.sizeLabel ?? "Size";
  const was = priceToNumber(item.sale);
  const now = priceToNumber(colorway.price);
  const saved = Math.max(0, was - now);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-[110] flex items-end justify-center bg-black/60 sm:items-center sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${item.name} options`}
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease }}
        onClick={(event) => event.stopPropagation()}
        className="relative max-h-[92dvh] w-full max-w-4xl overflow-y-auto bg-white shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-0 top-0 z-20 flex h-10 w-10 items-center justify-center bg-white/90 text-[#161616] transition-colors hover:bg-[#f2f2f2]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="grid sm:grid-cols-2">
          {/* Product image */}
          <div className="relative border-b border-[#e6e6e6] bg-[#fafafa] p-6 sm:border-b-0 sm:border-r sm:p-10">
            <div className="relative aspect-square w-full">
              <motion.img
                key={colorway.image}
                src={colorway.image}
                alt={`${item.name} in ${colorway.name}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.25 }}
                className="absolute inset-0 h-full w-full object-contain"
              />
            </div>
            {discountPercent(item) > 0 && (
              <span className="absolute left-0 top-3 bg-[#f5661a] px-2.5 py-1 text-[11px] font-bold text-white">
                -{discountPercent(item)}%
              </span>
            )}
            {item.tag && (
              <span className="absolute left-3 top-12 bg-white px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-[#161616]">
                {item.tag}
              </span>
            )}
          </div>

          {/* Options */}
          <div className="flex flex-col p-6 sm:p-8">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#9a9a9a]">
              {item.category}
            </p>
            <h3 className="mt-1.5 text-xl font-bold leading-snug text-[#161616]">{item.name}</h3>

            <div className="mt-2 flex items-center gap-2">
              <Stars value={item.rating} className="h-3.5 w-3.5" />
              <span className="text-[12px] font-semibold text-[#161616]">{item.rating.toFixed(1)}</span>
              <span className="text-[12px] text-[#9a9a9a]">{compactNumber(item.reviews)} ratings</span>
            </div>

            <div className="mt-3 flex flex-wrap items-baseline gap-2.5">
              <span className="text-2xl font-bold tracking-tight text-[#f5661a]">{colorway.price}</span>
              <del className="text-sm text-[#9a9a9a]">{item.sale}</del>
              {saved > 0 && (
                <span className="bg-[#fff1e6] px-1.5 py-0.5 text-[11px] font-bold text-[#d94f08]">
                  Save ${saved.toFixed(2)}
                </span>
              )}
            </div>

            <p className="mt-3 text-[13px] leading-relaxed text-[#555]">{item.blurb}</p>

            {/* Colour */}
            <div className="mt-6">
              <div className="flex items-baseline justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wide text-[#161616]">Colour</span>
                <span className="text-[12px] text-[#9a9a9a]">{colorway.name}</span>
              </div>
              <div className="mt-2.5 flex items-center gap-2">
                {item.colorways.map((c, i) => (
                  <button
                    key={c.id}
                    type="button"
                    aria-label={c.name}
                    aria-pressed={colorIndex === i}
                    onClick={() => setColorIndex(i)}
                    className={`h-8 w-8 rounded-full border transition-transform duration-150 ${
                      colorIndex === i
                        ? "scale-110 border-[#161616] ring-2 ring-[#f5661a]/30"
                        : "border-black/25 hover:scale-105"
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>
            </div>

            {/* Size / length */}
            <div className="mt-5">
              <div className="flex items-baseline justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wide text-[#161616]">{sizeLabel}</span>
                <span className="text-[12px] text-[#9a9a9a]">{size}</span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {item.sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={size === s}
                    onClick={() => setSize(s)}
                    className={`min-w-[54px] border px-4 py-2 text-[12px] font-semibold transition-colors ${
                      size === s
                        ? "border-[#f5661a] bg-[#f5661a] text-white"
                        : "border-[#e6e6e6] text-[#161616] hover:border-[#f5661a]"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity */}
            <div className="mt-5 flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wide text-[#161616]">Quantity</span>
              <div className="flex items-center border border-[#e6e6e6]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                  className="flex h-9 w-9 items-center justify-center text-[#161616] transition-colors hover:bg-[#fafafa] disabled:opacity-30"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-[2rem] text-center text-[13px] font-bold text-[#161616]">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="flex h-9 w-9 items-center justify-center text-[#161616] transition-colors hover:bg-[#fafafa]"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Details */}
            <ul className="mt-6 space-y-2 border-t border-[#e6e6e6] pt-4">
              {item.details.map((detail) => (
                <li key={detail} className="flex items-start gap-2 text-[12px] leading-relaxed text-[#555]">
                  <Check className="mt-0.5 h-3 w-3 shrink-0 text-[#f5661a]" strokeWidth={3} />
                  {detail}
                </li>
              ))}
            </ul>

            <div className="mt-5 flex items-center gap-4 text-[11px] text-[#666]">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-[#0a8f3c]" />
                Authenticity guaranteed
              </span>
              <span className="flex items-center gap-1.5">
                <Truck className="h-3.5 w-3.5 text-[#f5661a]" />
                {isMember ? "Free delivery" : "Ships in 24h"}
              </span>
            </div>

            <button
              type="button"
              onClick={() => onAdd(item, colorway, size, quantity)}
              className="mt-5 w-full bg-[#f5661a] py-3.5 text-[13px] font-bold uppercase tracking-wide text-white transition-colors hover:bg-[#d94f08]"
            >
              Add to cart
            </button>
            <p className="mt-2.5 text-center text-[11px] text-[#9a9a9a]">
              {isMember
                ? "Free shipping applied — you are a member."
                : "Join Shevify membership for free shipping on every drop."}
            </p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

type FiltersProps = {
  category: GoodsCategory | "All";
  onCategory: (value: GoodsCategory | "All") => void;
  maxPrice: number;
  onMaxPrice: (value: number) => void;
  inStockOnly: boolean;
  onInStockOnly: (value: boolean) => void;
  resultCount: number;
};

const PRICE_CAP = 160;

const FilterBlock = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="px-4 py-4">
    <h4 className="mb-3 text-[12px] font-bold uppercase tracking-wide text-[#161616]">{title}</h4>
    {children}
  </div>
);

const Filters = ({
  category,
  onCategory,
  maxPrice,
  onMaxPrice,
  inStockOnly,
  onInStockOnly,
  resultCount,
}: FiltersProps) => (
  <div className="bg-[#ebedf0]">
    <div className="flex items-center justify-between bg-[#dfe3e8] px-4 py-3">
      <h3 className="text-[13px] font-bold uppercase tracking-wide text-[#161616]">Filters</h3>
      <button
        type="button"
        onClick={() => {
          onCategory("All");
          onMaxPrice(PRICE_CAP);
          onInStockOnly(false);
        }}
        className="text-[11px] font-semibold text-[#f5661a] hover:underline"
      >
        Clear all
      </button>
    </div>

    <FilterBlock title="Category">
      <ul className="space-y-2">
        {(["All", ...CATEGORIES] as const).map((value) => {
          const checked = category === value;
          return (
            <li key={value}>
              <button
                type="button"
                onClick={() => onCategory(value)}
                className={`flex w-full items-center justify-between text-left text-[13px] transition-colors ${
                  checked ? "font-bold text-[#f5661a]" : "text-[#333] hover:text-[#f5661a]"
                }`}
              >
                <span className="flex items-center gap-2">
                  <span
                    className={`flex h-3.5 w-3.5 items-center justify-center border ${
                      checked ? "border-[#f5661a] bg-[#f5661a]" : "border-[#c9c9c9]"
                    }`}
                  >
                    {checked && <Check className="h-2.5 w-2.5 text-white" strokeWidth={4} />}
                  </span>
                  {value === "All" ? "All Categories" : value}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </FilterBlock>

    <FilterBlock title="Max price">
      <input
        type="range"
        min={25}
        max={PRICE_CAP}
        step={5}
        value={maxPrice}
        onChange={(e) => onMaxPrice(Number(e.target.value))}
        aria-label="Maximum price"
        className="w-full accent-[#f5661a]"
      />
      <div className="mt-2 flex items-center justify-between text-[12px]">
        <span className="text-[#9a9a9a]">$25</span>
        <span className="font-bold text-[#f5661a]">Up to ${maxPrice}.00</span>
      </div>
    </FilterBlock>

    <FilterBlock title="Availability">
      <button
        type="button"
        onClick={() => onInStockOnly(!inStockOnly)}
        className={`flex w-full items-center gap-2 text-left text-[13px] transition-colors ${
          inStockOnly ? "font-bold text-[#f5661a]" : "text-[#333] hover:text-[#f5661a]"
        }`}
      >
        <span
          className={`flex h-3.5 w-3.5 items-center justify-center border ${
            inStockOnly ? "border-[#f5661a] bg-[#f5661a]" : "border-[#c9c9c9]"
          }`}
        >
          {inStockOnly && <Check className="h-2.5 w-2.5 text-white" strokeWidth={4} />}
        </span>
        In stock only
      </button>
    </FilterBlock>

    <div className="px-4 pb-5 pt-4">
      <p className="text-[12px] text-[#666]">
        Showing <span className="font-bold text-[#161616]">{resultCount}</span> of {goods.length} products
      </p>
    </div>
  </div>
);

const GoodsPage = () => {
  const { session, hasActiveSubscription } = useAuth();
  const isMember = hasActiveSubscription;
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showCartReview, setShowCartReview] = useState(false);
  const [showEmailPopup, setShowEmailPopup] = useState(false);
  const [checkoutEmail, setCheckoutEmail] = useState("");
  const [proceedToPaystack, setProceedToPaystack] = useState<((email: string) => void) | null>(null);
  const [selected, setSelected] = useState<GoodsItem | null>(null);

  const [category, setCategory] = useState<GoodsCategory | "All">("All");
  const [maxPrice, setMaxPrice] = useState(PRICE_CAP);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState<SortKey>("featured");
  const [mobileFilters, setMobileFilters] = useState(false);

  const visibleGoods = useMemo(() => {
    const filtered = goods.filter((item) => {
      if (category !== "All" && item.category !== category) return false;
      if (lowestPrice(item) > maxPrice) return false;
      if (inStockOnly && item.stock <= 0) return false;
      return true;
    });

    const sorted = [...filtered];
    switch (sort) {
      case "price-asc":
        sorted.sort((a, b) => lowestPrice(a) - lowestPrice(b));
        break;
      case "price-desc":
        sorted.sort((a, b) => lowestPrice(b) - lowestPrice(a));
        break;
      case "discount":
        sorted.sort((a, b) => discountPercent(b) - discountPercent(a));
        break;
      case "rating":
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      default:
        break;
    }
    return sorted;
  }, [category, maxPrice, inStockOnly, sort]);

  const handleAddToCart = (
    item: GoodsItem,
    colorway: GoodsColorway,
    size: string,
    quantity: number,
  ) => {
    setCartItems((prev) => {
      const existing = prev.find(
        (ci) => ci.productId === item.id && ci.colorwayId === colorway.id && ci.size === size,
      );
      if (existing) {
        return prev.map((ci) =>
          ci.id === existing.id ? { ...ci, quantity: ci.quantity + quantity } : ci,
        );
      }
      return [
        ...prev,
        {
          id: `${item.id}-${colorway.id}-${size}`,
          productId: item.id,
          productName: item.name,
          colorwayId: colorway.id,
          colorName: colorway.name,
          hex: colorway.hex,
          size,
          image: colorway.image,
          unitPrice: colorway.price,
          quantity,
        },
      ];
    });
    setSelected(null);
  };

  const updateQuantity = (id: string, delta: number) => {
    setCartItems((prev) =>
      prev.map((ci) => (ci.id === id ? { ...ci, quantity: Math.max(1, ci.quantity + delta) } : ci)),
    );
  };

  const removeFromCart = (id: string) => {
    setCartItems((prev) => prev.filter((ci) => ci.id !== id));
  };

  const totalPrice = cartItems.reduce((sum, ci) => sum + priceToNumber(ci.unitPrice) * ci.quantity, 0);

  const totalItems = cartItems.reduce((sum, ci) => sum + ci.quantity, 0);

  const handleCheckout = async (emailOverride?: string) => {
    if (cartItems.length === 0) return;

    const email = emailOverride ?? session?.user?.email ?? "";
    if (!email) {
      setProceedToPaystack(() => handleCheckout);
      setCheckoutEmail("");
      setShowEmailPopup(true);
      return;
    }

    if (!email.includes("@")) {
      alert("Please enter a valid email address.");
      return;
    }

    // Prices are in USD; Paystack charges (and we record) the converted amount.
    const currency = PAYSTACK_CHARGE_CURRENCY;
    const usdAmountCents = Math.round(totalPrice * 100);
    const amountInCents = toPaystackChargeAmount(usdAmountCents);
    const reference = createPaystackReference("shevify", "cart", Date.now());

    setIsProcessing(true);
    try {
      await openPaystackCheckout({
        publicKey: getPaystackPublicKey(),
        email,
        amount: amountInCents,
        currency,
        reference,
        metadata: {
          checkout_mode: "cart",
          usd_amount_cents: usdAmountCents,
          cart_items: cartItems.map((ci) => ({
            product_id: ci.productId,
            product_name: ci.productName,
            variant_color: ci.colorName,
            size: ci.size,
            quantity: ci.quantity,
            unit_price: ci.unitPrice,
          })),
          total_items: totalItems,
          is_member: isMember,
          client_id: session?.user?.id ?? null,
        },
        onSuccess: async (paymentReference) => {
          if (supabase) {
            const { error: paymentError } = await supabase
              .from("goods_payments")
              .insert({
                client_id: session?.user?.id ?? null,
                product_id: cartItems.map((ci) => ci.productId).join(","),
                product_name: `${cartItems.map((ci) => ci.productName).join(", ")} (x${totalItems})`,
                variant_color: cartItems.map((ci) => `${ci.colorName} / ${ci.size}`).join(","),
                amount_cents: amountInCents,
                currency,
                status: "paid",
                provider: "paystack",
                provider_reference: paymentReference,
                note: `Cart checkout: ${totalItems} item(s)`,
                paid_at: new Date().toISOString(),
              });

            if (paymentError && paymentError.code !== "23503") {
              console.error("Goods payment record error:", paymentError);
            }
          }

          setCartItems([]);
          alert(`Payment completed! Thank you for your purchase of ${totalItems} item(s).`);
        },
        onClose: () => {
          console.log("Paystack checkout closed by user");
        },
      });
    } catch (err) {
      console.error("Paystack error:", err);
      alert(err instanceof Error ? err.message : "Unable to start Paystack checkout. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const filterProps: FiltersProps = {
    category,
    onCategory: setCategory,
    maxPrice,
    onMaxPrice: setMaxPrice,
    inStockOnly,
    onInStockOnly: setInStockOnly,
    resultCount: visibleGoods.length,
  };

  return (
    <div className="min-h-dvh overflow-x-hidden bg-[#f5f5f5] text-[#161616]">
      <div className="hidden md:block">
        <Navbar />
      </div>
      <BackToHome />

      {/* PROMO STRIP */}
      <div className="bg-[#f5661a] text-white">
        <div className="mx-auto flex max-w-[1240px] items-center justify-center gap-2 px-4 py-2 text-center text-[11px] font-bold uppercase tracking-wide md:text-[12px]">
          <span className="truncate">
            {isMember ? "Members ship free on every drop" : "Flash Sale — up to 25% off + free member delivery"}
          </span>
          <ArrowRight className="h-3.5 w-3.5 shrink-0" />
        </div>
      </div>

      <main className="w-full pb-16 pt-4">
        {/* BREADCRUMB */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[11px] text-[#9a9a9a]">
          <Link to="/" className="transition-colors hover:text-[#f5661a]">
            Home
          </Link>
          <span>/</span>
          <span className="font-semibold text-[#161616]">Shevify Goods</span>
        </nav>

        {/* PAGE HEADER */}
        <div className="mt-4 bg-white px-4 py-5 md:px-6 md:py-6">
          <h1 className="text-xl font-bold uppercase tracking-tight text-[#161616] md:text-3xl">
            Shevify Goods
          </h1>
          <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-[#555]">
            Two-piece sets, hoodies, caps and drinkware from the Shevify store. Official merch only — every
            drop ships in 24 hours, members deliver free.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            {["Official Store", "Fast Delivery", isMember ? "Free Shipping" : "Member Free Shipping", "7-Day Returns"].map(
              (chip) => (
                <span
                  key={chip}
                  className="flex items-center gap-1.5 bg-[#f2f3f5] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#555]"
                >
                  <Check className="h-3 w-3 text-[#f5661a]" strokeWidth={3} />
                  {chip}
                </span>
              ),
            )}
          </div>
        </div>

        {/* CART BAR */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 bg-[#ebedf0] px-4 py-3">
          <p className="text-[13px] text-[#161616]">
            <span className="font-bold">
              {totalItems} item{totalItems !== 1 ? "s" : ""}
            </span>{" "}
            in cart
            {totalItems > 0 && <span className="ml-2 font-bold text-[#f5661a]">${totalPrice.toFixed(2)}</span>}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowCartReview(true)}
              className="relative flex items-center gap-2 bg-white px-4 py-2 text-[12px] font-bold uppercase tracking-wide text-[#f5661a] transition-colors hover:bg-[#fff6f0]"
            >
              <ShoppingCart className="h-4 w-4" />
              Cart
              {totalItems > 0 && (
                <span className="flex h-4 min-w-[16px] items-center justify-center bg-[#f5661a] px-1 text-[10px] text-white">
                  {totalItems}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => void handleCheckout()}
              disabled={cartItems.length === 0 || isProcessing}
              className="flex items-center gap-2 bg-[#f5661a] px-5 py-2 text-[12px] font-bold uppercase tracking-wide text-white transition-colors hover:bg-[#d94f08] disabled:opacity-40"
            >
              {isProcessing ? <Loader2 className="h-4 w-4 animate-spin" /> : <CreditCard className="h-4 w-4" />}
              Checkout
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-[240px_1fr]">
          {/* SIDEBAR FILTERS */}
          <aside className="hidden self-start bg-[#ebedf0] lg:block">
            <div className="sticky top-0">
              <Filters {...filterProps} />
            </div>
          </aside>

          {/* PRODUCTS */}
          <div>
            {/* sort bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-[#ebedf0] px-4 py-3">
              <p className="text-[12px] text-[#555]">
                Showing <span className="font-bold text-[#161616]">{visibleGoods.length}</span> of{" "}
                {goods.length} results
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMobileFilters((v) => !v)}
                  className="flex items-center gap-1.5 bg-white px-3 py-2 text-[12px] font-semibold text-[#161616] lg:hidden"
                >
                  Filters
                  <ChevronDown className={`h-3.5 w-3.5 transition-transform ${mobileFilters ? "rotate-180" : ""}`} />
                </button>

                <label className="flex items-center gap-2 text-[12px] text-[#555]">
                  <span className="hidden sm:inline">Sort by:</span>
                  <span className="relative">
                    <select
                      value={sort}
                      onChange={(e) => setSort(e.target.value as SortKey)}
                      aria-label="Sort products"
                      className="appearance-none bg-white py-2 pl-3 pr-9 text-[12px] font-semibold text-[#161616] outline-none"
                    >
                      {SORT_OPTIONS.map((option) => (
                        <option key={option.key} value={option.key}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9a9a9a]" />
                  </span>
                </label>
              </div>
            </div>

            {mobileFilters && (
              <div className="mt-3 bg-[#ebedf0] lg:hidden">
                <Filters {...filterProps} />
              </div>
            )}

            {visibleGoods.length === 0 ? (
              <div className="mt-3 bg-[#ebedf0] px-6 py-16 text-center">
                <p className="text-[15px] font-bold text-[#161616]">No products match these filters</p>
                <p className="mt-1.5 text-[13px] text-[#666]">Try widening your price range or picking another category.</p>
                <button
                  type="button"
                  onClick={() => {
                    setCategory("All");
                    setMaxPrice(PRICE_CAP);
                    setInStockOnly(false);
                  }}
                  className="mt-5 bg-[#f5661a] px-6 py-2.5 text-[12px] font-bold uppercase tracking-wide text-white transition-colors hover:bg-[#d94f08]"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
                {visibleGoods.map((item, index) => (
                  <ProductCard
                    key={item.id}
                    item={item}
                    index={index}
                    isMember={isMember}
                    onSelect={setSelected}
                  />
                ))}
              </div>
            )}

            {/* TRUST STRIP */}
            <div className="mt-3 grid gap-2 bg-[#ebedf0] p-4 sm:grid-cols-3">
              {[
                {
                  title: "Fast Delivery",
                  detail: "Dispatched within 24 hours",
                  icon: Truck,
                },
                {
                  title: "Secure Payment",
                  detail: "Powered by Paystack",
                  icon: ShieldCheck,
                },
                {
                  title: "Member Perks",
                  detail: "Free shipping + early access",
                  icon: Crown,
                },
              ].map((item) => (
                <div key={item.title} className="flex items-start gap-3 px-1 py-1.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center bg-[#f5661a] text-white">
                    <item.icon className="h-4 w-4" strokeWidth={2} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[12px] font-bold uppercase tracking-wide text-[#161616]">{item.title}</p>
                    <p className="mt-0.5 text-[11px] leading-snug text-[#666]">{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* MEMBERSHIP BANNER */}
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7, ease }}
          className="mx-auto mt-16 w-full max-w-[1240px] px-4 md:mt-24 md:px-6"
        >
          <div className="relative overflow-hidden rounded-2xl bg-[#080808] px-6 py-12 text-white sm:px-10 md:px-14 md:py-16">
            <div className="pointer-events-none absolute -right-32 -top-40 h-96 w-96 rounded-full bg-[#f5661a]/15 blur-[120px]" />
            <div className="pointer-events-none absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-[#f5661a]/10 blur-[120px]" />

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

                <h2 className="text-3xl leading-[1.15] tracking-tight text-white md:text-4xl lg:text-[44px]">
                  {isMember ? (
                    <>
                      <span className="font-light">Welcome back, </span>
                      <span className="font-bold text-[#f5661a]">member.</span>
                    </>
                  ) : (
                    <>
                      <span className="font-light">Free shipping, </span>
                      <span className="font-bold text-[#f5661a]">no catch.</span>
                    </>
                  )}
                </h2>

                <p className="mt-6 max-w-md text-[15px] leading-relaxed text-gray-400">
                  {isMember
                    ? "Your subscription already covers it — free shipping is unlocked on every Shevify order. Enjoy the drops, on us."
                    : "Become a member and the shipping is on us — every order, every drop. Early access to drops and priority dispatch included."}
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <Link
                    to="/pricing"
                    className={`group inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-medium transition ${
                      isMember
                        ? "bg-white text-[#161616] hover:bg-gray-200"
                        : "bg-[#f5661a] text-white shadow-lg shadow-[#f5661a]/30 hover:opacity-90"
                    }`}
                  >
                    {isMember ? "Manage Membership" : "Become a Member"}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </div>

              <div className="flex flex-col justify-center">
                {[
                  { title: "Free shipping", detail: "Every order, every drop" },
                  { title: "Member drops", detail: "First access before anyone" },
                  { title: "Priority dispatch", detail: "Straight to the front" },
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
                        isMember ? "bg-[#f5661a] text-white" : "border border-white/25 text-white/40"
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
      </main>

      <div className="hidden md:block">
        <Footer />
      </div>

      {/* CART REVIEW */}
      {showCartReview && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4"
          onClick={() => setShowCartReview(false)}
        >
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease }}
            className="relative max-h-[88dvh] w-full max-w-md overflow-y-auto bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowCartReview(false)}
              className="absolute right-0 top-0 flex h-10 w-10 items-center justify-center text-[#161616] transition-colors hover:bg-[#f2f2f2]"
              aria-label="Close cart review"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-lg font-bold uppercase tracking-tight text-[#161616]">
              Your Cart ({totalItems})
            </h3>

            <div className="mt-5 max-h-72 space-y-3 overflow-y-auto">
              {cartItems.length === 0 && (
                <p className="border border-dashed border-[#e6e6e6] px-4 py-10 text-center text-[13px] text-[#9a9a9a]">
                  Your cart is empty. Add a drop to get started.
                </p>
              )}
              {cartItems.map((ci) => (
                <div key={ci.id} className="flex items-center gap-3 border-b border-[#f0f0f0] pb-3">
                  <img src={ci.image} alt={ci.productName} className="h-14 w-14 bg-[#fafafa] object-contain" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-semibold text-[#161616]">{ci.productName}</p>
                    <p className="flex items-center gap-1.5 text-[11px] text-[#9a9a9a]">
                      <span
                        className="inline-block h-2.5 w-2.5 rounded-full border border-black/10"
                        style={{ backgroundColor: ci.hex }}
                      />
                      {ci.colorName} · {ci.size}
                    </p>
                    <div className="mt-1.5 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateQuantity(ci.id, -1)}
                        aria-label={`Decrease quantity of ${ci.productName}`}
                        className="flex h-6 w-6 items-center justify-center border border-[#e6e6e6] text-[#161616] hover:border-[#f5661a]"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="min-w-[1rem] text-center text-[12px] font-bold text-[#161616]">
                        {ci.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(ci.id, 1)}
                        aria-label={`Increase quantity of ${ci.productName}`}
                        className="flex h-6 w-6 items-center justify-center border border-[#e6e6e6] text-[#161616] hover:border-[#f5661a]"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <span className="text-[13px] font-bold text-[#161616]">
                      ${(priceToNumber(ci.unitPrice) * ci.quantity).toFixed(2)}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeFromCart(ci.id)}
                      className="text-[#9a9a9a] transition-colors hover:text-[#f5661a]"
                      aria-label={`Remove ${ci.productName} from cart`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 space-y-2 border-t-2 border-[#161616] pt-4 text-[13px]">
              <div className="flex justify-between text-[#555]">
                <span>Subtotal</span>
                <span>${totalPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[#555]">
                <span>Delivery</span>
                <span className={isMember ? "font-bold text-[#0a8f3c]" : "text-[#9a9a9a]"}>
                  {isMember ? "FREE" : "Calculated at checkout"}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#f0f0f0] pt-3 text-lg font-bold text-[#161616]">
                <span>Total</span>
                <span className="text-[#f5661a]">${totalPrice.toFixed(2)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowCartReview(false);
                void handleCheckout();
              }}
              disabled={isProcessing || cartItems.length === 0}
              className="mt-5 w-full bg-[#f5661a] py-3 text-[13px] font-bold uppercase tracking-wide text-white transition-colors hover:bg-[#d94f08] disabled:opacity-40"
            >
              {isProcessing ? <Loader2 className="mx-auto h-5 w-5 animate-spin" /> : "Proceed to Paystack"}
            </button>
          </motion.div>
        </motion.div>
      )}

      {/* EMAIL CAPTURE */}
      {showEmailPopup && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4"
          onClick={() => setShowEmailPopup(false)}
        >
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease }}
            className="relative w-full max-w-sm bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowEmailPopup(false)}
              className="absolute right-0 top-0 flex h-10 w-10 items-center justify-center text-[#161616] transition-colors hover:bg-[#f2f2f2]"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-lg font-bold uppercase tracking-tight text-[#161616]">Enter your email</h3>
            <p className="mt-1.5 text-[13px] text-[#666]">
              We'll use this to send you your order confirmation and receipt.
            </p>

            <input
              type="email"
              placeholder="you@example.com"
              value={checkoutEmail}
              onChange={(e) => setCheckoutEmail(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  setShowEmailPopup(false);
                  void handleCheckout(checkoutEmail.trim());
                }
              }}
              className="mt-4 w-full border border-[#e6e6e6] px-4 py-2.5 text-sm text-[#161616] outline-none transition-colors focus:border-[#f5661a]"
              autoFocus
            />

            <button
              type="button"
              onClick={() => {
                setShowEmailPopup(false);
                void handleCheckout(checkoutEmail.trim());
              }}
              disabled={!checkoutEmail.trim() || !checkoutEmail.includes("@")}
              className="mt-4 w-full bg-[#f5661a] py-2.5 text-[13px] font-bold uppercase tracking-wide text-white transition-colors hover:bg-[#d94f08] disabled:opacity-40"
            >
              Continue to Paystack
            </button>
          </motion.div>
        </motion.div>
      )}

      {selected && (
        <ProductDetailModal
          key={selected.id}
          item={selected}
          isMember={isMember}
          onClose={() => setSelected(null)}
          onAdd={handleAddToCart}
        />
      )}
    </div>
  );
};

export default GoodsPage;