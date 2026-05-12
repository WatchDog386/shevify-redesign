import { FormEvent, useState } from "react";
import { Mail } from "lucide-react";

const supportEmail = "support@shevify.com";

const HomeContactForm = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const subject = form.subject.trim() || "New message from Shevify website";
    const bodyLines = [
      `Name: ${form.name.trim() || "N/A"}`,
      `Email: ${form.email.trim() || "N/A"}`,
      "",
      form.message.trim() || "",
    ];

    const mailtoUrl = `mailto:${supportEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join("\n"))}`;
    window.location.href = mailtoUrl;
  };

  const inputClass =
    "w-full h-12 rounded-2xl border border-[#d7dbe0] bg-[#f8fafc] px-4 py-3 text-[13px] font-medium text-[#101015] placeholder:text-[#9aa0a6] outline-none transition-all focus:border-[#6d28d9] focus:ring-2 focus:ring-[#6d28d9]/10";

  return (
    <section className="relative overflow-hidden px-4 py-12 sm:px-6 lg:px-8">
      {/* video.png background - only in dark mode */}
      <img
        src="/video.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 h-full w-full select-none object-cover object-center hidden dark:block"
        style={{ imageRendering: "-webkit-optimize-contrast" }}
      />
      {/* overlay for dark mode readability */}
      <div className="absolute inset-0 -z-10 hidden dark:block bg-[linear-gradient(180deg,rgba(0,0,0,0.32)_0%,rgba(0,0,0,0.18)_30%,rgba(0,0,0,0.5)_100%)]" />
      <div className="mx-auto max-w-[1160px]">
        <div className="mb-12 flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-white/30 to-white/20 backdrop-blur-md border border-white/30">
            <Mail size={24} className="text-[#6d28d9]" strokeWidth={1.5} />
          </div>
          <div>
            <h2 className="trusted-display-font text-3xl sm:text-4xl font-extrabold tracking-tight text-[#101015] dark:text-[#eff3ff]">
              Get in Touch
            </h2>
            <p className="mt-1 text-sm text-[#303341] dark:text-[#b5bfd5] font-medium">We'll respond within 24 hours</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <input
              type="text"
              placeholder="Your Name"
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              className={inputClass}
              aria-label="Your Name"
            />
            <input
              type="email"
              placeholder="Email Address"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              className={inputClass}
              aria-label="Email Address"
            />
            <input
              type="text"
              placeholder="Subject"
              value={form.subject}
              onChange={(event) => setForm({ ...form, subject: event.target.value })}
              className={inputClass}
              aria-label="Subject"
            />
          </div>

          <textarea
            rows={5}
            placeholder="How can we help you?"
            value={form.message}
            onChange={(event) => setForm({ ...form, message: event.target.value })}
            className="w-full min-h-[140px] rounded-2xl border border-[#d7dbe0] bg-[#f8fafc] px-4 py-3 text-[13px] font-medium text-[#101015] placeholder:text-[#9aa0a6] outline-none transition-all focus:border-[#6d28d9] focus:ring-2 focus:ring-[#6d28d9]/10 resize-none"
            aria-label="Message"
          />

          <div>
            <button
              type="submit"
              className="inline-flex h-12 min-w-[240px] items-center justify-center rounded-2xl bg-gradient-to-r from-[#6d28d9] to-[#4c1d95] px-8 text-[13px] font-semibold uppercase tracking-[0.08em] text-white shadow-[0_8px_24px_rgba(77,33,143,0.18)] transition-all hover:shadow-[0_12px_36px_rgba(77,33,143,0.22)] hover:-translate-y-0.5 active:translate-y-0"
            >
              Send Message
            </button>
          </div>
        </form>
      </div>
    </section>
  );
};

export default HomeContactForm;