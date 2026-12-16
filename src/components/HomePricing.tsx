import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/context/AuthContext";
import {
  CUSTOM_ACCESS_DURATION_DAYS,
  CUSTOM_MIN_VIDEO_COUNT,
  CUSTOM_PRICE_PER_VIDEO,
  customPlan,
  formatUsd,
  getCustomAmount,
  getCustomVideoCount,
  getSampleVideoCount,
} from "@/lib/subscriptionPlans";

const HomePricing = () => {
  const [paymentMethod, setPaymentMethod] = useState<"paystack" | "paypal">("paystack");
  const [customVideoCount, setCustomVideoCount] = useState(CUSTOM_MIN_VIDEO_COUNT);
  const [isCustomSubmitting, setIsCustomSubmitting] = useState(false);
  const [showFeatures, setShowFeatures] = useState(false);
  const [sampleVideoCount, setSampleVideoCount] = useState(1);
  const [isSampleSubmitting, setIsSampleSubmitting] = useState(false);

  const { toast } = useToast();
  const navigate = useNavigate();
  const { session } = useAuth();

  const customAmount = getCustomAmount(customVideoCount);
  const sampleAmount = sampleVideoCount * CUSTOM_PRICE_PER_VIDEO;

  const handleCustomVideoCountChange = (value: string) => {
    const count = getCustomVideoCount(value, CUSTOM_MIN_VIDEO_COUNT);
    setCustomVideoCount(count);
  };

  const handleSampleVideoCountChange = (value: string) => {
    setSampleVideoCount(getSampleVideoCount(value));
  };

  const handleCustomPay = () => {
    if (isCustomSubmitting) return;
    const count = getCustomVideoCount(String(customVideoCount), CUSTOM_MIN_VIDEO_COUNT);
    setIsCustomSubmitting(true);

    if (session) {
      toast({ title: "Redirecting", description: `Opening your ${count} video custom checkout.` });
      navigate(`/subscription?mode=custom&videos=${count}&payment=${paymentMethod}`);
      return;
    }

    toast({ title: "Redirecting", description: `Please create your account to pay for ${count} edited video${count > 1 ? "s" : ""}.` });
    navigate(`/signup?mode=custom&videos=${count}&payment=${paymentMethod}`);
  };

  const handleSamplePay = () => {
    if (isSampleSubmitting) return;
    const count = getSampleVideoCount(String(sampleVideoCount));
    setIsSampleSubmitting(true);

    if (session) {
      toast({ title: "Redirecting", description: `Opening your ${count} sample video checkout.` });
      navigate(`/subscription?mode=sample&videos=${count}&payment=${paymentMethod}`);
      return;
    }

    toast({ title: "Redirecting", description: `Please create your account to order ${count} sample video${count > 1 ? "s" : ""}.` });
    navigate(`/signup?mode=sample&videos=${count}&payment=${paymentMethod}`);
  };

    return (
    <section
      id="pricing"
      className="relative overflow-hidden bg-[#f2f3f5] pt-6 pb-0 font-sans transition-colors md:pt-10 lg:pt-14"
    >
      <div className="relative z-20 mx-auto flex w-full max-w-[1240px] flex-col px-3 md:px-6">
        <div className="relative mx-auto w-full max-w-[1120px]">
          {/* Header: heading + "View More Packages" kept above the cards so it stays visible without scrolling */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-3 md:mb-8">
            <div>
              <h2 className="text-[22px] font-black leading-tight tracking-[-0.5px] text-black md:text-[32px]">
                Pay as you go
              </h2>
              <p className="mt-1 text-[12px] font-medium text-[#5b6166] md:text-[14px]">
                No contracts. Pay only for the videos you need.
              </p>
            </div>
            <Link
              to="/pricing"
              className="moveco-lift-hover inline-flex items-center justify-center gap-2 rounded-full bg-[#f0514e] px-6 py-3 text-[13px] font-bold text-white shadow-lg shadow-[#f0514e]/40 transition hover:bg-[#d43a38] md:px-8 md:py-3.5 md:text-[15px]"
            >
              View More Packages
            </Link>
          </div>

          <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-black/10 bg-white/80 p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-bold text-[#202428]">Choose how to pay</p>
              <p className="mt-0.5 text-xs text-[#5b6166]">Your choice will be ready at checkout after you sign in.</p>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:min-w-[280px]">
              <button
                type="button"
                onClick={() => setPaymentMethod("paystack")}
                aria-pressed={paymentMethod === "paystack"}
                className={`rounded-xl border px-5 py-2.5 text-sm font-bold transition-colors ${paymentMethod === "paystack" ? "border-[#00a868] bg-[#00c27a] text-white shadow-sm" : "border-black/10 bg-white text-[#333] hover:bg-gray-50"}`}
              >
                Paystack
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod("paypal")}
                aria-pressed={paymentMethod === "paypal"}
                className={`rounded-xl border px-5 py-2.5 text-sm font-bold transition-colors ${paymentMethod === "paypal" ? "border-[#003087] bg-[#003087] text-white shadow-sm" : "border-black/10 bg-white text-[#003087] hover:bg-blue-50"}`}
              >
                PayPal
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.15fr_1fr] lg:gap-8">
            {/* ===== Custom card — far left ===== */}
            <div className="moveco-lift-hover relative overflow-hidden rounded-none border border-[#333] bg-gradient-to-r from-[#27272a] to-[#1e1e22] p-6 shadow-[0_12px_28px_rgba(0,0,0,0.35)] md:p-8">
              <div className="flex flex-wrap items-center gap-3">
                <h3 className="text-xl font-bold text-white">Custom</h3>
                <span className="rounded-full bg-[#f0514e] px-2.5 py-1 text-[10px] font-bold leading-none text-white">
                  Pay as you go
                </span>
              </div>
              <p className="mt-3 text-base font-semibold leading-tight text-[#f0514e] md:text-xl">
                {formatUsd(CUSTOM_PRICE_PER_VIDEO)} per short video edited
              </p>

              {showFeatures ? (
                <div>
                  <p className="mt-3 text-[14px] leading-relaxed text-gray-300">
                    Pay {formatUsd(CUSTOM_PRICE_PER_VIDEO)} per short form video with no subscription
                    commitment. Orders start at {CUSTOM_MIN_VIDEO_COUNT} short videos.
                  </p>
                  <ul className="mt-4 space-y-2.5 md:space-y-3">
                    {customPlan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5 text-[13px] leading-[1.45] text-gray-200">
                        <span className="mt-2 h-2 w-2 rounded-full bg-[#f0514e]" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    onClick={() => setShowFeatures(false)}
                    className="mt-4 inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.08em] text-white/60 transition-colors hover:text-white"
                  >
                    Hide Features
                    <ChevronDown className="h-3.5 w-3.5 rotate-180" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowFeatures(true)}
                  className="mt-4 inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.08em] text-[#f0514e] transition-colors hover:text-[#ff7a6e]"
                >
                  View Features
                  <ChevronDown className="h-3.5 w-3.5" />
                </button>
              )}

              <div className="mt-6 lg:border-l-0">
                <p className="text-[32px] font-light leading-none text-[#f97316] md:text-[40px]">
                  {formatUsd(customAmount)}
                </p>
                <p className="mt-2 text-sm text-gray-300">
                  total for {customVideoCount} video{customVideoCount > 1 ? "s" : ""}
                </p>

                <label htmlFor="customVideoCount" className="mt-5 block text-[12px] font-bold uppercase tracking-[0.08em] text-white/70 md:text-[13px]">
                  Number of short videos (min. {CUSTOM_MIN_VIDEO_COUNT})
                </label>
                <div className="mt-2 flex max-w-[220px] items-stretch overflow-hidden rounded-[10px] border border-[#333333] bg-gradient-to-b from-[#1e1e1e] to-black">
                  <button
                    type="button"
                    onClick={() => setCustomVideoCount(Math.max(CUSTOM_MIN_VIDEO_COUNT, customVideoCount - 1))}
                    disabled={customVideoCount <= CUSTOM_MIN_VIDEO_COUNT}
                    aria-label="Decrease videos"
                    className="flex w-12 items-center justify-center text-[22px] font-bold text-white transition-colors hover:bg-white/10 disabled:opacity-40"
                  >
                    −
                  </button>
                  <input
                    id="customVideoCount"
                    type="number"
                    min={CUSTOM_MIN_VIDEO_COUNT}
                    value={customVideoCount}
                    onChange={(event) => handleCustomVideoCountChange(event.target.value)}
                    className="w-full min-w-0 border-x border-white/20 bg-transparent py-2.5 text-center text-[18px] font-extrabold text-white outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                  />
                  <button
                    type="button"
                    onClick={() => setCustomVideoCount(customVideoCount + 1)}
                    aria-label="Increase videos"
                    className="flex w-12 items-center justify-center text-[22px] font-bold text-white transition-colors hover:bg-white/10"
                  >
                    +
                  </button>
                </div>

                <div className="mt-3 flex max-w-[220px] items-center justify-between gap-3 rounded-[10px] border border-[#333] bg-[#27272a] px-4 py-3">
                  <span className="text-[13px] font-medium text-gray-300">
                    {customVideoCount} video{customVideoCount > 1 ? "s" : ""} × {formatUsd(CUSTOM_PRICE_PER_VIDEO)}
                  </span>
                  <span className="text-[16px] font-light text-[#f97316] md:text-[20px]">{formatUsd(customAmount)}</span>
                </div>

                <button
                  onClick={handleCustomPay}
                  disabled={isCustomSubmitting}
                  className="moveco-lift-hover mt-4 inline-flex h-12 min-w-[180px] items-center justify-center gap-2 rounded-full bg-[#f0514e] px-7 py-3 text-[13px] font-medium text-white shadow-lg shadow-[#f0514e]/30 transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isCustomSubmitting ? "Redirecting..." : `Continue with ${paymentMethod === "paypal" ? "PayPal" : "Paystack"}`}
                </button>

                <p className="mt-4 max-w-[430px] text-[11px] leading-[1.55] text-white/80 md:text-[12px]">
                  Additional taxes (VAT) may apply. One payment unlocks your dashboard for{" "}
                  {CUSTOM_ACCESS_DURATION_DAYS} days of editing.
                </p>
              </div>
            </div>

            {/* ===== Request Sample Video card — right ===== */}
            <div className="moveco-lift-hover relative overflow-hidden rounded-none border border-[#333] bg-gradient-to-r from-[#27272a] to-[#1e1e22] p-6 shadow-[0_12px_28px_rgba(0,0,0,0.35)] md:p-8">
              <div className="flex flex-wrap items-center gap-3">
                <h3 className="text-xl font-bold text-white">Request Sample Video</h3>
                <span className="rounded-full bg-[#b7ff4a] px-2.5 py-1 text-[10px] font-bold leading-none text-black">
                  No minimum commitment
                </span>
              </div>
              <p className="mt-3 text-base font-semibold leading-tight text-[#b7ff4a] md:text-xl">
                {formatUsd(CUSTOM_PRICE_PER_VIDEO)} per sample video
              </p>
              <p className="mt-3 text-[14px] leading-relaxed text-gray-300">
                Not ready for a package? Order as many sample videos as you want — start from just{" "}
                1, with no upper limit and no subscription.
              </p>

              <div className="mt-6">
                <p className="text-[32px] font-light leading-none text-[#f97316] md:text-[40px]">
                  {formatUsd(sampleAmount)}
                </p>
                <p className="mt-2 text-sm text-gray-300">
                  total for {sampleVideoCount} sample video{sampleVideoCount > 1 ? "s" : ""}
                </p>

                <label htmlFor="sampleVideoCount" className="mt-5 block text-[12px] font-bold uppercase tracking-[0.08em] text-white/70 md:text-[13px]">
                  Number of sample videos ($10 each)
                </label>
                <div className="mt-2 flex max-w-[220px] items-stretch overflow-hidden rounded-[10px] border border-[#333333] bg-gradient-to-b from-[#1e1e1e] to-black">
                  <button
                    type="button"
                    onClick={() => setSampleVideoCount(Math.max(1, sampleVideoCount - 1))}
                    disabled={sampleVideoCount <= 1}
                    aria-label="Decrease sample videos"
                    className="flex w-12 items-center justify-center text-[22px] font-bold text-white transition-colors hover:bg-white/10 disabled:opacity-40"
                  >
                    −
                  </button>
                  <input
                    id="sampleVideoCount"
                    type="number"
                    min={1}
                    value={sampleVideoCount}
                    onChange={(event) => handleSampleVideoCountChange(event.target.value)}
                    className="w-full min-w-0 border-x border-white/20 bg-transparent py-2.5 text-center text-[18px] font-extrabold text-white outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                  />
                  <button
                    type="button"
                    onClick={() => setSampleVideoCount(sampleVideoCount + 1)}
                    aria-label="Increase sample videos"
                    className="flex w-12 items-center justify-center text-[22px] font-bold text-white transition-colors hover:bg-white/10"
                  >
                    +
                  </button>
                </div>

                <div className="mt-3 flex max-w-[220px] items-center justify-between gap-3 rounded-[10px] border border-[#333] bg-[#27272a] px-4 py-3">
                  <span className="text-[13px] font-medium text-gray-300">
                    {sampleVideoCount} sample video{sampleVideoCount > 1 ? "s" : ""} × {formatUsd(CUSTOM_PRICE_PER_VIDEO)}
                  </span>
                  <span className="text-[16px] font-light text-[#f97316] md:text-[20px]">{formatUsd(sampleAmount)}</span>
                </div>

                <button
                  onClick={handleSamplePay}
                  disabled={isSampleSubmitting}
                  className="moveco-lift-hover mt-4 inline-flex h-12 min-w-[180px] items-center justify-center gap-2 rounded-full bg-brand-accent px-7 py-3 text-[13px] font-medium text-white shadow-lg shadow-brand-accent/30 transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSampleSubmitting ? "Redirecting..." : `Continue with ${paymentMethod === "paypal" ? "PayPal" : "Paystack"}`}
                </button>

                <p className="mt-4 max-w-[430px] text-[11px] leading-[1.55] text-white/80 md:text-[12px]">
                  Minimum 1 video — no maximum. Additional taxes (VAT) may apply.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HomePricing;
