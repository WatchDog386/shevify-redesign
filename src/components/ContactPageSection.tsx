
import { useState, FormEvent } from "react";
import { useToast } from "@/hooks/use-toast";

const initialForm = {
  fullName: "",
  email: "",
  footageLink: "",
  sampleType: "Short",
  style: "",
  deadline: "",
  notes: "",
};

const styleOptions = [
  "Corporate",
  "Social Media",
  "Vlog",
  "Event",
  "Promo",
  "Other",
];

const ContactPageSection = () => {
  const { toast } = useToast();
  const [form, setForm] = useState(initialForm);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.email.trim() || !form.footageLink.trim()) {
      toast({ title: "Please fill in required fields", variant: "destructive" });
      return;
    }
    toast({ title: "Sample request sent!", description: "We'll get back to you within 48 hours." });
    setForm(initialForm);
  };

  return (
    <section className="relative overflow-hidden py-14 px-2 md:py-20 trusted-display-font">
      <img
        src="/contact.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full select-none object-cover object-center"
        style={{ imageRendering: "-webkit-optimize-contrast" }}
      />
      <div className="absolute inset-0 z-10 bg-[linear-gradient(180deg,rgba(0,0,0,0.34)_0%,rgba(0,0,0,0.22)_35%,rgba(0,0,0,0.4)_100%)]" />

      <div className="relative z-20 mx-auto w-full max-w-2xl rounded-lg border border-[#e0e3ea] bg-white shadow-md flex flex-col justify-center items-center">
        <form
          onSubmit={handleSubmit}
          className="w-full p-7 md:p-10 flex flex-col justify-between"
        >
          <p className="text-[15px] font-semibold text-[#7c3aed] uppercase tracking-[0.18em] mb-2">Video Editing Studio</p>
          <h2 className="text-[2rem] md:text-[2.3rem] font-extrabold text-[#23223a] mb-1">Request a <span className="text-[#7c3aed]">Sample</span> Edit</h2>
          <p className="text-[1.08rem] text-[#23223a] mb-6">Send us your footage and get a free 60-second sample within 48 hours.</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Full Name*"
              value={form.fullName}
              onChange={e => setForm({ ...form, fullName: e.target.value })}
              className="h-10 w-full rounded border border-[#d1d5db] bg-[#f8fafc] px-3 text-[1.05rem] text-[#23223a] outline-none focus:border-[#7c3aed]"
              required
            />
            <input
              type="email"
              placeholder="Email*"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              className="h-10 w-full rounded border border-[#d1d5db] bg-[#f8fafc] px-3 text-[1.05rem] text-[#23223a] outline-none focus:border-[#7c3aed]"
              required
            />
            <input
              type="text"
              placeholder="Footage Link (Drive, Dropbox, etc.)*"
              value={form.footageLink}
              onChange={e => setForm({ ...form, footageLink: e.target.value })}
              className="h-10 w-full rounded border border-[#d1d5db] bg-[#f8fafc] px-3 text-[1.05rem] text-[#23223a] outline-none focus:border-[#7c3aed] md:col-span-2"
              required
            />
            <div className="flex gap-2 items-center md:col-span-2 mt-1">
              <span className="font-bold text-[1.05rem] text-[#23223a] mr-2">Sample Type</span>
              {['Short', 'Long', 'Color', 'Motion'].map(type => (
                <button
                  type="button"
                  key={type}
                  className={`px-3 py-1 rounded-full border text-[1.01rem] font-bold transition-colors ${form.sampleType === type ? 'bg-[#7c3aed] text-white border-[#7c3aed]' : 'bg-white text-[#7c3aed] border-[#e0e3ea]'}`}
                  onClick={() => setForm({ ...form, sampleType: type })}
                >
                  {type}
                </button>
              ))}
            </div>
            <select
              value={form.style}
              onChange={e => setForm({ ...form, style: e.target.value })}
              className="h-10 w-full rounded border border-[#d1d5db] bg-[#f8fafc] px-3 text-[1.05rem] text-[#23223a] outline-none focus:border-[#7c3aed]"
            >
              <option value="">Select style...</option>
              {styleOptions.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
            <input
              type="date"
              placeholder="Deadline"
              value={form.deadline}
              onChange={e => setForm({ ...form, deadline: e.target.value })}
              className="h-10 w-full rounded border border-[#d1d5db] bg-[#f8fafc] px-3 text-[1.05rem] text-[#23223a] outline-none focus:border-[#7c3aed]"
            />
            <input
              type="text"
              placeholder="Additional notes (Mood, music, etc.)"
              value={form.notes}
              onChange={e => setForm({ ...form, notes: e.target.value })}
              className="h-10 w-full rounded border border-[#d1d5db] bg-[#f8fafc] px-3 text-[1.05rem] text-[#23223a] outline-none focus:border-[#7c3aed] md:col-span-2"
            />
          </div>
          <div className="mt-7">
            <button
              type="submit"
              className="w-full h-11 bg-[#7c3aed] text-white rounded font-extrabold text-[1.13rem] tracking-wide hover:bg-[#5b21b6] transition-colors"
            >
              REQUEST FREE SAMPLE &rarr;
            </button>
            <p className="text-center text-xs text-[#7c3aed] mt-2">Free, no obligation. Questions? <span className="underline cursor-pointer">Contact us</span></p>
          </div>
        </form>
      </div>

      {/* Careers — apply via email */}
      <div className="relative z-20 mx-auto mt-5 w-full max-w-2xl rounded-lg border border-[#e0e3ea] bg-white shadow-md p-6 md:p-7 flex flex-col items-center gap-3 text-center">
        <h3 className="text-[1.15rem] md:text-[1.3rem] font-extrabold text-[#23223a]">
          Want to join the team?
        </h3>
        <p className="text-[0.95rem] leading-relaxed text-[#555] max-w-[420px]">
          Send your application, portfolio links, and the role you're interested in straight to
          our careers inbox.
        </p>
        <a
          href="mailto:careers@shevify.com?subject=Job%20Application"
          className="inline-flex h-11 items-center justify-center rounded-full bg-brand-accent px-8 font-extrabold text-white transition-colors hover:bg-brand-hover"
        >
          Apply via Email
        </a>
      </div>
    </section>
  );
};

export default ContactPageSection;