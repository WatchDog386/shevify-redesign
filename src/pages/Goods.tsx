import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, Check, ShoppingCart, Trash2, Plus, Minus, CreditCard, Loader2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import BackToHome from "@/components/BackToHome";
import Footer from "@/components/Footer";
import { useAuth } from "@/context/AuthContext";
import { createPaystackReference, openPaystackCheckout, initializePaystackTransaction } from "@/lib/paystack";
import { supabase } from "@/lib/supabase";

const RED = "#f0514e";
const INK = "#161616";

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

type CartItem = {
  id: string;
  productId: string;
  productName: string;
  variant: GoodsVariant;
  quantity: number;
};

type ProductCardProps = {
  item: GoodsItem;
  index: number;
  isMember: boolean;
  onAddToCart: (item: GoodsItem, variant: GoodsVariant) => void;
};

const ProductCard = ({ item, index, isMember, onAddToCart }: ProductCardProps) => {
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

        {isMember && (
          <span className="absolute bottom-3 left-3 z-10 flex items-center gap-1 rounded-full bg-[#f0514e] px-2.5 py-1 text-[9px] font-bold uppercase tracking-[1.5px] text-white">
            Ships free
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

      <button
        type="button"
        onClick={() => onAddToCart(item, current)}
        className="mt-2 w-full rounded-full bg-[#161616] py-2.5 text-[11px] font-bold uppercase tracking-[0.5px] text-white transition-opacity duration-200 hover:opacity-90"
      >
        Add to Cart
      </button>
    </motion.article>
  );
};

const GoodsPage = () => {
  const { session, hasActiveSubscription } = useAuth();
  const isMember = hasActiveSubscription;
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showCartReview, setShowCartReview] = useState(false);
  const [showEmailPopup, setShowEmailPopup] = useState(false);
  const [checkoutEmail, setCheckoutEmail] = useState("");
  const [proceedToPaystack, setProceedToPaystack] = useState<((email: string) => void) | null>(null);

  const handleAddToCart = (item: GoodsItem, variant: GoodsVariant) => {
    setCartItems((prev) => {
      const existing = prev.find((ci) => ci.productId === item.id && ci.variant.color === variant.color);
      if (existing) {
        return prev.map((ci) =>
          ci.productId === item.id && ci.variant.color === variant.color
            ? { ...ci, quantity: ci.quantity + 1 }
            : ci,
        );
      }
      return [
        ...prev,
        {
          id: `${item.id}-${variant.color}-${Date.now()}`,
          productId: item.id,
          productName: item.name,
          variant,
          quantity: 1,
        },
      ];
    });
  };

  const updateQuantity = (id: string, delta: number) => {
    setCartItems((prev) =>
      prev.map((ci) => (ci.id === id ? { ...ci, quantity: Math.max(1, ci.quantity + delta) } : ci)),
    );
  };

  const removeFromCart = (id: string) => {
    setCartItems((prev) => prev.filter((ci) => ci.id !== id));
  };

  const totalPrice = cartItems.reduce((sum, ci) => {
    const priceNum = parseFloat(ci.variant.price.replace(/[^0-9.]/g, ""));
    return sum + priceNum * ci.quantity;
  }, 0);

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

    const currency = (import.meta.env.VITE_PAYSTACK_CURRENCY as string | undefined)?.toUpperCase() ?? "USD";
    const amountInCents = Math.round(totalPrice * 100);
    const reference = createPaystackReference("shevify", "cart", Date.now());

    setIsProcessing(true);
    try {
      // Initialize transaction server-side to get access_code (avoids checkout/request_inline 400 errors)
      const { accessCode } = await initializePaystackTransaction({
        email,
        amount: amountInCents,
        currency,
        reference,
        metadata: {
          cart_items: cartItems.map((ci) => ({
            product_id: ci.productId,
            product_name: ci.productName,
            variant_color: ci.variant.color,
            quantity: ci.quantity,
            unit_price: ci.variant.price,
          })),
          total_items: totalItems,
          is_member: isMember,
          client_id: session?.user?.id ?? null,
        },
      });

      await openPaystackCheckout({
        accessCode,
        email,
        amount: amountInCents,
        currency,
        reference,
        metadata: {
          cart_items: cartItems.map((ci) => ({
            product_id: ci.productId,
            product_name: ci.productName,
            variant_color: ci.variant.color,
            quantity: ci.quantity,
            unit_price: ci.variant.price,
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
                variant_color: cartItems.map((ci) => ci.variant.color).join(","),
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

  return (
    <div className="min-h-dvh overflow-x-hidden bg-white text-[#161616]">
      <div className="hidden md:block">
        <Navbar />
      </div>
      <BackToHome />
      <main>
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

          {/* CART ICON — top bar, always visible */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mt-8"
          >
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowCartReview(true)}
                className="group relative inline-flex items-center justify-center gap-2.5 rounded-full bg-[#f0514e] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-[#f0514e]/25 transition-all duration-200 hover:scale-105 hover:opacity-90"
                aria-label="Review your cart"
              >
                <ShoppingCart className="h-5 w-5 transition-transform group-hover:scale-110" />
                <span className="hidden sm:inline">Review Cart</span>
                {totalItems > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-white text-[10px] font-bold text-[#f0514e]">
                    {totalItems}
                  </span>
                )}
              </button>
            </div>
          </motion.div>

          {/* CART SUMMARY — at top, always visible */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mt-8"
          >
            <div className="rounded-2xl border border-gray-200 bg-[#fafafa] p-5">
              <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-semibold text-[#161616]">
                      {totalItems} item{totalItems !== 1 ? "s" : ""} in cart
                    </span>
                    {totalItems > 0 && (
                      <span className="text-sm font-bold text-[#f0514e]">${totalPrice.toFixed(2)}</span>
                    )}
                  </div>
                </div>

                {cartItems.length > 0 && (
                  <>
                    <button
                      type="button"
                      onClick={() => setShowCartReview(true)}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-[#f0514e] p-2 text-white hover:bg-[#d94a42]"
                      aria-label="Review cart items"
                      title="Review cart"
                    >
                      <ShoppingCart className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleCheckout()}
                      disabled={isProcessing}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-[#f0514e] px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-[#f0514e]/20 transition hover:opacity-90 disabled:opacity-60"
                    >
                      {isProcessing ? <Loader2 className="h-4 w-4 animate-spin" /> : <CreditCard className="h-4 w-4" />}
                      Checkout
                    </button>
                  </>
                )}
              </div>

              {/* Expandable cart items */}
              {cartItems.length > 0 && (
                <div className="mt-4 grid gap-3">
                  {cartItems.map((ci) => (
                    <div
                      key={ci.id}
                      className="flex items-center justify-between rounded-xl border border-white/20 bg-white p-3"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={ci.variant.image}
                          alt={ci.productName}
                          className="h-12 w-12 rounded-lg object-cover"
                        />
                        <div>
                          <p className="text-sm font-semibold text-[#161616]">{ci.productName}</p>
                          <p className="text-xs text-gray-500">
                            {ci.variant.price} · Qty:{" "}
                            <button
                              type="button"
                              onClick={() => updateQuantity(ci.id, -1)}
                              className="inline-block w-5 text-center text-[#f0514e]"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="mx-1">{ci.quantity}</span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(ci.id, 1)}
                              className="inline-block w-5 text-center text-[#f0514e]"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(ci.id)}
                        className="text-gray-400 hover:text-[#f0514e]"
                        aria-label={`Remove ${ci.productName} from cart`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>

          {showCartReview && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm"
              onClick={() => setShowCartReview(false)}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: -20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -20 }}
                transition={{ duration: 0.25, ease }}
                className="relative w-full max-w-md rounded-2xl border border-gray-700 bg-[#1a1a1a] p-6 text-white shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => setShowCartReview(false)}
                  className="absolute right-4 top-4 text-gray-400 hover:text-white"
                  aria-label="Close cart review"
                >
                  ✕
                </button>

                <h3 className="mb-6 text-xl font-bold text-[#f0514e]">Your Cart</h3>

                <div className="space-y-4 max-h-80 overflow-y-auto">
                  {cartItems.map((ci) => (
                    <div key={ci.id} className="flex items-center gap-3">
                      <img
                        src={ci.variant.image}
                        alt={ci.productName}
                        className="h-14 w-14 rounded-lg object-cover"
                      />
                      <div className="flex-1">
                        <p className="font-semibold">{ci.productName}</p>
                        <p className="text-sm text-gray-400">
                          {ci.variant.price} · Qty: {ci.quantity}
                        </p>
                      </div>
                      <span className="text-sm font-bold text-white">
                        ${(parseFloat(ci.variant.price.replace(/[^0-9.]/g, "")) * ci.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-6 border-t border-gray-700 pt-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Subtotal</span>
                    <span>${totalPrice.toFixed(2)}</span>
                  </div>
                  {isMember && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Shipping</span>
                      <span className="text-[#f0514e]">FREE</span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-gray-700 pt-3 text-lg font-bold">
                    <span>Total</span>
                    <span className="text-[#f0514e]">${totalPrice.toFixed(2)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setShowCartReview(false);
                    handleCheckout();
                  }}
                  disabled={isProcessing}
                  className="mt-6 w-full rounded-full bg-[#f0514e] py-3 text-sm font-bold text-white shadow-lg shadow-[#f0514e]/30 transition hover:opacity-90 disabled:opacity-60"
                >
                  {isProcessing ? <Loader2 className="mx-auto h-5 w-5 animate-spin" /> : "Proceed to Paystack"}
                </button>
              </motion.div>
              </motion.div>
            )}

            {showEmailPopup && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm"
                onClick={() => setShowEmailPopup(false)}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: -20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -20 }}
                  transition={{ duration: 0.25, ease }}
                  className="relative w-full max-w-sm rounded-2xl border border-gray-700 bg-[#1a1a1a] p-6 text-white shadow-2xl"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => setShowEmailPopup(false)}
                    className="absolute right-4 top-4 text-gray-400 hover:text-white"
                    aria-label="Close"
                  >
                    ✕
                  </button>

                  <h3 className="mb-2 text-xl font-bold text-[#f0514e]">Enter your email</h3>
                  <p className="mb-4 text-sm text-gray-400">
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
                        handleCheckout(checkoutEmail.trim());
                      }
                    }}
                    className="w-full rounded-lg border border-gray-600 bg-[#2a2a2a] px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none transition focus:border-[#f0514e]"
                    autoFocus
                  />

                  <button
                    type="button"
                    onClick={() => {
                      setShowEmailPopup(false);
                      handleCheckout(checkoutEmail.trim());
                    }}
                    disabled={!checkoutEmail.trim() || !checkoutEmail.includes("@")}
                    className="mt-4 w-full rounded-full bg-[#f0514e] py-2.5 text-sm font-bold text-white shadow-lg shadow-[#f0514e]/30 transition hover:opacity-90 disabled:opacity-60"
                  >
                    Continue to Paystack
                  </button>
                </motion.div>
              </motion.div>
            )}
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
                <ProductCard
                  key={item.id}
                  item={item}
                  index={index}
                  isMember={isMember}
                  onAddToCart={handleAddToCart}
                />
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
              <ProductCard item={goods[5]} index={0} isMember={isMember} onAddToCart={handleAddToCart} />
              <ProductCard item={goods[6]} index={1} isMember={isMember} onAddToCart={handleAddToCart} />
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
      </main>
      <div className="hidden md:block">
        <Footer />
      </div>
    </div>
  );
};

export default GoodsPage;
