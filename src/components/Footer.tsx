import { Instagram, Linkedin } from "lucide-react";
import { Link } from "react-router-dom";

const Footer = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer
      className="relative bg-cover bg-center bg-no-repeat text-white pt-8 md:pt-10 overflow-hidden font-sans"
      style={{ backgroundImage: "url('/background.png')" }}
    >
      <div className="mx-auto w-full max-w-[1400px] px-6 sm:px-8 md:px-12 lg:px-16 relative z-10 flex flex-col pb-0">
        
        {/* Top Section - Logo & Contact Info */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 md:gap-10 pb-8 md:pb-10 border-b border-white/10">

          {/* Logo */}
          <Link to="/" className="inline-flex items-center gap-2.5 shrink-0 relative">
            <img
              src="/favicon.png"
              alt="Shevify logo"
              className="h-36 w-auto shrink-0 object-contain sm:h-40 md:h-44 lg:h-48 relative z-10"
            />
          </Link>

          {/* Contact Info - Right Side */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 sm:gap-8">
            <div className="flex items-center gap-3">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="5" y="2" width="14" height="20" rx="2" ry="2"></rect>
                <path d="M12 18h.01"></path>
              </svg>
              <a href="mailto:support@shevify.com" className="font-semibold text-sm hover:text-white/80 transition-colors">
                support@shevify.com
              </a>
            </div>
            <div className="flex items-center gap-3">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                <circle cx="12" cy="10" r="3"></circle>
              </svg>
              <span className="font-semibold text-sm">we operate remotely.</span>
            </div>
          </div>
        </div>

          
        {/* Columns Grid - 4 Columns */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12 py-8 md:py-10">
          
          {/* About */}
          <div>
            <h4 className="text-base md:text-lg font-bold mb-6 tracking-wide">About</h4>
            <div className="flex items-start gap-2 mb-6">
              <span className="text-4xl md:text-5xl font-black leading-tight tracking-tighter">S</span>
              <p className="text-xs md:text-sm font-medium leading-relaxed text-white/95 mt-0.5">
                hevify LLC is a remote video editing studio that transforms your raw footage into polished, professional videos.
              </p>
            </div>
            <div className="flex items-center gap-4">
              <a href="#" className="hover:text-white/80 transition-colors">
                <Instagram size={18} />
              </a>
              <a href="#" className="hover:text-white/80 transition-colors">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.34 2.88 2.88 0 0 1 2.31-4.53 2.66 2.66 0 0 1 1.61.53v-3.5a6.22 6.22 0 0 0-1.61-.21 6.33 6.33 0 0 0-6.32 6.34 6.34 6.34 0 0 0 6.32 6.34 6.36 6.36 0 0 0 6.31-6.34V8.45a8.21 8.21 0 0 0 4.77 1.52v-3.4a4.4 4.4 0 0 1-1.07.12z"/>
                </svg>
              </a>
              <a href="#" className="hover:text-white/80 transition-colors">
                <Linkedin size={18} />
              </a>
            </div>
          </div>

          {/* Useful Links */}
          <div>
            <h4 className="text-base md:text-lg font-bold mb-6 tracking-wide">Useful Links</h4>
            <div className="flex flex-col gap-3 md:gap-4 text-xs md:text-sm font-medium">
              <Link to="/services" className="hover:text-white/80 transition-colors">Our Services</Link>
              <Link to="/#why" className="hover:text-white/80 transition-colors">Why Us?</Link>
              <Link to="/pricing" className="hover:text-white/80 transition-colors">Pricing</Link>
              <Link to="/faq" className="hover:text-white/80 transition-colors">FAQs</Link>
            </div>
          </div>

          {/* Get Started */}
          <div>
            <h4 className="text-base md:text-lg font-bold mb-6 tracking-wide">Get Started</h4>
            <div className="flex flex-col gap-3 md:gap-4 text-xs md:text-sm font-medium">
              <Link to="/login?redirect=signin" className="hover:text-white/80 transition-colors">Sign In</Link>
              <Link to="/contact" className="hover:text-white/80 transition-colors">Contact</Link>
            </div>
          </div>

          {/* Our Mission */}
          <div>
            <h4 className="text-base md:text-lg font-bold mb-6 tracking-wide">Our Mission</h4>
            <div className="flex items-start gap-2">
              <span className="text-4xl md:text-5xl font-black leading-tight tracking-tighter">S</span>
              <p className="text-xs md:text-sm font-medium leading-relaxed text-white/95 mt-0.5">
                hevify. Transforming raw footage into engaging videos that connect brands and creators with audiences.
              </p>
            </div>
          </div>

        </div>

      </div>

      {/* Back to top button */}
      <div className="absolute right-6 lg:right-12 bottom-20 z-20">
        <button 
          onClick={scrollToTop}
          className="w-12 h-12 rounded flex items-center justify-center border border-[#d6df2a] bg-[#1b2448]/85 hover:bg-[#24305d] transition-colors shadow-lg backdrop-blur-sm"
          aria-label="Scroll to top"
        >
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#d6df2a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 15l-6-6-6 6"/>
          </svg>
        </button>
      </div>

      {/* Bottom strip */}
      <div className="w-full relative z-10 pt-4 pb-4 flex flex-col items-center justify-center bg-transparent">
        <p className="text-white/85 text-[12px] sm:text-[14px] font-medium tracking-wide z-10 text-center px-4 leading-relaxed">
          Shevify LLC. © 2026 All rights reserved. <a href="https://www.shevify.com/terms-and-conditions-for-shevify-llc/" target="_blank" rel="noreferrer" className="hover:text-orange-500 transition-colors ml-1">Terms of Services</a> | <a href="https://www.shevify.com/privacy-policy/" target="_blank" rel="noreferrer" className="hover:text-orange-500 transition-colors">Privacy Policy</a>
        </p>
      </div>

    </footer>
  );
};

export default Footer;
