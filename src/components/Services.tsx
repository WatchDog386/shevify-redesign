import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Plus, VideoIcon, YoutubeIcon, Podcast, Share2Icon } from "lucide-react";

const services = [
  {
    icon: VideoIcon,
    title: "Short-Form Video Editing",
    description:
      "Fast hooks, cleaner pacing, and sharper cuts that keep viewers watching until the last second.",
    cardBg: "bg-[#F5F3FF] border-purple-100",
    iconBg: "bg-[#5B21B6]/10 text-[#5B21B6]",
    hoverBorder: "hover:border-[#5B21B6]/40",
    buttonBg: "bg-[#5B21B6]",
  },
  {
    icon: YoutubeIcon,
    title: "YouTube & Vlog Editing",
    description:
      "Long-form videos shaped for momentum, clarity, and better watch time and retention.",
    cardBg: "bg-[#F0FDF4] border-emerald-100",
    iconBg: "bg-emerald-500/10 text-emerald-600",
    hoverBorder: "hover:border-emerald-500/40",
    buttonBg: "bg-[#22C55E]",
  },
  {
    icon: Podcast,
    title: "Video Podcast Production",
    description:
      "Crisp pacing, clean audio presentation, and a premium feel for your best conversations.",
    cardBg: "bg-[#FFFBEB] border-amber-100",
    iconBg: "bg-amber-500/10 text-amber-600",
    hoverBorder: "hover:border-amber-500/40",
    buttonBg: "bg-amber-500",
  },
  {
    icon: Share2Icon,
    title: "Content Repurposing",
    description:
      "Turn one recording into platform-ready assets across Reels, Shorts, TikToks, and more.",
    cardBg: "bg-[#EFF6FF] border-blue-100",
    iconBg: "bg-blue-500/10 text-blue-600",
    hoverBorder: "hover:border-blue-500/40",
    buttonBg: "bg-blue-600",
  },
];

const scheduleDemoSteps = [
  {
    id: "tour-platform",
    titleStart: "Tour ",
    titleHighlight: "the platform",
    titleHighlightClass: "text-[#5B21B6]",
    description:
      "A Shevify rep walks you through the platform and your best-fit services.",
  },
  {
    id: "get-answers",
    titleStart: "Get ",
    titleHighlight: "answers",
    titleHighlightClass: "text-[#5B21B6]",
    description:
      "Ask questions and get clear guidance on how to use Shevify better.",
  },
  {
    id: "choose-plan",
    titleStart: "Choose ",
    titleHighlight: "the right plan",
    titleHighlightClass: "text-[#5B21B6]",
    description:
      "Pick a plan that matches your budget and brand goals.",
  },
];

const Services = () => {
  return (
    <section
      id="services"
      className="relative overflow-hidden bg-white py-16 font-sans md:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 top-10 h-96 w-96 rounded-full bg-[#6D28D9]/10 blur-3xl"
      />
      <div className="relative z-10">
        {/* Our Services Section */}
        <div className="mx-auto max-w-[1500px] px-3 md:px-6 lg:px-10">
          {/* Section Header */}
          <div className="mx-auto mb-12 max-w-2xl text-center md:mb-16">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.5 }}
              className="section-badge-pill justify-center"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Our Services</span>
            </motion.div>
            <motion.h2
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.5, delay: 0.08 }}
              className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl"
            >
              Editing services to <span className="text-[#5B21B6]">grow</span> your
              channel
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.5, delay: 0.16 }}
              className="mt-3 text-sm font-medium text-slate-600 sm:text-base"
            >
              We offer a complete range of video editing services to help your brand
              thrive online.
            </motion.p>
          </div>

          {/* Services Grid */}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {services.map((item, index) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.5, delay: 0.1 + index * 0.08 }}
                  whileHover={{ y: -4 }}
                  className={`group flex flex-col justify-between space-y-6 rounded-3xl border p-6 transition-shadow duration-300 hover:shadow-lg ${item.cardBg} ${item.hoverBorder}`}
                >
                  <div>
                    <div
                      className={`mb-6 flex h-16 w-16 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-110 ${item.iconBg}`}
                    >
                      <Icon className="h-8 w-8" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">{item.title}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">
                      {item.description}
                    </p>
                  </div>
                  <Link
                    to="/services"
                    className="inline-flex items-center gap-2 pt-2 text-xs font-bold text-slate-900 transition hover:text-[#5B21B6]"
                  >
                    <span>Learn more</span>
                    <span className={`flex h-6 w-6 items-center justify-center rounded-full text-white ${item.buttonBg}`}>
                      <Plus className="h-3.5 w-3.5" />
                    </span>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Schedule Demo CTA */}
        <div className="mx-auto mt-16 max-w-[1500px] px-3 md:mt-24 md:px-6 lg:px-10">
          <div className="relative overflow-hidden rounded-3xl bg-[#0B0E2B] p-8 text-white shadow-2xl sm:p-12 lg:p-14">
            {/* Ambient glow */}
            <div
              aria-hidden="true"
              className="absolute -bottom-10 -right-10 h-96 w-96 rounded-full bg-[#5B21B6]/30 blur-3xl"
            />

            <div className="relative z-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
              {/* Left: heading + CTA */}
              <div className="space-y-4">
                <h3 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                  Let's make <br />
                  <span className="text-[#8B5CF6]">things</span> happen
                </h3>
                <p className="max-w-md text-sm leading-relaxed text-slate-300">
                  Schedule a free demo today to learn more about how our video editing
                  services can help your business grow.
                </p>
                <div className="pt-2">
                  <Link
                    to="/schedule-demo"
                    className="inline-flex items-center gap-3 rounded-full bg-white px-6 py-3 text-sm font-bold text-slate-900 transition hover:bg-slate-100"
                  >
                    Get your free proposal
                    <span className="rounded-full bg-[#5B21B6] p-1 text-white">
                      <Plus className="h-3.5 w-3.5" />
                    </span>
                  </Link>
                </div>
              </div>

              {/* Right: steps */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {scheduleDemoSteps.map((step) => (
                  <div
                    key={step.id}
                    className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm"
                  >
                    <h4 className="text-lg font-bold leading-none tracking-tight md:text-xl">
                      {step.titleStart}
                      <span className={step.titleHighlightClass}>{step.titleHighlight}</span>
                    </h4>
                    <p className="mt-2 text-sm leading-relaxed text-slate-300">
                      {step.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Services;