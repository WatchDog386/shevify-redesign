const SupportHero = () => {
  return (
    <section className="relative isolate overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: "url('https://thumbs.dreamstime.com/b/3d-person-carrying-contact-us-27360648.jpg')" }}
      />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(8,12,23,0.82)_0%,rgba(8,12,23,0.6)_48%,rgba(8,12,23,0.7)_100%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(255,88,72,0.16),transparent_45%)]" />

      <div className="relative mx-auto flex min-h-[520px] w-full max-w-[1280px] items-start px-6 pb-10 pt-10 md:px-10 md:pt-36 lg:min-h-[540px]">
        <div className="mx-auto w-full max-w-[840px] text-center text-white">
          <p className="text-[11px] font-bold uppercase tracking-[0.32em] text-[#ff5a4d] md:text-[12px]">
            Support Center
          </p>

          <h1 className="mt-2 text-[2rem] font-semibold leading-[1.08] tracking-[-0.02em] text-[#f2f6ff] md:text-[2.8rem]">
            Need Help With Your
            <span className="block text-[#ff4f43]">Project?</span>
          </h1>

          <p className="mx-auto mt-3 max-w-[700px] text-[0.98rem] font-medium leading-[1.6] text-[#d2d9e8] md:text-[1.08rem]">
            Reach out for support, revisions, uploads, and project planning. Our team will respond quickly and keep your content moving.
          </p>

          <div className="mx-auto mt-7 flex w-full max-w-[640px] flex-col items-center gap-3 sm:flex-row sm:gap-0">
            <input
              type="text"
              readOnly
              value="Tell us what you need help with..."
              aria-label="Support request"
              className="h-14 w-full rounded-[2px] border border-white/15 bg-[#091021] px-5 text-[1rem] font-medium text-[#dbe4f6] outline-none sm:rounded-r-none"
            />
            <button
              type="button"
              className="h-14 w-full min-w-[190px] rounded-full bg-[#ec4899] px-7 text-[0.95rem] font-extrabold uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#db1d7e] sm:w-auto sm:rounded-l-none"
            >
              Contact Us
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SupportHero;
