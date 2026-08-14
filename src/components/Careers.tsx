import { motion } from "framer-motion";
import { Link } from "react-router-dom";

const DISPLAY_FONT = "Anton, Impact, Haettenschweiler, 'Arial Narrow Bold', sans-serif";

const perks = [
  {
    title: "Clear role scope before you start",
    body: "Every open position ships with a defined job description covering responsibilities, tools, and growth path — so you know exactly what you're signing up for before you apply.",
  },
  {
    title: "Structured onboarding & training",
    body: "New team members go through guided onboarding covering our editing standards, brand guidelines, and delivery formats across social, walkthrough, and promotional work.",
  },
  {
    title: "Feedback-driven growth",
    body: "Work moves through structured review checkpoints with version tracking and clear revision notes, so every project sharpens your edits — and your skills.",
  },
  {
    title: "Dedicated teams, remote-friendly",
    body: "You're assigned a consistent team and client base after onboarding, cutting re-briefing time and helping you build work you're proud of from anywhere.",
  },
];

const Careers = () => {
  return (
    <section id="careers" className="relative overflow-hidden bg-white py-16 font-sans md:py-24">
      <div className="mx-auto flex w-full max-w-[1200px] flex-wrap gap-12 px-4 md:px-6 md:gap-[60px]">
        {/* Left column */}
        <div className="min-w-[300px] flex-1">
          <motion.h2
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="max-w-[20ch] text-[2.2rem] uppercase leading-[1.05] tracking-[-0.5px] text-black md:text-[2.5rem]"
            style={{ fontFamily: DISPLAY_FONT }}
          >
            Why choose a career at Shevify
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mb-10 max-w-[560px] text-[0.95rem] leading-[1.6] text-[#444]"
          >
            We're growing a team of editors, motion designers, and creative operators who care
            about craft. Open roles come with clear responsibilities, structured onboarding
            through our production standards, and a workflow built on feedback — not guesswork.
            If you're ready to ship great work at scale, we'd love to hear from you.
          </motion.p>

          {/* Image with red L-shape accent */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="relative max-w-full pb-5"
          >
            <img
              src="https://i.pinimg.com/736x/df/86/7e/df867eaa91ec42a56f30a766a650a5af.jpg"
              alt="Shevify team working together"
              loading="lazy"
              className="block w-full"
            />
            {/* Red L-shape accent */}
            <div
              className="absolute right-[15%] z-[2] h-[130px] w-[150px]"
              style={{ bottom: "-20px" }}
              aria-hidden="true"
            >
              <span className="absolute bottom-0 right-0 h-[130px] w-[35px] bg-[#ef4444]" />
              <span className="absolute bottom-0 right-0 h-[35px] w-[150px] bg-[#ef4444]" />
            </div>
          </motion.div>
        </div>

        {/* Right column */}
        <div className="flex min-w-[300px] flex-1 flex-col gap-[35px] pt-2.5">
          {perks.map((perk, i) => (
            <motion.div
              key={perk.title}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="flex items-start gap-5"
            >
              {/* Red icon with white slash */}
              <div className="relative mt-[3px] h-7 w-7 shrink-0 bg-[#ef4444]">
                <span
                  className="absolute left-1/2 top-1/2 h-[20px] w-[2px] bg-white"
                  style={{ transform: "translate(-50%, -50%) rotate(45deg)" }}
                />
              </div>
              <div>
                <h3 className="mb-2 text-[1.1rem] font-bold text-[#111]">{perk.title}</h3>
                <p className="text-[0.9rem] leading-[1.5] text-[#555]">{perk.body}</p>
              </div>
            </motion.div>
          ))}

          {/* Apply actions */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.35 }}
            className="mt-2.5 flex flex-col items-start gap-3 pr-0 md:pr-[20%]"
          >
            <Link
              to="/contact"
              className="rounded-[2px] border-[1px] border-[#777] px-6 py-2 text-[0.9rem] text-[#333] transition-colors hover:bg-[#f5f5f5]"
            >
              Apply Now
            </Link>
            <p className="text-[0.85rem] text-[#555]">
              Don't see your role? Email us at{" "}
              <a
                href="mailto:careers@shevify.com"
                className="font-semibold text-[#ef3c3e] hover:underline"
              >
                careers@shevify.com
              </a>
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Careers;