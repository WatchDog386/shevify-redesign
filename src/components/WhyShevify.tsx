import { Link } from "react-router-dom";

const WhyShevify = () => {
  return (
    <section id="why" className="relative z-10 -mt-10 overflow-hidden py-2 pt-12 font-sans transition-colors md:-mt-16 md:py-4 md:pt-20 lg:-mt-24 lg:py-8 lg:pt-28">
      <img
        src="/contact.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full select-none object-cover object-center"
        style={{ imageRendering: "-webkit-optimize-contrast" }}
      />
      <div className="absolute inset-0 z-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.42)_0%,rgba(255,255,255,0.16)_30%,rgba(255,255,255,0.6)_100%)] dark:bg-[linear-gradient(180deg,rgba(0,0,0,0.26)_0%,rgba(0,0,0,0.14)_30%,rgba(0,0,0,0.44)_100%)]" />

      <div className="relative z-10 mx-auto w-full max-w-[1240px] px-4 sm:px-6">
        <div className="grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
          <div className="max-w-[680px]">
            <div className="inline-flex items-center rounded-full border border-white/15 bg-black/25 px-3 py-1 text-[12px] font-bold uppercase tracking-[0.22em] text-[#ffb0a6] drop-shadow-[0_2px_8px_rgba(0,0,0,0.7)]">
              Reclaim your creative freedom
            </div>

            <h2 className="mt-3 max-w-[14ch] text-[2.7rem] font-semibold leading-[0.94] tracking-[-0.05em] text-[#0f0f0f] drop-shadow-[0_6px_18px_rgba(0,0,0,0.82)] dark:text-white sm:text-[3.45rem] md:text-[4.2rem] lg:text-[4.9rem]">
              Why Grow With Shevify?
            </h2>

            <p className="mt-4 max-w-[58ch] text-[14px] leading-[1.75] text-white/85 drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)] sm:text-[15px] md:text-[16px]">
              Editing is the most time-consuming part of the process. Hand the grunt work to SHEVIFY and free up dozens of hours each month for brainstorming, filming, and connecting with your audience.
            </p>

            <ul className="mt-5 grid gap-2 text-[14px] leading-[1.6] text-white/85 drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)] sm:grid-cols-2 sm:text-[15px]">
              <li className="flex items-start gap-2 rounded-2xl border border-white/10 bg-black/25 px-3 py-2.5 backdrop-blur-sm">
                <span className="mt-[2px] font-bold text-[#ffb0a6]">+</span>
                <span>Professional polish that pops</span>
              </li>
              <li className="flex items-start gap-2 rounded-2xl border border-white/10 bg-black/25 px-3 py-2.5 backdrop-blur-sm">
                <span className="mt-[2px] font-bold text-[#ffb0a6]">+</span>
                <span>Predictable pricing, zero surprises</span>
              </li>
              <li className="flex items-start gap-2 rounded-2xl border border-white/10 bg-black/25 px-3 py-2.5 backdrop-blur-sm">
                <span className="mt-[2px] font-bold text-[#ffb0a6]">+</span>
                <span>Multi-platform optimization</span>
              </li>
              <li className="flex items-start gap-2 rounded-2xl border border-white/10 bg-black/25 px-3 py-2.5 backdrop-blur-sm">
                <span className="mt-[2px] font-bold text-[#ffb0a6]">+</span>
                <span>Faster turnaround times</span>
              </li>
            </ul>

            <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-[46ch] text-[13px] leading-[1.65] text-white/75 drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)] sm:text-[14px]">
                Creators love us for reliability and results. We make creativity effortless, reliable, and impactful for every creator.
              </p>

              <Link
                to="/pricing"
                className="inline-flex shrink-0 items-center justify-center rounded-full bg-[#f05041] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#d64134]"
              >
                Get Started
              </Link>
            </div>
          </div>

          <div className="relative flex justify-center lg:justify-end">
            <div className="relative w-full max-w-[520px] overflow-hidden rounded-[28px] border border-white/60 bg-white p-2 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.18)] backdrop-blur-sm transition-colors dark:border-[#2b3449] dark:bg-[#11192b]">
              <img
                src="/back.png"
                alt="Video editing workspace"
                className="aspect-[16/10] w-full rounded-[22px] object-cover"
              />
              <div className="pointer-events-none absolute inset-2 rounded-[22px] ring-1 ring-inset ring-white/10" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default WhyShevify;