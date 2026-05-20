import { Instagram, Linkedin } from "lucide-react";
import { Link } from "react-router-dom";

const Footer = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative bg-[radial-gradient(circle_at_12%_18%,#121726_0%,#070a12_42%,#03050b_100%)] text-white pt-10 overflow-hidden font-sans">
      <div className="mx-auto w-full max-w-[1200px] px-6 relative z-10 flex flex-col">
        
        {/* Top Section - Header */}
        <div className="flex flex-col md:flex-row justify-between items-center pb-6 gap-8">
          {/* Logo */}
          <Link to="/" className="inline-flex items-center gap-3 shrink-0">
            <span className="trusted-display-font text-2xl leading-none font-extrabold tracking-tight text-white lowercase">
              shevify
            </span>
          </Link>

          {/* Contact Info */}
          <div className="flex flex-col sm:flex-row items-center gap-8 md:gap-16">
            <div className="flex items-center gap-3">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="5" y="2" width="14" height="20" rx="2" ry="2"></rect>
                <path d="M12 18h.01"></path>
                <path d="M4 8h16M4 16h16"></path>
                <path d="M9 12l1.5 1.5L15 9"></path>
              </svg>
              <a href="mailto:support@shevify.com" className="font-semibold text-xs hover:text-white/80 transition-colors">
                support@shevify.com
              </a>
            </div>
            <div className="flex items-center gap-3">
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                <circle cx="12" cy="10" r="3"></circle>
                <path d="M8 22h8"></path>
                <path d="M6 18h12"></path>
              </svg>
              <span className="font-semibold text-xs">
                we operate remotely.
              </span>
            </div>
          </div>
        </div>

        {/* Separator */}
        <div className="w-full h-px bg-white/20 mb-8"></div>

        {/* Columns Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8 pb-10">
          
          {/* About */}
          <div>
            <h4 className="text-xl font-bold mb-6 tracking-wide">About</h4>
            <div className="flex items-start gap-1">
              <span className="text-[52px] font-black leading-[46px] mt-0.5 tracking-tighter">S</span>
              <p className="text-[13px] font-medium leading-[1.6] text-white/95 mt-1.5">
                hevify is a video editing studio that transforms your raw footage into polished, professional videos.
              </p>
            </div>
            <div className="flex items-center gap-4 mt-5">
              <a href="#" className="hover:text-white/80 transition-colors">
                <Instagram size={18} />
              </a>
              <a href="https://www.tiktok.com/@shevify" className="hover:text-white/80 transition-colors flex items-center justify-center" target="_blank" rel="noopener noreferrer">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.34 2.88 2.88 0 0 1 2.31-4.53 2.66 2.66 0 0 1 1.61.53v-3.5a6.22 6.22 0 0 0-1.61-.21 6.33 6.33 0 0 0-6.32 6.34 6.34 6.34 0 0 0 6.32 6.34 6.36 6.36 0 0 0 6.31-6.34V8.45a8.21 8.21 0 0 0 4.77 1.52v-3.4a4.4 4.4 0 0 1-1.07.12z"/>
                </svg>
              </a>
              <a href="https://www.linkedin.com/company/110777019/" className="hover:text-white/80 transition-colors" target="_blank" rel="noopener noreferrer">
                <Linkedin size={18} />
              </a>
            </div>
          </div>

          {/* Useful Links */}
          <div className="lg:pl-8">
            <h4 className="text-xl font-bold mb-6 tracking-wide">Useful Links</h4>
            <div className="flex flex-col gap-3.5 text-[13px] font-medium">
              <Link to="/services" className="hover:text-white/80 transition-colors">Our Services</Link>
              <Link to="/#why" className="hover:text-white/80 transition-colors">Why Us?</Link>
              <Link to="/pricing" className="hover:text-white/80 transition-colors">Pricing</Link>
              <Link to="/faq" className="hover:text-white/80 transition-colors">FAQs</Link>
            </div>
          </div>

          {/* Get Started */}
          <div>
            <h4 className="text-xl font-bold mb-6 tracking-wide">Get Started</h4>
            <div className="flex flex-col gap-3.5 text-[13px] font-medium">
              <Link to="/login" className="hover:text-white/80 transition-colors">Sign In</Link>
              <Link to="/contact" className="hover:text-white/80 transition-colors">Contact</Link>
            </div>
          </div>

          {/* Our Mission */}
          <div>
            <h4 className="text-xl font-bold mb-6 tracking-wide">Our Mission</h4>
            <div className="flex items-start gap-1">
              <span className="text-[52px] font-black leading-[46px] mt-0.5 tracking-tighter">S</span>
              <p className="text-[13px] font-medium leading-[1.6] text-white/95 mt-1.5">
                hevify. Transforming raw footage into engaging videos that connect brands and creators with audiences.
              </p>
            </div>
          </div>

        </div>

      </div>

      {/* Back to top button */}
      <div className="absolute right-6 lg:right-12 bottom-12 z-20">
        <button 
          onClick={scrollToTop}
          className="w-10 h-10 bg-white rounded flex items-center justify-center border border-orange-500 hover:bg-orange-50 transition-colors shadow-lg"
          aria-label="Scroll to top"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#f97316" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 15l-6-6-6 6"/>
          </svg>
        </button>
      </div>

      {/* Bottom strip */}
      <div className="w-full relative z-10 border-t border-white/10 pt-5 pb-4 flex flex-col items-center justify-center bg-[#03050b]">
        <p className="text-white text-[13px] font-medium tracking-wide z-10 text-center px-4">
          Shevify LLC. © 2026 All rights reserved. <Link to="/terms" className="hover:text-orange-500 transition-colors ml-1">Terms of Services</Link> | <Link to="/privacy-policy" className="hover:text-orange-500 transition-colors">Privacy Policy</Link>
        </p>
      </div>

    </footer>
  );
};

export default Footer;
