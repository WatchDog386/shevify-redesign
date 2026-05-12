import React, { useMemo, useState } from "react";
import HomeContactForm from "@/components/HomeContactForm";
import { useToast } from "@/hooks/use-toast";

type PricingPlan = {
  id: "bronze" | "silver" | "gold";
  name: string;
  summary: string;
  teamLine: string;
  packagePrice: number;
  yearlyPrice: number;
  features: string[];
};

type BillingCycle = "package" | "yearly";

const planCheckoutLevels: Record<PricingPlan["id"], number> = {
  bronze: 1,
  silver: 2,
  gold: 3,
};

const planButtonStyles: Record<PricingPlan["id"], { active: string; inactive: string }> = {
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

const plans: PricingPlan[] = [
  {
    id: "bronze",
    name: "Bronze",
    summary: "Starter package for creators launching consistent content.",
    teamLine: "Bronze package",
    packagePrice: 649,
    yearlyPrice: 549,
    features: [
      "Up to 12 short form or 4 long form videos edited per month",
      "Text overlays and transitions",
      "Royalty-free background music",
      "Simple color correction-exposure/contrast",
      "1 round of revision per video",
      "48-hour turnaround time",
      "Aspect ratio optimization",
      "Standard end screen placement",
      "Storage of final files for 30 days",
      "Basic noise reduction for audio",
      "24/7 VIP Support",
    ],
  },
  {
    id: "silver",
    name: "Silver",
    summary: "Growth package for brands scaling content output.",
    teamLine: "Silver package",
    packagePrice: 949,
    yearlyPrice: 749,
    features: [
      "Up to 18 Short form or 6 long form videos edited per month",
      "Advanced jump cut editing for high retention",
      "Customized motion graphics and lower third",
      "Curated sound design",
      "Advanced color grading for specific mood",
      "Multi-camera syncing up to 2 angles",
      "Dynamic burned-in captions",
      "Integrated stock footage",
      "3 rounds of revisions per video",
      "24-hour turnaround time",
      "Dedicated project manager via Slack or Discord",
      "Custom thumbnail design per video",
      "Green screen/chroma key removal",
      "24/7 VIP Support",
      "Storage of project files for 90 days",
    ],
  },
  {
    id: "gold",
    name: "Gold",
    summary: "Premium package for high-volume production teams.",
    teamLine: "Gold package",
    packagePrice: 1649,
    yearlyPrice: 1449,
    features: [
      "Up to 30 Short form or 10 long form videos edited /Month",
      "Premium 4K and pro-Res export.",
      "Complex 2/3D motion graphics and animations",
      "Full audio mastering and professional mixing",
      "Professional grade color mixing",
      "Social media repurposing",
      "Premium stock footage and music access",
      "Revision until satisfied",
      "Dedicated video editor",
      "1-on-1 monthly strategy call with a Creative director",
      "A/B testing thumbnails - 2 designs per video",
      "Custom intro/outro animations unique to the brand",
      "Direct uploads to socials",
      "Advanced VFX <object removal, sky replacement>",
      "White-labelling options",
      "Perpetual cloud storage of assets",
      "24/7 Support",
    ],
  },
];

const formatUsd = (value: number) => {
  const hasDecimals = !Number.isInteger(value);
  return hasDecimals ? `$${value.toFixed(2)}` : `$${Math.round(value)}`;
};

const Pricing = () => {
  const [selectedPlanId, setSelectedPlanId] = useState<PricingPlan["id"]>("silver");
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("yearly");
  const [isFeatureListExpanded, setIsFeatureListExpanded] = useState(false);

  const { toast } = useToast();

  const selectedPlan = useMemo(() => {
    return plans.find((plan) => plan.id === selectedPlanId) ?? plans[0];
  }, [selectedPlanId]);

  const visibleFeatures = isFeatureListExpanded ? selectedPlan.features : selectedPlan.features.slice(0, 4);
  const displayedPrice = billingCycle === "yearly" ? selectedPlan.yearlyPrice : selectedPlan.packagePrice;
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubscribe = () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    toast({ title: "Redirecting", description: `You're being sent to checkout for the ${selectedPlan.name} plan.` });
    const checkoutLevel = planCheckoutLevels[selectedPlan.id];
    window.location.href = `https://www.shevify.com/membership-checkout/?level=${checkoutLevel}`;
  };

  const handlePlanChange = (planId: PricingPlan["id"]) => {
    setSelectedPlanId(planId);
    setIsFeatureListExpanded(false);
  };

  return (
    <section
      id="pricing"
      className="relative overflow-hidden py-6 md:py-10 lg:py-14 font-sans text-white transition-colors"
    >
      {/* full-bleed background image */}
      <img
        src="/video.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 h-full w-full select-none object-cover object-center"
        style={{ imageRendering: "-webkit-optimize-contrast" }}
      />
      {/* subtle overlay to keep text readable */}
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(255,255,255,0.48)_0%,rgba(255,255,255,0.18)_30%,rgba(255,255,255,0.6)_100%)] dark:bg-[linear-gradient(180deg,rgba(0,0,0,0.32)_0%,rgba(0,0,0,0.18)_30%,rgba(0,0,0,0.5)_100%)]" />
      <div className="relative z-10 mx-auto flex w-full max-w-[1240px] flex-col px-3 md:px-6">

        <div className="relative mx-auto w-full max-w-[1120px]">
          <div className="mb-4 md:mb-5 flex justify-center">
            <div className="inline-flex overflow-visible border border-black/15 bg-white shadow-[0_8px_20px_rgba(0,0,0,0.2)] transition-colors dark:border-[#2a3449] dark:bg-[#11192a]">
              <button
                type="button"
                onClick={() => setBillingCycle("package")}
                className={`relative flex h-10 md:h-[54px] min-w-[120px] md:min-w-[148px] flex-col items-center justify-center px-4 md:px-6 text-[10px] md:text-[13px] font-extrabold uppercase tracking-[0.04em] transition-all ${
                  billingCycle === "package"
                    ? "bg-[#18c930] text-white"
                    : "bg-[#f3f3f3] text-[#2f3440] hover:bg-[#ebebeb] dark:bg-[#1a2334] dark:text-[#d5def2] dark:hover:bg-[#222e45]"
                }`}
              >
                <span className="mb-1 inline-flex h-3 w-3 items-center justify-center rounded-sm bg-white/90 text-[9px] font-black text-[#0f172a]">$</span>
                Monthly
                {billingCycle === "package" ? (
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
            {plans.map((plan) => {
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
                  {billingCycle === "yearly" ? "per year (paid annually)" : "per package"}
                </p>

                <button
                  onClick={handleSubscribe}
                  disabled={isSubmitting}
                  className="moveco-lift-hover header-display-font mt-5 md:mt-7 inline-flex h-11 md:h-14 min-w-[180px] md:min-w-[210px] items-center justify-center rounded-[10px] bg-[#ff463d] px-6 md:px-10 text-[1rem] md:text-[1.3rem] font-extrabold text-white shadow-[0_10px_22px_rgba(255,70,61,0.32)] transition-all hover:-translate-y-0.5 hover:bg-[#ed3b31] disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? "Redirecting..." : "Get Started"}
                </button>

                <p className="mt-4 md:mt-7 max-w-[430px] text-[11px] leading-[1.55] text-white/80 md:text-[12px] lg:text-[13px]">
                  Additional taxes (VAT) may apply. {billingCycle === "yearly" ? "Yearly plans are billed once per year." : "Per-package pricing is charged per package."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-[1120px] mt-8">
        {/* Keep contact form unchanged */}
        <HomeContactForm />
      </div>
    </section>
  );
};

export default Pricing;