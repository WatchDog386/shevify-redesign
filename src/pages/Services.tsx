import Navbar from "@/components/Navbar";
import BackToHome from "@/components/BackToHome";
import ScheduleDemoSection from "@/components/ScheduleDemoSection";
import CtaBanner from "@/components/CtaBanner";
import Footer from "@/components/Footer";
import { Reveal } from "@/components/motion/Reveal";

const ServicesPage = () => {
  return (
    <div className="min-h-dvh overflow-x-hidden bg-white dark:bg-[#05070c] transition-colors">
      <div className="hidden md:block">
        <Navbar />
      </div>
      <BackToHome />
      <main className="px-4 pb-2 pt-4 sm:px-6 md:pt-32 lg:px-8">
        <Reveal>
          <ScheduleDemoSection />
        </Reveal>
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

export default ServicesPage;
