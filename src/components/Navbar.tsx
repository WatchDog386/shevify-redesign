import { useEffect, useState } from "react";
import { ChevronDown, CircleDollarSign, Menu, UserRound, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { useTheme } from "next-themes";

const navLinks = [
  { label: "Our Services", href: "/" },
  { label: "Pricing", href: "/pricing" },
  { label: "FAQ", href: "/faq" },
  { label: "Support", href: "/contact" },
];

type NavbarProps = {
  overlayOnHero?: boolean;
};

const Navbar = ({ overlayOnHero = false }: NavbarProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isThemeReady, setIsThemeReady] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();

  useEffect(() => {
    setIsThemeReady(true);
  }, []);

  const isDarkMode = isThemeReady && resolvedTheme === "dark";

  const handleThemeToggle = () => {
    if (!isThemeReady) {
      return;
    }
    setTheme(isDarkMode ? "light" : "dark");
  };

  return (
    <>
      <nav className="fixed top-0 lg:top-16 left-0 right-0 z-50">
        <div
          className={
            overlayOnHero
              ? "relative overflow-hidden bg-transparent"
              : "relative overflow-hidden bg-[#dfe1e3] dark:bg-[#05070c]"
          }
        >
          <div className="relative z-10 mx-auto w-full max-w-[1540px] px-5 md:px-10 xl:px-14">

            <div className="flex h-[50px] items-center justify-between">
              <div className="flex items-center gap-4 xl:gap-8">
                <Link to="/" className="inline-flex items-center gap-2.5 shrink-0 relative">
                  <div className="absolute inset-0 bg-[radial-gradient(circle,rgba(255,255,255,0.6)_0%,transparent_70%)] dark:bg-[radial-gradient(circle,rgba(255,255,255,0.15)_0%,transparent_70%)] rounded-lg" />
                  <img
                    src="/favicon.png"
                    alt="Shevify logo"
                    className="h-48 w-auto shrink-0 object-contain sm:h-60 md:h-72 lg:h-84 relative z-10"
                  />
                </Link>

                <div className="hidden lg:flex items-center gap-11 xl:gap-14 ml-12">
                  {navLinks.map((link) => (
                    <Link
                      key={link.label}
                      to={link.href}
                      className={`moveco-link-underline header-support-font inline-flex items-center text-[0.95rem] leading-none font-bold tracking-[0.005em] transition-colors ${
                        overlayOnHero
                          ? "text-[#f1f4fb] hover:text-white"
                          : "text-[#1f2a3b] hover:text-[#0a0f1b] dark:text-[#f1f4fb] dark:hover:text-white"
                      }`}
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="hidden items-center gap-3 lg:flex">
                <button
                  type="button"
                  onClick={handleThemeToggle}
                  disabled={!isThemeReady}
                  className={`inline-flex items-center gap-2.5 rounded-full px-2 py-1 text-[0.85rem] font-bold transition-colors ${
                    overlayOnHero
                      ? "text-[#d7dfec] hover:text-white"
                      : "text-[#5d6777] hover:text-[#202a39] dark:text-[#8f96a3] dark:hover:text-[#c8cfde]"
                  }`}
                  aria-label={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}
                >
                  <span
                    className={`relative inline-flex h-[24px] w-[46px] items-center rounded-full border border-[#787f89] transition-colors ${
                      isDarkMode
                        ? "bg-[linear-gradient(180deg,#666e79_0%,#4f5763_100%)]"
                        : "bg-[linear-gradient(180deg,#59606a_0%,#474d55_100%)]"
                    }`}
                  >
                    <span
                      className={`h-[18px] w-[18px] rounded-full border border-white/70 bg-[#eceef2] shadow-[0_1px_2px_rgba(0,0,0,0.35)] transition-transform ${
                        isDarkMode ? "translate-x-[24px]" : "translate-x-[2px]"
                      }`}
                    />
                  </span>
                </button>
                <a
                  href="https://www.shevify.com/login/"
                  className="moveco-lift-hover header-display-font inline-flex h-10 min-w-[110px] items-center justify-center rounded-full bg-[linear-gradient(135deg,#7E3AF2_0%,#6D28D9_100%)] px-6 text-[0.95rem] font-bold text-white transition-transform hover:-translate-y-0.5 dark:border dark:border-[#fc6558] dark:bg-[#ef443b] dark:hover:bg-[#db3d35]"
                >
                  Login
                </a>
              </div>

              <button
                onClick={() => setIsOpen(!isOpen)}
                className="lg:hidden inline-flex items-center justify-center p-0 bg-transparent border-0 shadow-none text-purple-600"
                aria-label="Toggle menu"
              >
                {isOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      <AnimatePresence>
        {isOpen && (
          <>
            <div
              aria-hidden="true"
              className="fixed inset-0 z-40 bg-black/30"
            />
            <motion.div
              initial={{ x: 320, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 320, opacity: 0 }}
              transition={{ duration: 0.24, ease: "easeOut" }}
              className={`fixed right-0 top-0 z-50 w-[82vw] max-w-[340px] overflow-y-auto rounded-l-2xl border-l border-y px-6 pt-6 pb-6 shadow-[0_20px_50px_rgba(0,0,0,0.45)] backdrop-blur-md ${
                isDarkMode
                  ? "border-[#ffffff2a] bg-[linear-gradient(145deg,#080d1a_0%,#050a14_100%)]"
                  : "border-gray-200 bg-white"
              }`}
            >
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-full border ${
                    isDarkMode
                      ? "border-[#ffffff2a] bg-white/5 text-white"
                      : "border-gray-200 bg-gray-50 text-[#1f2a3b]"
                  }`}
                  aria-label="Close menu"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="mt-8 flex flex-col gap-5">
                {navLinks.map((link) => (
                  <Link
                    key={link.label}
                    to={link.href}
                    onClick={() => setIsOpen(false)}
                    className={`moveco-link-underline header-support-font text-[1rem] font-bold transition-colors ${
                      isDarkMode
                        ? "text-[#f1f4fb] hover:text-white"
                        : "text-black hover:text-gray-700"
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>

              <div
                className={`mt-8 flex items-center justify-between rounded-2xl border px-4 py-3 text-[0.95rem] font-bold transition-colors ${
                  isDarkMode
                    ? "border-[#ffffff2a] bg-white/5 text-white"
                    : "border-gray-200 bg-gray-50 text-[#1f2a3b]"
                }`}
              >
                <span>{isDarkMode ? "Dark Mode" : "Light Mode"}</span>
                <button
                  type="button"
                  onClick={handleThemeToggle}
                  disabled={!isThemeReady}
                  className={`inline-flex items-center gap-2.5 rounded-full px-2 py-1 transition-colors ${
                    isDarkMode
                      ? "text-[#d7dfec] hover:text-white"
                      : "text-[#5d6777] hover:text-[#202a39] dark:text-[#8f96a3] dark:hover:text-[#c8cfde]"
                  }`}
                  aria-label={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}
                >
                  <span
                    className={`relative inline-flex h-[24px] w-[46px] items-center rounded-full border border-[#787f89] transition-colors ${
                      isDarkMode
                        ? "bg-[linear-gradient(180deg,#666e79_0%,#4f5763_100%)]"
                        : "bg-[linear-gradient(180deg,#59606a_0%,#474d55_100%)]"
                    }`}
                  >
                    <span
                      className={`h-[18px] w-[18px] rounded-full border border-white/70 bg-[#eceef2] shadow-[0_1px_2px_rgba(0,0,0,0.35)] transition-transform ${
                        isDarkMode ? "translate-x-[24px]" : "translate-x-[2px]"
                      }`}
                    />
                  </span>
                </button>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-3">
                <a
                  href="https://www.shevify.com/login/"
                  className="moveco-lift-hover header-support-font inline-flex h-10 min-w-[110px] items-center justify-center rounded-full bg-[linear-gradient(135deg,#7E3AF2_0%,#6D28D9_100%)] px-6 text-[0.95rem] font-bold text-white transition-transform hover:-translate-y-0.5 dark:border dark:border-[#fc6558] dark:bg-[#ef443b] dark:hover:bg-[#db3d35]"
                >
                  Login
                </a>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;