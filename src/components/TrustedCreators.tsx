import { motion } from "framer-motion";
import { Link } from "react-router-dom";

const ease = [0.22, 1, 0.36, 1] as const;

const arcCards = [
  {
    image:
      "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&q=80",
    className:
      "h-[105px] w-[72px] rotate-[-12deg] translate-y-10 scale-[0.9] z-[1] md:h-[180px] md:w-[140px]",
  },
  {
    image:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&q=80",
    className:
      "h-[130px] w-[95px] rotate-[-8deg] translate-y-5 scale-[1.0] z-[2] md:h-[260px] md:w-[180px]",
  },
  {
    image:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&q=80",
    className:
      "h-[145px] w-[110px] rotate-[-4deg] translate-y-1 scale-[1.1] z-[3] md:h-[300px] md:w-[210px]",
  },
  {
    image:
      "https://images.unsplash.com/photo-1557862921-37829c790f19?w=600&q=80",
    className:
      "h-[160px] w-[165px] -translate-y-2 scale-[1.2] z-[4] md:h-[350px] md:w-[540px]",
  },
  {
    image:
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&q=80",
    className:
      "h-[145px] w-[110px] rotate-[4deg] translate-y-1 scale-[1.1] z-[3] md:h-[300px] md:w-[210px]",
  },
  {
    image:
      "https://images.unsplash.com/photo-1528892952291-009c663ce843?w=400&q=80",
    className:
      "h-[130px] w-[95px] rotate-[8deg] translate-y-5 scale-[1.0] z-[2] md:h-[260px] md:w-[180px]",
  },
  {
    image:
      "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=400&q=80",
    className:
      "h-[105px] w-[72px] rotate-[12deg] translate-y-10 scale-[0.9] z-[1] md:h-[180px] md:w-[140px]",
  },
];

const TrustedCreators = () => {
  return (
    <section
      id="trusted-creators"
      className="relative flex min-h-[80vh] flex-col items-center justify-center overflow-hidden bg-[#0a0a0a] px-4 py-10 text-center text-white md:px-6 md:py-16"
    >
      {/* Ambient glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[-10%] h-[50vh] w-[70vw] blur-[60px]"
        style={{
          background:
            "radial-gradient(circle, rgba(168,38,26,0.45) 0%, rgba(10,10,10,0) 70%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[-20%] h-[50vh] w-[70vw] blur-[60px]"
        style={{
          background:
            "radial-gradient(circle, rgba(168,38,26,0.35) 0%, rgba(10,10,10,0) 70%)",
        }}
      />

      <div className="relative z-[1] flex w-full flex-col items-center">
        {/* Eyebrow - matches ScheduleDemoSection */}
        <motion.span
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease }}
          className="mb-4 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[2.5px] text-gray-500 md:text-[11px]"
        >
          <span className="h-[1.5px] w-6 bg-[#f0514e]" />
          Creators who move with Shevify
          <span className="h-[1.5px] w-6 bg-[#f0514e]" />
        </motion.span>

        {/* Main headline - matches ScheduleDemoSection h3 style */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease }}
          className="mb-6 text-2xl md:text-4xl leading-[1.15] tracking-tight text-white md:text-[44px]"
        >
          <span className="font-light">Hire your professional </span>
          <span className="font-bold text-[#f0514e]">video editor</span>{" "}
          today!
        </motion.h1>

        {/* Fanned image arc */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, delay: 0.1, ease }}
          className="perspective-[1200px] mb-6 flex w-full max-w-[1300px] items-center justify-center scale-[0.72] md:mb-8 md:scale-120"
        >
          {arcCards.map((card, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.5 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.15 + index * 0.08, ease }}
              className={`-mx-[4%] rounded-2xl bg-[#222] bg-cover bg-center shadow-[0_15px_35px_rgba(0,0,0,0.6)] transition-transform duration-300 hover:scale-[1.02] ${card.className}`}
              style={{ backgroundImage: `url(${card.image})` }}
            />
          ))}
        </motion.div>

        {/* Sub-headline - matches ScheduleDemoSection */}
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2, ease }}
          className="mb-4 text-[12px] md:text-[13px] text-gray-400 leading-relaxed"
        >
          Join thousands of top creators!
        </motion.p>

        {/* CTA buttons - match ScheduleDemoSection button style */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.25, ease }}
          className="flex w-full max-w-md flex-row items-center justify-center gap-3 md:w-auto md:max-w-none md:gap-6"
        >
          <Link
            to="/pricing"
            className="trusted-display-font inline-flex h-[48px] flex-1 items-center justify-center rounded-full bg-[#eb4537] px-4 text-[0.95rem] font-bold text-white shadow-[0_10px_20px_rgba(235,69,55,0.3)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#d13c30] hover:shadow-[0_15px_25px_rgba(235,69,55,0.4)] md:h-[60px] md:flex-none md:px-14 md:text-[1.25rem]"
          >
            Get Started
          </Link>
          <Link
            to="/schedule-demo"
            className="trusted-display-font inline-flex h-[48px] flex-1 items-center justify-center rounded-full border-2 border-[#f0514e] bg-transparent px-4 text-[0.95rem] font-bold text-white transition-all duration-200 hover:bg-[#f0514e] md:h-[60px] md:flex-none md:px-14 md:text-[1.25rem]"
          >
            Book a Call
          </Link>
        </motion.div>
      </div>

      {/* Floating help button */}
      <Link
        to="/schedule-demo"
        className="fixed bottom-8 right-8 z-[100] flex items-center gap-2 rounded-[30px] bg-[#ff0000] px-6 py-3 text-[0.9rem] font-bold text-white shadow-[0_5px_15px_rgba(255,0,0,0.4)] transition-transform hover:scale-105"
      >
        <span aria-hidden="true">&#10024;</span> Questions? Get answers
      </Link>
    </section>
  );
};

export default TrustedCreators;