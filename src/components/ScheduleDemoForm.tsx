import { FormEvent, useState } from "react";
import { toast } from "sonner";

const videoCategories = [
  "Short-Form Vertical Video Editing",
  "YouTube Content & Vlogs Video Editing",
  "Video Podcast Production",
  "Social Media Content Repurposing",
  "Social Media Ads",
  "Corporate Testimonials",
  "Product Demos and Unboxing",
  "Real Estate Tours and Walkthrough",
  "Not Sure Yet",
];

const budgetRanges = [
  "$500 - $1,000",
  "$1,000 - $5,000",
  "$5,000 - $10,000",
  "$10,000 - $25,000",
  "$25,000 - $50,000",
  "$50,000 - $100,000",
  "$100,000 - $250,000",
  "$250,000 - $500,000",
  "$500,000 - $1,000,000",
];

const ScheduleDemoForm = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    category: "",
    budget: "",
    message: "",
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!form.name.trim() || !form.email.trim() || !form.category) {
      toast.error("Please fill in all required fields.");
      return;
    }

    const subject = `Demo Request from ${form.name.trim()}`;
    const bodyLines = [
      `Name: ${form.name.trim()}`,
      `Email: ${form.email.trim()}`,
      `Phone: ${form.phone.trim() || "N/A"}`,
      `Company: ${form.company.trim() || "N/A"}`,
      `Video Category Interested In: ${form.category}`,
      `Budget: ${form.budget || "N/A"}`,
      "",
      form.message.trim() || "No additional message.",
    ];

    const mailtoUrl = `mailto:admin@shevify.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join("\n"))}`;
    window.location.href = mailtoUrl;

    toast.success("Demo request submitted! We'll be in touch shortly.");
  };

  const labelClass = "text-sm font-bold text-[#111]";
  const inputClass =
    "h-11 w-full rounded-lg border border-[#d1d5db] bg-white px-4 text-sm font-medium text-[#111] placeholder:text-[#9ca3af] outline-none transition-colors focus:border-[#ef4545] focus:ring-1 focus:ring-[#ef4545]/30";
  const selectClass =
    "h-11 w-full rounded-lg border border-[#d1d5db] bg-white px-4 text-sm font-medium text-[#111] outline-none transition-colors focus:border-[#ef4545] focus:ring-1 focus:ring-[#ef4545]/30";

  return (
    <div className="w-full">
      <div className="rounded-2xl border border-[#e5e5e5] bg-white p-6 shadow-lg md:p-10">
        <h2 className="trusted-display-font text-center text-2xl font-extrabold leading-[1.1] tracking-tight text-[#111] md:text-3xl">
          Schedule a Demo
        </h2>
        <p className="mt-2 text-center text-sm text-[#6b7280]">
          Fill in your details and we'll show you what Shevify can do.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <label className={labelClass}>
              Full Name <span className="text-[#ef4545]">*</span>
              <input
                type="text"
                placeholder="John Doe"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className={`${inputClass} mt-1.5`}
                required
              />
            </label>

            <label className={labelClass}>
              Email <span className="text-[#ef4545]">*</span>
              <input
                type="email"
                placeholder="john@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className={`${inputClass} mt-1.5`}
                required
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <label className={labelClass}>
              Phone
              <input
                type="tel"
                placeholder="123-456-7890"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className={`${inputClass} mt-1.5`}
              />
            </label>

            <label className={labelClass}>
              Company
              <input
                type="text"
                placeholder="Your Company Inc."
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                className={`${inputClass} mt-1.5`}
              />
            </label>
          </div>

          <label className={labelClass}>
            Video Category Interested In <span className="text-[#ef4545]">*</span>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className={`${selectClass} mt-1.5`}
              required
            >
              <option value="">Select a category</option>
              {videoCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </label>

          <label className={labelClass}>
            Budget
            <select
              value={form.budget}
              onChange={(e) => setForm({ ...form, budget: e.target.value })}
              className={`${selectClass} mt-1.5`}
            >
              <option value="">Select your budget range</option>
              {budgetRanges.map((range) => (
                <option key={range} value={range}>
                  {range}
                </option>
              ))}
            </select>
          </label>

          <label className={labelClass}>
            Additional Message
            <textarea
              rows={4}
              placeholder="Tell us about your project or any questions..."
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className={`mt-1.5 min-h-[100px] w-full resize-none rounded-lg border border-[#d1d5db] bg-white px-4 py-3 text-sm font-medium text-[#111] placeholder:text-[#9ca3af] outline-none transition-colors focus:border-[#ef4545] focus:ring-1 focus:ring-[#ef4545]/30`}
            />
          </label>

          <div className="flex justify-center pt-2">
            <button
              type="submit"
              className="inline-flex h-12 items-center justify-center rounded-full bg-[#ef4545] px-10 text-base font-bold text-white shadow-lg shadow-[#ef4545]/30 transition-all duration-200 hover:bg-[#d13a3a] hover:-translate-y-0.5 hover:shadow-[0_15px_25px_rgba(239,69,69,0.4)]"
            >
              Submit Demo Request
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ScheduleDemoForm;