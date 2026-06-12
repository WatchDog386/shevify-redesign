import Navbar from "@/components/Navbar";
import SupportHero from "@/components/SupportHero";
import ContactPageSection from "@/components/ContactPageSection";
import CtaBanner from "@/components/CtaBanner";
import Footer from "@/components/Footer";
import { Reveal } from "@/components/motion/Reveal";

const ContactPage = () => {
  return (
    <div className="shevify-sans min-h-screen bg-[#eef2f5] text-[#1f2d3d] transition-colors anydesk-dark-background dark:bg-[#05070c] dark:text-[#dbe4f2]">
      <Navbar overlayOnHero />
      <main className="relative pb-2 pt-0">
        <div className="relative z-10">
          <SupportHero />
        </div>
        <div>
          <Reveal delay={0.06}>
            <ContactPageSection />
          </Reveal>
        </div>
      </main>
      <Reveal delay={0.08}>
        <CtaBanner />
      </Reveal>
      <Reveal delay={0.02}>
        <Footer />
      </Reveal>
    </div>
  );
};

export default ContactPage;
