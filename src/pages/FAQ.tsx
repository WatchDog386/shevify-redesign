import Navbar from "@/components/Navbar";
import BackToHome from "@/components/BackToHome";
import FAQ from "@/components/FAQ";
import FaqHero from "@/components/FaqHero";
import CtaBanner from "@/components/CtaBanner";
import Footer from "@/components/Footer";
import { Reveal } from "@/components/motion/Reveal";

const FAQPage = () => {
  return (
    <div className="shevify-sans min-h-dvh overflow-x-hidden hero-dark-bg text-[#dbe4f2] transition-colors">
      <div className="hidden md:block">
        <Navbar />
      </div>
      <BackToHome />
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
      <div className="hidden md:block">
        <Reveal delay={0.06}>
          <CtaBanner />
        </Reveal>
        <Reveal delay={0.02}>
          <Footer />
        </Reveal>
      </div>
    </div>
  );
};

export default FAQPage;
