import { Instagram, Linkedin } from "lucide-react";
import { Link } from "react-router-dom";

const Footer = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative overflow-hidden bg-[radial-gradient(circle_at_12%_18%,#121726_0%,#070a12_42%,#03050b_100%)] text-white font-sans">
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.03)_0%,rgba(255,255,255,0)_22%,rgba(255,255,255,0)_100%)]" aria-hidden="true" />

      <div className="mx-auto flex w-full max-w-[1200px] flex-col px-4 pb-4 pt-8 sm:px-6 sm:pt-10 lg:px-6">
        
        {/* Top Section - Header */}
        <div className="flex flex-col items-center justify-between gap-6 pb-6 text-center md:flex-row md:items-center md:gap-8 md:text-left">
          {/* Logo */}
          <Link to="/" className="inline-flex shrink-0 items-center gap-3">
            <span className="trusted-display-font text-2xl font-extrabold leading-none tracking-tight text-white lowercase sm:text-[2rem]">
              shevify
            </span>
          </Link>

          {/* Contact Info */}
          <div className="flex w-full flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-center sm:gap-4 md:w-auto md:gap-16">
            <div className="flex items-center justify-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 shadow-[0_12px_40px_rgba(0,0,0,0.18)] backdrop-blur-sm sm:border-0 sm:bg-transparent sm:px-0 sm:py-0 sm:shadow-none">
              <svg className="shrink-0" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="5" y="2" width="14" height="20" rx="2" ry="2"></rect>
                <path d="M12 18h.01"></path>
                <path d="M4 8h16M4 16h16"></path>
                <path d="M9 12l1.5 1.5L15 9"></path>
              </svg>
              <a href="mailto:support@shevify.com" className="text-sm font-semibold tracking-wide text-white/92 transition-colors hover:text-white sm:text-xs">
                support@shevify.com
              </a>
            </div>
            <div className="flex items-center justify-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 shadow-[0_12px_40px_rgba(0,0,0,0.18)] backdrop-blur-sm sm:border-0 sm:bg-transparent sm:px-0 sm:py-0 sm:shadow-none">
              <svg className="shrink-0" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                <circle cx="12" cy="10" r="3"></circle>
                <path d="M8 22h8"></path>
                <path d="M6 18h12"></path>
              </svg>
              <span className="text-sm font-semibold tracking-wide text-white/92 sm:text-xs">
                we operate remotely.
              </span>
            </div>
          </div>
        </div>

        {/* Separator */}
        <div className="mb-6 h-px w-full bg-white/15 sm:mb-8"></div>

        {/* Columns Grid */}
        <div className="grid grid-cols-1 gap-4 pb-8 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4 lg:gap-8 lg:pb-10">
          
          {/* About */}
          <div className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-[0_14px_45px_rgba(0,0,0,0.2)] backdrop-blur-sm sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none">
            <h4 className="mb-4 text-[17px] font-bold tracking-wide sm:mb-6 sm:text-xl">About</h4>
            <div className="flex items-start gap-3 sm:gap-1">
              <span className="inline-block text-[38px] font-black leading-[34px] mt-0.5 tracking-tighter sm:text-[52px] sm:leading-[46px]">S</span>
              <p className="mt-0 text-[13px] font-medium leading-[1.7] text-white/90 sm:mt-1.5 sm:text-[13px] sm:text-white/95">
                hevify is a video editing studio that transforms your raw footage into polished, professional videos.
              </p>
            </div>
            <div className="mt-5 flex items-center gap-4 text-white/90">
              <a href="https://www.youtube.com/@Shevify-llc" className="transition-colors hover:text-white" target="_blank" rel="noopener noreferrer">
                <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="#FF0000" aria-hidden="true">
                  <path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z" />
                </svg>
              </a>
              <a href="https://www.instagram.com/shevify/" className="transition-colors hover:text-white" target="_blank" rel="noopener noreferrer">
                <Instagram size={18} />
              </a>
              <a href="https://www.tiktok.com/@shevify" className="flex items-center justify-center transition-colors hover:text-white" target="_blank" rel="noopener noreferrer">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.34 2.88 2.88 0 0 1 2.31-4.53 2.66 2.66 0 0 1 1.61.53v-3.5a6.22 6.22 0 0 0-1.61-.21 6.33 6.33 0 0 0-6.32 6.34 6.34 6.34 0 0 0 6.32 6.34 6.36 6.36 0 0 0 6.31-6.34V8.45a8.21 8.21 0 0 0 4.77 1.52v-3.4a4.4 4.4 0 0 1-1.07.12z"/>
                </svg>
              </a>
              <a href="https://www.linkedin.com/company/110777019/" className="transition-colors hover:text-white" target="_blank" rel="noopener noreferrer">
                <Linkedin size={18} />
              </a>
            </div>
          </div>

          {/* Useful Links */}
          <div className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-[0_14px_45px_rgba(0,0,0,0.2)] backdrop-blur-sm sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none lg:pl-8">
            <h4 className="mb-4 text-[17px] font-bold tracking-wide sm:mb-6 sm:text-xl">Useful Links</h4>
            <div className="flex flex-col gap-3 text-[13px] font-medium sm:gap-3.5">
              <Link to="/services" className="transition-colors hover:text-white/80">Our Services</Link>
              <Link to="/#why" className="transition-colors hover:text-white/80">Why Us?</Link>
              <Link to="/pricing" className="transition-colors hover:text-white/80">Pricing</Link>
              <Link to="/faq" className="transition-colors hover:text-white/80">FAQs</Link>
            </div>
          </div>

          {/* Get Started */}
          <div className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-[0_14px_45px_rgba(0,0,0,0.2)] backdrop-blur-sm sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none">
            <h4 className="mb-4 text-[17px] font-bold tracking-wide sm:mb-6 sm:text-xl">Get Started</h4>
            <div className="flex flex-col gap-3 text-[13px] font-medium sm:gap-3.5">
              <Link to="/login" className="transition-colors hover:text-white/80">Sign In</Link>
              <Link to="/contact" className="transition-colors hover:text-white/80">Contact</Link>
            </div>
          </div>

          {/* Our Mission */}
          <div className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-[0_14px_45px_rgba(0,0,0,0.2)] backdrop-blur-sm sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none">
            <h4 className="mb-4 text-[17px] font-bold tracking-wide sm:mb-6 sm:text-xl">Our Mission</h4>
            <div className="flex items-start gap-3 sm:gap-1">
              <span className="inline-block text-[38px] font-black leading-[34px] mt-0.5 tracking-tighter sm:text-[52px] sm:leading-[46px]">S</span>
              <p className="mt-0 text-[13px] font-medium leading-[1.7] text-white/90 sm:mt-1.5 sm:text-[13px] sm:text-white/95">
                hevify. Transforming raw footage into engaging videos that connect brands and creators with audiences.
              </p>
            </div>
          </div>

        </div>

      </div>

      {/* Back to top button */}
      <div className="absolute bottom-24 left-1/2 z-20 -translate-x-1/2 sm:bottom-20 lg:left-auto lg:right-12 lg:translate-x-0 lg:bottom-12">
        <button 
          onClick={scrollToTop}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-orange-500 bg-white shadow-lg transition-colors transition-transform hover:-translate-y-0.5 hover:bg-orange-50"
          aria-label="Scroll to top"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#f97316" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 15l-6-6-6 6"/>
          </svg>
        </button>
      </div>

      {/* Bottom strip */}
      <div className="relative z-10 flex w-full flex-col items-center justify-center border-t border-white/10 bg-[#03050b] px-4 pb-5 pt-4 sm:px-6 sm:pb-4 sm:pt-5">
        <p className="max-w-[32rem] text-center text-[12px] font-medium leading-6 tracking-wide text-white/82 sm:text-[13px]">
          Shevify LLC. © 2026 All rights reserved.
          <span className="mx-2 text-white/30">|</span>
          <Link to="/terms" className="transition-colors hover:text-orange-500">Terms of Services</Link>
          <span className="mx-2 text-white/30">|</span>
          <Link to="/privacy-policy" className="transition-colors hover:text-orange-500">Privacy Policy</Link>
        </p>
      </div>

    </footer>
  );
};

export default Footer;
