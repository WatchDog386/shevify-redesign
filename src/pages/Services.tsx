import Navbar from "@/components/Navbar";
import ScheduleDemoSection from "@/components/ScheduleDemoSection";
import CtaBanner from "@/components/CtaBanner";
import Footer from "@/components/Footer";
import { Reveal } from "@/components/motion/Reveal";

const ServicesPage = () => {
  return (
    <div className="min-h-dvh overflow-x-hidden bg-white dark:bg-[#05070c] transition-colors">
      <Navbar />
      <main className="px-4 pb-2 pt-32 sm:px-6 lg:px-8">
        <Reveal>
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
