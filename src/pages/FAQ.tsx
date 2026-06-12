import Navbar from "@/components/Navbar";
import FAQ from "@/components/FAQ";
import FaqHero from "@/components/FaqHero";
import CtaBanner from "@/components/CtaBanner";
import Footer from "@/components/Footer";
import { Reveal } from "@/components/motion/Reveal";

const FAQPage = () => {
  return (
    <div className="shevify-sans min-h-screen bg-[#eef2f5] text-[#1f2d3d] transition-colors anydesk-dark-background dark:bg-[#05070c] dark:text-[#dbe4f2]">
      <Navbar overlayOnHero />
      <main className="relative pb-2 pt-0">
        <div className="relative z-10">
          <FaqHero />
        </div>
        <div>
          <Reveal className="relative z-10">
            <FAQ />
          </Reveal>
        </div>
      </main>
      <Reveal delay={0.06}>
        <CtaBanner />
      </Reveal>
      <Reveal delay={0.02}>
        <Footer />
      </Reveal>
    </div>
  );
};

export default FAQPage;
