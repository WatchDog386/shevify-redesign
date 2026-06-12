interface PageHeadingProps {
  eyebrow: string;
  title: string;
  description: string;
}

const PageHeading = ({ eyebrow, title, description }: PageHeadingProps) => {
  return (
    <section className="mb-8 rounded-2xl border border-[#d4e0eb] bg-[linear-gradient(140deg,#ffffff_0%,#f3f8fc_58%,#e7f1f9_100%)] px-5 py-6 shadow-[0_8px_22px_rgba(19,44,74,0.07)] sm:px-7 sm:py-7">
      <p className="header-support-font text-[0.68rem] font-bold uppercase tracking-[0.18em] text-[#3a6f98]">{eyebrow}</p>
      <h1 className="header-display-font mt-2 text-[1.5rem] font-semibold text-[#1f2f3d] sm:text-[1.9rem]">{title}</h1>
      <p className="header-support-font mt-2 max-w-3xl text-sm font-semibold leading-relaxed text-[#49657a] sm:text-[0.95rem]">{description}</p>
    </section>
  );
};

export default PageHeading;
