import { useState, useEffect, useRef } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  ChevronDown,
  ChevronRight,
  Globe,
  LogIn,
  Mail,
  Menu,
  Play,
  User,
  X,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

type NavItem = {
  label: string;
  route: string;
  id: string;
  dropdown?: { label: string; route: string }[];
};

const NAV_ITEMS: NavItem[] = [
  { label: "Home", route: "/", id: "home" },
  {
    label: "Services",
    route: "/services",
    id: "services",
    dropdown: [
      { label: "Our Services", route: "/services" },
      { label: "How It Works", route: "/how-it-works" },
      { label: "Pricing", route: "/pricing" },
      { label: "FAQ", route: "/faq" },
    ],
  },
  { label: "Why Us", route: "/success-stories", id: "why" },
  { label: "Contact Us", route: "/contact", id: "contact" },
];

const MobileNavItems: NavItem[] = [
  { label: "Home", route: "/", id: "home" },
  { label: "Our Services", route: "/services", id: "services" },
  { label: "How It Works", route: "/how-it-works", id: "how-it-works" },
  { label: "Pricing", route: "/pricing", id: "pricing" },
  { label: "Why Us", route: "/success-stories", id: "why" },
  { label: "FAQ", route: "/faq", id: "faq" },
  { label: "Contact Us", route: "/contact", id: "contact" },
];

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const location = useLocation();

  useEffect(() => {
    setIsOpen(false);
    setDropdownOpen(false);
  }, [location]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && e.target instanceof Node && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const isDropdownActive = (item: NavItem) => {
    if (item.dropdown) {
      return (
        item.dropdown.some((sub) => location.pathname === sub.route) ||
        location.pathname === item.route
      );
    }
    return location.pathname === item.route;
  };

  return (
    <header className={`w-full font-sans bg-white shadow-sm`}>
      {/* --- TOP UTILITY BAR --- */}
      <div className="hero-dark-bg hidden text-white py-5 text-[13px] sm:block">
        <div className="max-w-6xl mx-auto px-2.5 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <a
              href="mailto:support@shevify.com"
              className="hidden sm:flex items-center gap-1.5 hover:text-[#FF6B35]"
            >
              <Mail size={14} /> support@shevify.com
            </a>
            <span className="hidden items-center gap-1.5 text-white/85 md:inline-flex">
              <Globe size={14} /> We operate remotely
            </span>
          </div>
        </div>
      </div>

      {/* --- MAIN NAVBAR --- */}
      <div className="py-4 bg-white shadow-sm">
        <div className="max-w-6xl mx-auto px-2.5 flex items-center justify-between gap-8 lg:gap-14">
          <NavLink to="/" className="flex items-center flex-shrink-0 gap-2.5">
            <span className="hero-primary-font text-[2rem] font-extrabold leading-none tracking-[-0.03em] sm:text-[2.25rem] md:text-[2.5rem] lg:text-[3rem]">
              <span className="text-[#0b0b0b]">Shevi</span>
              <span className="text-[#22C55E]">fy</span>
            </span>
          </NavLink>

          <nav className="hidden xl:flex items-center gap-8">
            {NAV_ITEMS.map((item) =>
              item.dropdown ? (
                <div key={item.id} className="relative" ref={dropdownRef}>
                  <button
                    type="button"
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    aria-expanded={dropdownOpen}
                    className={`flex items-center gap-1 text-[14px] md:text-[16px] font-bold tracking-wide transition-colors ${
                      isDropdownActive(item)
                        ? "text-[#001747]"
                        : "text-gray-700 hover:text-[#001747]"
                    }`}
                  >
                    {item.label}{" "}
                    <ChevronDown
                      size={14}
                      className={`transition-transform ${dropdownOpen ? "rotate-180" : ""}`}
                    />
                  </button>
                  <AnimatePresence>
                    {dropdownOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        className="absolute top-full left-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50"
                      >
                        {item.dropdown.map((sub) => (
                          <NavLink
                            key={sub.label}
                            to={sub.route}
                            onClick={() => setDropdownOpen(false)}
                            className={({ isActive }) =>
                              `block px-5 py-2.5 text-[14px] font-semibold transition-colors ${
                                isActive
                                  ? "text-[#001747] bg-blue-50"
                                  : "text-gray-700 hover:text-[#001747] hover:bg-gray-50"
                              }`
                            }
                          >
                            {sub.label}
                          </NavLink>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <NavLink
                  key={item.id}
                  to={item.route}
                  className={({ isActive }) =>
                    `text-[14px] md:text-[16px] font-bold tracking-wide transition-colors ${
                      isActive
                        ? "text-[#001747]"
                        : "text-gray-700 hover:text-[#001747]"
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
              to="/schedule-demo"
              className="rounded-full border-2 border-[#e53935] bg-transparent px-6 py-2.5 text-[12px] font-bold uppercase tracking-[0.5px] text-[#e53935] transition hover:bg-[#e53935]/10"
            >
              Get Started
            </NavLink>
          </div>

          <button
            onClick={() => setIsOpen(true)}
            className={`xl:hidden p-2 transition-colors text-[#001747]`}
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
              className="fixed top-0 right-0 h-full w-[85%] max-w-[320px] bg-white z-[1002] xl:hidden shadow-2xl flex flex-col"
              style={{ position: "fixed" }}
            >
              {/* Mobile Header */}
              <div className="flex-shrink-0 p-4 sm:p-5 border-b border-gray-100 bg-white">
                <div className="flex justify-between items-center">
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <img src="/favicon.png" alt="Shevify Logo" className="h-8 w-auto" />
                      <span className="text-xl font-extrabold uppercase tracking-tight text-[#001747]">
                        Shevify
                      </span>
                    </div>
                    <span className="text-[6px] sm:text-[7px] md:text-[8px] font-semibold text-[#001747] tracking-[0.15em] uppercase mt-0.5">
                      Video Editing Studio
                    </span>
                  </div>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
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
                  {MobileNavItems.map((item) => (
                    <NavLink
                      key={item.id}
                      to={item.route}
                      onClick={() => setIsOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center justify-between p-3 sm:p-3.5 rounded-xl text-sm font-medium transition-all ${
                          isActive
                            ? "bg-gradient-to-r from-[#001747] to-[#0056a8] text-white shadow-md"
                            : "text-gray-700 hover:bg-gray-50 active:bg-gray-100"
                        }`
                      }
                    >
                      {item.label}
                      <ChevronRight size={16} className="opacity-50" />
                    </NavLink>
                  ))}
                </div>

                {/* Divider */}
                <div className="my-4 h-px bg-gray-200" />

                {/* Create Account Link */}
                <NavLink
                  to="/signup"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-3 p-3 sm:p-3.5 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-[#001747]/10 flex items-center justify-center flex-shrink-0">
                    <User size={16} className="text-[#001747]" />
                  </div>
                  <span>Create Account</span>
                </NavLink>

                {/* Contact Info */}
                <div className="mt-4 p-3 sm:p-4 rounded-xl bg-gray-50">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
                    Contact Us
                  </p>
                  <a
                    href="mailto:support@shevify.com"
                    className="flex items-center gap-3 text-sm text-gray-700 mb-2 hover:text-[#001747] transition-colors"
                  >
                    <Mail size={14} className="text-[#001747] flex-shrink-0" />
                    <span className="truncate">support@shevify.com</span>
                  </a>
                  <div className="flex items-center gap-3 text-sm text-gray-700">
                    <Globe size={14} className="text-[#001747] flex-shrink-0" />
                    <span>We operate remotely</span>
                  </div>
                </div>
              </div>

              {/* Mobile Footer Actions - Fixed at bottom */}
              <div className="flex-shrink-0 p-4 sm:p-5 border-t border-gray-100 bg-white space-y-3">
                <NavLink
                  to="/schedule-demo"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center gap-2 w-full py-3.5 bg-gradient-to-r from-[#FF6B35] to-[#ff8555] text-white text-[13px] uppercase tracking-wide font-semibold rounded-full shadow-lg active:scale-[0.98] transition-transform"
                >
                  <Play size={16} />
                  Schedule Demo
                </NavLink>

                <NavLink
                  to="/login"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center gap-2 w-full py-3 border-2 border-[#001747] rounded-full text-[13px] font-semibold text-[#001747] hover:bg-[#001747] hover:text-white active:scale-[0.98] transition-all"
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
