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
          <div
            className="moveco-lift-hover relative overflow-hidden rounded-2xl border border-[#333] bg-gradient-to-r from-[#27272a] to-[#1e1e22] px-4 md:px-7 md:py-9 lg:px-14 lg:py-12 py-5 shadow-[0_12px_28px_rgba(0,0,0,0.35)]"
          >
            <div className="grid grid-cols-1 gap-6 md:gap-9 lg:grid-cols-[1.35fr_1fr] lg:gap-12">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h3 className="text-2xl font-bold text-white">Custom</h3>
                  <span className="rounded-full bg-[#f0514e] px-2.5 py-1 text-[10px] font-bold leading-none text-white">
                    Pay as you go
                  </span>
                </div>
                <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-gray-300">
                  Pay {formatUsd(CUSTOM_PRICE_PER_VIDEO)} per short form video with no subscription commitment. Orders start at {CUSTOM_MIN_VIDEO_COUNT} short videos.
                </p>
                <p className="mt-4 text-lg font-semibold leading-tight text-[#f0514e] md:text-xl">
                  {formatUsd(CUSTOM_PRICE_PER_VIDEO)} per short video edited
                </p>

                <ul className="mt-5 space-y-2.5 md:space-y-3.5">
                  {customPlan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5 text-[13px] leading-[1.45] text-gray-200">
                      <span className="mt-2 h-2 w-2 rounded-full bg-[#f0514e]" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="lg:border-l lg:border-[#333] lg:pl-11">
                <p className="mt-2 text-[44px] font-light leading-none text-[#f97316]">
                  {formatUsd(customAmount)}
                </p>
                <p className="mt-3 text-base text-gray-300">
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

                <div className="mt-3 flex max-w-[220px] items-center justify-between gap-3 rounded-[10px] border border-[#333] bg-[#27272a] px-4 py-3">
                  <span className="text-[13px] font-medium text-gray-300">
                    {customVideoCount} video{customVideoCount > 1 ? "s" : ""} × {formatUsd(CUSTOM_PRICE_PER_VIDEO)}
                  </span>
                  <span className="text-[20px] font-light text-[#f97316] md:text-[24px]">{formatUsd(customAmount)}</span>
                </div>

                <button
                  onClick={handleCustomPay}
                  disabled={isCustomSubmitting}
                  className="moveco-lift-hover inline-flex h-12 md:h-14 min-w-[180px] md:min-w-[210px] items-center justify-center gap-2 rounded-full bg-[#f0514e] px-7 py-3 text-[13px] font-medium text-white shadow-lg shadow-[#f0514e]/30 transition hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed"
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
                className="moveco-lift-hover relative flex flex-col rounded-2xl border border-[#333] bg-[#27272a] p-6"
              >
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h4 className="text-lg font-bold text-white">
                    {plan.name}
                  </h4>
                  {plan.id === "silver" && (
                    <span className="rounded-lg bg-[#f0514e] px-2.5 py-1 text-[10px] font-bold leading-none text-white">
                      Most Popular
                    </span>
                  )}
                </div>
                <p className="mb-3 text-[12px] leading-relaxed text-gray-400">
                  {plan.summary}
                </p>
                <div className="mb-4 flex items-baseline gap-1.5">
                  <span className="text-[44px] font-light leading-none text-[#f97316]">
                    {formatUsd(plan.monthlyPrice)}
                  </span>
                  <span className="text-base text-gray-300">/mo</span>
                </div>
                <ul className="mb-5 flex-1 space-y-2">
                  {plan.features.slice(0, 5).map((feature) => (
                    <li key={feature} className="flex items-center gap-2 text-[13px] text-gray-200">
                      <span className="h-1 w-1 shrink-0 rounded-full bg-[#f0514e]" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <button
                  onClick={() => handlePlanSubscribe(plan.id)}
                  className="moveco-lift-hover w-full rounded-full bg-[#00d084] px-6 py-2.5 text-[11px] font-medium lowercase tracking-wider text-white transition hover:opacity-90"
                >
                  Subscribe Now
                </button>
              </div>
            ))}
          </div>

          <div className="mt-8 flex justify-center pb-2">
            <Link
              to="/pricing"
              className="moveco-lift-hover inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#f0514e] bg-transparent px-7 py-3 text-[13px] font-medium text-[#f0514e] transition hover:bg-[#f0514e]/10"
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
