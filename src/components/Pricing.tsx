import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Check, ChevronLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/context/AuthContext";
import {
  getSubscriptionPlan,
  type BillingCycle,
} from "@/lib/subscriptionPlans";

const plans = [
  {
    id: "bronze",
    name: "Bronze",
    desc: "Starter package for creators launching consistent content.",
    monthly: 649,
    yearly: 549,
    popular: false,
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
    desc: "Growth package for brands scaling content output.",
    monthly: 949,
    yearly: 749,
    popular: true,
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
    desc: "Premium package for high-volume production teams.",
    monthly: 1649,
    yearly: 1449,
    popular: false,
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

const Pricing = () => {
  const [yearly, setYearly] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number>(-1);

  const { toast } = useToast();
  const navigate = useNavigate();
  const { session, profile } = useAuth();

  const currentPlanId = profile?.subscriptionPlanId ?? null;
  const currentBillingCycle: BillingCycle =
    profile?.subscriptionBillingCycle ?? "yearly";

  const isChangingPlan = Boolean(profile && profile.role === "client");

  const handleSubscribe = (planId: string, price: number, billing: "monthly" | "yearly") => {
    const target = session?.user
      ? `/dashboard/client/subscription?plan=${planId}&billing=${billing}`
      : `/login?plan=${planId}&billing=${billing}`;

    toast({
      title: session?.user ? "Updating your plan" : "Redirecting",
      description: session?.user
        ? "Taking you to checkout with your newly selected plan."
        : "Please sign in to continue with your selected plan.",
    });

    navigate(target);
  };

  const savings = (monthly: number, yearly: number) => Math.round((1 - yearly / monthly) * 100);

  const isCurrentPlan = (planId: string) => {
    if (!isChangingPlan || !currentPlanId) return false;
    if (planId !== currentPlanId) return false;
    return yearly ? currentBillingCycle === "yearly" : currentBillingCycle === "monthly";
  };

  return (
    <div className="min-h-screen bg-[#111111] font-sans">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Link to="/" className="inline-flex items-center gap-2 text-gray-400 hover:text-white text-sm mb-8 transition-colors">
          <ChevronLeft className="w-4 h-4" /> Back to Home
        </Link>

        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-[44px] font-light text-white mb-4">
            {isChangingPlan ? "Change Your Plan" : "Simple, Transparent Pricing"}
          </h1>
          <p className="text-[15px] text-gray-300 mb-6">
            {isChangingPlan
              ? "Select a new package — your checkout will update to the new price."
              : "Choose the plan that fits your project needs"}
          </p>

          <div className="inline-flex items-center gap-3 bg-[#27272a] rounded-xl px-4 py-2">
            <button
              onClick={() => setYearly(false)}
              className={`text-sm font-bold px-4 py-1.5 rounded-lg transition-all duration-200 ${
                !yearly
                  ? "bg-[#f0514e] text-white shadow-md shadow-[#f0514e]/30"
                  : "text-gray-300 hover:text-white"
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setYearly(true)}
              className={`text-sm font-bold px-4 py-1.5 rounded-lg transition-all duration-200 ${
                yearly
                  ? "bg-[#f0514e] text-white shadow-md shadow-[#f0514e]/30"
                  : "text-gray-300 hover:text-white"
              }`}
            >
              Yearly
            </button>
            <span className="bg-[#f0514e]/20 text-[#f0514e] text-[10px] font-bold px-2 py-0.5 rounded-md leading-none">
              Save up to {Math.max(...plans.map((p) => savings(p.monthly, p.yearly)))}%
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-5xl mx-auto">
          {plans.map((plan, i) => {
            const price = yearly ? plan.yearly : plan.monthly;
            const save = savings(plan.monthly, plan.yearly);
            const current = isCurrentPlan(plan.id);

            return (
              <motion.div
                key={plan.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className={`bg-[#27272a] shadow-2xl rounded-2xl flex flex-col relative border ${
                  current
                    ? "shadow-xl scale-[1.02] border-[#b7ff4a]/60"
                    : activeIndex === i
                      ? "shadow-xl scale-[1.02] border-[#f0514e]/40"
                      : "cursor-pointer hover:border-[#444] border-[#333]"
                }`}
                onClick={() => setActiveIndex(activeIndex === i ? -1 : i)}
              >
                {current && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 rounded-full bg-[#b7ff4a] px-3 py-1 text-[10px] font-bold uppercase tracking-[1.5px] text-black">
                    <Check className="h-3 w-3" strokeWidth={3} />
                    Current plan
                  </span>
                )}

                <div className="p-6 flex flex-col h-full">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-bold text-white">{plan.name}</h3>
                      {plan.popular && !current && (
                        <span className="bg-[#f0514e] text-white text-[10px] font-bold px-2.5 py-1 rounded-lg leading-none">
                          Most Popular
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mb-4">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-[44px] text-[#f97316] font-light leading-none">${price}</span>
                      <span className="text-base text-gray-300">/mo</span>
                    </div>
                    {yearly && (
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[12px] text-gray-400 line-through">${plan.monthly}/mo</span>
                        <span className="bg-[#f0514e] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-md leading-none">Save {save}%</span>
                      </div>
                    )}
                    <p className="text-[12px] text-gray-400 mt-0.5">
                      {yearly ? "billed annually" : "billed monthly"}
                    </p>
                  </div>

                  <p className="text-[12px] text-gray-400 mb-3 leading-relaxed">{plan.desc}</p>

                  <ul className="space-y-2 mb-5 flex-1">
                    {plan.features.slice(0, activeIndex === i ? plan.features.length : 4).map((feature, j) => (
                      <li key={j} className="flex items-center gap-2">
                        <div className="w-1 h-1 rounded-full bg-[#f0514e] shrink-0" />
                        <span className="text-[13px] text-gray-200">{feature}</span>
                      </li>
                    ))}
                    {plan.features.length > 4 && (
                      <li className="pt-1">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveIndex(activeIndex === i ? -1 : i);
                          }}
                          className="text-[12px] font-semibold text-[#f0514e] hover:text-white transition-colors"
                        >
                          {activeIndex === i ? "Show less" : `+${plan.features.length - 4} more features`}
                        </button>
                      </li>
                    )}
                  </ul>

                  <motion.button
                    whileHover={{ y: -2 }}
                    whileTap={{ y: 0 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSubscribe(plan.id, price, yearly ? "yearly" : "monthly");
                    }}
                    disabled={current}
                    className={`w-full text-white text-[11px] font-medium lowercase tracking-wider px-6 py-2.5 rounded-full transition-all duration-200 ${
                      current
                        ? "bg-[#b7ff4a]/20 text-white/50 cursor-not-allowed"
                        : activeIndex === i
                          ? "bg-[#00d084] hover:opacity-90 opacity-100"
                          : "bg-[#00d084] opacity-70 hover:opacity-100"
                    }`}
                  >
                    {current
                      ? "your current plan"
                      : isChangingPlan
                        ? "switch to this plan"
                        : "subscribe now"}
                  </motion.button>
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="mt-12 max-w-5xl mx-auto">
          <div className="bg-[#27272a] rounded-2xl p-6 md:p-8 border border-[#333] flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="text-xl font-bold text-white mb-2">Support Our Work</h3>
              <p className="text-[13px] text-gray-400 max-w-md">
                Love what we do? Make a one-time donation of KES 50 to help us keep creating amazing content for creators everywhere.
              </p>
            </div>
            <button
              onClick={() => {
                const target = session?.user
                  ? "/dashboard/client/subscription?mode=donation"
                  : "/login?mode=donation";
                toast({
                  title: session?.user ? "Thank you for your support" : "Redirecting",
                  description: session?.user
                    ? "Taking you to complete your donation."
                    : "Please sign in to complete your donation.",
                });
                navigate(target);
              }}
              className="shrink-0 inline-flex items-center gap-2 rounded-full bg-[#b7ff4a] px-6 py-3 text-sm font-bold text-black transition-transform hover:-translate-y-0.5"
            >
              Donate KES 50
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Pricing;
