const FaqHero = () => {
  return (
    <section className="relative isolate overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: "url('https://img.freepik.com/premium-photo/faq-frequently-asked-questions-3d-illustration_118019-7046.jpg')" }}
      />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(8,12,23,0.82)_0%,rgba(8,12,23,0.6)_48%,rgba(8,12,23,0.7)_100%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(255,88,72,0.16),transparent_45%)]" />

      <div className="relative mx-auto flex min-h-[520px] w-full max-w-[1280px] items-start px-6 pb-10 pt-10 md:px-10 md:pt-36 lg:min-h-[540px]">
        <div className="mx-auto w-full max-w-[840px] text-center text-white">
          <p className="text-[11px] font-bold uppercase tracking-[0.32em] text-[#ff5a4d] md:text-[12px]">
            Support Center
          </p>

          <h1 className="mt-2 text-[2rem] font-semibold leading-[1.08] tracking-[-0.02em] text-[#f2f6ff] md:text-[2.8rem]">
            Frequently Asked
            <span className="block text-[#ff4f43]">Questions</span>
          </h1>

          <p className="mx-auto mt-3 max-w-[700px] text-[0.98rem] font-medium leading-[1.6] text-[#d2d9e8] md:text-[1.08rem]">
            Find answers about file uploads, AI takeoff, cost calculation, and exporting quotes quickly and effortlessly.
          </p>

          <div className="mx-auto mt-7 flex w-full max-w-[640px] flex-col items-center gap-3 sm:flex-row sm:gap-0">
            <input
              type="text"
              readOnly
              value="Search by topic or keyword..."
              aria-label="Search FAQ"
              className="h-14 w-full rounded-[2px] border border-white/15 bg-[#091021] px-5 text-[1rem] font-medium text-[#dbe4f6] outline-none sm:rounded-r-none"
            />
            <button
              type="button"
              className="h-14 w-full min-w-[190px] rounded-full bg-[#ff4a42] px-7 text-[0.95rem] font-extrabold uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#ff2b20] sm:w-auto sm:rounded-l-none"
            >
              Search
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FaqHero;
