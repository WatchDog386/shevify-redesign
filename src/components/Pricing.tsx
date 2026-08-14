import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ChevronLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { formatUsd, subscriptionPlans } from "@/lib/subscriptionPlans";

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

  const handleSubscribe = (planId: string, price: number, billing: "monthly" | "yearly") => {
    toast({ title: "Redirecting", description: "Please create your account to continue with your selected plan." });
    navigate(`/signup?plan=${planId}&billing=${billing}`);
  };

  const savings = (monthly: number, yearly: number) => Math.round((1 - yearly / monthly) * 100);

  return (
    <div className="min-h-screen bg-[#111111] font-sans">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Link to="/" className="inline-flex items-center gap-2 text-gray-400 hover:text-white text-sm mb-8 transition-colors">
          <ChevronLeft className="w-4 h-4" /> Back to Home
        </Link>

        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-[44px] font-light text-white mb-4">
            Simple, Transparent Pricing
          </h1>
          <p className="text-[15px] text-gray-300 mb-6">
            Choose the plan that fits your project needs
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

            return (
              <motion.div
                key={plan.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className={`bg-[#27272a] shadow-2xl rounded-2xl flex flex-col border ${
                  activeIndex === i
                    ? "shadow-xl scale-[1.02] border-[#f0514e]/40"
                    : "cursor-pointer hover:border-[#444] border-[#333]"
                }`}
                onClick={() => setActiveIndex(activeIndex === i ? -1 : i)}
              >
                <div className="p-6 flex flex-col h-full">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-bold text-white">{plan.name}</h3>
                      {plan.popular && (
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
                    className={`w-full bg-[#00d084] text-white text-[11px] font-medium lowercase tracking-wider px-6 py-2.5 rounded-full hover:opacity-90 transition-all duration-200 ${
                      activeIndex === i ? "opacity-100" : "opacity-70 hover:opacity-100"
                    }`}
                  >
                    subscribe now
                  </motion.button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Pricing;
