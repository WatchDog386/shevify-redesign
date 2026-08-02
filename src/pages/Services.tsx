import Navbar from "@/components/Navbar";
import Services from "@/components/Services";
import ScheduleDemoSection from "@/components/ScheduleDemoSection";
import CtaBanner from "@/components/CtaBanner";
import Footer from "@/components/Footer";
import { Reveal } from "@/components/motion/Reveal";

const ServicesPage = () => {
  return (
    <div className="min-h-screen bg-white dark:bg-[#05070c] transition-colors">
      <Navbar />
      <main className="px-4 pb-2 pt-32 sm:px-6 lg:px-8">
        <Reveal>
          <Services />
        </Reveal>
        <Reveal delay={0.04}>
          <ScheduleDemoSection />
        </Reveal>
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

export default ServicesPage;
