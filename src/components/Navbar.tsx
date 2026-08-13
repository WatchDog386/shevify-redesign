import { useState, useEffect } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { ChevronRight, Globe, LogIn, Mail, Menu, Play, User, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

type NavItem = {
  label: string;
  route: string;
  id: string;
  sectionId?: string;
};

const NAV_ITEMS: NavItem[] = [
  { label: "Home", route: "/", id: "home" },
  {
    label: "How It Works",
    route: "/",
    id: "how-it-works",
    sectionId: "how-it-works",
  },
  { label: "Pricing", route: "/", id: "pricing", sectionId: "pricing" },
  { label: "FAQ", route: "/", id: "faq", sectionId: "faq" },
  { label: "Why Us", route: "/", id: "why", sectionId: "why" },
  { label: "Contact Us", route: "/contact", id: "contact" },
];

const MobileNavItems: NavItem[] = [
  { label: "Home", route: "/", id: "home" },
  {
    label: "How It Works",
    route: "/",
    id: "how-it-works",
    sectionId: "how-it-works",
  },
  { label: "Pricing", route: "/", id: "pricing", sectionId: "pricing" },
  { label: "Why Us", route: "/", id: "why", sectionId: "why" },
  { label: "FAQ", route: "/", id: "faq", sectionId: "faq" },
  { label: "Contact Us", route: "/contact", id: "contact" },
];

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setIsOpen(false);
  }, [location]);

  const isHome = location.pathname === "/";

  const scrollToSection = (sectionId: string) => {
    setIsOpen(false);
    if (location.pathname !== "/") {
      navigate("/", { replace: true });
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 200);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <header
      className={`w-full font-sans ${
        isHome
          ? "relative z-40 bg-transparent"
          : "bg-[linear-gradient(135deg,#0a0a0a_0%,#2d0606_55%,#500000_100%)]"
      }`}
    >
      {/* --- MAIN NAVBAR --- */}
      <div className={`py-4 ${isHome ? "mt-5 md:mt-6" : ""}`}>
        <div className="flex items-center justify-between gap-8 px-4 sm:px-6 md:px-[75px] lg:gap-14">
          <NavLink to="/" className="flex items-center flex-shrink-0 gap-2.5">
            <span className="font-sans text-[2.25rem] font-extrabold leading-none tracking-[-0.03em] sm:text-[2.5rem] md:text-[2.75rem] lg:text-[3.25rem]">
              <span className="text-black">Shevi</span>
              <span className="text-shevify-green">fy</span>
            </span>
          </NavLink>

          <nav className="hidden xl:flex items-center gap-8">
            {NAV_ITEMS.map((item) =>
              item.sectionId ? (
                <NavLink
                  key={item.id}
                  to={{
                    pathname: item.route,
                    hash: `#${item.sectionId}`,
                  }}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(item.sectionId!);
                  }}
                  className={({ isActive }) =>
                    `text-[18px] md:text-[20px] font-extrabold tracking-wide transition-colors ${
                      isActive
                        ? "text-white"
                        : "text-white/75 hover:text-white"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ) : (
                <NavLink
                  key={item.id}
                  to={item.route}
                  className={({ isActive }) =>
                    `text-[18px] md:text-[20px] font-extrabold tracking-wide transition-colors ${
                      isActive
                        ? "text-white"
                        : "text-white/75 hover:text-white"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ),
            )}
          </nav>

          <div className="hidden xl:flex items-center gap-3">
            <NavLink
              to="/login"
              className="flex items-center justify-center gap-2 rounded-full border-2 border-brand bg-transparent px-5 py-2.5 text-[12px] font-bold uppercase tracking-[0.5px] text-brand transition hover:bg-brand/10"
              aria-label="Account"
            >
              <User size={16} />
              Account
            </NavLink>
          </div>

          <button
            onClick={() => setIsOpen(true)}
            className={`xl:hidden p-2 transition-colors text-white`}
            aria-label="Open menu"
          >
            <Menu size={24} />
          </button>
        </div>
      </div>

      {/* ================= MOBILE DRAWER ================= */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[1001] xl:hidden"
              style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0 }}
            />

            {/* Drawer Panel */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              className="fixed top-0 right-0 h-full w-[85%] max-w-[320px] bg-[#0d0b0b] z-[1002] xl:hidden shadow-2xl flex flex-col"
              style={{ position: "fixed" }}
            >
              {/* Mobile Header */}
              <div className="flex-shrink-0 p-4 sm:p-5 border-b border-white/10 bg-[#0d0b0b]">
                <div className="flex justify-between items-center">
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <img src="/favicon.png" alt="Shevify Logo" className="h-8 w-auto" />
                      <span className="font-sans text-xl font-extrabold tracking-tight text-white">
                        Shevi<span className="text-brand">fy</span>
                      </span>
                    </div>
                    <span className="text-[6px] sm:text-[7px] md:text-[8px] font-semibold text-white/50 tracking-[0.15em] uppercase mt-0.5">
                      Video Editing Studio
                    </span>
                  </div>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="p-2 text-white/50 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                    aria-label="Close menu"
                  >
                    <X size={22} />
                  </button>
                </div>
              </div>

              {/* Scrollable Content */}
              <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-4">
                {/* Mobile Nav Links */}
                <div className="space-y-1">
                  {MobileNavItems.map((item) =>
                    item.sectionId ? (
                      <NavLink
                        key={item.id}
                        to={{
                          pathname: item.route,
                          hash: `#${item.sectionId}`,
                        }}
                        onClick={(e) => {
                          e.preventDefault();
                          scrollToSection(item.sectionId!);
                        }}
                        className={({ isActive }) =>
                          `flex items-center justify-between p-3 sm:p-3.5 rounded-xl text-sm font-medium transition-all ${
                            isActive
                              ? "bg-gradient-to-r from-brand-dark to-brand text-white shadow-md"
                              : "text-white/70 hover:bg-white/5 hover:text-white"
                          }`
                        }
                      >
                        {item.label}
                        <ChevronRight size={16} className="opacity-50" />
                      </NavLink>
                    ) : (
                      <NavLink
                        key={item.id}
                        to={item.route}
                        onClick={() => setIsOpen(false)}
                        className={({ isActive }) =>
                          `flex items-center justify-between p-3 sm:p-3.5 rounded-xl text-sm font-medium transition-all ${
                            isActive
                              ? "bg-gradient-to-r from-brand-dark to-brand text-white shadow-md"
                              : "text-white/70 hover:bg-white/5 hover:text-white"
                          }`
                        }
                      >
                        {item.label}
                        <ChevronRight size={16} className="opacity-50" />
                      </NavLink>
                    ),
                  )}
                </div>

                {/* Divider */}
                <div className="my-4 h-px bg-white/10" />

                {/* Create Account Link */}
                <NavLink
                  to="/signup"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-3 p-3 sm:p-3.5 rounded-xl text-sm font-medium text-white/70 hover:bg-white/5 hover:text-white transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-brand/15 flex items-center justify-center flex-shrink-0">
                    <User size={16} className="text-brand-bright" />
                  </div>
                  <span>Create Account</span>
                </NavLink>

                {/* Contact Info */}
                <div className="mt-4 p-3 sm:p-4 rounded-xl bg-white/5">
                  <p className="text-xs font-semibold text-white/40 uppercase tracking-wide mb-3">
                    Contact Us
                  </p>
                  <a
                    href="mailto:support@shevify.com"
                    className="flex items-center gap-3 text-sm text-white/70 mb-2 hover:text-brand-bright transition-colors"
                  >
                    <Mail size={14} className="text-brand-bright flex-shrink-0" />
                    <span className="truncate">support@shevify.com</span>
                  </a>
                  <div className="flex items-center gap-3 text-sm text-white/70">
                    <Globe size={14} className="text-brand-bright flex-shrink-0" />
                    <span>We operate remotely</span>
                  </div>
                </div>
              </div>

              {/* Mobile Footer Actions - Fixed at bottom */}
              <div className="flex-shrink-0 p-4 sm:p-5 border-t border-white/10 bg-[#0d0b0b] space-y-3">
                <NavLink
                  to="/schedule-demo"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center gap-2 w-full py-3.5 bg-gradient-to-r from-brand-bright to-brand text-white text-[13px] uppercase tracking-wide font-semibold rounded-full shadow-lg active:scale-[0.98] transition-transform"
                >
                  <Play size={16} />
                  Get Started
                </NavLink>

                <NavLink
                  to="/login"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center gap-2 w-full py-3 border-2 border-brand rounded-full text-[13px] font-semibold text-brand-bright hover:bg-brand hover:text-white active:scale-[0.98] transition-all"
                >
                  <LogIn size={16} /> Sign In
                </NavLink>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;