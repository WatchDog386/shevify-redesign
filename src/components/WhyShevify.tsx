import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronDown } from "lucide-react";

type Feature = {
  title: string;
  description: string;
  category: string;
  img: string;
};

const features: Feature[] = [
  {
    category: "Editing",
    title: "Advanced Editing Techniques",
    description:
      "We incorporate the latest video editing advancements, such as AI-driven software and machine learning algorithms, to create visually stunning and optimized videos. These technologies improve video quality, minimize noise, and create seamless transitions that engage viewers.",
    img: "https://i.pinimg.com/736x/1d/a8/45/1da845b5b397bf3bafa7d890da64a41f.jpg",
  },
  {
    category: "Workflow",
    title: "Efficient Workflow and Project Management",
    description:
      "Our streamlined workflow focuses on maximizing efficiency and reducing turnaround times. By using collaborative platforms and cloud-based project management tools, we ensure smooth communication and coordination, facilitating real-time feedback and revisions throughout the editing process.",
    img: "https://i.pinimg.com/736x/9e/13/cc/9e13ccb59b1bb04e08b850ab374eb44f.jpg",
  },
  {
    category: "Color",
    title: "Comprehensive Color Grading and Correction",
    description:
      "Our experts use industry-standard tools like DaVinci Resolve and Adobe Premiere Pro for sophisticated color grading and correction. By fine-tuning color palettes, we enhance mood, maintain consistency, and match your creative vision, ensuring each frame looks polished and professional.",
    img: "https://i.pinimg.com/1200x/b8/53/c8/b853c86498c130b0d7a72804bb3171b8.jpg",
  },
  {
    category: "Custom",
    title: "Tailored Solutions and Customization",
    description:
      "Recognizing that each project is unique, we offer customized solutions to meet specific client needs. We collaborate closely with you to ensure the final product aligns with your vision and objectives, adapting to various genres and industries for a personalized touch.",
    img: "https://i.pinimg.com/736x/5c/09/60/5c096011319b58e052d3161642d6aff7.jpg",
  },
  {
    category: "Motion",
    title: "High-Quality Motion Graphics and VFX",
    description:
      "We utilize advanced VFX and motion graphics techniques to add impactful visual elements to your videos. Whether it's dynamic titles, kinetic typography, or complex animations, our team can elevate your narrative with compelling visuals.",
    img: "https://i.pinimg.com/736x/4a/f7/da/4af7da83ba7fc7e7d3cdf72606914025.jpg",
  },
  {
    category: "Security",
    title: "Data Security and Confidentiality",
    description:
      "We prioritize content security and confidentiality, employing strong data protection measures with encrypted transfers and secure storage. Our commitment is to safeguard your intellectual property throughout the editing process.",
    img: "https://i.pinimg.com/736x/7b/77/01/7b7701b7e3c5c88525af00c422809cb3.jpg",
  },
  {
    category: "Audio",
    title: "Precision Audio Editing",
    description:
      "Understanding the importance of audio quality, our specialists use tools such as Pro Tools and Adobe Audition to synchronize sound with visuals, eliminate unwanted noise, and enhance the overall audio experience. Our services include voiceover synchronization, sound effects integration, and music scoring.",
    img: "https://i.pinimg.com/736x/b3/0c/a6/b30ca6258be26cb5d37b248de1314e44.jpg",
  },
  {
    category: "Excellence",
    title: "Commitment to Excellence",
    description:
      "Our dedication to excellence ensures that every video undergoes thorough checks and refinements to meet the highest standards. We strive to deliver videos that not only meet but exceed client expectations. Partnering with Shevify means working with a team that understands video production intricacies and is passionate about bringing your vision to life with precision and creativity.",
    img: "https://i.pinimg.com/1200x/d6/6b/c5/d66bc5490deb7130e57c5979cd2dbdfc.jpg",
  },
];

const getCategoryStyles = (category: string) => {
  const cat = category.toLowerCase();
  const base =
    "px-4 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-r-full rounded-bl-full rounded-tl-none";
  if (cat.includes("editing")) return `${base} bg-[#e53935] text-white`;
  if (cat.includes("workflow") || cat.includes("team")) return `${base} bg-[#7c3aed] text-white`;
  if (cat.includes("color") || cat.includes("grading")) return `${base} bg-[#f59e0b] text-black`;
  if (cat.includes("custom") || cat.includes("solutions")) return `${base} bg-[#2563eb] text-white`;
  if (cat.includes("motion") || cat.includes("graphics") || cat.includes("vfx")) return `${base} bg-[#db2777] text-white`;
  if (cat.includes("security") || cat.includes("data")) return `${base} bg-[#0d9488] text-white`;
  if (cat.includes("audio") || cat.includes("sound")) return `${base} bg-[#0891b2] text-white`;
  if (cat.includes("excellence") || cat.includes("commitment") || cat.includes("quality")) return `${base} bg-[#ea580c] text-white`;
  return `${base} bg-[#e53935] text-white`;
};

const FeatureCard = ({ item, index }: { item: Feature; index: number }) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.45, delay: index * 0.08 }}
      className="group flex h-full flex-col"
    >
      <div className="relative h-[220px] shrink-0 overflow-hidden rounded-[2px] bg-black md:h-[250px]">
        <img
          src={item.img}
          alt={item.title}
          loading="lazy"
          className="h-full w-full object-cover object-[center_35%] transition-transform duration-500 group-hover:scale-105"
        />
        <span className={`absolute left-3 top-3 ${getCategoryStyles(item.category)}`}>
          {item.category}
        </span>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
      </div>

      <div className="pt-4">
        <div className="mb-3 flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#e53935] text-sm font-bold text-white">
            {item.title.charAt(0)}
          </div>
          <div>
            <h3 className="text-[16px] font-semibold leading-tight text-[#111] transition-colors group-hover:text-[#e53935] md:text-[18px]">
              {item.title}
            </h3>
            <p className="text-[11px] font-medium uppercase tracking-wider text-[#e53935]">
              {item.category}
            </p>
          </div>
        </div>

        <p className={`text-[13px] font-medium leading-relaxed text-gray-600 ${expanded ? "" : "line-clamp-2"}`}>
          &ldquo;{item.description}&rdquo;
        </p>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="mt-1.5 inline-flex items-center gap-1 self-start text-[9px] font-semibold uppercase tracking-widest text-[#e53935] transition hover:opacity-80 sm:text-[10px]"
        >
          <span>{expanded ? "Show less" : "Show more"}</span>
          <ChevronDown
            className={`h-3 w-3 transition-transform duration-300 ${expanded ? "rotate-180" : ""}`}
          />
        </button>
      </div>
    </motion.article>
  );
};

const WhyShevify = () => {
  return (
    <section
      id="why"
      className="relative overflow-hidden bg-[#f2f3f5] py-16 md:py-24"
    >
      <div className="mx-auto max-w-[1400px] px-4 lg:px-8">
        {/* Header Section */}
        <div className="mb-8 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between md:mb-12">
          <motion.h2
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-4xl font-light leading-[1.1] text-[#111] md:text-[44px]"
          >
            Why <span className="font-semibold text-[#e53935]">Shevify</span>?
          </motion.h2>
        </div>

        {/* Features Grid - rows of 3, last two centered */}
        <div className="flex flex-col gap-3 sm:gap-6 lg:grid lg:grid-cols-3">
          {features.slice(0, 6).map((item, idx) => (
            <FeatureCard key={item.title} item={item} index={idx} />
          ))}

          <div className="flex flex-col gap-3 sm:gap-6 lg:col-span-3 lg:flex lg:flex-row lg:justify-center lg:gap-6">
            {features.slice(6).map((item, idx) => (
              <div key={item.title} className="lg:w-[calc(33.333%_-_1rem)]">
                <FeatureCard item={item} index={idx + 6} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default WhyShevify;
