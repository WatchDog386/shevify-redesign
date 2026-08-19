import { Instagram, Linkedin, Youtube, ArrowUp } from "lucide-react";
import { Link } from "react-router-dom";

const Footer = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer
      className="relative overflow-hidden font-sans text-white"
      style={{
        background:
          "radial-gradient(circle at 40% 45%, #e84d31 0%, #8a1d1d 30%, #2a080c 65%, #120205 100%)",
      }}
    >
      <div className="mx-auto w-full max-w-[1300px] px-4 py-6 sm:px-6 lg:px-8">

        {/* Top Section: Grid */}
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.5fr] lg:gap-10 lg:py-5">
          {/* Column 1: Brand */}
          <div className="col-span-2 flex flex-col sm:col-span-1">
            <Link to="/" className="mb-6 inline-flex flex-col">
              <span className="font-sans text-[18px] font-extrabold leading-none tracking-[-0.03em] md:text-[26px]">
              <span className="text-black">Shevi</span>
              <span className="text-shevify-green">fy</span>
            </span>
              <span className="mt-1 text-[10px] font-semibold text-white md:text-[11.5px]">
                Your editor on-call
              </span>
            </Link>
            </div>

          {/* Column 2: Links */}
          <div>
            <h4 className="mb-3 text-[11px] font-bold uppercase tracking-wide text-white md:mb-5 md:text-[13px]">Explore</h4>
            <ul className="space-y-2 md:space-y-3">
              <li><Link to="/" className="text-[12px] font-semibold text-[#cfcfcf] transition-colors hover:text-white md:text-[13px]">Home</Link></li>
              <li><Link to="/faq" className="text-[12px] font-semibold text-[#cfcfcf] transition-colors hover:text-white md:text-[13px]">FAQs</Link></li>
              <li><Link to="/contact" className="text-[12px] font-semibold text-[#cfcfcf] transition-colors hover:text-white md:text-[13px]">Contact Us</Link></li>
            </ul>
          </div>

          {/* Column 3: Contact */}
          <div>
            <h4 className="mb-3 text-[11px] font-bold uppercase tracking-wide text-white md:mb-5 md:text-[13px]">Contact Us</h4>
            <a
              href="https://wa.me/message/N2AWPSN2IGVNF1"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[12px] font-semibold text-[#cfcfcf] underline decoration-[#cfcfcf]/60 underline-offset-2 transition-colors hover:text-white md:text-[13px]"
            >
              Chat with us on WhatsApp
            </a>
            <ul className="mt-3 space-y-1 text-[12px] font-semibold leading-[1.6] text-[#cfcfcf] md:mt-5 md:text-[13px]">
              <li>Shevify LLC</li>
              <li>Remote-first studio,</li>
              <li>USA</li>
            </ul>
          </div>

          {/* Column 4: CTA */}
          <div className="col-span-2 sm:col-span-1">
            <p className="text-[12px] font-semibold leading-[1.6] text-[#cfcfcf] md:text-[13px]">
              Book a walkthrough and we'll map the best services for your goals.
            </p>
            <Link
              to="/schedule-demo"
              className="mt-4 inline-flex items-center justify-center rounded-[6px] bg-[#e32626] px-4 py-2 text-[12px] font-semibold text-white transition-colors hover:bg-[#cc2222] md:mt-5 md:px-5 md:py-2.5 md:text-[13px]"
            >
              Schedule a Demo
            </Link>
          </div>
        </div>

        {/* Middle Section: Contact Strip */}
        <div className="mt-6 flex flex-col justify-between gap-4 bg-[#111114] px-4 py-4 lg:flex-row lg:items-center md:px-8 md:py-6">
          <div className="hidden flex-[0_0_25%] items-center lg:flex">
            <h2 className="whitespace-nowrap text-lg font-extrabold text-white md:text-[22px]">Get in touch</h2>
            <div className="ml-5 h-px flex-grow bg-[#333]" />
          </div>

          <div className="flex flex-col gap-3 px-0 sm:flex-row sm:flex-wrap sm:gap-10 lg:flex-grow lg:px-8">
            <div className="flex items-center gap-4">
              <a
                href="https://wa.me/message/N2AWPSN2IGVNF1"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat with us on WhatsApp"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E52421] text-white transition-colors hover:bg-[#25d366] md:h-9 md:w-9"
              >
                <svg className="h-3.5 w-3.5 md:h-4 md:w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.9-4.45 9.9-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zm0 18.15h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.18 8.18 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.23 8.23zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.23-.16-.48-.29z" />
                </svg>
              </a>
              <div className="flex flex-col">
                <span className="mb-0.5 text-[10px] font-bold text-white md:text-[11px]">WHATSAPP US</span>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E52421] text-white md:h-9 md:w-9">
                <svg className="h-3.5 w-3.5 md:h-4 md:w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                  <circle cx="12" cy="10" r="3" />
                  <path d="M8 22h8" />
                </svg>
              </div>
              <div className="flex flex-col">
                <span className="mb-0.5 text-[10px] font-bold text-white md:text-[11px]">OPERATE</span>
                <span className="text-[12px] font-bold text-white md:text-sm">We operate remotely</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 md:gap-3">
            <span className="mr-1 text-[10px] font-bold text-white md:text-[11px]">FOLLOW US ON</span>
            <a href="https://www.youtube.com/@Shevify-llc" aria-label="YouTube" className="flex h-7 w-7 items-center justify-center rounded-full border border-white text-white transition-all hover:bg-white hover:text-black md:h-8 md:w-8" target="_blank" rel="noopener noreferrer">
              <Youtube size={14} />
            </a>
            <a href="https://www.instagram.com/shevify/" aria-label="Instagram" className="flex h-7 w-7 items-center justify-center rounded-full border border-white text-white transition-all hover:bg-white hover:text-black md:h-8 md:w-8" target="_blank" rel="noopener noreferrer">
              <Instagram size={14} />
            </a>
            <a href="https://www.tiktok.com/@shevify" aria-label="TikTok" className="flex h-7 w-7 items-center justify-center rounded-full border border-white text-white transition-all hover:bg-white hover:text-black md:h-8 md:w-8" target="_blank" rel="noopener noreferrer">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.34 2.88 2.88 0 0 1 2.31-4.53 2.66 2.66 0 0 1 1.61.53v-3.5a6.22 6.22 0 0 0-1.61-.21 6.33 6.33 0 0 0-6.32 6.34 6.34 6.34 0 0 0 6.32 6.34 6.36 6.36 0 0 0 6.31-6.34V8.45a8.21 8.21 0 0 0 4.77 1.52v-3.4a4.4 4.4 0 0 1-1.07.12z"/>
              </svg>
            </a>
            <a href="https://www.linkedin.com/company/110777019/" aria-label="LinkedIn" className="flex h-7 w-7 items-center justify-center rounded-full border border-white text-white transition-all hover:bg-white hover:text-black md:h-8 md:w-8" target="_blank" rel="noopener noreferrer">
              <Linkedin size={14} />
            </a>
          </div>
        </div>

        {/* Bottom Section: Copyright & Legal */}
        <div className="flex flex-col items-center justify-between gap-4 py-3 text-[11px] font-semibold text-[#a0a0a0] sm:flex-row sm:gap-0 md:text-[12px]">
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
