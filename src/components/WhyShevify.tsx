import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ChevronDown,
  Scissors,
  Workflow,
  Palette,
  Puzzle,
  Sparkles,
  ShieldCheck,
  AudioWaveform,
  Award,
  type LucideIcon,
} from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";

type Feature = {
  title: string;
  description: string;
  icon: LucideIcon;
  cardBg: string;
  iconBg: string;
  textColor: string;
};

const features: Feature[] = [
  {
    title: "Advanced Editing Techniques",
    description:
      "We incorporate the latest video editing advancements, such as AI-driven software and machine learning algorithms, to create visually stunning and optimized videos. These technologies improve video quality, minimize noise, and create seamless transitions that engage viewers.",
    icon: Scissors,
    cardBg: "bg-[#7C3AED]",
    iconBg: "bg-white/20",
    textColor: "text-white",
  },
  {
    title: "Efficient Workflow and Project Management",
    description:
      "Our streamlined workflow focuses on maximizing efficiency and reducing turnaround times. By using collaborative platforms and cloud-based project management tools, we ensure smooth communication and coordination, facilitating real-time feedback and revisions throughout the editing process.",
    icon: Workflow,
    cardBg: "bg-[#059669]",
    iconBg: "bg-white/20",
    textColor: "text-white",
  },
  {
    title: "Comprehensive Color Grading and Correction",
    description:
      "Our experts use industry-standard tools like DaVinci Resolve and Adobe Premiere Pro for sophisticated color grading and correction. By fine-tuning color palettes, we enhance mood, maintain consistency, and match your creative vision, ensuring each frame looks polished and professional.",
    icon: Palette,
    cardBg: "bg-[#F59E0B]",
    iconBg: "bg-white/25",
    textColor: "text-white",
  },
  {
    title: "Tailored Solutions and Customization",
    description:
      "Recognizing that each project is unique, we offer customized solutions to meet specific client needs. We collaborate closely with you to ensure the final product aligns with your vision and objectives, adapting to various genres and industries for a personalized touch.",
    icon: Puzzle,
    cardBg: "bg-[#2563EB]",
    iconBg: "bg-white/20",
    textColor: "text-white",
  },
  {
    title: "High-Quality Motion Graphics and VFX",
    description:
      "We utilize advanced VFX and motion graphics techniques to add impactful visual elements to your videos. Whether it's dynamic titles, kinetic typography, or complex animations, our team can elevate your narrative with compelling visuals.",
    icon: Sparkles,
    cardBg: "bg-[#DB2777]",
    iconBg: "bg-white/20",
    textColor: "text-white",
  },
  {
    title: "Data Security and Confidentiality",
    description:
      "We prioritize content security and confidentiality, employing strong data protection measures with encrypted transfers and secure storage. Our commitment is to safeguard your intellectual property throughout the editing process.",
    icon: ShieldCheck,
    cardBg: "bg-[#0D9488]",
    iconBg: "bg-white/20",
    textColor: "text-white",
  },
  {
    title: "Precision Audio Editing",
    description:
      "Understanding the importance of audio quality, our specialists use tools such as Pro Tools and Adobe Audition to synchronize sound with visuals, eliminate unwanted noise, and enhance the overall audio experience. Our services include voiceover synchronization, sound effects integration, and music scoring.",
    icon: AudioWaveform,
    cardBg: "bg-[#0891B2]",
    iconBg: "bg-white/20",
    textColor: "text-white",
  },
  {
    title: "Commitment to Excellence",
    description:
      "Our dedication to excellence ensures that every video undergoes thorough checks and refinements to meet the highest standards. We strive to deliver videos that not only meet but exceed client expectations. Partnering with Shevify means working with a team that understands video production intricacies and is passionate about bringing your vision to life with precision and creativity.",
    icon: Award,
    cardBg: "bg-[#EA580C]",
    iconBg: "bg-white/20",
    textColor: "text-white",
  },
];

const FeatureCard = ({ feature }: { feature: Feature }) => {
  const [expanded, setExpanded] = useState(false);
  const Icon = feature.icon;

  return (
    <div className="flex h-full flex-col justify-between gap-4">
      <div>
        <div
          className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl ${feature.iconBg}`}
        >
          <Icon className={`h-6 w-6 ${feature.textColor}`} />
        </div>
        <h3 className={`mb-2 text-base font-bold leading-snug ${feature.textColor}`}>
          {feature.title}
        </h3>
        <p
          className={`m-0 text-sm leading-[1.55] ${feature.textColor} ${
            expanded ? "" : "opacity-90 line-clamp-3"
          }`}
        >
          {feature.description}
        </p>
      </div>
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className={`inline-flex items-center gap-1.5 pt-1.5 text-xs font-bold ${feature.textColor} transition hover:opacity-80`}
      >
        <span>{expanded ? "View less" : "View more"}</span>
        <ChevronDown
          className={`h-4 w-4 transition-transform duration-300 ${
            expanded ? "rotate-180" : ""
          }`}
        />
      </button>
    </div>
  );
};

const WhyShevify = () => {
  const [api, setApi] = useState<CarouselApi | undefined>(undefined);

  useEffect(() => {
    if (!api) {
      return;
    }

    const interval = setInterval(() => {
      if (api.canScrollNext()) {
        api.scrollNext();
      } else {
        api.scrollTo(0);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [api]);

  return (
    <section
      id="why"
      className="relative overflow-hidden bg-white py-10 font-sans md:py-14"
    >
      <div className="mx-auto max-w-[1200px] px-4 md:px-6">
        {/* Header Section */}
        <div className="mb-8 flex flex-wrap items-center gap-x-10 gap-y-4 md:mb-10">
          <div className="min-w-[380px] flex-1">
            <motion.span
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="mb-3 inline-block bg-black px-3 py-1.5 text-[0.8rem] font-bold uppercase tracking-[0.5px] text-white"
            >
              Our Unique Approach To
            </motion.span>
            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.08 }}
              className="text-3xl font-extrabold uppercase leading-[1.1] text-[#111] sm:text-[2.4rem]"
            >
              Post Production &<br />
              Video Editing
            </motion.h1>
          </div>
          <div className="flex min-w-[420px] flex-1 items-start">
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.16 }}
              className="m-0 text-[1rem] leading-[1.6] text-[#333]"
            >
              At Shevify, we are passionate about delivering unparalleled quality in
              every frame, backed by a team with extensive industry experience.
              Whether you're a cinematographer in need of a reliable post-production
              ally or a business seeking expert video editing, we are equipped to
              transform your vision into reality.
            </motion.p>
          </div>
        </div>

        {/* Mobile carousel */}
        <div className="md:hidden">
          <Carousel setApi={setApi} opts={{ align: "start", loop: true }} className="px-2">
            <CarouselContent>
              {features.map((feature) => (
                <CarouselItem key={feature.title}>
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5 }}
                    className={`flex h-full flex-col rounded-2xl p-5 shadow-sm ${feature.cardBg}`}
                  >
                    <FeatureCard feature={feature} />
                  </motion.div>
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>
        </div>

        {/* Features Grid */}
        <div className="hidden grid-cols-1 gap-4 md:grid md:grid-cols-2">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.06 * (index % 2) }}
              whileHover={{ y: -4 }}
              className={`flex flex-col rounded-2xl p-5 shadow-sm transition-shadow duration-300 hover:shadow-lg ${feature.cardBg}`}
            >
              <FeatureCard feature={feature} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhyShevify;
