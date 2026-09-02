export type BillingCycle = "monthly" | "yearly";

export type SubscriptionPlanId = "bronze" | "silver" | "gold" | "custom";

export const CUSTOM_PLAN_ID = "custom" as const;
export const CUSTOM_PRICE_PER_VIDEO = 1300;
export const CUSTOM_MIN_VIDEO_COUNT = 30;
export const CUSTOM_ACCESS_DURATION_DAYS = 30;

export const customPlan: SubscriptionPlan = {
  id: CUSTOM_PLAN_ID,
  name: "Custom",
  summary: "Pay-as-you-go for short form videos — KES 1,300 per video, minimum 30 short videos per order.",
  teamLine: "Custom package",
  monthlyPrice: CUSTOM_PRICE_PER_VIDEO,
  yearlyPrice: CUSTOM_PRICE_PER_VIDEO,
  features: [
    "Short form videos edited at KES 1,300 per video",
    "Minimum of 30 short videos per order",
    "No subscription commitment or hidden fees",
    "Core short form editing: cuts, transitions, captions and music",
    "Simple color correction and audio cleanup",
    "1 round of revision per video",
    "24-hour turnaround time",
    "24/7 VIP Support",
  ],
};

export interface SubscriptionPlan {
  id: SubscriptionPlanId;
  name: string;
  summary: string;
  teamLine: string;
  monthlyPrice: number;
  yearlyPrice: number;
  features: string[];
}

export const subscriptionPlans: SubscriptionPlan[] = [
  {
    id: "bronze",
    name: "Bronze",
    summary: "Starter package for creators launching consistent content.",
    teamLine: "Bronze package",
    monthlyPrice: 84370,
    yearlyPrice: 71370,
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
    monthlyPrice: 123370,
    yearlyPrice: 97370,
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
    monthlyPrice: 214370,
    yearlyPrice: 188370,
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

export const formatKes = (value: number) => {
  const hasDecimals = !Number.isInteger(value);
  return hasDecimals ? `KES ${value.toLocaleString(undefined, { minimumFractionDigits: 2 })}` : `KES ${Math.round(value).toLocaleString()}`;
};

export const getSubscriptionPlan = (planId: string | null | undefined): SubscriptionPlan | undefined => {
  if (!planId) {
    return undefined;
  }

  if (planId === CUSTOM_PLAN_ID) {
    return customPlan;
  }

  return subscriptionPlans.find((plan) => plan.id === planId);
};

export const getCustomVideoCount = (value: string | null | undefined, fallback = CUSTOM_MIN_VIDEO_COUNT): number => {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isNaN(parsed) || parsed < CUSTOM_MIN_VIDEO_COUNT ? fallback : parsed;
};

export const getCustomAmount = (videoCount: number): number => {
  return getCustomVideoCount(String(videoCount)) * CUSTOM_PRICE_PER_VIDEO;
};

export const SAMPLE_MIN_VIDEO_COUNT = 1;

export const getSampleVideoCount = (value: string | null | undefined, fallback = SAMPLE_MIN_VIDEO_COUNT): number => {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isNaN(parsed) || parsed < SAMPLE_MIN_VIDEO_COUNT ? fallback : parsed;
};

export const getSampleAmount = (videoCount: number): number => {
  return getSampleVideoCount(String(videoCount)) * CUSTOM_PRICE_PER_VIDEO;
};

export const getSubscriptionAmount = (plan: SubscriptionPlan, billingCycle: BillingCycle) => {
  return billingCycle === "yearly" ? plan.yearlyPrice : plan.monthlyPrice;
};

export const getCheckoutAmount = (plan: SubscriptionPlan, billingCycle: BillingCycle) => {
  return billingCycle === "yearly" ? plan.yearlyPrice * 12 : plan.monthlyPrice;
};

export const getBillingCycleLabel = (billingCycle: BillingCycle) => {
  return billingCycle === "yearly" ? "Yearly" : "Monthly";
};
