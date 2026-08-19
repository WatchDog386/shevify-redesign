import { useEffect, useRef, useState } from "react";
import { motion, useInView, animate } from "framer-motion";

type Stat = {
  value: number;
  suffix: string;
  label: string;
  description: string;
  color: string;
};

const stats: Stat[] = [
  {
    value: 15000,
    suffix: "+",
    label: "Videos Delivered",
    description: "Short-form and long-form edits shipped to happy clients.",
    color: "text-[#3b6cf7]",
  },
  {
    value: 15,
    suffix: "+",
    label: "Expert Editors",
    description: "A hand-picked team ready to plug into your workflow.",
    color: "text-[#f0514e]",
  },
  {
    value: 24,
    suffix: "hr",
    label: "Avg. Turnaround",
    description: "From footage to polished video in under a day.",
    color: "text-[#f7a531]",
  },
  {
    value: 98,
    suffix: "%",
    label: "Client Retention",
    description: "Creators and brands that stay with us month after month.",
    color: "text-[#8e4bff]",
  },
];

const CountUp = ({ value, suffix, className }: { value: number; suffix: string; className: string }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, value, {
      duration: 1.8,
      ease: "easeOut",
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, value]);

  return (
    <span ref={ref} className={className}>
      {display.toLocaleString("en-US")}
      {suffix}
    </span>
  );
};

const Metrics = () => {
  return (
    <section className="relative overflow-hidden bg-[#f2f3f5] py-10 font-sans md:py-24">
      {/* Soft ambient blobs */}
      <div className="pointer-events-none absolute -left-32 top-1/3 h-96 w-96 rounded-full bg-[#3b6cf7]/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-[#f0514e]/10 blur-3xl" />

      <div className="relative mx-auto w-full max-w-[1240px] px-4 md:px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.5 }}
          className="mx-auto mb-8 max-w-[720px] text-center md:mb-16"
        >
          <div className="mb-4 inline-flex items-center gap-2">
            <div className="h-[1.5px] w-6 bg-[#e53935]" />
            <span className="text-[10px] font-bold uppercase tracking-[2.5px] text-[#e53935]">
              Proven Results
            </span>
            <div className="h-[1.5px] w-6 bg-[#e53935]" />
          </div>
          <h2 className="text-2xl font-semibold leading-[1.08] tracking-[-0.02em] text-[#111] md:text-[46px]">
            Numbers that <span className="text-[#e53935]">speak</span> for themselves
          </h2>
          <p className="mt-4 text-[15px] font-medium leading-relaxed text-gray-500">
            From short-form edits to full-scale campaigns, our editors keep brands
            publishing at speed — without compromising on quality.
          </p>
        </motion.div>

        {/* Stat band */}
        <div className="grid grid-cols-4 gap-x-1 gap-y-6 lg:grid-cols-4 lg:gap-y-0">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.5, delay: index * 0.12 }}
              className="relative px-1 py-2 text-center lg:px-4 lg:border-l lg:border-black/10 lg:first:border-l-0"
            >
              {/* Top accent line */}
              <motion.div
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.15 + index * 0.12 }}
                className={`mx-auto mb-5 hidden h-[3px] w-12 origin-center rounded-full lg:block ${stat.color.replace("text-", "bg-")}`}
              />

              <CountUp
                value={stat.value}
                suffix={stat.suffix}
                className={`block text-[22px] font-extrabold leading-none tracking-[-0.03em] sm:text-[28px] md:text-[60px] lg:text-[64px] ${stat.color}`}
              />
              <p className="mt-2 text-[9px] font-bold uppercase tracking-[0.08em] text-[#111] md:mt-3 md:text-[13px]">
                {stat.label}
              </p>
              <p className="mx-auto mt-2 hidden max-w-[200px] text-[12px] font-medium leading-relaxed text-gray-500 lg:block">
                {stat.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Metrics;
