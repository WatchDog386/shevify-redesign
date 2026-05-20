import { useEffect, useState } from "react";
import { ChevronDown, CircleDollarSign, Menu, UserRound, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";

const navLinks = [
  { label: "Our Services", href: "/services" },
  { label: "Pricing", href: "/pricing" },
  { label: "FAQ", href: "/faq" },
  { label: "Support", href: "/contact" },
];

const mobileLegalLinks = [
  { label: "Terms", href: "/terms" },
  { label: "Privacy Policy", href: "/privacy-policy" },
];

type NavbarProps = {
  overlayOnHero?: boolean;
};

const Navbar = ({ overlayOnHero = false }: NavbarProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isHeroVisible, setIsHeroVisible] = useState(true);

  useEffect(() => {
    if (!overlayOnHero) {
      setIsHeroVisible(false);
      return;
    }

    const heroElement = document.getElementById("home-hero");
    if (!heroElement) {
      setIsHeroVisible(false);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsHeroVisible(entry.isIntersecting && entry.intersectionRatio > 0.25);
      },
      {
        root: null,
        threshold: [0, 0.25, 0.5, 0.75],
        rootMargin: "0px 0px -35% 0px",
      },
    );

    observer.observe(heroElement);

    return () => observer.disconnect();
  }, [overlayOnHero]);

  const useLightText = overlayOnHero && isHeroVisible;

  return (
    <>
      <nav className="fixed top-0 lg:top-16 left-0 right-0 z-50">
        <div
          className={
            overlayOnHero
              ? "relative overflow-hidden bg-transparent"
              : "relative overflow-hidden bg-[#dfe1e3]"
          }
          style={{ backgroundColor: overlayOnHero ? undefined : "#dfe1e3" }}
        >
          <div className="relative z-10 mx-auto w-full max-w-[1540px] px-5 md:px-10 xl:px-14">

            <div className="flex h-[50px] items-center justify-between">
              <div className="flex items-center gap-4 xl:gap-8">
                <Link to="/" className="inline-flex items-center gap-2.5 shrink-0 relative">
                  <div className="absolute inset-0 bg-[radial-gradient(circle,rgba(255,255,255,0.6)_0%,transparent_70%)] rounded-lg" />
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
                      className={`trusted-display-font moveco-link-underline inline-flex items-center transition-colors text-[1.05rem] md:text-[1.15rem] font-semibold leading-[1.1] tracking-[-0.02em] ${
                        useLightText
                          ? "text-[#f1f4fb] hover:text-white"
                          : "text-[#11131a] hover:text-black"
                      }`}
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="hidden items-center gap-3 lg:flex">
                <Link
                  to="/login?redirect=signin"
                  className="moveco-lift-hover header-display-font inline-flex h-10 min-w-[110px] items-center justify-center rounded-full bg-[linear-gradient(135deg,#7E3AF2_0%,#6D28D9_100%)] px-6 text-[0.95rem] font-bold text-white transition-transform hover:-translate-y-0.5"
                >
                  Login
                </Link>
              </div>

              <button
                onClick={() => setIsOpen(!isOpen)}
                className={`lg:hidden inline-flex items-center justify-center p-0 bg-transparent border-0 shadow-none ${
                  useLightText ? "text-white" : "text-[#11131a]"
                }`}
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
              className="fixed right-0 top-0 z-50 w-[82vw] max-w-[340px] overflow-y-auto rounded-l-2xl border-l border-y px-6 pt-6 pb-6 shadow-[0_20px_50px_rgba(0,0,0,0.45)] backdrop-blur-md border-gray-200 bg-white"
            >
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-gray-50 text-[#1f2a3b]"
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
                    className={`moveco-link-underline header-support-font text-[1rem] font-bold transition-colors text-black hover:text-gray-700`}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>

              <div className="mt-6 border-t border-gray-200 pt-4">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-gray-500">Legal</p>
                <div className="mt-3 flex flex-col gap-3">
                  {mobileLegalLinks.map((link) => (
                    <Link
                      key={link.label}
                      to={link.href}
                      onClick={() => setIsOpen(false)}
                      className="header-support-font text-[0.95rem] font-semibold text-[#1f2a3b] hover:text-black"
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
              </div>

              

              

              <div className="mt-8 grid grid-cols-1 gap-3">
                <Link
                  to="/login?redirect=signin"
                  className="moveco-lift-hover header-support-font inline-flex h-10 min-w-[110px] items-center justify-center rounded-full bg-[linear-gradient(135deg,#7E3AF2_0%,#6D28D9_100%)] px-6 text-[0.95rem] font-bold text-white transition-transform hover:-translate-y-0.5"
                >
                  Login
                </Link>
              </div>
              <div className="mt-3 grid grid-cols-1 gap-3">
                <Link
                  to="/signup"
                  className="moveco-lift-hover header-support-font inline-flex h-10 min-w-[110px] items-center justify-center rounded-full border border-[#7E3AF2] bg-transparent px-6 text-[0.95rem] font-bold text-[#11131a] transition-transform hover:-translate-y-0.5"
                >
                  Sign up
                </Link>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;