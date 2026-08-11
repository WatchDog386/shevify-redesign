import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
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
  subscriptionPlans,
} from "@/lib/subscriptionPlans";

const HomePricing = () => {
  const [customVideoCount, setCustomVideoCount] = useState(CUSTOM_MIN_VIDEO_COUNT);
  const [isCustomSubmitting, setIsCustomSubmitting] = useState(false);

  const { toast } = useToast();
  const navigate = useNavigate();
  const { session } = useAuth();

  const customAmount = getCustomAmount(customVideoCount);

  const handleCustomVideoCountChange = (value: string) => {
    const count = getCustomVideoCount(value, CUSTOM_MIN_VIDEO_COUNT);
    setCustomVideoCount(count);
  };

  const handlePlanSubscribe = (planId: string) => {
    toast({ title: "Redirecting", description: "Please create your account to continue with your selected plan." });
    navigate(`/signup?plan=${planId}&billing=monthly`);
  };

  const handleCustomPay = () => {
    if (isCustomSubmitting) return;
    const count = getCustomVideoCount(String(customVideoCount), CUSTOM_MIN_VIDEO_COUNT);
    setIsCustomSubmitting(true);

    if (session) {
      toast({ title: "Redirecting", description: `Opening your ${count} video custom checkout.` });
      navigate(`/subscription?mode=custom&videos=${count}`);
      return;
    }

    toast({ title: "Redirecting", description: `Please create your account to pay for ${count} edited video${count > 1 ? "s" : ""}.` });
    navigate(`/signup?mode=custom&videos=${count}`);
  };

  return (
    <section
      id="pricing"
      className="relative overflow-hidden bg-white pt-6 pb-0 font-sans transition-colors md:pt-10 lg:pt-14"
    >
      <div className="relative z-20 mx-auto flex w-full max-w-[1240px] flex-col px-3 md:px-6">
        <div className="relative mx-auto w-full max-w-[1120px]">
          <div className="moveco-lift-hover hero-dark-bg rounded-[6px] border border-[#333333] px-4 md:px-7 md:py-9 lg:px-14 lg:py-12 py-5 shadow-[0_12px_28px_rgba(0,0,0,0.35)]">
            <div className="grid grid-cols-1 gap-6 md:gap-9 lg:grid-cols-[1.35fr_1fr] lg:gap-12">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h3 className="text-[32px] font-light leading-[0.98] tracking-[-0.02em] text-white md:text-[46px] lg:text-[58px]">Custom</h3>
                  <span className="rounded-full border border-[#e53935]/50 bg-[#e53935]/15 px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#ff8a80] md:text-[12px]">
                    Pay as you go
                  </span>
                </div>
                <p className="mt-3 text-[14px] font-semibold leading-[1.3] text-[#f5f7fa] md:text-[17px] lg:text-[20px]">
                  Pay {formatUsd(CUSTOM_PRICE_PER_VIDEO)} per short form video with no subscription commitment. Orders start at {CUSTOM_MIN_VIDEO_COUNT} short videos.
                </p>
                <p className="mt-4 text-[20px] font-extrabold leading-tight text-[#e53935] md:text-[28px] lg:text-[34px]">
                  {formatUsd(CUSTOM_PRICE_PER_VIDEO)} per short video edited
                </p>

                <ul className="mt-5 space-y-2.5 md:space-y-3.5">
                  {customPlan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5 text-[13px] leading-[1.45] text-white/95 md:text-[15px] lg:text-[17px]">
                      <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#e53935]" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="header-support-font lg:border-l lg:border-white/14 lg:pl-11">
                <p className="trusted-display-font mt-2 text-[40px] font-semibold leading-[0.95] tracking-[-0.018em] text-[#ececec] md:text-[56px] lg:text-[64px]">
                  {formatUsd(customAmount)}
                </p>
                <p className="mt-3 text-[12px] font-semibold text-white/95 md:text-[15px] lg:text-[18px]">
                  total for {customVideoCount} video{customVideoCount > 1 ? "s" : ""}
                </p>

                <label htmlFor="customVideoCount" className="mt-5 block text-[12px] font-bold uppercase tracking-[0.08em] text-white/70 md:mt-6 md:text-[13px]">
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
                <p className="mt-2 text-[11px] font-semibold text-white/55">
                  Minimum order is {CUSTOM_MIN_VIDEO_COUNT} videos — you can only add more, never fewer.
                </p>

                <div className="mt-3 flex max-w-[220px] items-center justify-between gap-3 rounded-[10px] border border-white/10 bg-white/5 px-4 py-3">
                  <span className="text-[13px] font-semibold text-white/75 md:text-[14px]">
                    {customVideoCount} video{customVideoCount > 1 ? "s" : ""} × {formatUsd(CUSTOM_PRICE_PER_VIDEO)}
                  </span>
                  <span className="text-[20px] font-extrabold text-[#e53935] md:text-[24px]">{formatUsd(customAmount)}</span>
                </div>

                <button
                  onClick={handleCustomPay}
                  disabled={isCustomSubmitting}
                  className="moveco-lift-hover inline-flex h-12 md:h-14 min-w-[180px] md:min-w-[210px] items-center justify-center gap-2 rounded-full bg-[#e53935] px-7 py-3 text-[0.85rem] md:text-[1.1rem] font-bold uppercase tracking-[0.5px] text-white shadow-lg shadow-[#e53935]/30 transition hover:bg-[#c62828] disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isCustomSubmitting ? "Redirecting..." : `Pay ${formatUsd(customAmount)} Now`}
                </button>

                <p className="mt-4 md:mt-7 max-w-[430px] text-[11px] leading-[1.55] text-white/80 md:text-[12px] lg:text-[13px]">
                  Additional taxes (VAT) may apply. One payment unlocks your dashboard for {CUSTOM_ACCESS_DURATION_DAYS} days of editing.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6">
            {subscriptionPlans.map((plan) => (
              <div
                key={plan.id}
                className="moveco-lift-hover hero-dark-bg relative flex flex-col rounded-[6px] border border-[#333333] p-5 md:p-6"
              >
                <div className="flex items-center justify-between gap-2">
                  <h4 className="trusted-display-font text-[24px] font-bold text-white md:text-[28px]">
                    {plan.name}
                  </h4>
                  {plan.id === "silver" && (
                    <span className="rounded-full bg-[#e53935] px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.08em] text-white">
                      Most Popular
                    </span>
                  )}
                </div>
                <p className="mt-1 text-[12px] font-medium text-white/70 md:text-[13px]">
                  {plan.summary}
                </p>
                <p className="mt-4 text-[34px] font-extrabold leading-none text-white md:text-[40px]">
                  {formatUsd(plan.monthlyPrice)}
                  <span className="text-[13px] font-semibold text-white/60"> /mo</span>
                </p>
                <ul className="mt-4 mb-5 flex-1 space-y-2">
                  {plan.features.slice(0, 5).map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5 text-[12px] leading-[1.45] text-white/90 md:text-[13px]">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#e53935]" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <button
                  onClick={() => handlePlanSubscribe(plan.id)}
                  className="moveco-lift-hover inline-flex h-11 items-center justify-center rounded-full bg-[#e53935] px-6 text-[0.8rem] md:text-[0.9rem] font-bold uppercase tracking-[0.5px] text-white shadow-lg shadow-[#e53935]/30 transition hover:bg-[#c62828]"
                >
                  Subscribe Now
                </button>
              </div>
            ))}
          </div>

          <div className="mt-8 flex justify-center pb-2">
            <Link
              to="/pricing"
              className="moveco-lift-hover inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#e53935] bg-transparent px-7 py-3 text-[0.85rem] md:text-[1rem] font-bold uppercase tracking-[0.5px] text-[#e53935] transition hover:bg-[#e53935]/10"
            >
              View More Packages
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HomePricing;
