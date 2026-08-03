import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import HomeContactForm from "@/components/HomeContactForm";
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
  getSubscriptionAmount,
  getSubscriptionPlan,
  subscriptionPlans,
  type BillingCycle,
  type SubscriptionPlanId,
} from "@/lib/subscriptionPlans";

type StandardPlanId = Exclude<SubscriptionPlanId, "custom">;

const planButtonStyles: Record<StandardPlanId, { active: string; inactive: string }> = {
  bronze: {
    active:
      "bg-[linear-gradient(100deg,#17040b_0%,#5f1a2b_52%,#9e3751_100%)] text-[#fefefe] border-[#6c2437] shadow-[0_11px_24px_rgba(99,30,48,0.48)]",
    inactive:
      "bg-[linear-gradient(180deg,#110308_0%,#742237_100%)] text-[#f6e8ec] border-[#5a1b2b] hover:brightness-110",
  },
  silver: {
    active:
      "bg-[linear-gradient(100deg,#02040f_0%,#070b82_54%,#1b1ce6_100%)] text-[#fefefe] border-[#1a1bb5] shadow-[0_11px_24px_rgba(28,36,192,0.5)]",
    inactive:
      "bg-[linear-gradient(180deg,#030510_0%,#1014b5_100%)] text-[#eef2ff] border-[#131786] hover:brightness-110",
  },
  gold: {
    active:
      "bg-[linear-gradient(100deg,#03160f_0%,#008447_56%,#07da6f_100%)] text-[#fefefe] border-[#029652] shadow-[0_11px_24px_rgba(4,140,77,0.46)]",
    inactive:
      "bg-[linear-gradient(180deg,#03140e_0%,#049a53_100%)] text-[#eafff3] border-[#036d3b] hover:brightness-110",
  },
};

const Pricing = () => {
  const [selectedPlanId, setSelectedPlanId] = useState<SubscriptionPlanId>("silver");
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("monthly");
  const [isFeatureListExpanded, setIsFeatureListExpanded] = useState(false);
  const [customVideoCount, setCustomVideoCount] = useState(CUSTOM_MIN_VIDEO_COUNT);
  const [isCustomSubmitting, setIsCustomSubmitting] = useState(false);

  const { toast } = useToast();
  const navigate = useNavigate();
  const { session } = useAuth();

  const selectedPlan = useMemo(() => {
    return getSubscriptionPlan(selectedPlanId) ?? subscriptionPlans[1];
  }, [selectedPlanId]);

  const visibleFeatures = isFeatureListExpanded ? selectedPlan.features : selectedPlan.features.slice(0, 4);
  const displayedPrice = getSubscriptionAmount(selectedPlan, billingCycle);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubscribe = () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    toast({ title: "Redirecting", description: `Please create your account to continue with the ${selectedPlan.name} plan.` });
    navigate(`/signup?plan=${selectedPlan.id}&billing=${billingCycle}`);
  };

  const handlePlanChange = (planId: SubscriptionPlanId) => {
    setSelectedPlanId(planId);
    setIsFeatureListExpanded(false);
  };

  const customAmount = getCustomAmount(customVideoCount);

  const handleCustomVideoCountChange = (value: string) => {
    const count = getCustomVideoCount(value, CUSTOM_MIN_VIDEO_COUNT);
    setCustomVideoCount(count);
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
      className="relative overflow-hidden bg-white pt-6 pb-0 md:pt-10 md:pb-0 lg:pt-14 lg:pb-0 font-sans transition-colors"
    >
      <div className="relative z-20 mx-auto flex w-full max-w-[1240px] flex-col px-3 md:px-6">

        <div className="relative mx-auto w-full max-w-[1120px]">
          <div className="mb-4 md:mb-5 flex justify-center">
            <div className="inline-flex overflow-visible border border-black/15 bg-white shadow-[0_8px_20px_rgba(0,0,0,0.2)] transition-colors dark:border-[#2a3449] dark:bg-[#11192a]">
              <button
                type="button"
                onClick={() => setBillingCycle("monthly")}
                className={`relative flex h-10 md:h-[54px] min-w-[120px] md:min-w-[148px] flex-col items-center justify-center px-4 md:px-6 text-[10px] md:text-[13px] font-extrabold uppercase tracking-[0.04em] transition-all ${
                  billingCycle === "monthly"
                    ? "bg-[#18c930] text-white"
                    : "bg-[#f3f3f3] text-[#2f3440] hover:bg-[#ebebeb] dark:bg-[#1a2334] dark:text-[#d5def2] dark:hover:bg-[#222e45]"
                }`}
              >
                <span className="mb-1 inline-flex h-3 w-3 items-center justify-center rounded-sm bg-white/90 text-[9px] font-black text-[#0f172a]">$</span>
                Monthly
                {billingCycle === "monthly" ? (
                  <span className="absolute bottom-[-12px] left-1/2 h-0 w-0 -translate-x-1/2 border-l-[11px] border-r-[11px] border-t-[12px] border-l-transparent border-r-transparent border-t-[#18c930]" />
                ) : null}
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle("yearly")}
                className={`relative flex h-10 md:h-[54px] min-w-[120px] md:min-w-[148px] flex-col items-center justify-center px-4 md:px-6 text-[10px] md:text-[13px] font-extrabold uppercase tracking-[0.04em] transition-all ${
                  billingCycle === "yearly"
                    ? "bg-[#18c930] text-white"
                    : "bg-[#f3f3f3] text-[#2f3440] hover:bg-[#ebebeb] dark:bg-[#1a2334] dark:text-[#d5def2] dark:hover:bg-[#222e45]"
                }`}
              >
                <span className="mb-1 inline-flex h-3 w-3 items-center justify-center rounded-sm bg-white/90 text-[9px] font-black text-[#0f172a]">$</span>
                Yearly
                {billingCycle === "yearly" ? (
                  <span className="absolute bottom-[-12px] left-1/2 h-0 w-0 -translate-x-1/2 border-l-[11px] border-r-[11px] border-t-[12px] border-l-transparent border-r-transparent border-t-[#18c930]" />
                ) : null}
              </button>
            </div>
          </div>

          <div className="mb-[-1px] grid grid-cols-1 gap-1 md:gap-2 px-1 sm:grid-cols-3">
            {subscriptionPlans.map((plan) => {
              const isActive = plan.id === selectedPlan.id;
              const styleSet = planButtonStyles[plan.id];
              return (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => handlePlanChange(plan.id)}
                  className={`moveco-lift-hover h-10 md:h-[56px] rounded-t-[4px] border border-black/45 text-base md:text-[20px] font-extrabold leading-none transition-all ${
                    isActive ? styleSet.active : styleSet.inactive
                  }`}
                >
                  {plan.name}
                </button>
              );
            })}
          </div>

          <div className="moveco-lift-hover rounded-[6px] border border-black/50 bg-[linear-gradient(90deg,#24262c_0%,#2a2c31_55%,#24262c_100%)] px-4 md:px-7 md:py-9 lg:px-14 lg:py-14 py-5 shadow-[0_12px_28px_rgba(0,0,0,0.35)]">
            <div className="grid grid-cols-1 gap-6 md:gap-9 lg:grid-cols-[1.35fr_1fr] lg:gap-12">
              <div>
                <h3 className="text-[32px] font-light leading-[0.98] tracking-[-0.02em] text-white md:text-[46px] lg:text-[58px]">{selectedPlan.name}</h3>
                <p className="mt-3 text-[14px] font-semibold leading-[1.3] text-[#f5f7fa] md:text-[17px] lg:text-[20px]">{selectedPlan.summary}</p>
                <p className="mt-4 text-[20px] font-extrabold leading-tight text-[#ff4a44] md:text-[28px] lg:text-[34px]">{selectedPlan.teamLine}</p>

                <ul className="mt-5 space-y-2.5 md:space-y-3.5">
                  {visibleFeatures.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5 text-[13px] leading-[1.45] text-white/95 md:text-[15px] lg:text-[17px]">
                      <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#ff4a44]" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                {selectedPlan.features.length > 4 ? (
                  <button
                    type="button"
                    onClick={() => setIsFeatureListExpanded((expanded) => !expanded)}
                    className="mt-5 inline-flex items-center text-[12px] font-bold text-white underline decoration-white/70 underline-offset-4 transition-colors hover:text-[#ff4a44] md:text-[13px]"
                  >
                    {isFeatureListExpanded ? "Show less" : "Show more"}
                  </button>
                ) : null}
              </div>

              <div className="header-support-font lg:border-l lg:border-white/14 lg:pl-11">
                <p className="trusted-display-font mt-2 text-[40px] font-semibold leading-[0.95] tracking-[-0.018em] text-[#ececec] md:text-[64px] lg:text-[74px]">
                  {formatUsd(displayedPrice)}
                </p>
                <p className="mt-3 text-[12px] font-semibold text-white/95 md:text-[15px] lg:text-[18px]">
                  {billingCycle === "yearly" ? "per year (paid monthly)" : "per month"}
                </p>

                <button
                  onClick={handleSubscribe}
                  disabled={isSubmitting}
                  className="moveco-lift-hover header-display-font mt-5 md:mt-7 inline-flex h-11 md:h-14 min-w-[180px] md:min-w-[210px] items-center justify-center rounded-[10px] bg-[#ff463d] px-6 md:px-10 text-[1rem] md:text-[1.3rem] font-extrabold text-white shadow-[0_10px_22px_rgba(255,70,61,0.32)] transition-all hover:-translate-y-0.5 hover:bg-[#ed3b31] disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? "Redirecting..." : "Get Started"}
                </button>

                <p className="mt-4 md:mt-7 max-w-[430px] text-[11px] leading-[1.55] text-white/80 md:text-[12px] lg:text-[13px]">
                  Additional taxes (VAT) may apply. {billingCycle === "yearly" ? "Yearly plans are billed once per year." : "Monthly plans are billed once per month."}
                </p>
              </div>
            </div>
          </div>

          <div className="moveco-lift-hover mt-5 rounded-[6px] border border-black/50 bg-[linear-gradient(90deg,#1d1026_0%,#2a1834_55%,#1d1026_100%)] px-4 md:mt-6 md:px-7 md:py-9 lg:px-14 lg:py-12 py-5 shadow-[0_12px_28px_rgba(0,0,0,0.35)]">
            <div className="grid grid-cols-1 gap-6 md:gap-9 lg:grid-cols-[1.35fr_1fr] lg:gap-12">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h3 className="text-[32px] font-light leading-[0.98] tracking-[-0.02em] text-white md:text-[46px] lg:text-[58px]">Custom</h3>
                  <span className="rounded-full border border-[#7E3AF2]/50 bg-[#7E3AF2]/15 px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#b69afb] md:text-[12px]">
                    Pay as you go
                  </span>
                </div>
                <p className="mt-3 text-[14px] font-semibold leading-[1.3] text-[#f5f7fa] md:text-[17px] lg:text-[20px]">
                  Pay {formatUsd(CUSTOM_PRICE_PER_VIDEO)} per short form video with no subscription commitment. Orders start at {CUSTOM_MIN_VIDEO_COUNT} short videos.
                </p>
                <p className="mt-4 text-[20px] font-extrabold leading-tight text-[#b7ff4a] md:text-[28px] lg:text-[34px]">
                  {formatUsd(CUSTOM_PRICE_PER_VIDEO)} per short video edited
                </p>

                <ul className="mt-5 space-y-2.5 md:space-y-3.5">
                  {customPlan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5 text-[13px] leading-[1.45] text-white/95 md:text-[15px] lg:text-[17px]">
                      <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#7E3AF2]" />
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
                <div className="mt-2 flex max-w-[220px] items-stretch overflow-hidden rounded-[10px] border border-white/20 bg-[#10151c]">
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
                  <span className="text-[20px] font-extrabold text-[#b7ff4a] md:text-[24px]">{formatUsd(customAmount)}</span>
                </div>

                <button
                  onClick={handleCustomPay}
                  disabled={isCustomSubmitting}
                  className="moveco-lift-hover header-display-font mt-5 md:mt-7 inline-flex h-11 md:h-14 min-w-[180px] md:min-w-[210px] items-center justify-center rounded-[10px] bg-[#7E3AF2] px-6 md:px-10 text-[1rem] md:text-[1.3rem] font-extrabold text-white shadow-[0_10px_22px_rgba(126,58,242,0.32)] transition-all hover:-translate-y-0.5 hover:bg-[#6D28D9] disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isCustomSubmitting ? "Redirecting..." : `Pay ${formatUsd(customAmount)} Now`}
                </button>

                <p className="mt-4 md:mt-7 max-w-[430px] text-[11px] leading-[1.55] text-white/80 md:text-[12px] lg:text-[13px]">
                  Additional taxes (VAT) may apply. One payment unlocks your dashboard for {CUSTOM_ACCESS_DURATION_DAYS} days of editing.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-4 md:mt-6 lg:mt-8">
        <HomeContactForm />
      </div>
    </section>
  );
};

export default Pricing;