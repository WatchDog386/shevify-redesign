import { useState, useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Send } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const Contact = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });
  const { toast } = useToast();
  const [form, setForm] = useState({
    department: "Sales",
    firstName: "",
    lastName: "",
    company: "",
    email: "",
    phone: "",
    country: "Kenya",
    message: "",
    acceptTerms: false,
    acceptMarketing: false,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.firstName.trim() || !form.lastName.trim() || !form.email.trim() || !form.acceptTerms) {
      toast({ title: "Please fill in required fields", variant: "destructive" });
      return;
    }
    toast({ title: "Message sent!", description: "We'll get back to you within 24 hours." });
    setForm({
      department: "Sales",
      firstName: "",
      lastName: "",
      company: "",
      email: "",
      phone: "",
      country: "Kenya",
      message: "",
      acceptTerms: false,
      acceptMarketing: false,
    });
  };

  const inputClass = "w-full bg-background/90 border border-border rounded-md px-4 py-3 text-foreground placeholder:text-muted-foreground/60 focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-all text-sm";

  return (
    <section id="contact" className="bg-secondary" ref={ref}>
      <div className="relative overflow-hidden py-20 md:py-24">

        <div className="max-w-7xl mx-auto px-4 md:px-7 relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.35, ease: "easeOut" }}
          >
            <h2 className="text-4xl md:text-6xl font-semibold tracking-tight">Get in Touch Today</h2>
            <p className="mt-5 text-base md:text-lg text-muted-foreground">You can reach us on WhatsApp</p>
            <a
              href="https://wa.me/message/N2AWPSN2IGVNF1"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-2 text-base font-bold text-primary underline decoration-primary/50 underline-offset-4 transition-colors hover:text-primary/80 md:text-lg"
            >
              https://wa.me/message/N2AWPSN2IGVNF1
            </a>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto cinematic-inner section-padding">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.1, duration: 0.32, ease: "easeOut" }}
          onSubmit={handleSubmit}
          className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10 items-start"
        >
          <div className="cinematic-panel p-5 md:p-7">
            <select
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
              className={inputClass}
            >
              <option>Sales</option>
              <option>Support</option>
              <option>Partnerships</option>
            </select>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input type="text" placeholder="First Name*" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} className={inputClass} required />
              <input type="text" placeholder="Last Name*" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} className={inputClass} required />
              <input type="text" placeholder="Company*" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} className={inputClass} />
              <input type="email" placeholder="Business Email*" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputClass} required />
              <input type="tel" placeholder="Phone Number*" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputClass} />
              <select value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} className={inputClass}>
                <option>Kenya</option>
                <option>United States</option>
                <option>Canada</option>
                <option>United Kingdom</option>
              </select>
              <textarea
                placeholder="Please describe how Postpidia can support you*"
                rows={5}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className={inputClass + " sm:col-span-2 resize-none"}
              />
            </div>

            <div className="mt-5 space-y-4 text-sm">
              <label className="flex items-start gap-3 text-muted-foreground">
                <input
                  type="checkbox"
                  checked={form.acceptTerms}
                  onChange={(e) => setForm({ ...form, acceptTerms: e.target.checked })}
                  className="mt-1 h-4 w-4 accent-primary"
                />
                <span>
                  I accept the <span className="text-primary">general and supplementary terms &amp; conditions</span>.*
                </span>
              </label>

              <label className="flex items-start gap-3 text-muted-foreground">
                <input
                  type="checkbox"
                  checked={form.acceptMarketing}
                  onChange={(e) => setForm({ ...form, acceptMarketing: e.target.checked })}
                  className="mt-1 h-4 w-4 accent-primary"
                />
                <span>I agree to receiving additional marketing communication.</span>
              </label>

              <button type="submit" className="bg-[#0ea5e9] text-white px-8 py-3 font-bold text-sm rounded-full hover:bg-[#0284c7] transition-all shadow-md flex items-center gap-2">
                Send Message <Send size={16} />
              </button>
            </div>
          </div>

          <div className="pt-1">
            <p className="text-primary text-lg font-bold">Contact Us</p>
            <h3 className="text-4xl md:text-6xl font-extrabold leading-tight mt-3">
              Provide blazing fast remote support, keep customers happy, and propel your business forward.
            </h3>

            <div className="mt-9 space-y-5">
              <div className="border-b border-primary/45 pb-4">
                <p className="text-5xl font-extrabold text-primary">1 Billion+</p>
                <p className="mt-1 text-sm text-muted-foreground">downloads worldwide</p>
              </div>
              <div className="border-b border-primary/45 pb-4">
                <p className="text-5xl font-extrabold text-primary">200K+</p>
                <p className="mt-1 text-sm text-muted-foreground">companies use Postpidia</p>
              </div>
              <div className="border-b border-primary/45 pb-4">
                <p className="text-5xl font-extrabold text-primary">190</p>
                <p className="mt-1 text-sm text-muted-foreground">countries with monthly active users</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Contact;
