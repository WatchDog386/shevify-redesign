import { FormEvent, useState } from "react";

const supportEmail = "support@shevify.com";

const HomeContactForm = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const subject = `New inquiry from ${form.name.trim() || "Shevify website"}`;
    const bodyLines = [
      `Name: ${form.name.trim() || "N/A"}`,
      `Email: ${form.email.trim() || "N/A"}`,
      `Phone: ${form.phone.trim() || "N/A"}`,
      "",
      form.message.trim() || "",
    ];

    const mailtoUrl = `mailto:${supportEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join("\n"))}`;
    window.location.href = mailtoUrl;
  };

  const labelClass = "text-[13px] font-semibold text-[#f4f4f2] header-support-font";
  const inputClass =
    "h-11 w-full rounded-lg border border-[#2f2f2f] bg-[#222227] px-4 text-[13px] font-medium text-[#f4f5f6] placeholder:text-[#8f8f8f] outline-none transition-colors focus:border-[#c9a24a]";

  return (
    <section className="relative overflow-hidden px-4 pt-16 pb-16 sm:px-6 sm:pt-16 sm:pb-16 md:pt-20 md:pb-20 lg:px-10 lg:pt-24 lg:pb-24 xl:px-12 xl:pb-28">
      <img
        src="/contact.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full select-none object-cover object-center"
        style={{ imageRendering: "-webkit-optimize-contrast" }}
      />
      <div className="absolute inset-0 z-10 bg-[linear-gradient(180deg,rgba(0,0,0,0.58)_0%,rgba(0,0,0,0.34)_35%,rgba(0,0,0,0.7)_100%)]" />

      <div className="relative z-20 mx-auto grid w-full max-w-[1420px] grid-cols-1 gap-8 md:gap-10 lg:grid-cols-[1fr_1.16fr] lg:gap-14 lg:items-center">
        <div className="max-w-[520px] pl-1 md:pl-3 lg:pl-6">
          <h2 className="trusted-display-font text-[2.6rem] font-semibold leading-[0.98] tracking-[-0.02em] text-white md:text-[3rem] lg:text-[3.4rem]">
            Get In Touch
          </h2>
          <p className="mt-5 max-w-[50ch] text-[15px] leading-[1.6] text-white/85 md:text-[16px]">
            Tell us what you need and our team will get back to you.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="w-full rounded-2xl border border-[#0b0b0b] bg-[rgba(6,6,6,0.9)] p-6 shadow-[0_30px_60px_rgba(3,3,3,0.6)] backdrop-blur-sm md:p-8"
        >
          <div className="grid grid-cols-1 gap-3">
            <label className={labelClass}>
              Name
              <input
                type="text"
                placeholder="Francisco Andrade"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                className={`${inputClass} mt-2`}
                aria-label="Name"
                required
              />
            </label>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className={labelClass}>
                Email Address
                <input
                  type="email"
                  placeholder="hello@reallygreatsite.com"
                  value={form.email}
                  onChange={(event) => setForm({ ...form, email: event.target.value })}
                  className={`${inputClass} mt-2`}
                  aria-label="Email Address"
                  required
                />
              </label>

              <label className={labelClass}>
                Phone Number
                <input
                  type="tel"
                  placeholder="123-456-7890"
                  value={form.phone}
                  onChange={(event) => setForm({ ...form, phone: event.target.value })}
                  className={`${inputClass} mt-2`}
                  aria-label="Phone Number"
                />
              </label>
            </div>

            <label className={labelClass}>
              Message
              <textarea
                rows={4}
                placeholder="Hi..."
                value={form.message}
                onChange={(event) => setForm({ ...form, message: event.target.value })}
                className={`mt-2 min-h-[110px] w-full resize-none rounded-lg border border-[#2f2f2f] bg-[#222227] px-4 py-3 text-[13px] font-medium text-[#f4f5f6] placeholder:text-[#8f8f8f] outline-none transition-colors focus:border-[#c9a24a]`}
                aria-label="Message"
                required
              />
            </label>

            <div className="pt-2">
              <button
                type="submit"
                className="ml-auto inline-flex h-10 min-w-[116px] items-center justify-center rounded-md bg-[#b88936] px-5 text-[12px] font-bold uppercase tracking-[0.02em] text-white transition-colors hover:bg-[#a3772c] shadow-[0_8px_28px_rgba(184,137,54,0.18)]"
              >
                Submit <span className="ml-1.5 text-[11px]">▶</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
};

export default HomeContactForm;