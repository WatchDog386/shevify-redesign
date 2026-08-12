import { Instagram, Linkedin, Youtube, ArrowUp, Mail, Copy } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

const Footer = () => {
  const [copied, setCopied] = useState(false);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText("support@shevify.com");
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard unavailable
    }
  };

  return (
    <footer
      className="relative overflow-hidden font-sans text-white"
      style={{
        background:
          "radial-gradient(circle at 40% 45%, #e84d31 0%, #8a1d1d 30%, #2a080c 65%, #120205 100%)",
      }}
    >
      <div className="mx-auto w-full max-w-[1300px] px-5 py-10 sm:px-6 lg:px-8">

        {/* Top Section: Grid */}
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.5fr] lg:gap-10 lg:py-5">
          {/* Column 1: Brand */}
          <div className="flex flex-col">
            <Link to="/" className="mb-6 inline-flex flex-col">
              <span className="font-sans text-[26px] font-extrabold leading-none tracking-[-0.03em]">
              <span className="text-black">Shevi</span>
              <span className="text-shevify-green">fy</span>
            </span>
              <span className="mt-1 text-[11.5px] font-semibold text-white">
                Your editor on-call
              </span>
            </Link>
            <p className="max-w-[90%] text-sm font-semibold leading-[1.6] text-[#e0e0e0]">
              Shevify's video editing studio delivers professional post-production support
              that transforms your raw footage into polished, engaging videos.
            </p>
          </div>

          {/* Column 2: Links */}
          <div>
            <h4 className="mb-5 text-[13px] font-bold uppercase tracking-wide text-white">Explore</h4>
            <ul className="space-y-3">
              <li><Link to="/" className="text-[13px] font-semibold text-[#cfcfcf] transition-colors hover:text-white">Home</Link></li>
              <li><Link to="/faq" className="text-[13px] font-semibold text-[#cfcfcf] transition-colors hover:text-white">FAQs</Link></li>
              <li><Link to="/contact" className="text-[13px] font-semibold text-[#cfcfcf] transition-colors hover:text-white">Contact Us</Link></li>
            </ul>
          </div>

          {/* Column 3: Contact */}
          <div>
            <h4 className="mb-5 text-[13px] font-bold uppercase tracking-wide text-white">Contact Us</h4>
            <a
              href="mailto:support@shevify.com"
              className="text-[13px] font-semibold text-[#cfcfcf] underline decoration-[#cfcfcf]/60 underline-offset-2 transition-colors hover:text-white"
            >
              support@shevify.com
            </a>
            <ul className="mt-5 space-y-1 text-[13px] font-semibold leading-[1.6] text-[#cfcfcf]">
              <li>Shevify LLC</li>
              <li>Remote-first studio,</li>
              <li>USA</li>
            </ul>
          </div>

          {/* Column 4: CTA */}
          <div>
            <p className="text-[13px] font-semibold leading-[1.6] text-[#cfcfcf]">
              Book a walkthrough and we'll map the best services for your goals.
            </p>
            <Link
              to="/schedule-demo"
              className="mt-5 inline-flex items-center justify-center rounded-[6px] bg-[#e32626] px-5 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#cc2222]"
            >
              Schedule a Demo
            </Link>
          </div>
        </div>

        {/* Middle Section: Contact Strip */}
        <div className="mt-6 flex flex-col justify-between gap-6 bg-[#111114] px-8 py-6 lg:flex-row lg:items-center">
          <div className="flex flex-[0_0_25%] items-center">
            <h2 className="whitespace-nowrap text-[22px] font-extrabold text-white">Get in touch</h2>
            <div className="ml-5 h-px flex-grow bg-[#333]" />
          </div>

          <div className="flex flex-col gap-5 px-0 sm:flex-row sm:flex-wrap sm:gap-10 lg:flex-grow lg:px-8">
            <div className="flex items-center gap-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#E52421] text-white">
                <Mail size={16} />
              </div>
              <div className="flex flex-col">
                <span className="mb-0.5 text-[11px] font-bold text-white">EMAIL US</span>
                <span className="flex items-center gap-2 text-sm font-bold text-white">
                  support@shevify.com
                  <button
                    type="button"
                    onClick={copyEmail}
                    aria-label="Copy email"
                    className="text-[#cfcfcf] transition-colors hover:text-white"
                  >
                    <Copy size={14} />
                  </button>
                </span>
                {copied && <span className="text-[10px] font-semibold text-[#22C55E]">Copied!</span>}
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#E52421] text-white">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                  <circle cx="12" cy="10" r="3" />
                  <path d="M8 22h8" />
                </svg>
              </div>
              <div className="flex flex-col">
                <span className="mb-0.5 text-[11px] font-bold text-white">OPERATE</span>
                <span className="text-sm font-bold text-white">We operate remotely</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="mr-1 text-[11px] font-bold text-white">FOLLOW US ON</span>
            <a href="https://www.youtube.com/@Shevify-llc" aria-label="YouTube" className="flex h-8 w-8 items-center justify-center rounded-full border border-white text-white transition-all hover:bg-white hover:text-black" target="_blank" rel="noopener noreferrer">
              <Youtube size={14} />
            </a>
            <a href="https://www.instagram.com/shevify/" aria-label="Instagram" className="flex h-8 w-8 items-center justify-center rounded-full border border-white text-white transition-all hover:bg-white hover:text-black" target="_blank" rel="noopener noreferrer">
              <Instagram size={14} />
            </a>
            <a href="https://www.tiktok.com/@shevify" aria-label="TikTok" className="flex h-8 w-8 items-center justify-center rounded-full border border-white text-white transition-all hover:bg-white hover:text-black" target="_blank" rel="noopener noreferrer">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.34 2.88 2.88 0 0 1 2.31-4.53 2.66 2.66 0 0 1 1.61.53v-3.5a6.22 6.22 0 0 0-1.61-.21 6.33 6.33 0 0 0-6.32 6.34 6.34 6.34 0 0 0 6.32 6.34 6.36 6.36 0 0 0 6.31-6.34V8.45a8.21 8.21 0 0 0 4.77 1.52v-3.4a4.4 4.4 0 0 1-1.07.12z"/>
              </svg>
            </a>
            <a href="https://www.linkedin.com/company/110777019/" aria-label="LinkedIn" className="flex h-8 w-8 items-center justify-center rounded-full border border-white text-white transition-all hover:bg-white hover:text-black" target="_blank" rel="noopener noreferrer">
              <Linkedin size={14} />
            </a>
          </div>
        </div>

        {/* Bottom Section: Copyright & Legal */}
        <div className="flex flex-col items-center justify-between gap-4 py-3 text-[12px] font-semibold text-[#a0a0a0] sm:flex-row sm:gap-0">
          <div>
            © 2026 Shevify LLC. All rights reserved.
          </div>
          <div className="flex items-center gap-3">
            <Link to="/terms" className="transition-colors hover:text-white">Terms &amp; Conditions</Link>
            <span className="text-[#555]">|</span>
            <Link to="/privacy-policy" className="transition-colors hover:text-white">Privacy Policy</Link>
          </div>
        </div>

      </div>

      {/* Back to top button */}
      <div className="absolute bottom-6 right-6 z-20">
        <button
          onClick={scrollToTop}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-[#E52421] text-white shadow-lg transition-all hover:-translate-y-0.5 hover:bg-[#c21c1f]"
          aria-label="Scroll to top"
        >
          <ArrowUp className="h-5 w-5" />
        </button>
      </div>
    </footer>
  );
};

export default Footer;
